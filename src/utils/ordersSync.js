import {
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore'
import { db } from '../firebase'
import { loadBookings, loadOrders, saveBookings, saveOrders } from './storage'

function extractTimestampMs(record) {
  if (typeof record?.createdAtMs === 'number') return record.createdAtMs
  if (typeof record?.createdAt?.toMillis === 'function') return record.createdAt.toMillis()
  if (typeof record?.createdAt?.seconds === 'number') return record.createdAt.seconds * 1000
  const idMatch = typeof record?.id === 'string' && record.id.match(/(\d{10,})/)
  return idMatch ? Number(idMatch[1]) : 0
}

export function normalizeOrderRecord(raw) {
  const items = Array.isArray(raw.items) && raw.items.length > 0
    ? raw.items
    : [
        {
          id: raw.itemId || raw.id,
          name: raw.itemName || 'Campus Meal',
          qty: Number(raw.quantity) || 1,
          price: Number(raw.price) || 0,
        },
      ]
  const totalQty = items.reduce((sum, entry) => sum + (Number(entry.qty) || 1), 0)
  const totalPrice =
    typeof raw.totalPrice === 'number'
      ? raw.totalPrice
      : items.reduce((sum, entry) => sum + (Number(entry.price) || 0) * (Number(entry.qty) || 1), 0)

  return {
    ...raw,
    id: raw.id,
    tokenNumber: raw.tokenNumber || raw.token || 'CB-000',
    token: raw.token || raw.tokenNumber || 'CB-000',
    itemName: raw.itemName || items.map((entry) => entry.name).join(', '),
    quantity: Number(raw.quantity) || totalQty,
    price: typeof raw.price === 'number' ? raw.price : totalPrice,
    totalPrice,
    items,
    studentEmail: raw.studentEmail || '',
    studentUid: raw.studentUid || '',
    status: raw.status || 'Preparing',
    createdAtMs: extractTimestampMs(raw),
  }
}

export function mergeSyncedRecords(firestoreDocs, localRecords, normalizeFn = (r) => r) {
  const byId = new Map()

  for (const item of localRecords) {
    const normalized = normalizeFn(item)
    if (normalized.id) {
      byId.set(normalized.id, normalized)
    }
  }

  for (const remote of firestoreDocs) {
    const normalized = normalizeFn(remote)
    if (!normalized.id) continue
    const localMatch = byId.get(normalized.id)
    if (localMatch && (localMatch.localUpdatedAt || 0) > extractTimestampMs(normalized)) {
      byId.set(normalized.id, { ...normalized, status: localMatch.status })
    } else {
      byId.set(normalized.id, normalized)
    }
  }

  return Array.from(byId.values()).sort(
    (a, b) => extractTimestampMs(b) - extractTimestampMs(a),
  )
}

export async function createOrderWithSync(orderInput) {
  const nowMs = Date.now()
  const normalized = normalizeOrderRecord({
    ...orderInput,
    createdAtMs: nowMs,
  })

  const currentLocal = loadOrders()
  saveOrders([normalized, ...currentLocal.filter((o) => o.id !== normalized.id)])

  try {
    const { createdAt: _ignored, ...rest } = normalized
    await setDoc(doc(db, 'orders', normalized.id), {
      ...rest,
      createdAt: serverTimestamp(),
    })
  } catch (error) {
    console.warn('Firestore order write failed; preserved in localStorage:', error?.message || error)
  }

  return normalized
}

export async function updateOrderStatusWithSync(orderId, nextStatus) {
  const currentLocal = loadOrders()
  const updatedLocal = currentLocal.map((order) =>
    order.id === orderId
      ? { ...order, status: nextStatus, localUpdatedAt: Date.now() }
      : order,
  )
  saveOrders(updatedLocal)

  try {
    await updateDoc(doc(db, 'orders', orderId), { status: nextStatus })
  } catch (error) {
    console.warn('Firestore order status update failed; preserved in localStorage:', error?.message || error)
  }

  return updatedLocal
}

export async function createBookingWithSync(bookingInput) {
  const nowMs = Date.now()
  const normalized = {
    ...bookingInput,
    createdAtMs: nowMs,
  }

  const currentLocal = loadBookings()
  saveBookings([normalized, ...currentLocal.filter((b) => b.id !== normalized.id)])

  try {
    const { createdAt: _ignored, ...rest } = normalized
    await setDoc(doc(db, 'bookings', normalized.id), {
      ...rest,
      createdAt: serverTimestamp(),
    })
  } catch (error) {
    console.warn('Firestore booking write failed; preserved in localStorage:', error?.message || error)
  }

  return normalized
}

export async function updateBookingStatusWithSync(bookingId, nextStatus) {
  const currentLocal = loadBookings()
  const updatedLocal = currentLocal.map((booking) =>
    booking.id === bookingId
      ? { ...booking, status: nextStatus, localUpdatedAt: Date.now() }
      : booking,
  )
  saveBookings(updatedLocal)

  try {
    await updateDoc(doc(db, 'bookings', bookingId), { status: nextStatus })
  } catch (error) {
    console.warn('Firestore booking status update failed; preserved in localStorage:', error?.message || error)
  }

  return updatedLocal
}

export function subscribeAllOrders(onOrdersChange) {
  const ordersQuery = query(collection(db, 'orders'), orderBy('createdAt', 'desc'))

  const unsubscribeSnapshot = onSnapshot(
    ordersQuery,
    (snapshot) => {
      const firestoreDocs = snapshot.docs.map((snap) => ({
        id: snap.id,
        ...snap.data(),
      }))
      const merged = mergeSyncedRecords(firestoreDocs, loadOrders(), normalizeOrderRecord)
      saveOrders(merged)
      onOrdersChange(merged)
    },
    (error) => {
      console.warn('Firestore orders subscription error; using localStorage:', error?.message || error)
      onOrdersChange(mergeSyncedRecords([], loadOrders(), normalizeOrderRecord))
    },
  )

  const handleStorage = (event) => {
    if (event.key === 'campusbite_orders') {
      onOrdersChange(mergeSyncedRecords([], loadOrders(), normalizeOrderRecord))
    }
  }
  window.addEventListener('storage', handleStorage)

  return () => {
    unsubscribeSnapshot()
    window.removeEventListener('storage', handleStorage)
  }
}

export function subscribeAllBookings(onBookingsChange) {
  const bookingsQuery = query(collection(db, 'bookings'), orderBy('createdAt', 'desc'))

  const unsubscribeSnapshot = onSnapshot(
    bookingsQuery,
    (snapshot) => {
      const firestoreDocs = snapshot.docs.map((snap) => ({
        id: snap.id,
        ...snap.data(),
      }))
      const merged = mergeSyncedRecords(firestoreDocs, loadBookings())
      saveBookings(merged)
      onBookingsChange(merged)
    },
    (error) => {
      console.warn('Firestore bookings subscription error; using localStorage:', error?.message || error)
      onBookingsChange(mergeSyncedRecords([], loadBookings()))
    },
  )

  const handleStorage = (event) => {
    if (event.key === 'campusbite_table_bookings') {
      onBookingsChange(mergeSyncedRecords([], loadBookings()))
    }
  }
  window.addEventListener('storage', handleStorage)

  return () => {
    unsubscribeSnapshot()
    window.removeEventListener('storage', handleStorage)
  }
}

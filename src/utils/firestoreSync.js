import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore'
import { db } from '../firebase'
import { getFoodImage, inferIsVeg } from './foodDisplay'
import {
  loadAvailableTables,
  loadBookings,
  loadMenuItems,
  loadOrders,
  saveAvailableTables,
  saveBookings,
  saveMenuItems,
  saveOrders,
  STORAGE_KEYS,
} from './storage'

const SETTINGS_DOC_ID = 'canteen'

function extractTimestampMs(record) {
  if (typeof record?.createdAtMs === 'number') return record.createdAtMs
  if (typeof record?.createdAt?.toMillis === 'function') return record.createdAt.toMillis()
  if (typeof record?.createdAt?.seconds === 'number') return record.createdAt.seconds * 1000
  const idMatch = typeof record?.id === 'string' && record.id.match(/(\d{10,})/)
  return idMatch ? Number(idMatch[1]) : 0
}

function sortMenuItems(items) {
  return [...items].sort((a, b) => {
    const numA = typeof a.id === 'string' && a.id.startsWith('item-') ? Number(a.id.slice(5)) : NaN
    const numB = typeof b.id === 'string' && b.id.startsWith('item-') ? Number(b.id.slice(5)) : NaN
    if (Number.isFinite(numA) && Number.isFinite(numB)) return numA - numB
    return String(a.id).localeCompare(String(b.id))
  })
}

export function normalizeMenuItem(raw) {
  const { emoji: _removedEmoji, ...rest } = raw
  const stock =
    typeof raw.stock === 'number' && Number.isFinite(raw.stock)
      ? Math.max(0, Math.round(raw.stock))
      : raw.available === false
        ? 0
        : 15
  return {
    ...rest,
    id: raw.id,
    price: Number(raw.price) || 0,
    prepTime: Number(raw.prepTime) || 10,
    stock,
    available: stock > 0 && raw.available !== false,
    veg: inferIsVeg(raw),
    image: getFoodImage(raw),
  }
}

export function normalizeOrderRecord(raw) {
  const items =
    Array.isArray(raw.items) && raw.items.length > 0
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

export function subscribeMenuItems(onMenuChange) {
  let attemptedSeed = false

  const unsubscribeSnapshot = onSnapshot(
    collection(db, 'menuItems'),
    async (snapshot) => {
      if (snapshot.empty) {
        const localItems = loadMenuItems().map(normalizeMenuItem)
        onMenuChange(localItems)

        if (!attemptedSeed) {
          attemptedSeed = true
          try {
            await Promise.all(
              localItems.map((item) =>
                setDoc(doc(db, 'menuItems', item.id), {
                  ...item,
                  updatedAt: serverTimestamp(),
                }),
              ),
            )
          } catch (error) {
            console.warn('Firestore menuItems seed skipped:', error?.message || error)
          }
        }
        return
      }

      const remoteItems = sortMenuItems(
        snapshot.docs.map((snap) => normalizeMenuItem({ id: snap.id, ...snap.data() })),
      )
      saveMenuItems(remoteItems)
      onMenuChange(remoteItems)
    },
    (error) => {
      console.warn('Firestore menuItems subscription error; using localStorage:', error?.message || error)
      onMenuChange(loadMenuItems().map(normalizeMenuItem))
    },
  )

  const handleStorage = (event) => {
    if (event.key === STORAGE_KEYS.MENU) {
      onMenuChange(loadMenuItems().map(normalizeMenuItem))
    }
  }
  window.addEventListener('storage', handleStorage)

  return () => {
    unsubscribeSnapshot()
    window.removeEventListener('storage', handleStorage)
  }
}

export async function saveMenuItemWithSync(itemInput) {
  const normalized = normalizeMenuItem(itemInput)
  const currentLocal = loadMenuItems()
  const exists = currentLocal.some((item) => item.id === normalized.id)
  const updatedLocal = exists
    ? currentLocal.map((item) => (item.id === normalized.id ? normalized : item))
    : [...currentLocal, normalized]

  saveMenuItems(updatedLocal)

  try {
    await setDoc(
      doc(db, 'menuItems', normalized.id),
      {
        ...normalized,
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    )
  } catch (error) {
    console.warn('Firestore menuItem write failed; preserved in localStorage:', error?.message || error)
  }

  return updatedLocal
}

export async function deleteMenuItemWithSync(itemId) {
  const updatedLocal = loadMenuItems().filter((item) => item.id !== itemId)
  saveMenuItems(updatedLocal)

  try {
    await deleteDoc(doc(db, 'menuItems', itemId))
  } catch (error) {
    console.warn('Firestore menuItem delete failed; updated localStorage:', error?.message || error)
  }

  return updatedLocal
}

export function subscribeAvailableTables(onTablesChange) {
  let attemptedSeed = false
  const settingsRef = doc(db, 'settings', SETTINGS_DOC_ID)

  const unsubscribeSnapshot = onSnapshot(
    settingsRef,
    async (snap) => {
      if (!snap.exists()) {
        const localTables = loadAvailableTables()
        onTablesChange(localTables)

        if (!attemptedSeed) {
          attemptedSeed = true
          try {
            await setDoc(settingsRef, {
              availableTables: localTables,
              updatedAt: serverTimestamp(),
            })
          } catch (error) {
            console.warn('Firestore settings seed skipped:', error?.message || error)
          }
        }
        return
      }

      const rawCount = snap.data()?.availableTables
      const count =
        typeof rawCount === 'number' && Number.isFinite(rawCount)
          ? Math.max(0, Math.round(rawCount))
          : loadAvailableTables()
      saveAvailableTables(count)
      onTablesChange(count)
    },
    (error) => {
      console.warn('Firestore settings subscription error; using localStorage:', error?.message || error)
      onTablesChange(loadAvailableTables())
    },
  )

  const handleStorage = (event) => {
    if (event.key === STORAGE_KEYS.AVAILABLE_TABLES) {
      onTablesChange(loadAvailableTables())
    }
  }
  window.addEventListener('storage', handleStorage)

  return () => {
    unsubscribeSnapshot()
    window.removeEventListener('storage', handleStorage)
  }
}

export async function updateAvailableTablesWithSync(nextCount) {
  const safeCount = Math.max(0, Math.round(Number(nextCount) || 0))
  saveAvailableTables(safeCount)

  try {
    await setDoc(
      doc(db, 'settings', SETTINGS_DOC_ID),
      {
        availableTables: safeCount,
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    )
  } catch (error) {
    console.warn('Firestore settings write failed; preserved in localStorage:', error?.message || error)
  }

  return safeCount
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
    if (event.key === STORAGE_KEYS.ORDERS) {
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
    if (event.key === STORAGE_KEYS.BOOKINGS) {
      onBookingsChange(mergeSyncedRecords([], loadBookings()))
    }
  }
  window.addEventListener('storage', handleStorage)

  return () => {
    unsubscribeSnapshot()
    window.removeEventListener('storage', handleStorage)
  }
}

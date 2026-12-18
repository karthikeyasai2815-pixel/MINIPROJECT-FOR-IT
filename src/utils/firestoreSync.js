import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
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

function reportFirestoreWriteError(error) {
  console.error('Firestore write failed:', error)
  alert('Database Error: ' + (error?.message || String(error)))
}

export function stripUndefined(obj) {
  if (Array.isArray(obj)) {
    return obj.map((entry) => stripUndefined(entry))
  }
  if (obj && typeof obj === 'object') {
    const clean = {}
    for (const [key, value] of Object.entries(obj)) {
      if (value !== undefined) {
        clean[key] = stripUndefined(value)
      }
    }
    return clean
  }
  return obj
}

function extractTimestampMs(record) {
  if (typeof record?.createdAtMs === 'number') return record.createdAtMs
  if (typeof record?.createdAt?.toMillis === 'function') return record.createdAt.toMillis()
  if (typeof record?.createdAt?.seconds === 'number') return record.createdAt.seconds * 1000
  const idMatch = typeof record?.id === 'string' && record.id.match(/(\d{10,})/)
  return idMatch ? Number(idMatch[1]) : 0
}

export function getTodayDateString() {
  return new Date().toLocaleDateString()
}

export function getOrderDateString(order) {
  if (typeof order?.orderDate === 'string' && order.orderDate.trim()) {
    return order.orderDate.trim()
  }
  if (typeof order?.createdAt?.toDate === 'function') {
    return order.createdAt.toDate().toLocaleDateString()
  }
  if (typeof order?.createdAt?.toMillis === 'function') {
    return new Date(order.createdAt.toMillis()).toLocaleDateString()
  }
  if (typeof order?.createdAt?.seconds === 'number') {
    return new Date(order.createdAt.seconds * 1000).toLocaleDateString()
  }
  if (typeof order?.createdAtMs === 'number' && order.createdAtMs > 0) {
    return new Date(order.createdAtMs).toLocaleDateString()
  }
  return ''
}

export function isOrderFromToday(order, todayDate = getTodayDateString()) {
  return getOrderDateString(order) === todayDate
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
  return stripUndefined({
    ...rest,
    id: raw.id || `item-${Date.now()}`,
    name: String(raw.name || 'Campus Dish'),
    category: String(raw.category || 'Snacks & Rolls'),
    price: Number(raw.price) || 0,
    prepTime: Number(raw.prepTime) || 10,
    stock,
    available: stock > 0 && raw.available !== false,
    veg: inferIsVeg(raw),
    image: getFoodImage(raw),
  })
}

export function normalizeOrderRecord(raw) {
  const items =
    Array.isArray(raw.items) && raw.items.length > 0
      ? raw.items.map((entry) => ({
          id: entry.id || '',
          name: entry.name || 'Campus Meal',
          qty: Number(entry.qty) || 1,
          price: Number(entry.price) || 0,
        }))
      : [
          {
            id: raw.itemId || raw.id || '',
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

  const tokenNumber = raw.tokenNumber || raw.token || 'CB-000'

  return stripUndefined({
    ...raw,
    id: raw.id || `ord-${Date.now()}`,
    tokenNumber,
    token: raw.token || tokenNumber,
    itemName: raw.itemName || items.map((entry) => entry.name).join(', '),
    quantity: Number(raw.quantity) || totalQty,
    price: typeof raw.price === 'number' ? raw.price : totalPrice,
    totalPrice,
    estimatedPrep: Number(raw.estimatedPrep) || 10,
    placedAt: raw.placedAt || '',
    orderDate: getOrderDateString(raw) || undefined,
    items,
    studentName: raw.studentName || 'Student',
    studentEmail: raw.studentEmail || 'student',
    studentUid: raw.studentUid || '',
    status: raw.status || 'Preparing',
    createdAtMs: extractTimestampMs(raw),
  })
}

export function mergeSyncedRecords(
  firestoreDocs,
  localRecords,
  normalizeFn = (r) => r,
  dedupeKeyFn = (r) => r.id,
) {
  const byKey = new Map()

  for (const item of localRecords) {
    const normalized = normalizeFn(item)
    const key = dedupeKeyFn(normalized) || normalized.id
    if (key) {
      byKey.set(key, normalized)
    }
  }

  for (const remote of firestoreDocs) {
    const normalized = normalizeFn(remote)
    const key = dedupeKeyFn(normalized) || normalized.id
    if (!key) continue
    const localMatch = byKey.get(key)
    if (localMatch && (localMatch.localUpdatedAt || 0) > extractTimestampMs(normalized)) {
      byKey.set(key, { ...normalized, status: localMatch.status })
    } else {
      byKey.set(key, normalized)
    }
  }

  return Array.from(byKey.values()).sort(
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
              localItems.map((item) => {
                const { id, ...fields } = item
                return setDoc(
                  doc(db, 'menuItems', id),
                  stripUndefined({ ...fields, updatedAt: serverTimestamp() }),
                )
              }),
            )
          } catch (error) {
            console.warn('Firestore menuItems seed skipped:', error?.message || error)
          }
        }
        return
      }

      const remoteItems = sortMenuItems(
        snapshot.docs.map((snap) => normalizeMenuItem({ ...snap.data(), id: snap.id })),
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

export async function addMenuItemWithSync(itemInput) {
  const tempId = `item-${Date.now()}`
  const normalized = normalizeMenuItem({ ...itemInput, id: tempId })
  const { id: _tempId, ...firestorePayload } = normalized

  const localBefore = loadMenuItems()
  saveMenuItems([...localBefore, normalized])

  try {
    const docRef = await addDoc(
      collection(db, 'menuItems'),
      stripUndefined({
        ...firestorePayload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }),
    )
    const savedItem = { ...normalized, id: docRef.id }
    const latestLocal = loadMenuItems().map((item) => (item.id === tempId ? savedItem : item))
    saveMenuItems(latestLocal)
    return savedItem
  } catch (error) {
    reportFirestoreWriteError(error)
    return normalized
  }
}

export async function updateMenuItemWithSync(itemInput) {
  const normalized = normalizeMenuItem(itemInput)
  const { id, ...fields } = normalized

  const updatedLocal = loadMenuItems().map((item) => (item.id === id ? normalized : item))
  saveMenuItems(updatedLocal)

  const itemRef = doc(db, 'menuItems', id)
  const payload = stripUndefined({
    ...fields,
    updatedAt: serverTimestamp(),
  })

  try {
    await updateDoc(itemRef, payload)
  } catch (error) {
    if (error?.code === 'not-found') {
      try {
        await setDoc(itemRef, payload, { merge: true })
        return updatedLocal
      } catch (fallbackError) {
        reportFirestoreWriteError(fallbackError)
        return updatedLocal
      }
    }
    reportFirestoreWriteError(error)
  }

  return updatedLocal
}

export async function deleteMenuItemWithSync(itemId) {
  const updatedLocal = loadMenuItems().filter((item) => item.id !== itemId)
  saveMenuItems(updatedLocal)

  try {
    await deleteDoc(doc(db, 'menuItems', itemId))
  } catch (error) {
    reportFirestoreWriteError(error)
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

  const settingsRef = doc(db, 'settings', SETTINGS_DOC_ID)
  const payload = {
    availableTables: safeCount,
    updatedAt: serverTimestamp(),
  }

  try {
    await updateDoc(settingsRef, payload)
  } catch (error) {
    if (error?.code === 'not-found') {
      try {
        await setDoc(settingsRef, payload, { merge: true })
        return safeCount
      } catch (fallbackError) {
        reportFirestoreWriteError(fallbackError)
        return safeCount
      }
    }
    reportFirestoreWriteError(error)
  }

  return safeCount
}

export async function createOrderWithSync(orderInput) {
  const nowMs = Date.now()
  const tempId = orderInput?.id || `ord-${nowMs}`
  const orderDate = orderInput?.orderDate || getTodayDateString()
  const normalized = normalizeOrderRecord({
    ...orderInput,
    id: tempId,
    orderDate,
    status: 'Preparing',
    createdAtMs: nowMs,
  })

  const currentLocal = loadOrders()
  saveOrders([normalized, ...currentLocal.filter((o) => o.id !== normalized.id)])

  const { id: _tempId, createdAt: _ignoredCreatedAt, synced: _ignoredSynced, ...rest } = normalized
  const firestorePayload = stripUndefined({
    ...rest,
    tokenNumber: normalized.tokenNumber,
    itemName: normalized.itemName,
    quantity: normalized.quantity,
    price: normalized.price,
    orderDate,
    studentEmail: normalized.studentEmail || 'student',
    studentUid: normalized.studentUid || '',
    status: 'Preparing',
    createdAt: serverTimestamp(),
  })

  try {
    const docRef = await addDoc(collection(db, 'orders'), firestorePayload)
    const syncedOrder = { ...normalized, id: docRef.id, synced: true }
    const latestLocal = loadOrders().map((order) =>
      order.id === tempId ? syncedOrder : order,
    )
    saveOrders(latestLocal)
    return syncedOrder
  } catch (error) {
    reportFirestoreWriteError(error)
    return normalized
  }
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
    reportFirestoreWriteError(error)
  }

  return updatedLocal
}

export async function deleteOrderWithSync(orderId, tokenNumber) {
  const updatedLocal = loadOrders().filter(
    (order) =>
      order.id !== orderId &&
      (!tokenNumber || (order.tokenNumber || order.token) !== tokenNumber),
  )
  saveOrders(updatedLocal)

  try {
    await deleteDoc(doc(db, 'orders', orderId))
  } catch (error) {
    reportFirestoreWriteError(error)
  }

  return updatedLocal
}

export async function clearAllOrdersWithSync() {
  saveOrders([])

  try {
    const snapshot = await getDocs(collection(db, 'orders'))
    const docs = snapshot.docs
    for (let i = 0; i < docs.length; i += 500) {
      const batch = writeBatch(db)
      docs.slice(i, i + 500).forEach((orderSnap) => {
        batch.delete(doc(db, 'orders', orderSnap.id))
      })
      await batch.commit()
    }
  } catch (error) {
    reportFirestoreWriteError(error)
  }

  return []
}

export async function cleanupPreviousDayOrders() {
  const todayDate = getTodayDateString()
  const localOrders = loadOrders()
  const todayLocalOrders = localOrders.filter((order) => isOrderFromToday(order, todayDate))
  if (todayLocalOrders.length !== localOrders.length) {
    saveOrders(todayLocalOrders)
  }

  try {
    const snapshot = await getDocs(collection(db, 'orders'))
    const staleDeletes = []
    snapshot.docs.forEach((orderSnap) => {
      const orderData = { ...orderSnap.data(), id: orderSnap.id }
      if (
        orderSnap.metadata?.hasPendingWrites &&
        !orderData.orderDate &&
        !orderData.createdAt &&
        !orderData.createdAtMs
      ) {
        return
      }
      if (getOrderDateString(orderData) !== todayDate) {
        staleDeletes.push(deleteDoc(doc(db, 'orders', orderSnap.id)))
      }
    })
    if (staleDeletes.length > 0) {
      await Promise.all(staleDeletes)
    }
  } catch (error) {
    console.warn('Automatic end-of-day Firestore cleanup skipped:', error?.message || error)
  }
}

export async function createBookingWithSync(bookingInput) {
  const nowMs = Date.now()
  const tempId = bookingInput?.id || `bk-${nowMs}`
  const slotTime = bookingInput?.slotTime || bookingInput?.slotLabel || '12:30 PM - 1:00 PM'
  const normalized = stripUndefined({
    id: tempId,
    bookingCode: bookingInput?.bookingCode || 'TBL-000',
    slotId: bookingInput?.slotId || 'slot-1',
    slotTime,
    slotLabel: bookingInput?.slotLabel || slotTime,
    seats: Number(bookingInput?.seats) || 1,
    tableNumber: Number(bookingInput?.tableNumber) || 1,
    bookedAt: bookingInput?.bookedAt || '',
    studentName: bookingInput?.studentName || 'Student',
    studentEmail: bookingInput?.studentEmail || 'student',
    studentUid: bookingInput?.studentUid || '',
    status: bookingInput?.status || 'Confirmed',
    createdAtMs: nowMs,
  })

  const currentLocal = loadBookings()
  saveBookings([normalized, ...currentLocal.filter((b) => b.id !== normalized.id)])

  const { id: _tempId, createdAt: _ignoredCreatedAt, ...rest } = normalized
  const firestorePayload = stripUndefined({
    ...rest,
    slotTime,
    tableNumber: normalized.tableNumber,
    studentEmail: normalized.studentEmail,
    studentUid: normalized.studentUid,
    createdAt: serverTimestamp(),
  })

  try {
    const docRef = await addDoc(collection(db, 'bookings'), firestorePayload)
    const syncedBooking = { ...normalized, id: docRef.id }
    const latestLocal = loadBookings().map((booking) =>
      booking.id === tempId ? syncedBooking : booking,
    )
    saveBookings(latestLocal)
    return syncedBooking
  } catch (error) {
    reportFirestoreWriteError(error)
    return normalized
  }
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
    reportFirestoreWriteError(error)
  }

  return updatedLocal
}

export function subscribeAllOrders(onOrdersChange) {
  const ordersQuery = query(collection(db, 'orders'), orderBy('createdAt', 'desc'))

  const unsubscribeSnapshot = onSnapshot(
    ordersQuery,
    (snapshot) => {
      const firestoreDocs = snapshot.docs.map((snap) => ({
        ...snap.data(),
        id: snap.id,
        synced: true,
      }))
      const remoteKeys = new Set(
        firestoreDocs.map((docData) => docData.tokenNumber || docData.token || docData.id),
      )
      const localOrders = loadOrders().filter((order) => {
        if (!order.synced) return true
        const key = order.tokenNumber || order.token || order.id
        return remoteKeys.has(key)
      })
      const merged = mergeSyncedRecords(
        firestoreDocs,
        localOrders,
        normalizeOrderRecord,
        (order) => order.tokenNumber || order.id,
      )
      saveOrders(merged)
      onOrdersChange(merged)
    },
    (error) => {
      console.warn('Firestore orders subscription error; using localStorage:', error?.message || error)
      onOrdersChange(
        mergeSyncedRecords(
          [],
          loadOrders(),
          normalizeOrderRecord,
          (order) => order.tokenNumber || order.id,
        ),
      )
    },
  )

  const handleStorage = (event) => {
    if (event.key === STORAGE_KEYS.ORDERS) {
      onOrdersChange(
        mergeSyncedRecords(
          [],
          loadOrders(),
          normalizeOrderRecord,
          (order) => order.tokenNumber || order.id,
        ),
      )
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
        ...snap.data(),
        id: snap.id,
      }))
      const merged = mergeSyncedRecords(
        firestoreDocs,
        loadBookings(),
        (r) => r,
        (booking) => booking.bookingCode || booking.id,
      )
      saveBookings(merged)
      onBookingsChange(merged)
    },
    (error) => {
      console.warn('Firestore bookings subscription error; using localStorage:', error?.message || error)
      onBookingsChange(
        mergeSyncedRecords(
          [],
          loadBookings(),
          (r) => r,
          (booking) => booking.bookingCode || booking.id,
        ),
      )
    },
  )

  const handleStorage = (event) => {
    if (event.key === STORAGE_KEYS.BOOKINGS) {
      onBookingsChange(
        mergeSyncedRecords(
          [],
          loadBookings(),
          (r) => r,
          (booking) => booking.bookingCode || booking.id,
        ),
      )
    }
  }
  window.addEventListener('storage', handleStorage)

  return () => {
    unsubscribeSnapshot()
    window.removeEventListener('storage', handleStorage)
  }
}

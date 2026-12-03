import { getFoodEmoji, inferIsVeg } from './foodDisplay'

export const STORAGE_KEYS = {
  MENU: 'campusbite_menu_items',
  SLOTS: 'campusbite_table_slots',
  ORDERS: 'campusbite_orders',
  BOOKINGS: 'campusbite_table_bookings',
}

export const DEFAULT_MENU_ITEMS = [
  {
    id: 'item-1',
    name: 'Masala Dosa',
    price: 60,
    prepTime: 10,
    category: 'South Indian',
    veg: true,
    emoji: '🥞',
    available: true,
  },
  {
    id: 'item-2',
    name: 'Veg Fried Rice',
    price: 90,
    prepTime: 12,
    category: 'Chinese & Rice',
    veg: true,
    emoji: '🍚',
    available: true,
  },
  {
    id: 'item-3',
    name: 'Chicken Biryani',
    price: 150,
    prepTime: 15,
    category: 'Meals & Biryani',
    veg: false,
    emoji: '🍛',
    available: true,
  },
  {
    id: 'item-4',
    name: 'Paneer Roll',
    price: 80,
    prepTime: 8,
    category: 'Snacks & Rolls',
    veg: true,
    emoji: '🌯',
    available: true,
  },
  {
    id: 'item-5',
    name: 'Cold Coffee',
    price: 50,
    prepTime: 5,
    category: 'Beverages',
    veg: true,
    emoji: '🧋',
    available: true,
  },
  {
    id: 'item-6',
    name: 'Samosa',
    price: 20,
    prepTime: 4,
    category: 'Snacks & Rolls',
    veg: true,
    emoji: '🥟',
    available: true,
  },
]

export const DEFAULT_TABLE_SLOTS = [
  {
    id: 'slot-1',
    label: '12:30 PM - 1:00 PM',
    availableTables: 8,
    totalTables: 15,
  },
  {
    id: 'slot-2',
    label: '1:00 PM - 1:30 PM',
    availableTables: 5,
    totalTables: 15,
  },
  {
    id: 'slot-3',
    label: '1:30 PM - 2:00 PM',
    availableTables: 11,
    totalTables: 15,
  },
]

export const DEFAULT_ORDERS = [
  {
    id: 'ord-seed-1',
    token: 'CB-412',
    studentName: 'Riya Verma',
    studentEmail: 'riya@vishnu.edu.in',
    items: [
      { id: 'item-1', name: 'Masala Dosa', qty: 1, price: 60 },
      { id: 'item-5', name: 'Cold Coffee', qty: 1, price: 50 },
    ],
    totalPrice: 110,
    estimatedPrep: 10,
    placedAt: '12:15 PM',
    status: 'Pending',
  },
  {
    id: 'ord-seed-2',
    token: 'CB-589',
    studentName: 'Arjun Reddy',
    studentEmail: 'arjun@vishnu.edu.in',
    items: [{ id: 'item-3', name: 'Chicken Biryani', qty: 2, price: 150 }],
    totalPrice: 300,
    estimatedPrep: 15,
    placedAt: '12:22 PM',
    status: 'Ready for Pickup',
  },
]

export const DEFAULT_BOOKINGS = [
  {
    id: 'bk-seed-1',
    bookingCode: 'TBL-204',
    slotId: 'slot-1',
    slotLabel: '12:30 PM - 1:00 PM',
    seats: 3,
    tableNumber: 7,
    studentName: 'Sneha Rao',
    studentEmail: 'sneha@vishnu.edu.in',
    bookedAt: '12:10 PM',
    status: 'Confirmed',
  },
  {
    id: 'bk-seed-2',
    bookingCode: 'TBL-718',
    slotId: 'slot-2',
    slotLabel: '1:00 PM - 1:30 PM',
    seats: 2,
    tableNumber: 4,
    studentName: 'Karthik Sai',
    studentEmail: 'karthik@vishnu.edu.in',
    bookedAt: '12:18 PM',
    status: 'Confirmed',
  },
]

export const MENU_CATEGORIES = [
  'South Indian',
  'Snacks & Rolls',
  'Meals & Biryani',
  'Chinese & Rice',
  'Beverages',
  'Desserts',
]

function safeReadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    const parsed = JSON.parse(raw)
    return parsed ?? fallback
  } catch {
    return fallback
  }
}

export function loadMenuItems() {
  const stored = safeReadJson(STORAGE_KEYS.MENU, null)
  if (Array.isArray(stored) && stored.length > 0) {
    return stored.map((item) => ({
      ...item,
      veg: inferIsVeg(item),
      emoji: getFoodEmoji(item),
    }))
  }
  localStorage.setItem(STORAGE_KEYS.MENU, JSON.stringify(DEFAULT_MENU_ITEMS))
  return DEFAULT_MENU_ITEMS
}

export function saveMenuItems(items) {
  localStorage.setItem(STORAGE_KEYS.MENU, JSON.stringify(items))
}

export function loadTableSlots() {
  const stored = safeReadJson(STORAGE_KEYS.SLOTS, null)
  if (Array.isArray(stored) && stored.length > 0) {
    return stored
  }
  localStorage.setItem(STORAGE_KEYS.SLOTS, JSON.stringify(DEFAULT_TABLE_SLOTS))
  return DEFAULT_TABLE_SLOTS
}

export function saveTableSlots(slots) {
  localStorage.setItem(STORAGE_KEYS.SLOTS, JSON.stringify(slots))
}

export function loadOrders() {
  const stored = safeReadJson(STORAGE_KEYS.ORDERS, null)
  if (Array.isArray(stored)) {
    return stored
  }
  localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(DEFAULT_ORDERS))
  return DEFAULT_ORDERS
}

export function saveOrders(orders) {
  localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders))
}

export function loadBookings() {
  const stored = safeReadJson(STORAGE_KEYS.BOOKINGS, null)
  if (Array.isArray(stored)) {
    return stored
  }
  localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(DEFAULT_BOOKINGS))
  return DEFAULT_BOOKINGS
}

export function saveBookings(bookings) {
  localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(bookings))
}

export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
}

import { getFoodImage, inferIsVeg } from './foodDisplay'

export const STORAGE_KEYS = {
  MENU: 'campusbite_menu_items',
  SLOTS: 'campusbite_table_slots',
  AVAILABLE_TABLES: 'campusbite_available_tables',
  ORDERS: 'campusbite_orders',
  BOOKINGS: 'campusbite_table_bookings',
}

export const DEFAULT_AVAILABLE_TABLES = 15

export const DEFAULT_MENU_ITEMS = [
  {
    id: 'item-1',
    name: 'Masala Dosa',
    price: 60,
    prepTime: 10,
    category: 'South Indian',
    veg: true,
    image:
      'https://images.pexels.com/photos/20422123/pexels-photo-20422123/free-photo-of-food-on-plate-and-soup-in-cup.jpeg?auto=compress&cs=tinysrgb&w=800',
    stock: 15,
    available: true,
  },
  {
    id: 'item-2',
    name: 'Idli Sambar',
    price: 40,
    prepTime: 6,
    category: 'South Indian',
    veg: true,
    image:
      'https://images.pexels.com/photos/35514447/pexels-photo-35514447/free-photo-of-delicious-south-indian-idli-sambar-meal.jpeg?auto=compress&cs=tinysrgb&w=800',
    stock: 20,
    available: true,
  },
  {
    id: 'item-3',
    name: 'Veg Fried Rice',
    price: 90,
    prepTime: 12,
    category: 'Chinese & Rice',
    veg: true,
    image:
      'https://images.pexels.com/photos/34683317/pexels-photo-34683317/free-photo-of-delicious-shrimp-fried-rice-served-in-a-bowl.jpeg?auto=compress&cs=tinysrgb&w=800',
    stock: 12,
    available: true,
  },
  {
    id: 'item-4',
    name: 'Chicken Biryani',
    price: 150,
    prepTime: 15,
    category: 'Meals & Biryani',
    veg: false,
    image:
      'https://images.pexels.com/photos/40262796/pexels-photo-40262796/free-photo-of-delicious-biryani-with-sides-on-a-plate.jpeg?auto=compress&cs=tinysrgb&w=800',
    stock: 10,
    available: true,
  },
  {
    id: 'item-5',
    name: 'Paneer Butter Masala',
    price: 130,
    prepTime: 14,
    category: 'Meals & Biryani',
    veg: true,
    image:
      'https://images.pexels.com/photos/29685056/pexels-photo-29685056/free-photo-of-spicy-indian-curry-in-brass-pan-on-white-background.jpeg?auto=compress&cs=tinysrgb&w=800',
    stock: 14,
    available: true,
  },
  {
    id: 'item-6',
    name: 'Paneer Roll',
    price: 80,
    prepTime: 8,
    category: 'Snacks & Rolls',
    veg: true,
    image:
      'https://images.pexels.com/photos/29173104/pexels-photo-29173104/free-photo-of-delicious-indian-kathi-rolls-with-chutney.jpeg?auto=compress&cs=tinysrgb&w=800',
    stock: 15,
    available: true,
  },
  {
    id: 'item-7',
    name: 'Samosa',
    price: 20,
    prepTime: 4,
    category: 'Snacks & Rolls',
    veg: true,
    image:
      'https://images.pexels.com/photos/37153389/pexels-photo-37153389/free-photo-of-crispy-fried-samosas-on-white-paper-towel.jpeg?auto=compress&cs=tinysrgb&w=800',
    stock: 25,
    available: true,
  },
  {
    id: 'item-8',
    name: 'Cold Coffee',
    price: 50,
    prepTime: 5,
    category: 'Beverages',
    veg: true,
    image:
      'https://images.pexels.com/photos/33542190/pexels-photo-33542190/free-photo-of-chilled-iced-coffee-on-wooden-table-outdoors.jpeg?auto=compress&cs=tinysrgb&w=800',
    stock: 18,
    available: true,
  },
  {
    id: 'item-9',
    name: 'Masala Chai',
    price: 20,
    prepTime: 4,
    category: 'Beverages',
    veg: true,
    image:
      'https://images.pexels.com/photos/34324342/pexels-photo-34324342/free-photo-of-street-vendor-pouring-traditional-chai.jpeg?auto=compress&cs=tinysrgb&w=800',
    stock: 30,
    available: true,
  },
  {
    id: 'item-10',
    name: 'Veg Club Sandwich',
    price: 70,
    prepTime: 7,
    category: 'Snacks & Rolls',
    veg: true,
    image:
      'https://images.pexels.com/photos/5639682/pexels-photo-5639682.jpeg?auto=compress&cs=tinysrgb&w=800',
    stock: 12,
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
      { id: 'item-8', name: 'Cold Coffee', qty: 1, price: 50 },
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
    items: [{ id: 'item-4', name: 'Chicken Biryani', qty: 2, price: 150 }],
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
    return stored.map((item) => {
      const { emoji: _removedEmoji, ...rest } = item
      const stock =
        typeof item.stock === 'number' && Number.isFinite(item.stock)
          ? Math.max(0, Math.round(item.stock))
          : item.available === false
            ? 0
            : 15
      return {
        ...rest,
        stock,
        available: stock > 0 && item.available !== false,
        veg: inferIsVeg(item),
        image: getFoodImage(item),
      }
    })
  }
  localStorage.setItem(STORAGE_KEYS.MENU, JSON.stringify(DEFAULT_MENU_ITEMS))
  return DEFAULT_MENU_ITEMS
}

export function saveMenuItems(items) {
  try {
    localStorage.setItem(STORAGE_KEYS.MENU, JSON.stringify(items))
  } catch {
    // Ignore storage quota errors for very large base64 uploads
  }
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

export function loadAvailableTables() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.AVAILABLE_TABLES)
    if (raw === null) {
      localStorage.setItem(STORAGE_KEYS.AVAILABLE_TABLES, String(DEFAULT_AVAILABLE_TABLES))
      return DEFAULT_AVAILABLE_TABLES
    }
    const parsed = Number(raw)
    if (Number.isFinite(parsed) && parsed >= 0) {
      return Math.round(parsed)
    }
  } catch {
    // Fallback to default
  }
  return DEFAULT_AVAILABLE_TABLES
}

export function saveAvailableTables(count) {
  const safeCount = Math.max(0, Math.round(Number(count) || 0))
  localStorage.setItem(STORAGE_KEYS.AVAILABLE_TABLES, String(safeCount))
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

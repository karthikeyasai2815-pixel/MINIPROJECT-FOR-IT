export const STORAGE_KEYS = {
  MENU: 'campusbite_menu_items',
  SLOTS: 'campusbite_table_slots',
}

export const DEFAULT_MENU_ITEMS = [
  {
    id: 'item-1',
    name: 'Masala Dosa',
    price: 60,
    prepTime: 10,
    category: 'South Indian',
    available: true,
  },
  {
    id: 'item-2',
    name: 'Veg Fried Rice',
    price: 90,
    prepTime: 12,
    category: 'Chinese & Rice',
    available: true,
  },
  {
    id: 'item-3',
    name: 'Chicken Biryani',
    price: 150,
    prepTime: 15,
    category: 'Meals & Biryani',
    available: true,
  },
  {
    id: 'item-4',
    name: 'Paneer Roll',
    price: 80,
    prepTime: 8,
    category: 'Snacks & Rolls',
    available: true,
  },
  {
    id: 'item-5',
    name: 'Cold Coffee',
    price: 50,
    prepTime: 5,
    category: 'Beverages',
    available: true,
  },
  {
    id: 'item-6',
    name: 'Samosa',
    price: 20,
    prepTime: 4,
    category: 'Snacks & Rolls',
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
    return stored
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

export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
}

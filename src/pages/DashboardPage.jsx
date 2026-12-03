import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import { ChefHat, LogOut, UtensilsCrossed } from 'lucide-react'
import MenuSection from '../components/MenuSection'
import StaffMenuManager from '../components/StaffMenuManager'
import TableBookingSection from '../components/TableBookingSection'
import { auth } from '../firebase'
import {
  loadMenuItems,
  loadTableSlots,
  saveMenuItems,
  saveTableSlots,
} from '../utils/storage'

const MANAGER_EMAIL = 'manager@campusbite.com'
const AUTHORIZED_MANAGER_EMAILS = [
  MANAGER_EMAIL,
  '26pa1a1237@vishnu.edu.in',
]

export default function DashboardPage() {
  const navigate = useNavigate()
  const [user, setUser] = useState(() => auth.currentUser)
  const [menuItems, setMenuItems] = useState(() => loadMenuItems())
  const [tableSlots, setTableSlots] = useState(() => loadTableSlots())
  const [cart, setCart] = useState({})
  const [showStaffManager, setShowStaffManager] = useState(false)
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser)
    })
    return () => unsubscribe()
  }, [])

  const displayName = user?.displayName || user?.email?.split('@')[0] || 'Student'
  const userEmail = user?.email || ''
  const isManager = AUTHORIZED_MANAGER_EMAILS.includes(userEmail.toLowerCase())

  const updateAndPersistMenu = (updater) => {
    setMenuItems((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater
      saveMenuItems(next)
      return next
    })
  }

  const handleAddToCart = (itemId) => {
    setCart((prev) => ({
      ...prev,
      [itemId]: (prev[itemId] || 0) + 1,
    }))
  }

  const handleUpdateQty = (itemId, nextQty) => {
    setCart((prev) => {
      if (nextQty <= 0) {
        const copy = { ...prev }
        delete copy[itemId]
        return copy
      }
      return { ...prev, [itemId]: nextQty }
    })
  }

  const handleRemoveFromCart = (itemId) => {
    setCart((prev) => {
      const copy = { ...prev }
      delete copy[itemId]
      return copy
    })
  }

  const handleClearCart = () => setCart({})

  const handleBookSlot = (slotId) => {
    setTableSlots((prev) => {
      const next = prev.map((slot) =>
        slot.id === slotId && slot.availableTables > 0
          ? { ...slot, availableTables: slot.availableTables - 1 }
          : slot,
      )
      saveTableSlots(next)
      return next
    })
  }

  const handleAddMenuItem = (newItem) => {
    const id = `item-${Date.now()}`
    updateAndPersistMenu((prev) => [...prev, { id, ...newItem, available: true }])
  }

  const handleUpdateMenuItem = (id, patch) => {
    updateAndPersistMenu((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    )
    if (patch.available === false) {
      handleRemoveFromCart(id)
    }
  }

  const handleDeleteMenuItem = (id) => {
    updateAndPersistMenu((prev) => prev.filter((item) => item.id !== id))
    handleRemoveFromCart(id)
  }

  const handleLogout = async () => {
    setIsLoggingOut(true)
    try {
      await signOut(auth)
      navigate('/login', { replace: true })
    } finally {
      setIsLoggingOut(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-orange-600 text-white flex items-center justify-center shadow-sm">
              <UtensilsCrossed className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-slate-900 leading-none">
                CampusBite
              </h1>
              <p className="text-xs text-slate-500 mt-1">
                Welcome, <span className="font-semibold text-slate-700">{displayName}</span>
                {userEmail && (
                  <span className="hidden sm:inline text-slate-400"> ({userEmail})</span>
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            {isManager && (
              <button
                type="button"
                onClick={() => setShowStaffManager((prev) => !prev)}
                aria-pressed={showStaffManager}
                className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold border transition cursor-pointer ${
                  showStaffManager
                    ? 'bg-orange-600 text-white border-orange-600 shadow-xs'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                }`}
              >
                <ChefHat className="h-4 w-4" />
                Canteen Staff Menu Manager
              </button>
            )}

            <button
              type="button"
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white shadow-xs hover:bg-red-700 active:bg-red-800 disabled:bg-red-400 transition cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              {isLoggingOut ? 'Signing Out...' : 'Logout'}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-10">
        {isManager && showStaffManager && (
          <StaffMenuManager
            menuItems={menuItems}
            onAddItem={handleAddMenuItem}
            onUpdateItem={handleUpdateMenuItem}
            onDeleteItem={handleDeleteMenuItem}
            onClose={() => setShowStaffManager(false)}
          />
        )}

        <MenuSection
          menuItems={menuItems}
          cart={cart}
          onAddToCart={handleAddToCart}
          onUpdateQty={handleUpdateQty}
          onRemoveItem={handleRemoveFromCart}
          onClearCart={handleClearCart}
        />

        <TableBookingSection slots={tableSlots} onBookSlot={handleBookSlot} />
      </main>
    </div>
  )
}

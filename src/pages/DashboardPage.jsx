import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import { ChefHat, LogOut, UtensilsCrossed } from 'lucide-react'
import MenuSection from '../components/MenuSection'
import TableBookingSection from '../components/TableBookingSection'
import { isAuthorizedManager } from '../config/roles'
import { auth } from '../firebase'
import { handleFoodImageError, PLATED_MEAL_PHOTO } from '../utils/foodDisplay'
import {
  createBookingWithSync,
  createOrderWithSync,
  subscribeAvailableTables,
  subscribeMenuItems,
  updateAvailableTablesWithSync,
  updateMenuItemWithSync,
} from '../utils/firestoreSync'
import {
  loadAvailableTables,
  loadMenuItems,
  loadTableSlots,
} from '../utils/storage'

export default function DashboardPage() {
  const navigate = useNavigate()
  const [user, setUser] = useState(() => auth.currentUser)
  const [menuItems, setMenuItems] = useState(() => loadMenuItems())
  const [tableSlots] = useState(() => loadTableSlots())
  const [availableTables, setAvailableTables] = useState(() => loadAvailableTables())
  const [cart, setCart] = useState({})
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser)
    })
    const unsubscribeMenu = subscribeMenuItems((syncedMenu) => {
      setMenuItems(syncedMenu)
    })
    const unsubscribeTables = subscribeAvailableTables((syncedTables) => {
      setAvailableTables(syncedTables)
    })

    return () => {
      unsubscribeAuth()
      unsubscribeMenu()
      unsubscribeTables()
    }
  }, [])

  const displayName = user?.displayName || user?.email?.split('@')[0] || 'Student'
  const userEmail = user?.email || 'student'
  const userUid = user?.uid || ''
  const isManager = isAuthorizedManager(user?.email)

  const handleAddToCart = (itemId) => {
    const targetItem = menuItems.find((m) => m.id === itemId)
    if (!targetItem || !targetItem.available || targetItem.stock <= 0) return

    setCart((prev) => {
      const currentQty = prev[itemId] || 0
      if (currentQty >= targetItem.stock) return prev
      return {
        ...prev,
        [itemId]: currentQty + 1,
      }
    })
  }

  const handleUpdateQty = (itemId, nextQty) => {
    const targetItem = menuItems.find((m) => m.id === itemId)
    setCart((prev) => {
      if (nextQty <= 0 || !targetItem || targetItem.stock <= 0) {
        const copy = { ...prev }
        delete copy[itemId]
        return copy
      }
      const clampedQty = Math.min(nextQty, targetItem.stock)
      return { ...prev, [itemId]: clampedQty }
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

  const handlePlaceOrder = (orderRecord) => {
    const orderedQuantities = new Map(
      orderRecord.items.map((entry) => [entry.id, entry.qty || 1]),
    )

    const updatedItems = []
    setMenuItems((prev) =>
      prev.map((item) => {
        const orderedQty = orderedQuantities.get(item.id)
        if (!orderedQty) return item
        const nextStock = Math.max(0, (item.stock ?? 0) - orderedQty)
        const updated = {
          ...item,
          stock: nextStock,
          available: nextStock > 0,
        }
        updatedItems.push(updated)
        return updated
      }),
    )

    updatedItems.forEach((item) => {
      void updateMenuItemWithSync(item)
    })

    void createOrderWithSync({
      ...orderRecord,
      studentName: displayName,
      studentEmail: userEmail,
      studentUid: userUid,
    })
  }

  const handleBookSlot = (_slotId, bookingRecord) => {
    const nextCount = Math.max(0, availableTables - 1)
    setAvailableTables(nextCount)
    void updateAvailableTablesWithSync(nextCount)

    if (bookingRecord) {
      void createBookingWithSync({
        ...bookingRecord,
        studentName: displayName,
        studentEmail: userEmail,
        studentUid: userUid,
      })
    }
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
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50">
      <header className="sticky top-0 z-30 bg-gradient-to-r from-orange-600 via-amber-500 to-rose-500 text-white shadow-lg animate-fade-in-down">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-2xl bg-white/20 backdrop-blur-sm border border-white/30 text-white flex items-center justify-center shadow-sm">
              <UtensilsCrossed className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold tracking-tight text-white leading-none">
                CampusBite
              </h1>
              <p className="text-xs text-amber-50 mt-1">
                Welcome, <span className="font-bold text-white">{displayName}</span>
                {userEmail && (
                  <span className="hidden sm:inline text-white/80"> ({userEmail})</span>
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            {isManager && (
              <button
                type="button"
                onClick={() => navigate('/manager')}
                className="inline-flex items-center gap-2 rounded-xl bg-white text-orange-600 hover:bg-amber-50 px-3.5 py-2 text-sm font-bold shadow-md transition-all cursor-pointer"
              >
                <ChefHat className="h-4 w-4" />
                Manager Portal
              </button>
            )}

            <button
              type="button"
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="inline-flex items-center gap-2 rounded-xl bg-white/20 hover:bg-white/30 text-white border border-white/35 backdrop-blur-sm px-4 py-2 text-sm font-semibold shadow-xs disabled:opacity-60 transition-all cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              {isLoggingOut ? 'Signing Out...' : 'Logout'}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-10">
        <section
          aria-label="CampusBite Daily Highlight"
          className="group relative overflow-hidden rounded-3xl shadow-xl shadow-orange-200/70 border border-orange-200/70 h-44 sm:h-52 animate-fade-in-up"
        >
          <img
            src={PLATED_MEAL_PHOTO}
            alt="Freshly prepared CampusBite canteen meals"
            referrerPolicy="no-referrer"
            onError={handleFoodImageError}
            className="absolute inset-0 h-full w-full object-cover animate-hero-zoom group-hover:scale-110 transition-transform duration-700"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-neutral-950/80 via-orange-950/65 to-transparent" />
          <div className="relative h-full flex flex-col justify-center px-6 sm:px-10 max-w-xl text-white">
            <span className="inline-flex self-start items-center px-3 py-1 rounded-full text-xs font-bold bg-amber-400/20 text-amber-200 border border-amber-300/40 backdrop-blur-sm mb-2.5">
              Fresh &amp; Hot Every Break
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Skip the Queue. Savor the Break.
            </h2>
            <p className="mt-1.5 text-xs sm:text-sm text-amber-100/90">
              Pre-order your favorite campus dishes in seconds and reserve a lunch table ahead of the rush.
            </p>
          </div>
        </section>

        <MenuSection
          menuItems={menuItems}
          cart={cart}
          onAddToCart={handleAddToCart}
          onUpdateQty={handleUpdateQty}
          onRemoveItem={handleRemoveFromCart}
          onClearCart={handleClearCart}
          onPlaceOrder={handlePlaceOrder}
        />

        <TableBookingSection
          slots={tableSlots}
          availableTables={availableTables}
          onBookSlot={handleBookSlot}
        />
      </main>
    </div>
  )
}

import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import {
  CalendarClock,
  Check,
  CheckCircle2,
  ChefHat,
  Eye,
  Image as ImageIcon,
  LogOut,
  Pencil,
  PlusCircle,
  ShoppingBag,
  Ticket,
  Trash2,
  UtensilsCrossed,
  X,
} from 'lucide-react'
import { auth } from '../firebase'
import {
  CATEGORY_BADGE_STYLES,
  getFoodImage,
  handleFoodImageError,
  inferIsVeg,
  matchFoodImageByName,
} from '../utils/foodDisplay'
import {
  loadBookings,
  loadMenuItems,
  loadOrders,
  loadTableSlots,
  MENU_CATEGORIES,
  saveBookings,
  saveMenuItems,
  saveOrders,
  saveTableSlots,
} from '../utils/storage'

const ORDER_STATUS_STYLES = {
  Pending: 'bg-amber-100 text-amber-800 border-amber-200',
  'Ready for Pickup': 'bg-emerald-100 text-emerald-800 border-emerald-200',
  Completed: 'bg-slate-100 text-slate-600 border-slate-200',
}

export default function ManagerPortalPage() {
  const navigate = useNavigate()
  const [user, setUser] = useState(() => auth.currentUser)
  const [menuItems, setMenuItems] = useState(() => loadMenuItems())
  const [orders, setOrders] = useState(() => loadOrders())
  const [bookings, setBookings] = useState(() => loadBookings())
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  const [name, setName] = useState('')
  const [price, setPrice] = useState('')
  const [prepTime, setPrepTime] = useState('10')
  const [category, setCategory] = useState(MENU_CATEGORIES[0])
  const [veg, setVeg] = useState(true)
  const [imageUrl, setImageUrl] = useState('')
  const [formError, setFormError] = useState('')

  const [editingId, setEditingId] = useState(null)
  const [editPrice, setEditPrice] = useState('')

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser)
    })
    return () => unsubscribe()
  }, [])

  const displayName = user?.displayName || user?.email?.split('@')[0] || 'Canteen Manager'
  const userEmail = user?.email || ''

  const previewImageUrl = imageUrl.trim() || matchFoodImageByName(name, category)

  const updateAndPersistMenu = (updater) => {
    setMenuItems((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater
      saveMenuItems(next)
      return next
    })
  }

  const handleAddItem = (e) => {
    e.preventDefault()
    setFormError('')

    const trimmedName = name.trim()
    const parsedPrice = Number(price)
    const parsedPrep = Number(prepTime) || 10

    if (!trimmedName) {
      setFormError('Please enter a food item name.')
      return
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setFormError('Please enter a valid price greater than ₹0.')
      return
    }

    const resolvedImage = imageUrl.trim() || matchFoodImageByName(trimmedName, category)

    const newItem = {
      id: `item-${Date.now()}`,
      name: trimmedName,
      price: Math.round(parsedPrice),
      prepTime: Math.max(1, Math.round(parsedPrep)),
      category,
      veg,
      image: resolvedImage,
      available: true,
    }

    updateAndPersistMenu((prev) => [...prev, newItem])
    setName('')
    setPrice('')
    setPrepTime('10')
    setVeg(true)
    setImageUrl('')
  }

  const handleToggleAvailability = (id) => {
    updateAndPersistMenu((prev) =>
      prev.map((item) => (item.id === id ? { ...item, available: !item.available } : item)),
    )
  }

  const handleDeleteItem = (id) => {
    updateAndPersistMenu((prev) => prev.filter((item) => item.id !== id))
  }

  const startEditPrice = (item) => {
    setEditingId(item.id)
    setEditPrice(String(item.price))
  }

  const saveEditPrice = (id) => {
    const parsed = Number(editPrice)
    if (!Number.isFinite(parsed) || parsed <= 0) return
    updateAndPersistMenu((prev) =>
      prev.map((item) => (item.id === id ? { ...item, price: Math.round(parsed) } : item)),
    )
    setEditingId(null)
    setEditPrice('')
  }

  const handleUpdateOrderStatus = (orderId, nextStatus) => {
    setOrders((prev) => {
      const next = prev.map((order) =>
        order.id === orderId ? { ...order, status: nextStatus } : order,
      )
      saveOrders(next)
      return next
    })
  }

  const handleCompleteBooking = (booking) => {
    setBookings((prev) => {
      const next = prev.map((b) =>
        b.id === booking.id ? { ...b, status: 'Completed' } : b,
      )
      saveBookings(next)
      return next
    })

    if (booking.status !== 'Completed' && booking.slotId) {
      const slots = loadTableSlots()
      const updatedSlots = slots.map((slot) =>
        slot.id === booking.slotId && slot.availableTables < slot.totalTables
          ? { ...slot, availableTables: slot.availableTables + 1 }
          : slot,
      )
      saveTableSlots(updatedSlots)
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

  const availableCount = menuItems.filter((item) => item.available).length
  const activeOrdersCount = orders.filter((order) => order.status !== 'Completed').length
  const activeBookingsCount = bookings.filter((b) => b.status !== 'Completed').length

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50">
      <header className="sticky top-0 z-30 bg-gradient-to-r from-orange-600 via-amber-500 to-rose-500 text-white shadow-lg animate-fade-in-down">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-2xl bg-white/20 backdrop-blur-sm border border-white/30 text-white flex items-center justify-center shadow-sm">
              <ChefHat className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-extrabold tracking-tight text-white leading-none">
                  CampusBite Manager Portal
                </h1>
                <span className="hidden sm:inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-white/20 border border-white/30 text-white">
                  Staff Admin
                </span>
              </div>
              <p className="text-xs text-amber-50 mt-1">
                Signed in as <span className="font-bold text-white">{displayName}</span>
                {userEmail && <span className="hidden sm:inline text-white/80"> ({userEmail})</span>}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="inline-flex items-center gap-2 rounded-xl bg-white text-orange-600 hover:bg-amber-50 px-3.5 py-2 text-sm font-bold shadow-md transition-all cursor-pointer"
            >
              <Eye className="h-4 w-4" />
              Preview Student View
            </button>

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

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 animate-fade-in-up">
          <div className="bg-white rounded-2xl border-t-4 border-emerald-500 shadow-lg shadow-orange-100 p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Available Menu Dishes
              </p>
              <p className="text-2xl font-extrabold text-slate-900 mt-1">
                {availableCount} / {menuItems.length}
              </p>
            </div>
            <span className="h-11 w-11 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <UtensilsCrossed className="h-5 w-5" />
            </span>
          </div>

          <div className="bg-white rounded-2xl border-t-4 border-orange-500 shadow-lg shadow-orange-100 p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Active Pre-Orders
              </p>
              <p className="text-2xl font-extrabold text-slate-900 mt-1">{activeOrdersCount}</p>
            </div>
            <span className="h-11 w-11 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center">
              <ShoppingBag className="h-5 w-5" />
            </span>
          </div>

          <div className="bg-white rounded-2xl border-t-4 border-rose-500 shadow-lg shadow-orange-100 p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Active Table Bookings
              </p>
              <p className="text-2xl font-extrabold text-slate-900 mt-1">{activeBookingsCount}</p>
            </div>
            <span className="h-11 w-11 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center">
              <CalendarClock className="h-5 w-5" />
            </span>
          </div>
        </div>

        <section
          aria-labelledby="add-item-heading"
          className="bg-white rounded-2xl border-t-4 border-orange-500 shadow-lg shadow-orange-100 p-5 sm:p-6 space-y-5 animate-fade-in-up"
          style={{ animationDelay: '90ms' }}
        >
          <div className="flex items-center gap-3 pb-3 border-b border-orange-100">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-orange-500 to-rose-500 text-white flex items-center justify-center shadow-md shadow-orange-200">
              <PlusCircle className="h-5 w-5" />
            </div>
            <div>
              <h2 id="add-item-heading" className="text-xl font-bold text-slate-900">
                Add New Food Item
              </h2>
              <p className="text-sm text-slate-600">
                Publish new daily specials with auto-matched or custom food photography
              </p>
            </div>
          </div>

          {formError && (
            <p role="alert" className="text-xs font-semibold text-rose-600">
              {formError}
            </p>
          )}

          <form onSubmit={handleAddItem} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              <div className="lg:col-span-2">
                <label htmlFor="mgr-name" className="block text-xs font-semibold text-slate-700 mb-1">
                  Item Name
                </label>
                <input
                  id="mgr-name"
                  type="text"
                  placeholder="e.g. Paneer Butter Masala, Chicken Burger, Masala Chai"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-orange-200 bg-orange-50/20 px-3 py-2 text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/25 focus:border-orange-500"
                />
              </div>

              <div>
                <label htmlFor="mgr-price" className="block text-xs font-semibold text-slate-700 mb-1">
                  Price (₹)
                </label>
                <input
                  id="mgr-price"
                  type="number"
                  min="1"
                  placeholder="75"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="w-full rounded-xl border border-orange-200 bg-orange-50/20 px-3 py-2 text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/25 focus:border-orange-500"
                />
              </div>

              <div>
                <label htmlFor="mgr-prep" className="block text-xs font-semibold text-slate-700 mb-1">
                  Prep Time (mins)
                </label>
                <input
                  id="mgr-prep"
                  type="number"
                  min="1"
                  value={prepTime}
                  onChange={(e) => setPrepTime(e.target.value)}
                  className="w-full rounded-xl border border-orange-200 bg-orange-50/20 px-3 py-2 text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/25 focus:border-orange-500"
                />
              </div>

              <div>
                <label htmlFor="mgr-category" className="block text-xs font-semibold text-slate-700 mb-1">
                  Category
                </label>
                <select
                  id="mgr-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-xl border border-orange-200 bg-orange-50/20 px-3 py-2 text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/25 focus:border-orange-500"
                >
                  {MENU_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-end">
              <div className="lg:col-span-3">
                <span className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Dietary Tag
                </span>
                <div className="inline-flex rounded-xl border border-orange-200 p-1 bg-orange-50/40">
                  <button
                    type="button"
                    onClick={() => setVeg(true)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                      veg
                        ? 'bg-emerald-500 text-white shadow-xs'
                        : 'text-slate-600 hover:text-emerald-700'
                    }`}
                  >
                    <span className={`h-2 w-2 rounded-full ${veg ? 'bg-white' : 'bg-emerald-600'}`} />
                    Veg
                  </button>
                  <button
                    type="button"
                    onClick={() => setVeg(false)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                      !veg
                        ? 'bg-rose-500 text-white shadow-xs'
                        : 'text-slate-600 hover:text-rose-700'
                    }`}
                  >
                    <span className={`h-2 w-2 rounded-full ${!veg ? 'bg-white' : 'bg-rose-600'}`} />
                    Non-Veg
                  </button>
                </div>
              </div>

              <div className="lg:col-span-6">
                <label htmlFor="mgr-image" className="block text-xs font-semibold text-slate-700 mb-1">
                  Image URL <span className="font-normal text-slate-500">(optional — auto-matched from dish name if blank)</span>
                </label>
                <div className="flex items-center gap-3">
                  <div className="relative flex-1">
                    <ImageIcon className="h-4 w-4 text-orange-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="mgr-image"
                      type="url"
                      placeholder="https://images.unsplash.com/... (leave blank to auto-match)"
                      value={imageUrl}
                      onChange={(e) => setImageUrl(e.target.value)}
                      className="w-full rounded-xl border border-orange-200 bg-orange-50/20 pl-9 pr-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/25 focus:border-orange-500"
                    />
                  </div>
                  <img
                    src={previewImageUrl}
                    alt="Dish preview"
                    onError={handleFoodImageError}
                    className="h-10 w-14 rounded-xl object-cover border border-orange-200 shrink-0 bg-amber-50"
                  />
                </div>
              </div>

              <div className="lg:col-span-3 flex lg:justify-end">
                <button
                  type="submit"
                  className="w-full lg:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-orange-200 transition-all cursor-pointer"
                >
                  <PlusCircle className="h-4 w-4" />
                  Add Food Item
                </button>
              </div>
            </div>
          </form>
        </section>

        <section
          aria-labelledby="manage-menu-heading"
          className="bg-white rounded-2xl border-t-4 border-amber-500 shadow-lg shadow-orange-100 p-5 sm:p-6 space-y-5"
        >
          <div className="flex items-center justify-between pb-3 border-b border-orange-100">
            <div>
              <h2 id="manage-menu-heading" className="text-xl font-bold text-slate-900">
                Daily Menu Availability &amp; Pricing
              </h2>
              <p className="text-sm text-slate-600">
                Toggle items between Available and Sold Out, edit ₹ prices, or delete items
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {menuItems.map((item, index) => {
              const isVeg = inferIsVeg(item)
              const categoryStyle =
                CATEGORY_BADGE_STYLES[item.category] ||
                'bg-amber-100 text-amber-800 border-amber-200'

              return (
                <div
                  key={item.id}
                  style={{ animationDelay: `${Math.min(index, 9) * 60}ms` }}
                  className={`group rounded-2xl border-t-4 flex flex-col justify-between shadow-lg shadow-orange-100 transition-all animate-fade-in-up ${
                    item.available
                      ? 'bg-white border-orange-500 hover:-translate-y-1'
                      : 'bg-rose-50/40 border-rose-300 opacity-80'
                  }`}
                >
                  <div>
                    <div className="relative overflow-hidden rounded-t-2xl bg-amber-50">
                      <img
                        src={getFoodImage(item)}
                        alt={item.name}
                        loading="lazy"
                        onError={handleFoodImageError}
                        className="w-full h-44 object-cover rounded-t-2xl group-hover:scale-105 transition-transform duration-500"
                      />
                      <span
                        className={`absolute top-3 right-3 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border shadow-sm ${
                          item.available
                            ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                            : 'bg-rose-100 text-rose-700 border-rose-200'
                        }`}
                      >
                        {item.available ? 'Available' : 'Sold Out'}
                      </span>
                    </div>

                    <div className="p-4 pb-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold border ${categoryStyle}`}
                        >
                          {item.category}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold border ${
                            isVeg
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-rose-50 text-rose-700 border-rose-200'
                          }`}
                        >
                          <span
                            className={`h-2 w-2 rounded-full ${
                              isVeg ? 'bg-emerald-600' : 'bg-rose-600'
                            }`}
                          />
                          {isVeg ? 'Veg' : 'Non-Veg'}
                        </span>
                      </div>

                      <h3 className="mt-2.5 text-base font-bold text-slate-900 truncate">
                        {item.name}
                      </h3>

                      <div className="mt-2 flex items-center justify-between text-sm">
                        {editingId === item.id ? (
                          <div className="inline-flex items-center gap-1">
                            <span className="text-slate-500">₹</span>
                            <input
                              type="number"
                              min="1"
                              value={editPrice}
                              onChange={(e) => setEditPrice(e.target.value)}
                              aria-label={`Edit price for ${item.name}`}
                              className="w-20 rounded-lg border border-orange-400 px-2 py-1 text-sm focus:outline-none"
                            />
                            <button
                              type="button"
                              onClick={() => saveEditPrice(item.id)}
                              aria-label="Save price"
                              className="p-1 rounded-md bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer"
                            >
                              <Check className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingId(null)}
                              aria-label="Cancel price edit"
                              className="p-1 rounded-md bg-slate-200 text-slate-600 hover:bg-slate-300 cursor-pointer"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-2">
                            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-900 border border-amber-300">
                              ₹{item.price}
                            </span>
                            <button
                              type="button"
                              onClick={() => startEditPrice(item)}
                              aria-label={`Edit price for ${item.name}`}
                              className="text-slate-400 hover:text-orange-600 cursor-pointer"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        )}

                        <span className="text-xs text-slate-500 font-medium">
                          {item.prepTime} mins
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 pt-3 mt-3 border-t border-orange-100 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => handleToggleAvailability(item.id)}
                      className={`px-3 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer ${
                        item.available
                          ? 'bg-emerald-100 text-emerald-800 border-emerald-200 hover:bg-emerald-200'
                          : 'bg-rose-100 text-rose-700 border-rose-200 hover:bg-rose-200'
                      }`}
                    >
                      {item.available ? 'Available' : 'Sold Out'}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteItem(item.id)}
                      aria-label={`Delete ${item.name}`}
                      className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          <section
            aria-labelledby="orders-heading"
            className="bg-white rounded-2xl border-t-4 border-rose-500 shadow-lg shadow-orange-100 p-5 sm:p-6 space-y-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-orange-100">
              <div className="flex items-center gap-2.5">
                <span className="h-9 w-9 rounded-xl bg-gradient-to-br from-orange-500 to-rose-500 text-white flex items-center justify-center shadow-sm">
                  <ShoppingBag className="h-4 w-4" />
                </span>
                <div>
                  <h2 id="orders-heading" className="text-lg font-bold text-slate-900">
                    Incoming Student Pre-Orders
                  </h2>
                  <p className="text-xs text-slate-500">
                    Update token status as dishes are prepared
                  </p>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-900 border border-amber-300">
                {orders.length} total
              </span>
            </div>

            {orders.length === 0 ? (
              <p className="text-sm text-slate-500 py-6 text-center">No student pre-orders yet.</p>
            ) : (
              <div className="space-y-3">
                {orders.map((order) => {
                  const statusStyle =
                    ORDER_STATUS_STYLES[order.status] || ORDER_STATUS_STYLES.Pending
                  return (
                    <div
                      key={order.id}
                      className="rounded-xl border border-orange-100 bg-orange-50/30 p-4 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-extrabold bg-gradient-to-r from-amber-400 to-yellow-300 text-amber-950 border border-amber-400">
                            <Ticket className="h-3.5 w-3.5" />
                            {order.token}
                          </span>
                          <div>
                            <p className="text-sm font-bold text-slate-900">
                              {order.studentName || 'Student'}
                            </p>
                            <p className="text-[11px] text-slate-500">
                              {order.studentEmail} • {order.placedAt}
                            </p>
                          </div>
                        </div>

                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border ${statusStyle}`}
                        >
                          {order.status}
                        </span>
                      </div>

                      <ul className="text-xs text-slate-700 space-y-1 bg-white rounded-lg border border-orange-100 p-2.5">
                        {order.items.map((entry, idx) => (
                          <li key={`${order.id}-${idx}`} className="flex justify-between">
                            <span>
                              {entry.name} × {entry.qty}
                            </span>
                            <span className="font-semibold">₹{entry.price * entry.qty}</span>
                          </li>
                        ))}
                        <li className="pt-1 border-t border-orange-100 flex justify-between font-bold text-slate-900">
                          <span>Total</span>
                          <span>₹{order.totalPrice}</span>
                        </li>
                      </ul>

                      {order.status !== 'Completed' && (
                        <div className="flex flex-wrap gap-2">
                          {order.status !== 'Ready for Pickup' && (
                            <button
                              type="button"
                              onClick={() =>
                                handleUpdateOrderStatus(order.id, 'Ready for Pickup')
                              }
                              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white transition cursor-pointer"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Mark Ready for Pickup
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleUpdateOrderStatus(order.id, 'Completed')}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 px-3 py-1.5 text-xs font-semibold text-white transition cursor-pointer"
                          >
                            <Check className="h-3.5 w-3.5" />
                            Mark Completed
                          </button>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </section>

          <section
            aria-labelledby="bookings-heading"
            className="bg-white rounded-2xl border-t-4 border-amber-500 shadow-lg shadow-orange-100 p-5 sm:p-6 space-y-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-orange-100">
              <div className="flex items-center gap-2.5">
                <span className="h-9 w-9 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 text-white flex items-center justify-center shadow-sm">
                  <CalendarClock className="h-4 w-4" />
                </span>
                <div>
                  <h2 id="bookings-heading" className="text-lg font-bold text-slate-900">
                    Table Slot Bookings
                  </h2>
                  <p className="text-xs text-slate-500">
                    Manage reserved canteen dining tables
                  </p>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-900 border border-amber-300">
                {bookings.length} total
              </span>
            </div>

            {bookings.length === 0 ? (
              <p className="text-sm text-slate-500 py-6 text-center">No table reservations yet.</p>
            ) : (
              <div className="space-y-3">
                {bookings.map((booking) => (
                  <div
                    key={booking.id}
                    className="rounded-xl border border-orange-100 bg-amber-50/30 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-amber-100 text-amber-900 border border-amber-300">
                          {booking.bookingCode}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                            booking.status === 'Completed'
                              ? 'bg-slate-100 text-slate-600 border-slate-200'
                              : 'bg-emerald-100 text-emerald-800 border-emerald-200'
                          }`}
                        >
                          {booking.status}
                        </span>
                      </div>
                      <p className="text-sm font-bold text-slate-900">
                        {booking.slotLabel} • Table #{booking.tableNumber} ({booking.seats} seats)
                      </p>
                      <p className="text-xs text-slate-500">
                        {booking.studentName || 'Student'} ({booking.studentEmail}) • Booked at{' '}
                        {booking.bookedAt}
                      </p>
                    </div>

                    {booking.status !== 'Completed' && (
                      <button
                        type="button"
                        onClick={() => handleCompleteBooking(booking)}
                        className="self-start sm:self-center inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 px-3 py-1.5 text-xs font-semibold text-white transition cursor-pointer shrink-0"
                      >
                        <Check className="h-3.5 w-3.5" />
                        Mark Completed
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  )
}

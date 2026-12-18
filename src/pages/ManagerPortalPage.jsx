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
  IndianRupee,
  Loader2,
  LogOut,
  Minus,
  Package,
  Pencil,
  Plus,
  PlusCircle,
  Receipt,
  ShoppingBag,
  Ticket,
  Trash2,
  Upload,
  UtensilsCrossed,
  X,
} from 'lucide-react'
import { uploadToCloudinary } from '../cloudinary'
import { isAuthorizedManager } from '../config/roles'
import { auth } from '../firebase'
import {
  CATEGORY_BADGE_STYLES,
  getFoodImage,
  handleFoodImageError,
  inferIsVeg,
  matchFoodImageByName,
} from '../utils/foodDisplay'
import {
  addMenuItemWithSync,
  cleanupPreviousDayOrders,
  clearAllOrdersWithSync,
  deleteMenuItemWithSync,
  deleteOrderWithSync,
  getTodayDateString,
  isOrderFromToday,
  mergeSyncedRecords,
  normalizeOrderRecord,
  subscribeAllBookings,
  subscribeAllOrders,
  subscribeAvailableTables,
  subscribeMenuItems,
  updateAvailableTablesWithSync,
  updateBookingStatusWithSync,
  updateMenuItemWithSync,
  updateOrderStatusWithSync,
} from '../utils/firestoreSync'
import {
  loadAvailableTables,
  loadBookings,
  loadMenuItems,
  loadOrders,
  MENU_CATEGORIES,
} from '../utils/storage'

const ORDER_STATUS_STYLES = {
  Preparing: 'bg-amber-100 text-amber-800 border-amber-200',
  Pending: 'bg-amber-100 text-amber-800 border-amber-200',
  'Ready for Pickup': 'bg-emerald-100 text-emerald-800 border-emerald-200',
  Completed: 'bg-slate-100 text-slate-600 border-slate-200',
}

export default function ManagerPortalPage() {
  const navigate = useNavigate()
  const [user, setUser] = useState(() => auth.currentUser)
  const [menuItems, setMenuItems] = useState(() => loadMenuItems())
  const [availableTables, setAvailableTables] = useState(() => loadAvailableTables())
  const [tableInput, setTableInput] = useState(() => String(loadAvailableTables()))
  const [orders, setOrders] = useState(() =>
    mergeSyncedRecords([], loadOrders(), normalizeOrderRecord).filter((order) =>
      isOrderFromToday(order),
    ),
  )
  const [bookings, setBookings] = useState(() => mergeSyncedRecords([], loadBookings()))
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const [isClearingOrders, setIsClearingOrders] = useState(false)

  const [name, setName] = useState('')
  const [price, setPrice] = useState('')
  const [prepTime, setPrepTime] = useState('10')
  const [initialStock, setInitialStock] = useState('15')
  const [category, setCategory] = useState(MENU_CATEGORIES[0])
  const [veg, setVeg] = useState(true)
  const [imageUrl, setImageUrl] = useState('')
  const [selectedFile, setSelectedFile] = useState(null)
  const [localPreviewUrl, setLocalPreviewUrl] = useState('')
  const [isUploadingImage, setIsUploadingImage] = useState(false)
  const [uploadingItemId, setUploadingItemId] = useState(null)
  const [formError, setFormError] = useState('')

  const [editingId, setEditingId] = useState(null)
  const [editPrice, setEditPrice] = useState('')
  const [restockInputs, setRestockInputs] = useState({})

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser)
    })
    const unsubscribeMenu = subscribeMenuItems((syncedMenu) => {
      setMenuItems(syncedMenu)
    })
    const unsubscribeTables = subscribeAvailableTables((syncedTables) => {
      setAvailableTables(syncedTables)
      setTableInput(String(syncedTables))
    })
    const unsubscribeOrders = subscribeAllOrders((syncedOrders) => {
      const todayOrders = syncedOrders.filter((order) => isOrderFromToday(order))
      setOrders(todayOrders)
    })
    void cleanupPreviousDayOrders()
    const unsubscribeBookings = subscribeAllBookings((syncedBookings) => {
      setBookings(syncedBookings)
    })

    return () => {
      unsubscribeAuth()
      unsubscribeMenu()
      unsubscribeTables()
      unsubscribeOrders()
      unsubscribeBookings()
    }
  }, [])

  useEffect(() => {
    return () => {
      if (localPreviewUrl) {
        URL.revokeObjectURL(localPreviewUrl)
      }
    }
  }, [localPreviewUrl])

  const displayName = user?.displayName || user?.email?.split('@')[0] || 'Canteen Manager'
  const userEmail = user?.email || ''
  const isManager = isAuthorizedManager(userEmail)

  const previewImageUrl =
    localPreviewUrl || imageUrl.trim() || matchFoodImageByName(name, category)

  const clearSelectedFile = () => {
    if (localPreviewUrl) {
      URL.revokeObjectURL(localPreviewUrl)
    }
    setSelectedFile(null)
    setLocalPreviewUrl('')
  }

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (localPreviewUrl) {
      URL.revokeObjectURL(localPreviewUrl)
    }
    setSelectedFile(file)
    setLocalPreviewUrl(URL.createObjectURL(file))
    setImageUrl('')
    setFormError('')
    e.target.value = ''
  }

  const handleUpdateItemPhoto = async (item, e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return

    setUploadingItemId(item.id)
    try {
      const secureUrl = await uploadToCloudinary(file)
      const updated = { ...item, image: secureUrl }
      setMenuItems((prev) => prev.map((entry) => (entry.id === item.id ? updated : entry)))
      await updateMenuItemWithSync(updated)
    } catch (error) {
      console.error('Cloudinary photo update failed:', error)
      alert('Photo Upload Error: ' + (error?.message || String(error)))
    } finally {
      setUploadingItemId(null)
    }
  }

  const updateAndPersistTables = (nextValue) => {
    const safeCount = Math.max(0, Math.round(Number(nextValue) || 0))
    setAvailableTables(safeCount)
    setTableInput(String(safeCount))
    void updateAvailableTablesWithSync(safeCount)
  }

  const handleTableFormSubmit = (e) => {
    e.preventDefault()
    if (tableInput.trim() === '') return
    const parsed = Number(tableInput)
    if (!Number.isFinite(parsed) || parsed < 0) return
    updateAndPersistTables(parsed)
  }

  const handleAddItem = async (e) => {
    e.preventDefault()
    setFormError('')

    const trimmedName = name.trim()
    const parsedPrice = Number(price)
    const parsedPrep = Number(prepTime) || 10
    const parsedStock = Math.max(0, Math.round(Number(initialStock) || 0))

    if (!trimmedName) {
      setFormError('Please enter a food item name.')
      return
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setFormError('Please enter a valid price greater than ₹0.')
      return
    }

    let resolvedImage = imageUrl.trim() || matchFoodImageByName(trimmedName, category)

    if (selectedFile) {
      setIsUploadingImage(true)
      try {
        resolvedImage = await uploadToCloudinary(selectedFile)
      } catch (error) {
        setFormError(error?.message || 'Failed to upload image to Cloudinary.')
        return
      } finally {
        setIsUploadingImage(false)
      }
    }

    const newItemInput = {
      name: trimmedName,
      price: Math.round(parsedPrice),
      prepTime: Math.max(1, Math.round(parsedPrep)),
      category,
      veg,
      image: resolvedImage,
      stock: parsedStock,
      available: parsedStock > 0,
    }

    setName('')
    setPrice('')
    setPrepTime('10')
    setInitialStock('15')
    setVeg(true)
    setImageUrl('')
    clearSelectedFile()

    const savedItem = await addMenuItemWithSync(newItemInput)
    setMenuItems((prev) => {
      if (prev.some((item) => item.id === savedItem.id)) return prev
      return [...prev, savedItem]
    })
  }

  const handleToggleAvailability = (id) => {
    const target = menuItems.find((item) => item.id === id)
    if (!target) return
    const nextAvailable = !(target.available && target.stock > 0)
    const updated = {
      ...target,
      available: nextAvailable,
      stock: nextAvailable ? (target.stock > 0 ? target.stock : 10) : 0,
    }
    setMenuItems((prev) => prev.map((item) => (item.id === id ? updated : item)))
    void updateMenuItemWithSync(updated)
  }

  const handleRestockDelta = (id, delta) => {
    const target = menuItems.find((item) => item.id === id)
    if (!target) return
    const nextStock = Math.max(0, (target.stock || 0) + delta)
    const updated = {
      ...target,
      stock: nextStock,
      available: nextStock > 0,
    }
    setMenuItems((prev) => prev.map((item) => (item.id === id ? updated : item)))
    void updateMenuItemWithSync(updated)
  }

  const handleRestockExact = (id) => {
    const raw = restockInputs[id]
    if (raw === undefined || raw.trim() === '') return
    const parsed = Number(raw)
    if (!Number.isFinite(parsed) || parsed < 0) return
    const target = menuItems.find((item) => item.id === id)
    if (!target) return
    const nextStock = Math.round(parsed)
    const updated = {
      ...target,
      stock: nextStock,
      available: nextStock > 0,
    }
    setMenuItems((prev) => prev.map((item) => (item.id === id ? updated : item)))
    void updateMenuItemWithSync(updated)
    setRestockInputs((prev) => ({ ...prev, [id]: '' }))
  }

  const handleDeleteItem = (id) => {
    setMenuItems((prev) => prev.filter((item) => item.id !== id))
    void deleteMenuItemWithSync(id)
  }

  const startEditPrice = (item) => {
    setEditingId(item.id)
    setEditPrice(String(item.price))
  }

  const saveEditPrice = (id) => {
    const parsed = Number(editPrice)
    if (!Number.isFinite(parsed) || parsed <= 0) return
    const target = menuItems.find((item) => item.id === id)
    if (!target) return
    const updated = { ...target, price: Math.round(parsed) }
    setMenuItems((prev) => prev.map((item) => (item.id === id ? updated : item)))
    void updateMenuItemWithSync(updated)
    setEditingId(null)
    setEditPrice('')
  }

  const handleUpdateOrderStatus = async (orderId, nextStatus) => {
    setOrders((prev) =>
      prev.map((order) => (order.id === orderId ? { ...order, status: nextStatus } : order)),
    )
    await updateOrderStatusWithSync(orderId, nextStatus)
  }

  const handleDeleteOrder = async (order) => {
    setOrders((prev) => prev.filter((entry) => entry.id !== order.id))
    await deleteOrderWithSync(order.id, order.tokenNumber || order.token)
  }

  const handleEndDayClearOrders = async () => {
    if (!window.confirm('End the day and delete all current orders?')) {
      return
    }

    setIsClearingOrders(true)
    try {
      await clearAllOrdersWithSync()
      setOrders([])
    } finally {
      setIsClearingOrders(false)
    }
  }

  const handleCompleteBooking = async (booking) => {
    setBookings((prev) =>
      prev.map((b) => (b.id === booking.id ? { ...b, status: 'Completed' } : b)),
    )
    await updateBookingStatusWithSync(booking.id, 'Completed')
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

  const availableCount = menuItems.filter((item) => item.available && item.stock > 0).length
  const activeOrdersCount = orders.filter((order) => order.status !== 'Completed').length
  const activeBookingsCount = bookings.filter((b) => b.status !== 'Completed').length

  const todayDate = getTodayDateString()
  const totalOrdersToday = orders.length
  const totalRevenueCollected = orders.reduce((sum, order) => {
    const orderAmount =
      typeof order.totalPrice === 'number' && Number.isFinite(order.totalPrice)
        ? order.totalPrice
        : (Number(order.price) || 0) * (Number(order.quantity) || 1)
    return sum + orderAmount
  }, 0)
  const formattedTotalRevenue = `₹${totalRevenueCollected.toLocaleString('en-IN')}`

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
        <section
          aria-label="Daily Order Analytics"
          className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch animate-fade-in-up"
        >
          <div className="lg:col-span-4 rounded-2xl bg-gradient-to-br from-orange-500 via-amber-500 to-orange-600 text-white p-5 shadow-xl shadow-orange-200/70 flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-amber-100">
                Total Orders Today
              </p>
              <p className="text-3xl sm:text-4xl font-extrabold mt-1 leading-none">
                {totalOrdersToday}
              </p>
              <p className="text-xs text-amber-100 mt-2 font-medium">
                Active date: {todayDate}
              </p>
            </div>
            <span className="h-14 w-14 rounded-2xl bg-white/20 backdrop-blur-sm border border-white/30 flex items-center justify-center shrink-0">
              <Receipt className="h-7 w-7 text-white" />
            </span>
          </div>

          <div className="lg:col-span-4 rounded-2xl bg-gradient-to-br from-emerald-500 via-teal-500 to-emerald-600 text-white p-5 shadow-xl shadow-emerald-200/70 flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-emerald-100">
                Total Revenue Collected
              </p>
              <p className="text-3xl sm:text-4xl font-extrabold mt-1 leading-none">
                {formattedTotalRevenue}
              </p>
              <p className="text-xs text-emerald-100 mt-2 font-medium">
                Total canteen sales today
              </p>
            </div>
            <span className="h-14 w-14 rounded-2xl bg-white/20 backdrop-blur-sm border border-white/30 flex items-center justify-center shrink-0">
              <IndianRupee className="h-7 w-7 text-white" />
            </span>
          </div>

          {isManager && (
            <div className="lg:col-span-4 rounded-2xl bg-white border-2 border-rose-200 p-5 shadow-lg shadow-rose-100/70 flex flex-col justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-rose-600">
                  End-of-Day Reset
                </p>
                <p className="text-xs text-slate-600 mt-1">
                  Clear today&apos;s completed and pending orders to reset daily counters to 0.
                </p>
              </div>
              <button
                type="button"
                onClick={handleEndDayClearOrders}
                disabled={isClearingOrders}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-700 hover:to-red-700 disabled:opacity-60 disabled:cursor-not-allowed px-4 py-3 text-sm font-bold text-white shadow-md shadow-rose-200 transition-all cursor-pointer"
              >
                {isClearingOrders ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Clearing All Orders...
                  </>
                ) : (
                  <>
                    <Trash2 className="h-4 w-4" />
                    End Day &amp; Clear All Orders
                  </>
                )}
              </button>
            </div>
          )}
        </section>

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

        {isManager && (
          <section
            aria-labelledby="table-capacity-heading"
            className="bg-white rounded-2xl border-t-4 border-emerald-500 shadow-lg shadow-orange-100 p-5 sm:p-6 animate-fade-in-up"
            style={{ animationDelay: '60ms' }}
          >
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="h-11 w-11 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-500 text-white flex items-center justify-center shadow-md shadow-emerald-100">
                  <CalendarClock className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h2 id="table-capacity-heading" className="text-xl font-bold text-slate-900">
                      Available Tables Left
                    </h2>
                    <span
                      className={`inline-flex items-center px-3 py-0.5 rounded-full text-xs font-bold border ${
                        availableTables > 0
                          ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                          : 'bg-rose-100 text-rose-700 border-rose-200'
                      }`}
                    >
                      {availableTables > 0
                        ? `${availableTables} tables open`
                        : 'All Tables Full / Sold Out'}
                    </span>
                  </div>
                  <p className="text-sm text-slate-600 mt-0.5">
                    Manually adjust remaining dining hall tables (auto-decrements on student bookings)
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="inline-flex items-center gap-2 rounded-xl border border-orange-200 bg-orange-50/50 p-1.5">
                  <button
                    type="button"
                    aria-label="Decrease available tables"
                    onClick={() => updateAndPersistTables(availableTables - 1)}
                    disabled={availableTables <= 0}
                    className="h-9 w-9 rounded-lg bg-white border border-orange-200 flex items-center justify-center text-slate-700 hover:bg-orange-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="min-w-12 text-center text-lg font-extrabold text-slate-900">
                    {availableTables}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase available tables"
                    onClick={() => updateAndPersistTables(availableTables + 1)}
                    className="h-9 w-9 rounded-lg bg-white border border-orange-200 flex items-center justify-center text-slate-700 hover:bg-orange-100 cursor-pointer transition"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                <form onSubmit={handleTableFormSubmit} className="inline-flex items-center gap-2">
                  <input
                    type="number"
                    min="0"
                    aria-label="Set available tables count"
                    value={tableInput}
                    onChange={(e) => setTableInput(e.target.value)}
                    className="w-24 rounded-xl border border-orange-200 bg-orange-50/20 px-3 py-2 text-sm font-semibold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/25 focus:border-orange-500"
                  />
                  <button
                    type="submit"
                    className="rounded-xl bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-orange-200 transition-all cursor-pointer"
                  >
                    Update Tables
                  </button>
                </form>
              </div>
            </div>
          </section>
        )}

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
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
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
                <label htmlFor="mgr-stock" className="block text-xs font-semibold text-slate-700 mb-1">
                  Initial Stock
                </label>
                <input
                  id="mgr-stock"
                  type="number"
                  min="0"
                  value={initialStock}
                  onChange={(e) => setInitialStock(e.target.value)}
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
                  Image URL or Upload Photo{' '}
                  <span className="font-normal text-slate-500">
                    (optional — auto-matched from dish name if blank)
                  </span>
                </label>
                <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5">
                  <div className="relative flex-1 min-w-44">
                    <ImageIcon className="h-4 w-4 text-orange-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="mgr-image"
                      type="url"
                      placeholder="https://images.pexels.com/... or upload a photo"
                      value={selectedFile ? `Selected: ${selectedFile.name}` : imageUrl}
                      readOnly={Boolean(selectedFile)}
                      disabled={isUploadingImage}
                      onChange={(e) => {
                        clearSelectedFile()
                        setImageUrl(e.target.value)
                      }}
                      className="w-full rounded-xl border border-orange-200 bg-orange-50/20 pl-9 pr-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/25 focus:border-orange-500 disabled:bg-slate-50"
                    />
                  </div>

                  <label className="inline-flex items-center gap-1.5 rounded-xl border border-orange-300 bg-amber-50 hover:bg-amber-100 px-3 py-2 text-xs font-semibold text-orange-800 transition cursor-pointer shrink-0">
                    <Upload className="h-3.5 w-3.5" />
                    Upload Photo
                    <input
                      type="file"
                      accept="image/*"
                      disabled={isUploadingImage}
                      onChange={handleFileUpload}
                      className="sr-only"
                    />
                  </label>

                  {selectedFile && (
                    <button
                      type="button"
                      disabled={isUploadingImage}
                      onClick={clearSelectedFile}
                      aria-label="Clear selected photo"
                      className="h-9 w-9 rounded-xl border border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100 flex items-center justify-center cursor-pointer shrink-0 disabled:opacity-50"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}

                  <img
                    src={previewImageUrl}
                    alt="Dish preview"
                    referrerPolicy="no-referrer"
                    onError={handleFoodImageError}
                    className="h-10 w-14 rounded-xl object-cover border border-orange-200 shrink-0 bg-amber-50"
                  />
                </div>
              </div>

              <div className="lg:col-span-3 flex lg:justify-end">
                <button
                  type="submit"
                  disabled={isUploadingImage}
                  className="w-full lg:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 disabled:opacity-65 disabled:cursor-not-allowed px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-orange-200 transition-all cursor-pointer"
                >
                  {isUploadingImage ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Uploading image...
                    </>
                  ) : (
                    <>
                      <PlusCircle className="h-4 w-4" />
                      Add Food Item
                    </>
                  )}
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

              const isAvailable = item.available && item.stock > 0
              return (
                <div
                  key={item.id}
                  style={{ animationDelay: `${Math.min(index, 9) * 60}ms` }}
                  className={`group rounded-2xl border-t-4 flex flex-col justify-between shadow-lg shadow-orange-100 transition-all animate-fade-in-up ${
                    isAvailable
                      ? 'bg-white border-orange-500 hover:-translate-y-1'
                      : 'bg-rose-50/40 border-rose-300 opacity-85'
                  }`}
                >
                  <div>
                    <div className="relative overflow-hidden rounded-t-2xl bg-amber-50">
                      <img
                        src={getFoodImage(item)}
                        alt={item.name}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        onError={handleFoodImageError}
                        className="w-full h-44 object-cover rounded-t-2xl group-hover:scale-105 transition-transform duration-500"
                      />
                      {isManager && (
                        <label className="absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white/90 hover:bg-white text-slate-800 border border-orange-200 shadow-sm backdrop-blur-sm transition cursor-pointer">
                          {uploadingItemId === item.id ? (
                            <>
                              <Loader2 className="h-3 w-3 animate-spin text-orange-600" />
                              Uploading...
                            </>
                          ) : (
                            <>
                              <Upload className="h-3 w-3 text-orange-600" />
                              Change Photo
                            </>
                          )}
                          <input
                            type="file"
                            accept="image/*"
                            disabled={uploadingItemId === item.id}
                            onChange={(e) => void handleUpdateItemPhoto(item, e)}
                            className="sr-only"
                          />
                        </label>
                      )}
                      <span
                        className={`absolute top-3 right-3 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border shadow-sm ${
                          isAvailable
                            ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                            : 'bg-rose-100 text-rose-700 border-rose-200'
                        }`}
                      >
                        {isAvailable ? 'Available' : 'Sold Out'}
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

                      <div className="flex items-center justify-between gap-2 mt-2.5">
                        <h3 className="text-base font-bold text-slate-900 truncate">
                          {item.name}
                        </h3>
                        {isManager && (
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold border shrink-0 ${
                              item.stock > 5
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : item.stock > 0
                                  ? 'bg-amber-100 text-amber-800 border-amber-300'
                                  : 'bg-rose-100 text-rose-700 border-rose-200'
                            }`}
                          >
                            <Package className="h-3 w-3" />
                            {item.stock} left
                          </span>
                        )}
                      </div>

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

                  {isManager && (
                    <div className="px-4 pt-3 mt-3 border-t border-orange-100 space-y-2">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span className="text-xs font-semibold text-slate-600">
                          Stock: <span className="font-bold text-slate-900">{item.stock} left</span>
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleRestockDelta(item.id, 5)}
                            className="px-2.5 py-1 rounded-lg text-xs font-bold bg-amber-100 text-amber-900 border border-amber-300 hover:bg-amber-200 transition cursor-pointer"
                          >
                            +5
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRestockDelta(item.id, 10)}
                            className="px-2.5 py-1 rounded-lg text-xs font-bold bg-amber-100 text-amber-900 border border-amber-300 hover:bg-amber-200 transition cursor-pointer"
                          >
                            +10
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          min="0"
                          placeholder="Set qty"
                          aria-label={`Set stock for ${item.name}`}
                          value={restockInputs[item.id] ?? ''}
                          onChange={(e) =>
                            setRestockInputs((prev) => ({
                              ...prev,
                              [item.id]: e.target.value,
                            }))
                          }
                          className="w-full rounded-lg border border-orange-200 bg-orange-50/20 px-2.5 py-1.5 text-xs font-semibold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/25 focus:border-orange-500"
                        />
                        <button
                          type="button"
                          onClick={() => handleRestockExact(item.id)}
                          className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 text-white shadow-xs transition cursor-pointer shrink-0"
                        >
                          Restock
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="p-4 pt-3 mt-3 border-t border-orange-100 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => handleToggleAvailability(item.id)}
                      className={`px-3 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer ${
                        isAvailable
                          ? 'bg-emerald-100 text-emerald-800 border-emerald-200 hover:bg-emerald-200'
                          : 'bg-rose-100 text-rose-700 border-rose-200 hover:bg-rose-200'
                      }`}
                    >
                      {isAvailable ? 'Available' : 'Sold Out'}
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
                    ORDER_STATUS_STYLES[order.status] || ORDER_STATUS_STYLES.Preparing
                  const tokenLabel = order.tokenNumber || order.token
                  return (
                    <div
                      key={order.id}
                      className="rounded-xl border border-orange-100 bg-orange-50/30 p-4 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-extrabold bg-gradient-to-r from-amber-400 to-yellow-300 text-amber-950 border border-amber-400">
                            <Ticket className="h-3.5 w-3.5" />
                            {tokenLabel}
                          </span>
                          <div>
                            <p className="text-sm font-bold text-slate-900">
                              {order.itemName || 'Campus Meal'}{' '}
                              <span className="text-xs font-semibold text-orange-700">
                                (Qty: {order.quantity ?? order.items?.length ?? 1})
                              </span>
                            </p>
                            <p className="text-[11px] text-slate-500">
                              {order.studentEmail || order.studentName || 'Student'}
                              {order.placedAt ? ` • ${order.placedAt}` : ''}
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
                          <span>₹{order.totalPrice ?? order.price}</span>
                        </li>
                      </ul>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <div className="flex flex-wrap gap-2">
                          {order.status !== 'Completed' && (
                            <>
                              {order.status !== 'Ready for Pickup' && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleUpdateOrderStatus(order.id, 'Ready for Pickup')
                                  }
                                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white transition cursor-pointer"
                                >
                                  <CheckCircle2 className="h-3.5 w-3.5" />
                                  Mark Ready
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => handleUpdateOrderStatus(order.id, 'Completed')}
                                className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 px-3 py-1.5 text-xs font-semibold text-white transition cursor-pointer"
                              >
                                <Check className="h-3.5 w-3.5" />
                                Completed
                              </button>
                            </>
                          )}
                        </div>

                        {isManager && (
                          <button
                            type="button"
                            onClick={() => handleDeleteOrder(order)}
                            aria-label={`Delete order ${tokenLabel}`}
                            className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 px-2.5 py-1.5 text-xs font-semibold text-rose-600 transition cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Delete
                          </button>
                        )}
                      </div>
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
                        {booking.slotTime || booking.slotLabel} • Table #{booking.tableNumber} ({booking.seats} seats)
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

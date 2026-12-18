import { useState } from 'react'
import {
  CheckCircle2,
  Clock,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Ticket,
  Trash2,
  Utensils,
} from 'lucide-react'
import {
  CATEGORY_BADGE_STYLES,
  getFoodImage,
  handleFoodImageError,
  inferIsVeg,
} from '../utils/foodDisplay'

function generatePickupToken() {
  const randomNum = Math.floor(100 + Math.random() * 900)
  return `CB-${randomNum}`
}

function buildOrderRecord(cartEntries, totalPrice, maxPrepTime) {
  const token = generatePickupToken()
  const totalQuantity = cartEntries.reduce((sum, entry) => sum + entry.qty, 0)
  const itemSummary = cartEntries.map((entry) => `${entry.name} (${entry.qty})`).join(', ')

  return {
    id: `ord-${Date.now()}`,
    tokenNumber: token,
    token,
    itemName: itemSummary,
    quantity: totalQuantity,
    price: totalPrice,
    items: cartEntries.map(({ id, name, qty, price }) => ({ id, name, qty, price })),
    totalPrice,
    estimatedPrep: maxPrepTime,
    placedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    orderDate: new Date().toLocaleDateString(),
    status: 'Preparing',
  }
}

export default function MenuSection({
  menuItems,
  cart,
  onAddToCart,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onPlaceOrder,
}) {
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [confirmedOrder, setConfirmedOrder] = useState(null)

  const categories = ['All', ...new Set(menuItems.map((item) => item.category))]
  const filteredItems =
    selectedCategory === 'All'
      ? menuItems
      : menuItems.filter((item) => item.category === selectedCategory)

  const cartEntries = Object.entries(cart)
    .map(([itemId, qty]) => {
      const item = menuItems.find((m) => m.id === itemId && m.available && m.stock > 0)
      if (!item) return null
      return { ...item, qty: Math.min(qty, item.stock) }
    })
    .filter(Boolean)

  const totalPrice = cartEntries.reduce((sum, entry) => sum + entry.price * entry.qty, 0)
  const totalCount = cartEntries.reduce((sum, entry) => sum + entry.qty, 0)
  const maxPrepTime = cartEntries.reduce((max, entry) => Math.max(max, entry.prepTime), 0)

  const handlePlaceOrder = () => {
    if (cartEntries.length === 0) return

    const orderRecord = buildOrderRecord(cartEntries, totalPrice, maxPrepTime)
    onPlaceOrder?.(orderRecord)
    setConfirmedOrder(orderRecord)
    onClearCart()
  }

  return (
    <section aria-labelledby="menu-heading" className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-orange-500 to-rose-500 text-white flex items-center justify-center shadow-md shadow-orange-200">
            <Utensils className="h-5 w-5" />
          </div>
          <div>
            <h2 id="menu-heading" className="text-xl font-bold text-slate-900">
              Student Pre-Order Food Menu
            </h2>
            <p className="text-sm text-slate-600 mt-0.5">
              Pick your favorites to skip the lunch counter queue
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-gradient-to-r from-orange-500 to-rose-500 text-white shadow-md shadow-orange-200'
                  : 'bg-white text-slate-700 border border-orange-200 hover:bg-orange-50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-5">
          {filteredItems.length === 0 ? (
            <div className="sm:col-span-2 bg-white rounded-2xl border-t-4 border-orange-500 shadow-lg shadow-orange-100 p-8 text-center text-sm text-slate-500">
              No food items in this category yet.
            </div>
          ) : (
            filteredItems.map((item, index) => {
              const qtyInCart = cart[item.id] || 0
              const isAvailable = item.available && item.stock > 0
              const atLimit = isAvailable && qtyInCart >= item.stock
              const categoryStyle =
                CATEGORY_BADGE_STYLES[item.category] ||
                'bg-amber-100 text-amber-800 border-amber-200'
              const isVeg = inferIsVeg(item)

              return (
                <div
                  key={item.id}
                  style={{ animationDelay: `${Math.min(index, 9) * 65}ms` }}
                  className={`group bg-white rounded-2xl border-t-4 flex flex-col justify-between shadow-lg shadow-orange-100 transition-all animate-fade-in-up ${
                    isAvailable
                      ? 'border-orange-500 hover:-translate-y-1 hover:shadow-xl hover:shadow-orange-100'
                      : 'border-rose-300 opacity-75'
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
                      <span
                        className={`absolute top-3 right-3 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border shadow-sm ${
                          isAvailable
                            ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                            : 'bg-rose-100 text-rose-700 border-rose-200'
                        }`}
                      >
                        {isAvailable ? 'Available' : 'Sold Out'}
                      </span>
                    </div>

                    <div className="p-5 pb-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${categoryStyle}`}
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

                      <h3 className="mt-3 text-lg font-bold text-slate-900 truncate">{item.name}</h3>

                      <div className="mt-1.5 flex items-center gap-2.5 text-sm">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-900 border border-amber-300">
                          ₹{item.price}
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                          <Clock className="h-3.5 w-3.5 text-orange-400" />
                          {item.prepTime} mins
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="p-5 pt-4 mt-4 border-t border-orange-100">
                    {isAvailable ? (
                      <button
                        type="button"
                        disabled={atLimit}
                        onClick={() => onAddToCart(item.id)}
                        className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 disabled:from-slate-300 disabled:to-slate-300 disabled:text-slate-600 disabled:shadow-none disabled:cursor-not-allowed px-3.5 py-2.5 text-sm font-semibold text-white shadow-md shadow-orange-200 transition-all cursor-pointer"
                      >
                        <Plus className="h-4 w-4" />
                        {atLimit
                          ? `Max Limit in Cart (${qtyInCart})`
                          : qtyInCart > 0
                            ? `Add to Order (${qtyInCart} in cart)`
                            : 'Add to Order'}
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled
                        className="w-full rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-sm font-semibold text-rose-500 cursor-not-allowed"
                      >
                        Sold Out
                      </button>
                    )}
                  </div>
                </div>
              )
            })
          )}
        </div>

        <aside
          className="bg-white rounded-2xl border-t-4 border-rose-500 shadow-lg shadow-orange-100 p-5 lg:sticky lg:top-24 space-y-4 animate-fade-in-up"
          style={{ animationDelay: '180ms' }}
        >
          <div className="flex items-center justify-between border-b border-orange-100 pb-3">
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <span className="h-8 w-8 rounded-xl bg-gradient-to-br from-orange-500 to-rose-500 text-white flex items-center justify-center shadow-sm">
                <ShoppingBag className="h-4 w-4" />
              </span>
              Order Summary
            </h3>
            <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-amber-100 text-amber-900 border border-amber-300">
              {totalCount} {totalCount === 1 ? 'item' : 'items'}
            </span>
          </div>

          {confirmedOrder && (
            <div
              role="status"
              className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 space-y-2.5"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Confirmed
                </span>
                <button
                  type="button"
                  onClick={() => setConfirmedOrder(null)}
                  className="text-xs font-semibold text-emerald-700 hover:underline cursor-pointer"
                >
                  Dismiss
                </button>
              </div>
              <div className="rounded-xl bg-white border border-amber-200 px-3 py-2.5 flex items-center justify-between shadow-xs">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                  <Ticket className="h-4 w-4 text-amber-600" />
                  Pickup Token
                </span>
                <span className="px-3 py-1 rounded-full text-sm font-extrabold bg-gradient-to-r from-amber-400 to-yellow-300 text-amber-950 border border-amber-400 tracking-wide">
                  {confirmedOrder.token}
                </span>
              </div>
              <p className="text-xs text-emerald-800 font-medium">
                Total paid: <span className="font-bold">₹{confirmedOrder.totalPrice}</span> • Ready in ~
                {confirmedOrder.estimatedPrep} mins (at {confirmedOrder.placedAt})
              </p>
            </div>
          )}

          {cartEntries.length === 0 ? (
            <div className="py-8 text-center">
              <div className="h-12 w-12 rounded-2xl bg-amber-50 border border-amber-200 text-amber-500 flex items-center justify-center mx-auto mb-3">
                <Sparkles className="h-6 w-6" />
              </div>
              <p className="text-sm font-semibold text-slate-700">Your order tray is empty</p>
              <p className="text-xs text-slate-500 mt-1">
                Tap &ldquo;Add to Order&rdquo; on any delicious dish to begin!
              </p>
            </div>
          ) : (
            <>
              <ul className="divide-y divide-orange-100 max-h-72 overflow-y-auto pr-1">
                {cartEntries.map((entry) => (
                  <li key={entry.id} className="py-3 flex items-center justify-between gap-2">
                    <div className="min-w-0 flex items-center gap-2.5">
                      <img
                        src={getFoodImage(entry)}
                        alt={entry.name}
                        referrerPolicy="no-referrer"
                        onError={handleFoodImageError}
                        className="h-10 w-10 rounded-xl object-cover border border-orange-200 shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900 truncate">{entry.name}</p>
                        <p className="text-xs text-slate-500">
                          ₹{entry.price} × {entry.qty} ={' '}
                          <span className="font-semibold text-amber-800">
                            ₹{entry.price * entry.qty}
                          </span>
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        aria-label={`Decrease quantity of ${entry.name}`}
                        onClick={() => onUpdateQty(entry.id, entry.qty - 1)}
                        className="h-7 w-7 rounded-lg border border-orange-200 flex items-center justify-center text-orange-700 hover:bg-orange-50 cursor-pointer"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-6 text-center text-sm font-bold text-slate-800">
                        {entry.qty}
                      </span>
                      <button
                        type="button"
                        disabled={entry.qty >= entry.stock}
                        aria-label={`Increase quantity of ${entry.name}`}
                        onClick={() => onUpdateQty(entry.id, entry.qty + 1)}
                        className="h-7 w-7 rounded-lg border border-orange-200 flex items-center justify-center text-orange-700 hover:bg-orange-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Remove ${entry.name}`}
                        onClick={() => onRemoveItem(entry.id)}
                        className="h-7 w-7 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="border-t border-orange-100 pt-3 space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>Estimated Prep Time</span>
                  <span className="font-semibold text-slate-700">{maxPrepTime} mins</span>
                </div>
                <div className="flex items-center justify-between text-base font-bold text-slate-900">
                  <span>Total Amount</span>
                  <span className="px-3 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300">
                    ₹{totalPrice}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handlePlaceOrder}
                className="w-full rounded-xl bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-orange-200 transition-all cursor-pointer"
              >
                Pre-Order Now
              </button>
            </>
          )}
        </aside>
      </div>
    </section>
  )
}

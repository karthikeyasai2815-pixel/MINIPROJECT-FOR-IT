import { useState } from 'react'
import {
  CheckCircle2,
  Clock,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Trash2,
  Utensils,
} from 'lucide-react'

export default function MenuSection({ menuItems, cart, onAddToCart, onUpdateQty, onRemoveItem, onClearCart }) {
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [confirmedOrder, setConfirmedOrder] = useState(null)

  const categories = ['All', ...new Set(menuItems.map((item) => item.category))]
  const filteredItems =
    selectedCategory === 'All'
      ? menuItems
      : menuItems.filter((item) => item.category === selectedCategory)

  const cartEntries = Object.entries(cart)
    .map(([itemId, qty]) => {
      const item = menuItems.find((m) => m.id === itemId && m.available)
      return item ? { ...item, qty } : null
    })
    .filter(Boolean)

  const totalPrice = cartEntries.reduce((sum, entry) => sum + entry.price * entry.qty, 0)
  const totalCount = cartEntries.reduce((sum, entry) => sum + entry.qty, 0)
  const maxPrepTime = cartEntries.reduce((max, entry) => Math.max(max, entry.prepTime), 0)

  const handlePlaceOrder = () => {
    if (cartEntries.length === 0) return

    const randomNum = Math.floor(100 + Math.random() * 900)
    const token = `CB-${randomNum}`

    setConfirmedOrder({
      token,
      items: cartEntries,
      totalPrice,
      estimatedPrep: maxPrepTime,
      placedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    })
    onClearCart()
  }

  return (
    <section aria-labelledby="menu-heading" className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 id="menu-heading" className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Utensils className="h-5 w-5 text-orange-600" />
            Student Pre-Order Food Menu
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Select available dishes to skip the lunch counter queue
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-orange-600 text-white shadow-sm'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {filteredItems.length === 0 ? (
            <div className="sm:col-span-2 bg-white rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">
              No food items in this category yet.
            </div>
          ) : (
            filteredItems.map((item) => {
              const qtyInCart = cart[item.id] || 0
              return (
                <div
                  key={item.id}
                  className={`bg-white rounded-2xl border p-5 flex flex-col justify-between transition ${
                    item.available
                      ? 'border-slate-200 hover:border-orange-300 shadow-xs'
                      : 'border-slate-200/70 bg-slate-50/70 opacity-75'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-50 text-amber-800 border border-amber-200/70">
                        {item.category}
                      </span>
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          item.available
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-red-50 text-red-700 border border-red-200'
                        }`}
                      >
                        {item.available ? 'Available' : 'Sold Out'}
                      </span>
                    </div>

                    <h3 className="mt-3 text-lg font-semibold text-slate-900">{item.name}</h3>

                    <div className="mt-2 flex items-center gap-4 text-sm text-slate-500">
                      <span className="text-base font-bold text-slate-900">₹{item.price}</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-slate-400" />
                        {item.prepTime} mins
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100">
                    {item.available ? (
                      <button
                        type="button"
                        onClick={() => onAddToCart(item.id)}
                        className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-orange-600 px-3.5 py-2 text-sm font-semibold text-white hover:bg-orange-700 active:bg-orange-800 transition cursor-pointer"
                      >
                        <Plus className="h-4 w-4" />
                        {qtyInCart > 0 ? `Add to Order (${qtyInCart} in cart)` : 'Add to Order'}
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled
                        className="w-full rounded-xl bg-slate-200 px-3.5 py-2 text-sm font-semibold text-slate-500 cursor-not-allowed"
                      >
                        Currently Sold Out
                      </button>
                    )}
                  </div>
                </div>
              )
            })
          )}
        </div>

        <aside className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 lg:sticky lg:top-24 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
              <ShoppingBag className="h-5 w-5 text-orange-600" />
              Order Summary
            </h3>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-orange-50 text-orange-700">
              {totalCount} {totalCount === 1 ? 'item' : 'items'}
            </span>
          </div>

          {confirmedOrder && (
            <div
              role="status"
              className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-800">
                  <CheckCircle2 className="h-4 w-4" />
                  Pre-Order Confirmed!
                </span>
                <button
                  type="button"
                  onClick={() => setConfirmedOrder(null)}
                  className="text-xs font-medium text-emerald-700 hover:underline cursor-pointer"
                >
                  Dismiss
                </button>
              </div>
              <div className="rounded-lg bg-white border border-emerald-200 px-3 py-2.5 flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Pickup Token
                </span>
                <span className="text-lg font-extrabold text-orange-600 tracking-wide">
                  {confirmedOrder.token}
                </span>
              </div>
              <p className="text-xs text-emerald-800">
                Total paid: <span className="font-semibold">₹{confirmedOrder.totalPrice}</span> • Ready in ~
                {confirmedOrder.estimatedPrep} mins (ordered at {confirmedOrder.placedAt})
              </p>
            </div>
          )}

          {cartEntries.length === 0 ? (
            <div className="py-8 text-center">
              <Sparkles className="h-8 w-8 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-medium text-slate-600">Your order is empty</p>
              <p className="text-xs text-slate-400 mt-1">
                Click &ldquo;Add to Order&rdquo; on any available menu item.
              </p>
            </div>
          ) : (
            <>
              <ul className="divide-y divide-slate-100 max-h-72 overflow-y-auto pr-1">
                {cartEntries.map((entry) => (
                  <li key={entry.id} className="py-3 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900 truncate">{entry.name}</p>
                      <p className="text-xs text-slate-500">
                        ₹{entry.price} × {entry.qty} = ₹{entry.price * entry.qty}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        aria-label={`Decrease quantity of ${entry.name}`}
                        onClick={() => onUpdateQty(entry.id, entry.qty - 1)}
                        className="h-7 w-7 rounded-lg border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-100 cursor-pointer"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-6 text-center text-sm font-semibold text-slate-800">
                        {entry.qty}
                      </span>
                      <button
                        type="button"
                        aria-label={`Increase quantity of ${entry.name}`}
                        onClick={() => onUpdateQty(entry.id, entry.qty + 1)}
                        className="h-7 w-7 rounded-lg border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-100 cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Remove ${entry.name}`}
                        onClick={() => onRemoveItem(entry.id)}
                        className="h-7 w-7 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="border-t border-slate-100 pt-3 space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>Estimated Prep Time</span>
                  <span className="font-medium text-slate-700">{maxPrepTime} mins</span>
                </div>
                <div className="flex items-center justify-between text-base font-bold text-slate-900">
                  <span>Total Amount</span>
                  <span>₹{totalPrice}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={handlePlaceOrder}
                className="w-full rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 active:bg-slate-950 transition cursor-pointer"
              >
                Place Pre-Order
              </button>
            </>
          )}
        </aside>
      </div>
    </section>
  )
}

import { useState } from 'react'
import { Check, ChefHat, Pencil, PlusCircle, Trash2, X } from 'lucide-react'
import { MENU_CATEGORIES } from '../utils/storage'

export default function StaffMenuManager({ menuItems, onAddItem, onUpdateItem, onDeleteItem, onClose }) {
  const [name, setName] = useState('')
  const [price, setPrice] = useState('')
  const [prepTime, setPrepTime] = useState('')
  const [category, setCategory] = useState(MENU_CATEGORIES[0])
  const [formError, setFormError] = useState('')

  const [editingId, setEditingId] = useState(null)
  const [editPrice, setEditPrice] = useState('')

  const handleAdd = (e) => {
    e.preventDefault()
    setFormError('')

    const trimmedName = name.trim()
    const parsedPrice = Number(price)
    const parsedPrep = Number(prepTime)

    if (!trimmedName) {
      setFormError('Please enter an item name.')
      return
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setFormError('Please enter a valid price greater than ₹0.')
      return
    }
    if (!Number.isFinite(parsedPrep) || parsedPrep <= 0) {
      setFormError('Please enter a valid preparation time in minutes.')
      return
    }

    onAddItem({
      name: trimmedName,
      price: Math.round(parsedPrice),
      prepTime: Math.round(parsedPrep),
      category,
    })

    setName('')
    setPrice('')
    setPrepTime('')
  }

  const startEditPrice = (item) => {
    setEditingId(item.id)
    setEditPrice(String(item.price))
  }

  const saveEditPrice = (id) => {
    const parsed = Number(editPrice)
    if (!Number.isFinite(parsed) || parsed <= 0) return
    onUpdateItem(id, { price: Math.round(parsed) })
    setEditingId(null)
    setEditPrice('')
  }

  return (
    <section
      aria-labelledby="staff-manager-heading"
      className="bg-white rounded-2xl border-t-4 border-rose-500 shadow-lg shadow-orange-100 p-5 sm:p-6 space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-orange-100">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-rose-700 bg-rose-100 border border-rose-200 px-3 py-1 rounded-full mb-2">
            <ChefHat className="h-3.5 w-3.5" />
            Staff Mode Active
          </span>
          <h2 id="staff-manager-heading" className="text-xl font-bold text-slate-900">
            Canteen Management Daily Menu Editor
          </h2>
          <p className="text-sm text-slate-600 mt-0.5">
            Add new items, update prices, toggle availability, or delete items. Changes save automatically.
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="self-start inline-flex items-center gap-1.5 rounded-xl border border-orange-200 bg-orange-50/50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-orange-100 transition cursor-pointer"
        >
          <X className="h-3.5 w-3.5" />
          Close Editor
        </button>
      </div>

      <form
        onSubmit={handleAdd}
        className="bg-gradient-to-br from-amber-50/70 to-orange-50/70 rounded-2xl border border-orange-200/80 p-4 space-y-3"
      >
        <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
          <PlusCircle className="h-4 w-4 text-orange-600" />
          Add New Daily Food Item
        </h3>

        {formError && <p className="text-xs font-medium text-rose-600">{formError}</p>}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="lg:col-span-2">
            <label htmlFor="staff-item-name" className="block text-xs font-semibold text-slate-600 mb-1">
              Item Name
            </label>
            <input
              id="staff-item-name"
              type="text"
              placeholder="e.g. Chole Bhature"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-orange-200 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500/25 focus:border-orange-500"
            />
          </div>

          <div>
            <label htmlFor="staff-item-price" className="block text-xs font-semibold text-slate-600 mb-1">
              Price (₹)
            </label>
            <input
              id="staff-item-price"
              type="number"
              min="1"
              placeholder="75"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="w-full rounded-xl border border-orange-200 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500/25 focus:border-orange-500"
            />
          </div>

          <div>
            <label htmlFor="staff-item-prep" className="block text-xs font-semibold text-slate-600 mb-1">
              Prep Time (mins)
            </label>
            <input
              id="staff-item-prep"
              type="number"
              min="1"
              placeholder="10"
              value={prepTime}
              onChange={(e) => setPrepTime(e.target.value)}
              className="w-full rounded-xl border border-orange-200 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500/25 focus:border-orange-500"
            />
          </div>

          <div>
            <label htmlFor="staff-item-category" className="block text-xs font-semibold text-slate-600 mb-1">
              Category
            </label>
            <select
              id="staff-item-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-xl border border-orange-200 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500/25 focus:border-orange-500"
            >
              {MENU_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-orange-200 transition-all cursor-pointer"
          >
            <PlusCircle className="h-4 w-4" />
            Add Menu Item
          </button>
        </div>
      </form>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-orange-100 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <th className="py-3 pr-4">Item</th>
              <th className="py-3 px-3">Category</th>
              <th className="py-3 px-3">Prep Time</th>
              <th className="py-3 px-3">Price (₹)</th>
              <th className="py-3 px-3">Status</th>
              <th className="py-3 pl-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-orange-100/70 text-sm">
            {menuItems.map((item) => (
              <tr key={item.id} className="hover:bg-orange-50/40 transition-colors">
                <td className="py-3 pr-4 font-semibold text-slate-900">{item.name}</td>
                <td className="py-3 px-3">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-800 border border-amber-200">
                    {item.category}
                  </span>
                </td>
                <td className="py-3 px-3 text-slate-600">{item.prepTime} mins</td>
                <td className="py-3 px-3">
                  {editingId === item.id ? (
                    <div className="inline-flex items-center gap-1">
                      <span className="text-slate-500">₹</span>
                      <input
                        type="number"
                        min="1"
                        value={editPrice}
                        onChange={(e) => setEditPrice(e.target.value)}
                        aria-label={`Edit price for ${item.name}`}
                        className="w-20 rounded-md border border-orange-400 px-2 py-1 text-sm focus:outline-none"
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
                </td>
                <td className="py-3 px-3">
                  <button
                    type="button"
                    onClick={() => onUpdateItem(item.id, { available: !item.available })}
                    className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border transition cursor-pointer ${
                      item.available
                        ? 'bg-emerald-100 text-emerald-800 border-emerald-200 hover:bg-emerald-200'
                        : 'bg-rose-100 text-rose-700 border-rose-200 hover:bg-rose-200'
                    }`}
                  >
                    {item.available ? 'Available' : 'Sold Out'}
                  </button>
                </td>
                <td className="py-3 pl-3 text-right">
                  <button
                    type="button"
                    onClick={() => onDeleteItem(item.id)}
                    aria-label={`Delete ${item.name}`}
                    className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

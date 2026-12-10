import { useState } from 'react'
import { CalendarClock, CheckCircle2, Users } from 'lucide-react'

const SLOT_EMOJIS = ['🕛', '🕐', '🕜']

function generateTableBooking(selectedSlot, seatCount) {
  const tableNum = Math.floor(1 + Math.random() * 15)
  const bookingCode = `TBL-${Math.floor(100 + Math.random() * 900)}`
  return {
    id: `bk-${Date.now()}`,
    bookingCode,
    slotId: selectedSlot.id,
    slotTime: selectedSlot.label,
    slotLabel: selectedSlot.label,
    seats: seatCount,
    tableNumber: tableNum,
    bookedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    status: 'Confirmed',
  }
}

export default function TableBookingSection({ slots, availableTables, onBookSlot }) {
  const [selectedSlotId, setSelectedSlotId] = useState(slots[0]?.id || '')
  const [seatCount, setSeatCount] = useState(2)
  const [reservation, setReservation] = useState(null)
  const [error, setError] = useState('')

  const selectedSlot = slots.find((s) => s.id === selectedSlotId)
  const tablesAvailable = availableTables > 0

  const handleBook = () => {
    setError('')
    if (!tablesAvailable) {
      setError('All Tables Full / Sold Out. Please check back later.')
      return
    }
    if (!selectedSlot) {
      setError('Please select a dining time slot.')
      return
    }

    const bookingRecord = generateTableBooking(selectedSlot, seatCount)
    onBookSlot(selectedSlot.id, bookingRecord)
    setReservation(bookingRecord)
  }

  return (
    <section
      aria-labelledby="table-booking-heading"
      className="bg-white rounded-2xl border-t-4 border-amber-500 shadow-lg shadow-orange-100 p-5 sm:p-6 animate-fade-in-up"
      style={{ animationDelay: '220ms' }}
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-orange-100">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 text-white flex items-center justify-center shadow-md shadow-orange-200">
            <CalendarClock className="h-5 w-5" />
          </div>
          <div>
            <h2 id="table-booking-heading" className="text-xl font-bold text-slate-900">
              Table Slot Booking
            </h2>
            <p className="text-sm text-slate-600 mt-0.5">
              Reserve your dining table during peak lunch hours 🪑🍽️
            </p>
          </div>
        </div>

        <span
          className={`self-start sm:self-center inline-flex items-center px-3 py-1 rounded-full text-xs font-bold border ${
            tablesAvailable
              ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
              : 'bg-rose-100 text-rose-700 border-rose-200'
          }`}
        >
          {tablesAvailable ? 'Available' : 'All Tables Full / Sold Out'}
        </span>
      </div>

      <div className="mt-5 grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2 space-y-3">
          <p className="text-sm font-semibold text-slate-700">1. Choose a Dining Time Slot</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {slots.map((slot, index) => {
              const isSelected = slot.id === selectedSlotId
              const isFull = !tablesAvailable
              const slotEmoji = SLOT_EMOJIS[index % SLOT_EMOJIS.length]

              return (
                <button
                  key={slot.id}
                  type="button"
                  disabled={isFull}
                  onClick={() => {
                    setSelectedSlotId(slot.id)
                    setError('')
                  }}
                  style={{ animationDelay: `${260 + index * 80}ms` }}
                  className={`text-left bg-white rounded-2xl border-t-4 p-4 shadow-lg shadow-orange-100 transition-all animate-fade-in-up ${
                    isFull
                      ? 'border-rose-300 opacity-60 cursor-not-allowed'
                      : isSelected
                        ? 'border-orange-500 ring-2 ring-orange-400/50 bg-gradient-to-br from-orange-50/80 to-amber-50/70 hover:-translate-y-1 cursor-pointer'
                        : 'border-amber-400 hover:border-orange-500 hover:-translate-y-1 cursor-pointer'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="h-9 w-9 rounded-xl bg-amber-100 border border-amber-200 flex items-center justify-center text-lg">
                      <span role="img" aria-hidden="true">
                        {slotEmoji}
                      </span>
                    </span>
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                        isFull
                          ? 'bg-rose-100 text-rose-700 border-rose-200'
                          : 'bg-emerald-100 text-emerald-800 border-emerald-200'
                      }`}
                    >
                      {isFull ? 'Sold Out' : 'Available'}
                    </span>
                  </div>
                  <p className="text-sm font-bold text-slate-900">{slot.label}</p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {isFull ? 'All Tables Full / Sold Out' : 'Tap to select slot'}
                  </p>
                </button>
              )
            })}
          </div>
        </div>

        <div className="bg-gradient-to-br from-amber-50/80 to-orange-50/80 rounded-2xl border border-orange-200/80 p-4 space-y-4">
          <div>
            <p className="text-sm font-semibold text-slate-800 flex items-center gap-1.5 mb-2.5">
              <Users className="h-4 w-4 text-orange-500" />
              2. Number of Seats (1–4)
            </p>
            <div className="grid grid-cols-4 gap-2">
              {[1, 2, 3, 4].map((num) => (
                <button
                  key={num}
                  type="button"
                  disabled={!tablesAvailable}
                  onClick={() => setSeatCount(num)}
                  className={`py-2 rounded-xl text-sm font-bold border transition-all ${
                    !tablesAvailable
                      ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                      : seatCount === num
                        ? 'bg-gradient-to-r from-orange-500 to-rose-500 text-white border-transparent shadow-md shadow-orange-200 cursor-pointer'
                        : 'bg-white text-slate-700 border-orange-200 hover:border-orange-400 cursor-pointer'
                  }`}
                >
                  {num}
                </button>
              ))}
            </div>
          </div>

          {!tablesAvailable && (
            <div
              role="status"
              className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs font-bold text-rose-700 text-center"
            >
              All Tables Full / Sold Out
            </div>
          )}

          {error && <p className="text-xs font-medium text-rose-600">{error}</p>}

          <button
            type="button"
            onClick={handleBook}
            disabled={!selectedSlot || !tablesAvailable}
            className="w-full rounded-xl bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 disabled:from-slate-300 disabled:to-slate-300 disabled:text-slate-600 disabled:shadow-none px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-orange-200 disabled:cursor-not-allowed transition-all cursor-pointer"
          >
            {tablesAvailable ? 'Book Slot' : 'All Tables Full / Sold Out'}
          </button>

          {reservation && (
            <div
              role="status"
              className="rounded-xl bg-emerald-50 border border-emerald-200 p-3.5 text-xs text-emerald-900 space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Confirmed
                </span>
                <span className="px-2 py-0.5 rounded-full font-bold bg-amber-100 text-amber-900 border border-amber-300">
                  {reservation.bookingCode}
                </span>
              </div>
              <p>
                Slot: <span className="font-semibold">{reservation.slotLabel}</span>
              </p>
              <p>
                Seats: <span className="font-semibold">{reservation.seats}</span> • Table #
                {reservation.tableNumber}
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

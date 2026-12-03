import { useState } from 'react'
import { CalendarClock, CheckCircle2, Users } from 'lucide-react'

export default function TableBookingSection({ slots, onBookSlot }) {
  const [selectedSlotId, setSelectedSlotId] = useState(slots[0]?.id || '')
  const [seatCount, setSeatCount] = useState(2)
  const [reservation, setReservation] = useState(null)
  const [error, setError] = useState('')

  const selectedSlot = slots.find((s) => s.id === selectedSlotId)

  const handleBook = () => {
    setError('')
    if (!selectedSlot) {
      setError('Please select a dining time slot.')
      return
    }
    if (selectedSlot.availableTables <= 0) {
      setError('No tables left in this slot. Please pick another time.')
      return
    }

    onBookSlot(selectedSlot.id)
    const tableNum = Math.floor(1 + Math.random() * selectedSlot.totalTables)
    const bookingCode = `TBL-${Math.floor(100 + Math.random() * 900)}`
    setReservation({
      bookingCode,
      slotLabel: selectedSlot.label,
      seats: seatCount,
      tableNumber: tableNum,
    })
  }

  return (
    <section aria-labelledby="table-booking-heading" className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-4 border-b border-slate-100">
        <div>
          <h2 id="table-booking-heading" className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <CalendarClock className="h-5 w-5 text-orange-600" />
            Table Slot Booking
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Reserve a dining table during peak lunch hours
          </p>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2 space-y-3">
          <p className="text-sm font-medium text-slate-700">1. Choose a Dining Time Slot</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {slots.map((slot) => {
              const isSelected = slot.id === selectedSlotId
              const isFull = slot.availableTables <= 0
              return (
                <button
                  key={slot.id}
                  type="button"
                  disabled={isFull}
                  onClick={() => {
                    setSelectedSlotId(slot.id)
                    setError('')
                  }}
                  className={`text-left rounded-xl border p-4 transition ${
                    isFull
                      ? 'border-slate-200 bg-slate-50 opacity-60 cursor-not-allowed'
                      : isSelected
                        ? 'border-orange-600 bg-orange-50/70 ring-2 ring-orange-500/20 cursor-pointer'
                        : 'border-slate-200 bg-white hover:border-orange-300 cursor-pointer'
                  }`}
                >
                  <p className="text-sm font-semibold text-slate-900">{slot.label}</p>
                  <p
                    className={`mt-1.5 text-xs font-medium ${
                      isFull
                        ? 'text-red-600'
                        : slot.availableTables <= 3
                          ? 'text-amber-700'
                          : 'text-emerald-700'
                    }`}
                  >
                    {slot.availableTables}/{slot.totalTables} tables free
                  </p>
                </button>
              )
            })}
          </div>
        </div>

        <div className="bg-slate-50 rounded-xl border border-slate-200/80 p-4 space-y-4">
          <div>
            <p className="text-sm font-medium text-slate-700 flex items-center gap-1.5 mb-2">
              <Users className="h-4 w-4 text-slate-500" />
              2. Number of Seats (1–4)
            </p>
            <div className="grid grid-cols-4 gap-2">
              {[1, 2, 3, 4].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setSeatCount(num)}
                  className={`py-2 rounded-lg text-sm font-semibold border transition cursor-pointer ${
                    seatCount === num
                      ? 'bg-orange-600 text-white border-orange-600 shadow-xs'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-orange-300'
                  }`}
                >
                  {num}
                </button>
              ))}
            </div>
          </div>

          {error && <p className="text-xs font-medium text-red-600">{error}</p>}

          <button
            type="button"
            onClick={handleBook}
            disabled={!selectedSlot || selectedSlot.availableTables <= 0}
            className="w-full rounded-xl bg-orange-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-orange-700 active:bg-orange-800 disabled:bg-slate-300 disabled:cursor-not-allowed transition cursor-pointer"
          >
            Book Table Slot
          </button>

          {reservation && (
            <div
              role="status"
              className="rounded-xl bg-emerald-50 border border-emerald-200 p-3.5 text-xs text-emerald-900 space-y-1"
            >
              <p className="font-bold flex items-center gap-1.5 text-emerald-800">
                <CheckCircle2 className="h-4 w-4" />
                Table Reserved ({reservation.bookingCode})
              </p>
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

import { useState } from 'react'
import { Search, Calendar, X, CheckCircle2 } from 'lucide-react'
import { api, fmtMoney, fmtDate, todayISO, priceBreakdown, bookingReference } from '../api'
import RoomCard from './RoomCard'
import Modal from './Modal'
import Invoice from './Invoice'

export default function Book({ toast, onDone }) {
  const [search, setSearch] = useState({
    check_in: todayISO(1),
    check_out: todayISO(2),
    room_type: '',
    capacity: 1,
  })
  const [results, setResults] = useState(null)
  const [selectedRoom, setSelectedRoom] = useState(null)
  const [guest, setGuest] = useState({
    full_name: '',
    email: '',
    phone: '',
    cnic: '',
    address: '',
    num_guests: 1,
  })
  const [searching, setSearching] = useState(false)
  const [booking, setBooking] = useState(false)
  const [confirmedBooking, setConfirmedBooking] = useState(null)

  const nights =
    search.check_in && search.check_out
      ? Math.ceil((new Date(search.check_out) - new Date(search.check_in)) / 86400000)
      : 0

  const breakdown = selectedRoom
    ? priceBreakdown(selectedRoom.price_per_night, nights)
    : null

  const handleSearch = async (e) => {
    e.preventDefault()
    if (new Date(search.check_out) <= new Date(search.check_in)) {
      toast('Check-out must be after check-in', 'error')
      return
    }
    setSearching(true)
    setResults(null)
    setSelectedRoom(null)
    try {
      const params = new URLSearchParams({
        check_in: search.check_in,
        check_out: search.check_out,
      })
      if (search.room_type) params.append('room_type', search.room_type)
      if (search.capacity) params.append('capacity', search.capacity)
      const rooms = await api('/rooms/available/search?' + params)
      setResults(rooms)
    } catch (err) {
      toast(err.message, 'error')
    } finally {
      setSearching(false)
    }
  }

  const handleBook = async (e) => {
    e.preventDefault()
    if (!selectedRoom) return
    setBooking(true)
    try {
      const payload = {
        ...guest,
        cnic: guest.cnic || null,
        address: guest.address || null,
        room_id: selectedRoom.id,
        check_in: search.check_in,
        check_out: search.check_out,
        num_guests: parseInt(guest.num_guests),
      }
      const res = await api('/reservations/book', {
        method: 'POST',
        body: JSON.stringify(payload),
      })
      // Attach room info locally for invoice
      setConfirmedBooking({ ...res, room: selectedRoom, guest: { ...payload } })
      setGuest({ full_name: '', email: '', phone: '', cnic: '', address: '', num_guests: 1 })
    } catch (err) {
      toast(err.message, 'error')
    } finally {
      setBooking(false)
    }
  }

  const resetAll = () => {
    setConfirmedBooking(null)
    setSelectedRoom(null)
    setResults(null)
    onDone()
  }

  return (
    <section className="view">
      <div className="page-header">
        <div>
          <h2 className="page-title">New Reservation</h2>
          <p className="page-subtitle">Search available rooms, select, and confirm.</p>
        </div>
      </div>

      {/* Step 1: Search */}
      <div className="wizard-step">
        <span className="num">1</span>
        Check availability
      </div>

      <div className="form-card">
        <form onSubmit={handleSearch} className="form-grid">
          <div className="form-group">
            <label>Check-in</label>
            <input
              type="date"
              required
              min={todayISO()}
              value={search.check_in}
              onChange={(e) => setSearch({ ...search, check_in: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>Check-out</label>
            <input
              type="date"
              required
              value={search.check_out}
              onChange={(e) => setSearch({ ...search, check_out: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>Room Type</label>
            <select
              value={search.room_type}
              onChange={(e) => setSearch({ ...search, room_type: e.target.value })}
            >
              <option value="">Any type</option>
              <option value="Single">Single</option>
              <option value="Double">Double</option>
              <option value="Deluxe">Deluxe</option>
              <option value="Suite">Suite</option>
            </select>
          </div>
          <div className="form-group">
            <label>Guests</label>
            <input
              type="number"
              min="1"
              max="10"
              value={search.capacity}
              onChange={(e) => setSearch({ ...search, capacity: e.target.value })}
            />
          </div>
          <div className="form-group full-width">
            <button type="submit" className="btn btn-primary" disabled={searching}>
              <Search size={15} />
              {searching ? 'Searching…' : 'Search Rooms'}
            </button>
          </div>
        </form>
      </div>

      {/* Step 2: Results */}
      {results !== null && (
        <>
          <div className="wizard-step">
            <span className="num">2</span>
            Choose your room
          </div>

          {results.length === 0 ? (
            <div className="empty-state">
              No rooms available for these dates. Try different dates or a different room type.
            </div>
          ) : (
            <>
              <div className="search-results-header">
                <span>
                  <strong>{results.length}</strong> room{results.length !== 1 ? 's' : ''} available
                  from {fmtDate(search.check_in)} to {fmtDate(search.check_out)} ({nights} night
                  {nights > 1 ? 's' : ''})
                </span>
              </div>
              <div className="results-grid">
                {results.map((r) => (
                  <RoomCard key={r.id} room={r} onBook={setSelectedRoom} />
                ))}
              </div>
            </>
          )}
        </>
      )}

      {/* Step 3: Guest form */}
      {selectedRoom && (
        <>
          <div className="wizard-step">
            <span className="num">3</span>
            Guest details &amp; confirmation
          </div>

          <div className="form-card">
            <div className="summary-card">
              <div className="summary-head">
                <div>
                  <h4>Room {selectedRoom.room_number} · {selectedRoom.room_type}</h4>
                  <div className="small">
                    <Calendar size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                    {fmtDate(search.check_in)} → {fmtDate(search.check_out)} · {nights} night
                    {nights > 1 ? 's' : ''}
                  </div>
                </div>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => setSelectedRoom(null)}
                >
                  <X size={14} /> Change
                </button>
              </div>

              {breakdown && (
                <>
                  <div className="summary-row">
                    <span>Room rate ({nights} × {fmtMoney(selectedRoom.price_per_night)})</span>
                    <span className="num">{fmtMoney(breakdown.subtotal)}</span>
                  </div>
                  <div className="summary-row">
                    <span>GST (16%)</span>
                    <span className="num">{fmtMoney(breakdown.tax)}</span>
                  </div>
                  <div className="summary-row">
                    <span>Service charge (5%)</span>
                    <span className="num">{fmtMoney(breakdown.service)}</span>
                  </div>
                  <div className="summary-row total">
                    <span>Total payable</span>
                    <span className="num">{fmtMoney(breakdown.total)}</span>
                  </div>
                </>
              )}
            </div>

            <form onSubmit={handleBook} className="form-grid">
              <div className="form-group">
                <label>Full Name *</label>
                <input
                  type="text"
                  required
                  value={guest.full_name}
                  onChange={(e) => setGuest({ ...guest, full_name: e.target.value })}
                  placeholder="e.g. Ahmed Khan"
                />
              </div>
              <div className="form-group">
                <label>Email *</label>
                <input
                  type="email"
                  required
                  value={guest.email}
                  onChange={(e) => setGuest({ ...guest, email: e.target.value })}
                  placeholder="guest@example.com"
                />
              </div>
              <div className="form-group">
                <label>Phone *</label>
                <input
                  type="tel"
                  required
                  value={guest.phone}
                  onChange={(e) => setGuest({ ...guest, phone: e.target.value })}
                  placeholder="0300 1234567"
                />
              </div>
              <div className="form-group">
                <label>CNIC / ID (optional)</label>
                <input
                  type="text"
                  value={guest.cnic}
                  onChange={(e) => setGuest({ ...guest, cnic: e.target.value })}
                  placeholder="35202-1234567-8"
                />
              </div>
              <div className="form-group full-width">
                <label>Address (optional)</label>
                <textarea
                  rows="2"
                  value={guest.address}
                  onChange={(e) => setGuest({ ...guest, address: e.target.value })}
                  placeholder="Street, city, country"
                />
              </div>
              <div className="form-group">
                <label>Number of Guests</label>
                <input
                  type="number"
                  min="1"
                  max={selectedRoom.capacity}
                  required
                  value={guest.num_guests}
                  onChange={(e) => setGuest({ ...guest, num_guests: e.target.value })}
                />
                <div className="hint">Max {selectedRoom.capacity} for this room</div>
              </div>
              <div className="form-group full-width form-row">
                <button type="submit" className="btn btn-primary" disabled={booking}>
                  {booking ? 'Confirming…' : 'Confirm Reservation'}
                </button>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => setSelectedRoom(null)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </>
      )}

      {/* Confirmation modal */}
      {confirmedBooking && (
        <Modal onClose={resetAll} title="Reservation confirmed">
          <div style={{ textAlign: 'center', marginBottom: '1.25rem' }}>
            <div
              style={{
                display: 'inline-flex',
                width: 56,
                height: 56,
                borderRadius: '50%',
                background: 'var(--success-soft)',
                color: 'var(--success)',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '0.75rem',
              }}
            >
              <CheckCircle2 size={28} />
            </div>
            <h4 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.3rem', marginBottom: '0.25rem' }}>
              Thank you, {confirmedBooking.guest.full_name.split(' ')[0]}!
            </h4>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Your booking is confirmed. Reference:{' '}
              <strong style={{ color: 'var(--primary)' }}>
                {bookingReference(confirmedBooking.id)}
              </strong>
            </p>
          </div>

          <Invoice booking={confirmedBooking} />

          <div className="form-row" style={{ justifyContent: 'center', marginTop: '1rem' }}>
            <button className="btn btn-primary" onClick={() => window.print()}>
              Print / Download
            </button>
            <button className="btn btn-ghost" onClick={resetAll}>
              View All Reservations
            </button>
          </div>
        </Modal>
      )}
    </section>
  )
}

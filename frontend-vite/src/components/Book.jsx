import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, Calendar, X, CheckCircle2 } from 'lucide-react'
import { api, fmtMoney, fmtDate, todayISO, priceBreakdown, bookingRef } from '../api'
import RoomCard, { roomName } from './RoomCard'
import Modal from './Modal'
import Invoice from './Invoice'

const LAST_GUEST_KEY = 'hs_last_guest'
const MY_BOOKINGS_KEY = 'hs_my_bookings'

function loadLastGuest() {
  try { return JSON.parse(localStorage.getItem(LAST_GUEST_KEY) || '{}') } catch { return {} }
}

function saveLastGuest(g) {
  try { localStorage.setItem(LAST_GUEST_KEY, JSON.stringify({ full_name: g.full_name, email: g.email, phone: g.phone })) } catch {}
}

function addMyBooking(id) {
  try {
    const list = JSON.parse(localStorage.getItem(MY_BOOKINGS_KEY) || '[]')
    if (!list.includes(id)) list.push(id)
    localStorage.setItem(MY_BOOKINGS_KEY, JSON.stringify(list))
  } catch {}
}

export default function Book({ toast, onDone }) {
  const [search, setSearch] = useState({
    check_in: todayISO(1),
    check_out: todayISO(3),
    room_type: '',
    capacity: 1,
  })
  const [results, setResults] = useState(null)
  const [selected, setSelected] = useState(null)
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
  const [confirmed, setConfirmed] = useState(null)

  // Pre-fill from last guest
  useEffect(() => {
    const last = loadLastGuest()
    if (last.full_name) {
      setGuest((g) => ({ ...g, ...last }))
    }
  }, [])

  const nights = search.check_in && search.check_out
    ? Math.ceil((new Date(search.check_out) - new Date(search.check_in)) / 86400000) : 0

  const breakdown = selected ? priceBreakdown(selected.price_per_night, nights) : null

  const handleSearch = async (e) => {
    e.preventDefault()
    if (new Date(search.check_out) <= new Date(search.check_in)) {
      toast('Check-out must be after check-in', 'error')
      return
    }
    setSearching(true); setResults(null); setSelected(null)
    try {
      const params = new URLSearchParams({ check_in: search.check_in, check_out: search.check_out })
      if (search.room_type) params.append('room_type', search.room_type)
      if (search.capacity) params.append('capacity', search.capacity)
      const rooms = await api('/rooms/available/search?' + params)
      setResults(rooms)
    } catch (err) { toast(err.message, 'error') }
    finally { setSearching(false) }
  }

  const handleBook = async (e) => {
    e.preventDefault()
    if (!selected) return
    setBooking(true)
    try {
      const payload = {
        ...guest,
        cnic: guest.cnic || null,
        address: guest.address || null,
        room_id: selected.id,
        check_in: search.check_in,
        check_out: search.check_out,
        num_guests: parseInt(guest.num_guests),
      }
      const res = await api('/reservations/book', { method: 'POST', body: JSON.stringify(payload) })
      saveLastGuest(payload)
      addMyBooking(res.id)
      setConfirmed({ ...res, room: selected, guest: { ...payload } })
    } catch (err) { toast(err.message, 'error') }
    finally { setBooking(false) }
  }

  const close = () => { setConfirmed(null); onDone() }

  return (
    <section>
      <div className="page-head">
        <div>
          <div className="eyebrow">Reserve Your Stay</div>
          <h1>Book a room</h1>
          <p className="sub">Three simple steps: choose your dates, pick a room, and enter your details. We'll have everything ready when you arrive.</p>
        </div>
      </div>

      <div className="step"><span className="num">1</span><h2>When will you be staying?</h2></div>
      <form onSubmit={handleSearch} className="search-bar">
        <div className="form-group">
          <label>Arrival</label>
          <input type="date" required min={todayISO()} value={search.check_in}
            onChange={(e) => setSearch({ ...search, check_in: e.target.value })} />
        </div>
        <div className="form-group">
          <label>Departure</label>
          <input type="date" required value={search.check_out}
            onChange={(e) => setSearch({ ...search, check_out: e.target.value })} />
        </div>
        <div className="form-group">
          <label>Room type</label>
          <select value={search.room_type} onChange={(e) => setSearch({ ...search, room_type: e.target.value })}>
            <option value="">Any</option>
            <option>Single</option>
            <option>Double</option>
            <option>Deluxe</option>
            <option>Suite</option>
          </select>
        </div>
        <div className="form-group">
          <label>Guests</label>
          <input type="number" min="1" max="6" value={search.capacity}
            onChange={(e) => setSearch({ ...search, capacity: e.target.value })} />
        </div>
        <motion.button type="submit" className="btn btn-primary" disabled={searching}
          whileTap={{ scale: 0.97 }}
          style={{ height: 40 }}>
          <Search size={15} /> {searching ? 'Searching…' : 'Search'}
        </motion.button>
      </form>

      <AnimatePresence mode="wait">
        {results !== null && (
          <motion.div key="results" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <div className="step"><span className="num">2</span><h2>Choose your room</h2>
              <span className="meta">· {results.length} available · {nights} night{nights > 1 ? 's' : ''}</span>
            </div>
            {results.length === 0 ? (
              <div className="empty">No rooms available for these dates. Try different dates or a different room type.</div>
            ) : (
              <div className="room-grid">
                {results.map((r, i) => <RoomCard key={r.id} room={r} onBook={setSelected} index={i} />)}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {selected && (
          <motion.div key="form" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
            <div className="step"><span className="num">3</span><h2>Your details</h2></div>
            <div className="form-card">
              <div className="summary">
                <div className="summary-top">
                  <div>
                    <h4>{roomName(selected)} <span style={{ color: 'var(--text-dim)', fontSize: '0.85rem', fontWeight: 400 }}>· Room {selected.room_number}</span></h4>
                    <div className="dates">
                      <Calendar size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                      {fmtDate(search.check_in)} → {fmtDate(search.check_out)} · {nights} night{nights > 1 ? 's' : ''} · from 3 PM
                    </div>
                  </div>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => setSelected(null)}>
                    <X size={13} /> Change
                  </button>
                </div>
                {breakdown && (
                  <>
                    <div className="sum-row">
                      <span>{nights} × {fmtMoney(selected.price_per_night)}</span>
                      <span className="num">{fmtMoney(breakdown.subtotal)}</span>
                    </div>
                    <div className="sum-row"><span>GST (16%)</span><span className="num">{fmtMoney(breakdown.tax)}</span></div>
                    <div className="sum-row"><span>Service charge (5%)</span><span className="num">{fmtMoney(breakdown.service)}</span></div>
                    <div className="sum-row total"><span>Total</span><span className="num">{fmtMoney(breakdown.total)}</span></div>
                  </>
                )}
              </div>

              <form onSubmit={handleBook} className="form-grid">
                <div className="form-group">
                  <label>Full name</label>
                  <input type="text" required value={guest.full_name} placeholder="e.g. Ahmed Khan"
                    onChange={(e) => setGuest({ ...guest, full_name: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Email</label>
                  <input type="email" required value={guest.email} placeholder="your@email.com"
                    onChange={(e) => setGuest({ ...guest, email: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Phone</label>
                  <input type="tel" required placeholder="0300 1234567" value={guest.phone}
                    onChange={(e) => setGuest({ ...guest, phone: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>CNIC (optional)</label>
                  <input type="text" placeholder="35202-1234567-8" value={guest.cnic}
                    onChange={(e) => setGuest({ ...guest, cnic: e.target.value })} />
                </div>
                <div className="form-group full">
                  <label>Special requests (optional)</label>
                  <textarea rows="2" placeholder="e.g. late check-in, extra pillows, anniversary stay"
                    value={guest.address} onChange={(e) => setGuest({ ...guest, address: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Guests in room</label>
                  <input type="number" min="1" max={selected.capacity} required value={guest.num_guests}
                    onChange={(e) => setGuest({ ...guest, num_guests: e.target.value })} />
                  <div className="hint">Max {selected.capacity}</div>
                </div>
                <div className="form-group full form-row">
                  <motion.button type="submit" className="btn btn-primary btn-lg" disabled={booking}
                    whileTap={{ scale: 0.97 }}>
                    {booking ? 'Confirming…' : 'Confirm reservation'}
                  </motion.button>
                  <button type="button" className="btn btn-ghost" onClick={() => setSelected(null)}>Cancel</button>
                </div>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {confirmed && (
          <Modal onClose={close} title="Reservation confirmed" wide>
            <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
              <motion.div
                className="check-circle"
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 260, damping: 15 }}
              >
                <CheckCircle2 size={36} />
              </motion.div>
              <h3 style={{ fontSize: '1.5rem', color: 'var(--text)', marginBottom: '0.3rem', fontWeight: 700 }}>
                You're all set, {confirmed.guest.full_name.split(' ')[0]}!
              </h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                Confirmation <strong style={{ color: 'var(--brand)' }}>{bookingRef(confirmed.id)}</strong> is on its way to {confirmed.guest.email}.
              </p>
            </div>

            <Invoice booking={confirmed} />

            <div className="form-row" style={{ justifyContent: 'center', marginTop: '1.5rem' }}>
              <button className="btn btn-primary" onClick={() => window.print()}>Print / save</button>
              <button className="btn btn-ghost" onClick={close}>View my bookings</button>
            </div>
          </Modal>
        )}
      </AnimatePresence>
    </section>
  )
}

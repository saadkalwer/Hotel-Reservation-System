import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Calendar, FileText, X, Plus } from 'lucide-react'
import { api, fmtMoney, fmtDate, bookingRef, niceStatus, PHOTOS } from '../api'
import { roomName } from './RoomCard'
import Modal from './Modal'
import Invoice from './Invoice'

const MY_BOOKINGS_KEY = 'hs_my_bookings'
const LAST_GUEST_KEY = 'hs_last_guest'

export default function MyBookings({ toast, onNav }) {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [invoiceFor, setInvoiceFor] = useState(null)

  const load = async () => {
    setLoading(true)
    try {
      // Get IDs from localStorage (bookings made in this browser)
      const myIds = JSON.parse(localStorage.getItem(MY_BOOKINGS_KEY) || '[]')
      // Also get last guest's email to match bookings by email (across sessions)
      const lastGuest = JSON.parse(localStorage.getItem(LAST_GUEST_KEY) || '{}')

      const all = await api('/reservations/')
      const mine = all.filter((r) =>
        myIds.includes(r.id) ||
        (lastGuest.email && r.guest?.email?.toLowerCase() === lastGuest.email.toLowerCase())
      )
      // Sort: most recent first
      mine.sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0))
      setBookings(mine)
    } catch (e) { toast(e.message, 'error') }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  const cancel = async (id) => {
    if (!confirm('Cancel this reservation? This cannot be undone.')) return
    try {
      await api(`/reservations/${id}/cancel`, { method: 'POST' })
      toast('Reservation cancelled', 'success')
      load()
    } catch (e) { toast(e.message, 'error') }
  }

  return (
    <section>
      <div className="page-head">
        <div>
          <div className="eyebrow">Your Reservations</div>
          <h1>My bookings</h1>
          <p className="sub">
            {bookings.length === 0
              ? `Your reservations will appear here once you book.`
              : `${bookings.length} reservation${bookings.length !== 1 ? 's' : ''} found`}
          </p>
        </div>
        <div className="head-actions">
          <motion.button className="btn btn-primary" onClick={() => onNav('book')} whileTap={{ scale: 0.97 }}>
            <Plus size={14} /> New booking
          </motion.button>
        </div>
      </div>

      {loading && (
        <div style={{ display: 'grid', gap: '1.25rem' }}>
          {[1, 2].map((i) => (
            <div key={i} style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', height: 180, overflow: 'hidden' }}>
              <div className="skeleton" style={{ width: '100%', height: '100%', borderRadius: 0 }}></div>
            </div>
          ))}
        </div>
      )}

      {!loading && bookings.length === 0 && (
        <motion.div
          className="empty"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ padding: '4rem 2rem' }}
        >
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🏨</div>
          <strong style={{ fontSize: '1.1rem' }}>No bookings yet</strong>
          <p style={{ marginTop: '0.75rem', fontSize: '0.9rem', maxWidth: 400, margin: '0.75rem auto 0' }}>
            Haven't booked with us yet? Browse our rooms and reserve your first stay — no account needed.
          </p>
          <motion.button
            className="btn btn-primary"
            onClick={() => onNav('book')}
            whileTap={{ scale: 0.97 }}
            style={{ marginTop: '1.5rem' }}
          >
            <Plus size={14} /> Book a room
          </motion.button>
        </motion.div>
      )}

      <div style={{ display: 'grid', gap: '1.25rem' }}>
        {bookings.map((b, i) => (
          <motion.div
            key={b.id}
            className="booking-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="booking-img">
              <img
                src={PHOTOS[b.room?.room_type]}
                alt=""
                onError={(e) => { e.currentTarget.style.display = 'none' }}
              />
            </div>
            <div style={{ padding: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem', gap: '1rem', flexWrap: 'wrap' }}>
                <div>
                  <div className="room-eyebrow" style={{ marginBottom: 4 }}>
                    {bookingRef(b.id)}
                  </div>
                  <h3 style={{ fontSize: '1.25rem', color: 'var(--text)', fontWeight: 700, marginBottom: 6, letterSpacing: '-0.02em' }}>
                    {b.room ? roomName(b.room) : 'Room'}
                  </h3>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <Calendar size={13} />
                    {fmtDate(b.check_in)} → {fmtDate(b.check_out)} · {b.num_guests} guest{b.num_guests > 1 ? 's' : ''}
                  </div>
                </div>
                <span className={`status status-${b.status}`}>{niceStatus(b.status)}</span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--border)', flexWrap: 'wrap', gap: '0.75rem' }}>
                <div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 2, fontWeight: 600 }}>Total paid</div>
                  <div style={{ fontSize: '1.3rem', color: 'var(--brand)', fontWeight: 800, letterSpacing: '-0.02em' }}>
                    {fmtMoney(b.total_amount)}
                  </div>
                </div>
                <div className="row-actions">
                  <motion.button className="btn btn-ghost btn-sm" onClick={() => setInvoiceFor(b)} whileTap={{ scale: 0.95 }}>
                    <FileText size={13} /> Invoice
                  </motion.button>
                  {b.status === 'confirmed' && (
                    <motion.button className="btn btn-danger btn-sm" onClick={() => cancel(b.id)} whileTap={{ scale: 0.95 }}>
                      <X size={13} /> Cancel
                    </motion.button>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {invoiceFor && (
        <Modal onClose={() => setInvoiceFor(null)} title={bookingRef(invoiceFor.id)} wide>
          <Invoice booking={invoiceFor} />
          <div className="form-row" style={{ justifyContent: 'flex-end', marginTop: '1rem' }}>
            <button className="btn btn-primary" onClick={() => window.print()}>Print</button>
          </div>
        </Modal>
      )}
    </section>
  )
}

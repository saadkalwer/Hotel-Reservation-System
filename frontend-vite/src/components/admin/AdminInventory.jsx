import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Database, Trash2, X, Edit } from 'lucide-react'
import { api, fmtMoney } from '../../api'
import Modal from '../Modal'

export default function AdminInventory({ toast }) {
  const [rooms, setRooms] = useState([])
  const [loading, setLoading] = useState(true)
  const [showAdd, setShowAdd] = useState(false)
  const [room, setRoom] = useState(blankRoom())
  const [submitting, setSubmitting] = useState(false)
  const [seeding, setSeeding] = useState(false)

  function blankRoom() {
    return { room_number: '', room_type: 'Single', price_per_night: '', capacity: 2, description: '' }
  }

  const load = async () => {
    setLoading(true)
    try { setRooms(await api('/rooms/')) } catch {}
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  const addRoom = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      await api('/rooms/', {
        method: 'POST',
        body: JSON.stringify({
          ...room,
          price_per_night: parseFloat(room.price_per_night),
          capacity: parseInt(room.capacity),
          description: room.description || null,
          is_available: true,
        }),
      })
      toast(`Room ${room.room_number} added successfully`, 'success')
      setRoom(blankRoom())
      setShowAdd(false)
      load()
    } catch (err) { toast(err.message, 'error') }
    finally { setSubmitting(false) }
  }

  const del = async (id, num) => {
    if (!confirm(`Delete Room ${num}? This cannot be undone.`)) return
    try {
      await api(`/rooms/${id}`, { method: 'DELETE' })
      toast(`Room ${num} deleted`, 'success')
      load()
    } catch (e) { toast(e.message, 'error') }
  }

  const seed = async () => {
    setSeeding(true)
    try {
      const r = await api('/seed', { method: 'POST' })
      toast(r.message, 'success')
      load()
    } catch (e) { toast(e.message, 'error') }
    finally { setSeeding(false) }
  }

  return (
    <section>
      <div className="page-head">
        <div>
          <div className="eyebrow">Inventory</div>
          <h1>Rooms &amp; property</h1>
          <p className="sub">{rooms.length} room{rooms.length !== 1 ? 's' : ''} currently in inventory.</p>
        </div>
        <div className="head-actions">
          {rooms.length === 0 && (
            <motion.button className="btn btn-ghost" onClick={seed} disabled={seeding} whileTap={{ scale: 0.97 }}>
              <Database size={14} /> {seeding ? 'Loading…' : 'Load sample'}
            </motion.button>
          )}
          <motion.button className="btn btn-primary btn-lg" onClick={() => setShowAdd(true)} whileTap={{ scale: 0.97 }}>
            <Plus size={16} /> Add new room
          </motion.button>
        </div>
      </div>

      {/* Rooms table */}
      <div className="table-wrap">
        <div className="table-tools">
          <div style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
            Manage room inventory, pricing and availability.
          </div>
          <div className="row-actions">
            {rooms.length > 0 && (
              <button className="btn btn-ghost btn-sm" onClick={seed} disabled={seeding}>
                <Database size={13} /> {seeding ? 'Loading…' : 'Reset sample data'}
              </button>
            )}
          </div>
        </div>
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Room</th>
                <th>Type</th>
                <th>Capacity</th>
                <th>Rate / night</th>
                <th>Description</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr><td colSpan="6" className="loading">Loading rooms…</td></tr>
              )}
              {!loading && rooms.length === 0 && (
                <tr>
                  <td colSpan="6">
                    <div className="empty" style={{ background: 'transparent', border: 'none' }}>
                      <strong>No rooms yet.</strong>
                      <p style={{ marginTop: 8, fontSize: '0.88rem' }}>
                        Click <strong>Add new room</strong> above to add one manually, or <strong>Load sample</strong> to populate with 8 demo rooms.
                      </p>
                    </div>
                  </td>
                </tr>
              )}
              <AnimatePresence>
                {!loading && rooms.map((r, i) => (
                  <motion.tr
                    key={r.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    transition={{ delay: i * 0.03, duration: 0.3 }}
                  >
                    <td><strong style={{ fontSize: '0.95rem' }}>Room {r.room_number}</strong></td>
                    <td>
                      <span style={{
                        padding: '0.2rem 0.6rem',
                        background: 'var(--brand-tint)',
                        color: 'var(--brand)',
                        borderRadius: 100,
                        fontSize: '0.75rem',
                        fontWeight: 600,
                      }}>{r.room_type}</span>
                    </td>
                    <td>{r.capacity} guest{r.capacity > 1 ? 's' : ''}</td>
                    <td className="amount">{fmtMoney(r.price_per_night)}</td>
                    <td style={{ color: 'var(--text-muted)', fontSize: '0.85rem', maxWidth: 300 }}>
                      {r.description || '—'}
                    </td>
                    <td>
                      <motion.button className="btn btn-danger btn-sm" onClick={() => del(r.id, r.room_number)} whileTap={{ scale: 0.95 }}>
                        <Trash2 size={12} />
                      </motion.button>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Room Modal */}
      <AnimatePresence>
        {showAdd && (
          <Modal onClose={() => setShowAdd(false)} title="Add a new room" wide>
            <form onSubmit={addRoom}>
              <div className="form-grid">
                <div className="form-group">
                  <label>Room number *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 501"
                    value={room.room_number}
                    onChange={(e) => setRoom({ ...room, room_number: e.target.value })}
                    autoFocus
                  />
                  <div className="hint">Unique identifier for this room</div>
                </div>
                <div className="form-group">
                  <label>Type *</label>
                  <select value={room.room_type} onChange={(e) => setRoom({ ...room, room_type: e.target.value })}>
                    <option>Single</option>
                    <option>Double</option>
                    <option>Deluxe</option>
                    <option>Suite</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Rate per night (PKR) *</label>
                  <input
                    type="number"
                    min="0"
                    step="100"
                    required
                    placeholder="e.g. 15000"
                    value={room.price_per_night}
                    onChange={(e) => setRoom({ ...room, price_per_night: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Capacity *</label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    required
                    value={room.capacity}
                    onChange={(e) => setRoom({ ...room, capacity: e.target.value })}
                  />
                  <div className="hint">Max guests allowed</div>
                </div>
                <div className="form-group full">
                  <label>Description (optional)</label>
                  <textarea
                    rows="3"
                    placeholder="e.g. Corner room with view of Mall Road garden, writing desk, complimentary breakfast…"
                    value={room.description}
                    onChange={(e) => setRoom({ ...room, description: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-row" style={{ marginTop: '1.5rem', justifyContent: 'flex-end', paddingTop: '1rem', borderTop: '1px solid var(--border)' }}>
                <button type="button" className="btn btn-ghost" onClick={() => setShowAdd(false)}>
                  <X size={14} /> Cancel
                </button>
                <motion.button
                  type="submit"
                  className="btn btn-primary"
                  disabled={submitting}
                  whileTap={{ scale: 0.97 }}
                >
                  <Plus size={14} />
                  {submitting ? 'Adding…' : 'Add room'}
                </motion.button>
              </div>
            </form>
          </Modal>
        )}
      </AnimatePresence>
    </section>
  )
}

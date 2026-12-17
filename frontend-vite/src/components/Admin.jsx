import { useEffect, useState } from 'react'
import { Plus, Database, Trash2 } from 'lucide-react'
import { api, fmtMoney } from '../api'

export default function Admin({ toast }) {
  const [rooms, setRooms] = useState([])
  const [room, setRoom] = useState({
    room_number: '',
    room_type: 'Single',
    price_per_night: '',
    capacity: 2,
    description: '',
  })
  const [submitting, setSubmitting] = useState(false)
  const [seeding, setSeeding] = useState(false)

  const loadRooms = async () => {
    try {
      const data = await api('/rooms/')
      setRooms(data)
    } catch (e) {
      /* ignore */
    }
  }

  useEffect(() => {
    loadRooms()
  }, [])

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
      toast('Room added successfully', 'success')
      setRoom({
        room_number: '',
        room_type: 'Single',
        price_per_night: '',
        capacity: 2,
        description: '',
      })
      loadRooms()
    } catch (err) {
      toast(err.message, 'error')
    } finally {
      setSubmitting(false)
    }
  }

  const deleteRoom = async (id, num) => {
    if (!confirm(`Delete Room ${num}? This cannot be undone.`)) return
    try {
      await api(`/rooms/${id}`, { method: 'DELETE' })
      toast('Room deleted', 'success')
      loadRooms()
    } catch (e) {
      toast(e.message, 'error')
    }
  }

  const seed = async () => {
    setSeeding(true)
    try {
      const res = await api('/seed', { method: 'POST' })
      toast(res.message, 'success')
      loadRooms()
    } catch (e) {
      toast(e.message, 'error')
    } finally {
      setSeeding(false)
    }
  }

  return (
    <section className="view">
      <div className="page-header">
        <div>
          <h2 className="page-title">Admin</h2>
          <p className="page-subtitle">Manage inventory and system data.</p>
        </div>
      </div>

      <div className="two-col">
        <div className="panel">
          <div className="panel-head">
            <h3>Add a new room</h3>
          </div>
          <div className="panel-body">
            <form onSubmit={addRoom} className="form-grid">
              <div className="form-group">
                <label>Room Number</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 501"
                  value={room.room_number}
                  onChange={(e) => setRoom({ ...room, room_number: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Room Type</label>
                <select
                  required
                  value={room.room_type}
                  onChange={(e) => setRoom({ ...room, room_type: e.target.value })}
                >
                  <option value="Single">Single</option>
                  <option value="Double">Double</option>
                  <option value="Deluxe">Deluxe</option>
                  <option value="Suite">Suite</option>
                </select>
              </div>
              <div className="form-group">
                <label>Price per Night (PKR)</label>
                <input
                  type="number"
                  min="0"
                  step="100"
                  required
                  placeholder="7500"
                  value={room.price_per_night}
                  onChange={(e) => setRoom({ ...room, price_per_night: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Capacity</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={room.capacity}
                  onChange={(e) => setRoom({ ...room, capacity: e.target.value })}
                />
              </div>
              <div className="form-group full-width">
                <label>Description (optional)</label>
                <textarea
                  rows="2"
                  placeholder="Brief description of this room's features…"
                  value={room.description}
                  onChange={(e) => setRoom({ ...room, description: e.target.value })}
                />
              </div>
              <div className="form-group full-width">
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  <Plus size={15} />
                  {submitting ? 'Adding…' : 'Add Room'}
                </button>
              </div>
            </form>
          </div>
        </div>

        <div className="panel">
          <div className="panel-head">
            <h3>Quick setup</h3>
          </div>
          <div className="panel-body">
            <p
              style={{
                color: 'var(--text-muted)',
                fontSize: '0.88rem',
                marginBottom: '1rem',
                lineHeight: 1.5,
              }}
            >
              Populate the system with 8 pre-configured rooms across all categories for testing.
            </p>
            <button
              className="btn btn-secondary"
              onClick={seed}
              disabled={seeding}
              style={{ width: '100%', justifyContent: 'center' }}
            >
              <Database size={15} />
              {seeding ? 'Loading…' : 'Load Sample Rooms'}
            </button>
          </div>
        </div>
      </div>

      <div className="panel">
        <div className="panel-head">
          <h3>All Rooms ({rooms.length})</h3>
        </div>
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Room #</th>
                <th>Type</th>
                <th>Capacity</th>
                <th>Price / Night</th>
                <th>Description</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {rooms.length === 0 && (
                <tr>
                  <td colSpan="6">
                    <div
                      className="empty-state"
                      style={{ background: 'transparent', border: 'none' }}
                    >
                      No rooms yet.
                    </div>
                  </td>
                </tr>
              )}
              {rooms.map((r) => (
                <tr key={r.id}>
                  <td><strong>{r.room_number}</strong></td>
                  <td>{r.room_type}</td>
                  <td>{r.capacity}</td>
                  <td className="cell-amount">{fmtMoney(r.price_per_night)}</td>
                  <td
                    style={{
                      color: 'var(--text-muted)',
                      fontSize: '0.85rem',
                      maxWidth: '260px',
                    }}
                  >
                    {r.description || '—'}
                  </td>
                  <td>
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => deleteRoom(r.id, r.room_number)}
                    >
                      <Trash2 size={13} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  )
}

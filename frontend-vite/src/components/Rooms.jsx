import { useEffect, useState } from 'react'
import { api } from '../api'
import RoomCard from './RoomCard'

export default function Rooms({ onNavigate }) {
  const [rooms, setRooms] = useState([])
  const [filter, setFilter] = useState('')
  const [sort, setSort] = useState('price-asc')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    api('/rooms/')
      .then((data) => {
        setRooms(data)
        setLoading(false)
      })
      .catch((e) => {
        setError(e.message)
        setLoading(false)
      })
  }, [])

  let visible = filter ? rooms.filter((r) => r.room_type === filter) : [...rooms]
  if (sort === 'price-asc') visible.sort((a, b) => a.price_per_night - b.price_per_night)
  else if (sort === 'price-desc') visible.sort((a, b) => b.price_per_night - a.price_per_night)
  else if (sort === 'capacity') visible.sort((a, b) => b.capacity - a.capacity)

  return (
    <section className="view">
      <div className="page-header">
        <div>
          <h2 className="page-title">Our Rooms</h2>
          <p className="page-subtitle">
            Browse all {rooms.length} room{rooms.length !== 1 ? 's' : ''} across our property
          </p>
        </div>
        <div className="header-actions">
          <select
            className="form-group"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            style={{ padding: '0.55rem 0.75rem', border: '1px solid var(--border-strong)', borderRadius: '6px', fontSize: '0.88rem' }}
          >
            <option value="">All Types</option>
            <option value="Single">Single</option>
            <option value="Double">Double</option>
            <option value="Deluxe">Deluxe</option>
            <option value="Suite">Suite</option>
          </select>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            style={{ padding: '0.55rem 0.75rem', border: '1px solid var(--border-strong)', borderRadius: '6px', fontSize: '0.88rem' }}
          >
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="capacity">Capacity</option>
          </select>
        </div>
      </div>

      {loading && (
        <div className="rooms-grid">
          {[1, 2, 3].map((i) => (
            <div key={i} className="skeleton-card" style={{ padding: 0, overflow: 'hidden' }}>
              <div className="skeleton" style={{ height: '180px', borderRadius: 0 }}></div>
              <div style={{ padding: '1.1rem 1.25rem' }}>
                <div className="skeleton skeleton-line" style={{ width: '40%' }}></div>
                <div className="skeleton skeleton-line" style={{ width: '80%' }}></div>
                <div className="skeleton skeleton-line" style={{ width: '60%', marginTop: '16px' }}></div>
              </div>
            </div>
          ))}
        </div>
      )}

      {error && <div className="empty-state">Error: {error}</div>}

      {!loading && !error && visible.length === 0 && rooms.length === 0 && (
        <div className="empty-state">
          No rooms yet. Go to <strong>Admin</strong> and click "Load Sample Rooms" to get started,
          or add a new room manually.
        </div>
      )}

      {!loading && !error && visible.length === 0 && rooms.length > 0 && (
        <div className="empty-state">
          No rooms match your filter. <strong onClick={() => setFilter('')} style={{ cursor: 'pointer' }}>Clear filter</strong>
        </div>
      )}

      <div className="rooms-grid">
        {visible.map((r) => (
          <RoomCard
            key={r.id}
            room={r}
            onBook={onNavigate ? () => onNavigate('book') : undefined}
          />
        ))}
      </div>
    </section>
  )
}

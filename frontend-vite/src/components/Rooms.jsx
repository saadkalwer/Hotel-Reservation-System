import { useEffect, useState } from 'react'
import { api } from '../api'
import RoomCard from './RoomCard'

export default function Rooms({ onNav }) {
  const [rooms, setRooms] = useState([])
  const [filter, setFilter] = useState('')
  const [sort, setSort] = useState('price-asc')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    api('/rooms/')
      .then((data) => { setRooms(data); setLoading(false) })
      .catch((e) => { setError(e.message); setLoading(false) })
  }, [])

  let visible = filter ? rooms.filter((r) => r.room_type === filter) : [...rooms]
  if (sort === 'price-asc') visible.sort((a, b) => a.price_per_night - b.price_per_night)
  else if (sort === 'price-desc') visible.sort((a, b) => b.price_per_night - a.price_per_night)
  else if (sort === 'capacity') visible.sort((a, b) => b.capacity - a.capacity)

  return (
    <section>
      <div className="page-head">
        <div>
          <div className="eyebrow">Our Collection</div>
          <h1>Rooms & suites</h1>
          <p className="sub">
            {rooms.length} individually-styled room{rooms.length !== 1 ? 's' : ''} across four floors.
            Every stay includes breakfast at The Verandah.
          </p>
        </div>
        <div className="head-actions">
          <select className="filter-select" value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="">All types</option>
            <option value="Single">Single</option>
            <option value="Double">Double</option>
            <option value="Deluxe">Deluxe</option>
            <option value="Suite">Suite</option>
          </select>
          <select className="filter-select" value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
            <option value="capacity">Capacity</option>
          </select>
        </div>
      </div>

      {loading && (
        <div className="room-grid">
          {[1, 2, 3].map((i) => (
            <div key={i} style={{ background: 'var(--surface)', borderRadius: 'var(--radius)', overflow: 'hidden', border: '1px solid var(--border)' }}>
              <div className="skeleton" style={{ height: 220, borderRadius: 0 }}></div>
              <div style={{ padding: '1.25rem' }}>
                <div className="skeleton sk-line" style={{ width: '40%' }}></div>
                <div className="skeleton sk-line" style={{ width: '80%' }}></div>
                <div className="skeleton sk-line" style={{ width: '60%' }}></div>
              </div>
            </div>
          ))}
        </div>
      )}

      {error && <div className="empty">Error: {error}</div>}

      {!loading && !error && visible.length === 0 && rooms.length === 0 && (
        <div className="empty">
          <strong>No rooms yet.</strong> Go to <span onClick={() => onNav('admin-inventory')} style={{ color: 'var(--brand)', cursor: 'pointer', textDecoration: 'underline' }}>Admin → Rooms</span> and load sample rooms.
        </div>
      )}

      {!loading && !error && visible.length === 0 && rooms.length > 0 && (
        <div className="empty">
          No rooms match your filter. <strong style={{ cursor: 'pointer', textDecoration: 'underline' }} onClick={() => setFilter('')}>Clear filter</strong>
        </div>
      )}

      <div className="room-grid">
        {visible.map((r, i) => (
          <RoomCard key={r.id} room={r} index={i} onBook={() => onNav('book')} />
        ))}
      </div>
    </section>
  )
}

import { useEffect, useState } from 'react'
import {
  BedDouble,
  CheckCircle2,
  CalendarClock,
  Users,
  TrendingUp,
  Wallet,
  ArrowRight,
} from 'lucide-react'
import { api, fmtMoney, fmtDate, bookingReference } from '../api'

export default function Dashboard({ onNavigate }) {
  const [stats, setStats] = useState(null)
  const [recent, setRecent] = useState([])
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([api('/dashboard/stats'), api('/reservations/')])
      .then(([s, r]) => {
        setStats(s)
        setRecent(r.slice(0, 5))
        setLoading(false)
      })
      .catch((e) => {
        setError(e.message)
        setLoading(false)
      })
  }, [])

  // Group bookings by room type for the chart
  const byType = recent.reduce((acc, r) => {
    const t = r.room?.room_type || 'Other'
    acc[t] = (acc[t] || 0) + 1
    return acc
  }, {})
  const chartData = ['Single', 'Double', 'Deluxe', 'Suite'].map((t) => ({
    type: t,
    count: byType[t] || 0,
  }))
  const maxCount = Math.max(1, ...chartData.map((d) => d.count))

  return (
    <section className="view">
      <div className="hero">
        <div className="hero-decor"></div>
        <div className="hero-decor-2"></div>
        <div className="hero-content">
          <span className="hero-eyebrow">Hotel Management</span>
          <h1>Good day — here's what's happening at the hotel.</h1>
          <p>
            Keep an eye on occupancy, revenue and active reservations. Create new
            bookings in seconds and manage check-ins from a single dashboard.
          </p>
          <div style={{ marginTop: '1.25rem', display: 'flex', gap: '0.6rem' }}>
            <button className="btn btn-primary" onClick={() => onNavigate('book')}>
              <CalendarClock size={16} /> New Booking
            </button>
            <button className="btn btn-secondary" onClick={() => onNavigate('rooms')}>
              View Rooms
            </button>
          </div>
        </div>
      </div>

      {error && <div className="empty-state">Could not load data: {error}</div>}

      {loading && !error ? (
        <div className="stats-grid">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="skeleton-card">
              <div className="skeleton skeleton-line" style={{ width: '50%' }}></div>
              <div className="skeleton skeleton-line" style={{ width: '70%', height: '28px', marginTop: '12px' }}></div>
            </div>
          ))}
        </div>
      ) : (
        stats && (
          <div className="stats-grid">
            <Stat label="Total Rooms" value={stats.total_rooms} icon={<BedDouble size={18} />} />
            <Stat label="Available Now" value={stats.available_rooms} icon={<CheckCircle2 size={18} />} />
            <Stat label="Active Bookings" value={stats.active_reservations} icon={<CalendarClock size={18} />} />
            <Stat label="Guests on File" value={stats.total_guests} icon={<Users size={18} />} />
            <Stat
              label="Occupancy"
              value={`${stats.occupancy_rate}%`}
              icon={<TrendingUp size={18} />}
            />
            <Stat
              label="Lifetime Revenue"
              value={fmtMoney(stats.total_revenue)}
              icon={<Wallet size={18} />}
            />
          </div>
        )
      )}

      <div className="two-col">
        <div className="panel">
          <div className="panel-head">
            <h3>Bookings by Room Type</h3>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>
              from recent reservations
            </span>
          </div>
          <div className="panel-body">
            {recent.length === 0 ? (
              <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem', padding: '1rem 0' }}>
                No reservations yet. Create one to see activity here.
              </div>
            ) : (
              <div className="bar-chart">
                {chartData.map(({ type, count }) => (
                  <div key={type} className="bar-col">
                    <div className="bar" style={{ height: `${(count / maxCount) * 100}%` }}>
                      {count > 0 && <span className="bar-value">{count}</span>}
                    </div>
                    <div className="bar-label">{type}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="panel">
          <div className="panel-head">
            <h3>Recent Bookings</h3>
            <button
              className="btn btn-ghost btn-sm"
              onClick={() => onNavigate('reservations')}
            >
              View all <ArrowRight size={14} />
            </button>
          </div>
          <div className="panel-body p0">
            {recent.length === 0 ? (
              <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem', padding: '1.25rem' }}>
                No reservations yet.
              </div>
            ) : (
              <div className="recent-list">
                {recent.map((r) => (
                  <div key={r.id} className="recent-item">
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div className="who">{r.guest?.full_name || 'Unknown Guest'}</div>
                      <div className="what">
                        {bookingReference(r.id)} · Room {r.room?.room_number} ·{' '}
                        {fmtDate(r.check_in)}
                      </div>
                    </div>
                    <div className="amount">{fmtMoney(r.total_amount)}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

function Stat({ label, value, icon }) {
  return (
    <div className="stat-card">
      <div className="stat-head">
        <span className="label">{label}</span>
        <div className="stat-icon">{icon}</div>
      </div>
      <div className="value">{value}</div>
    </div>
  )
}

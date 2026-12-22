import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import {
  BedDouble, CheckCircle2, CalendarClock, Users, TrendingUp, Wallet,
  ArrowRight, Settings, ListChecks,
} from 'lucide-react'
import { api, fmtMoney, fmtDate, bookingRef } from '../../api'

const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.06 } } }
const item = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: { duration: 0.4 } } }

export default function AdminDashboard({ onNav }) {
  const [stats, setStats] = useState(null)
  const [recent, setRecent] = useState([])
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([api('/dashboard/stats'), api('/reservations/')])
      .then(([s, r]) => { setStats(s); setRecent(r.slice(0, 6)); setLoading(false) })
      .catch((e) => { setError(e.message); setLoading(false) })
  }, [])

  const byType = recent.reduce((acc, r) => {
    const t = r.room?.room_type || 'Other'
    acc[t] = (acc[t] || 0) + 1
    return acc
  }, {})
  const chartData = ['Single', 'Double', 'Deluxe', 'Suite'].map((t) => ({ type: t, count: byType[t] || 0 }))
  const maxCount = Math.max(1, ...chartData.map((d) => d.count))

  return (
    <section>
      <div className="page-head">
        <div>
          <div className="eyebrow">Admin · {fmtDate(new Date())}</div>
          <h1>Operations overview</h1>
          <p className="sub">Live stats and recent activity across the property.</p>
        </div>
        <div className="head-actions">
          <motion.button className="btn btn-ghost" onClick={() => onNav('admin-reservations')} whileTap={{ scale: 0.97 }}>
            <ListChecks size={14} /> Reservations
          </motion.button>
          <motion.button className="btn btn-ghost" onClick={() => onNav('admin-guests')} whileTap={{ scale: 0.97 }}>
            <Users size={14} /> Guests
          </motion.button>
          <motion.button className="btn btn-outline" onClick={() => onNav('admin-inventory')} whileTap={{ scale: 0.97 }}>
            <Settings size={14} /> Manage rooms
          </motion.button>
        </div>
      </div>

      {error && <div className="empty">Could not load data: {error}</div>}

      {loading && !error ? (
        <div className="stats">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="stat">
              <div className="skeleton sk-line" style={{ width: '50%' }}></div>
              <div className="skeleton sk-line" style={{ width: '70%', height: 28, marginTop: 12 }}></div>
            </div>
          ))}
        </div>
      ) : stats && (
        <motion.div className="stats" variants={container} initial="hidden" animate="show">
          <Stat label="Total Rooms" value={stats.total_rooms} icon={<BedDouble size={16} />} />
          <Stat label="Available" value={stats.available_rooms} icon={<CheckCircle2 size={16} />} trend="Ready for guests" />
          <Stat label="Active bookings" value={stats.active_reservations} icon={<CalendarClock size={16} />} trend="Next 7 days" />
          <Stat label="Guests on file" value={stats.total_guests} icon={<Users size={16} />} />
          <Stat label="Occupancy" value={`${Math.round(stats.occupancy_rate)}%`} icon={<TrendingUp size={16} />} />
          <Stat label="Revenue" value={fmtMoney(stats.total_revenue).replace('PKR ', '₨')} icon={<Wallet size={16} />} trend="All time" />
        </motion.div>
      )}

      <div className="two-col">
        <div className="panel">
          <div className="panel-head">
            <h3>Bookings by room type</h3>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-dim)' }}>Recent 6</span>
          </div>
          <div className="chart">
            {recent.length === 0 ? (
              <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No data to chart yet.</div>
            ) : (
              <div className="chart-bars">
                {chartData.map(({ type, count }, i) => (
                  <div key={type} className="chart-col">
                    <motion.div
                      className={`bar ${i % 2 ? 'alt' : ''}`}
                      initial={{ height: 0 }}
                      animate={{ height: `${(count / maxCount) * 100}%` }}
                      transition={{ duration: 0.8, delay: 0.3 + i * 0.1, ease: [0.16, 1, 0.3, 1] }}
                    >
                      {count > 0 && <span className="bar-num">{count}</span>}
                    </motion.div>
                    <div className="bar-lab">{type}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="panel">
          <div className="panel-head">
            <h3>Recent bookings</h3>
            <button className="btn btn-ghost btn-sm" onClick={() => onNav('admin-reservations')}>
              All <ArrowRight size={12} />
            </button>
          </div>
          <div className="panel-body flush">
            {recent.length === 0 ? (
              <div style={{ padding: '1.5rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>No reservations yet.</div>
            ) : (
              <div className="list">
                {recent.map((r) => (
                  <div key={r.id} className="list-item">
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div className="who">{r.guest?.full_name || 'Unknown'}</div>
                      <div className="what">{bookingRef(r.id)} · Room {r.room?.room_number} · {fmtDate(r.check_in)}</div>
                    </div>
                    <div className="amt">{fmtMoney(r.total_amount)}</div>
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

function Stat({ label, value, icon, trend }) {
  return (
    <motion.div className="stat" variants={item}>
      <div className="stat-head">
        <span className="k">{label}</span>
        <div className="stat-icon">{icon}</div>
      </div>
      <div className="v">{value}</div>
      {trend && <div className="trend">{trend}</div>}
    </motion.div>
  )
}

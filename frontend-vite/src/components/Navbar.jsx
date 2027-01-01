import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Menu, X, Lock, LogOut, LayoutDashboard,
  Home as HomeIcon, BedDouble, CalendarPlus, ListChecks, Users, Settings,
} from 'lucide-react'

const CUSTOMER_LINKS = [
  { id: 'home', label: 'Home', Icon: HomeIcon },
  { id: 'rooms', label: 'Rooms', Icon: BedDouble },
  { id: 'book', label: 'Book Now', Icon: CalendarPlus },
  { id: 'my', label: 'My Bookings', Icon: ListChecks },
]

const ADMIN_LINKS = [
  { id: 'admin', label: 'Dashboard', Icon: LayoutDashboard },
  { id: 'admin-reservations', label: 'Reservations', Icon: ListChecks },
  { id: 'admin-guests', label: 'Guests', Icon: Users },
  { id: 'admin-inventory', label: 'Rooms', Icon: Settings },
]

export default function Navbar({ activeView, onNavigate, isAdmin, onLoginClick, onLogout }) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const inAdminArea = activeView.startsWith('admin')

  // When in admin area, show admin tabs. Otherwise customer tabs.
  const LINKS = inAdminArea ? ADMIN_LINKS : CUSTOMER_LINKS

  const go = (id) => {
    onNavigate(id)
    setMobileOpen(false)
  }

  return (
    <motion.nav
      className="navbar"
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="nav-inner">
        <div className="brand" onClick={() => go(inAdminArea ? 'admin' : 'home')}>
          <motion.div className="brand-mark" whileHover={{ rotate: -8, scale: 1.05 }} transition={{ type: 'spring', stiffness: 300 }}>HS</motion.div>
          <div className="brand-text">
            <h1>Hotel Serenity</h1>
            <p>{inAdminArea ? 'Staff portal' : 'Lahore'}</p>
          </div>
        </div>

        <ul className="nav-links">
          {LINKS.map((l) => {
            const active = activeView === l.id
            return (
              <li key={l.id} style={{ position: 'relative' }}>
                <button
                  className={`nav-link ${active ? 'active' : ''}`}
                  onClick={() => go(l.id)}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                >
                  <l.Icon size={14} />
                  {l.label}
                </button>
                {active && (
                  <motion.div
                    layoutId="nav-dot"
                    style={{
                      position: 'absolute',
                      bottom: -22,
                      left: '50%',
                      transform: 'translateX(-50%)',
                      width: 5,
                      height: 5,
                      borderRadius: '50%',
                      background: 'var(--brand)',
                    }}
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  />
                )}
              </li>
            )
          })}
        </ul>

        <div className="nav-right">
          {!isAdmin && (
            <motion.button
              className="admin-pill"
              onClick={onLoginClick}
              whileTap={{ scale: 0.95 }}
            >
              <Lock size={13} />
              Admin Login
            </motion.button>
          )}
          {isAdmin && !inAdminArea && (
            <motion.button
              className="admin-pill active"
              onClick={() => go('admin')}
              whileTap={{ scale: 0.95 }}
            >
              <LayoutDashboard size={13} />
              Admin Panel
            </motion.button>
          )}
          {isAdmin && inAdminArea && (
            <motion.button
              className="admin-pill"
              onClick={() => go('home')}
              whileTap={{ scale: 0.95 }}
            >
              Back to site
            </motion.button>
          )}
          {isAdmin && (
            <motion.button
              className="admin-pill"
              onClick={onLogout}
              whileTap={{ scale: 0.95 }}
              title="Sign out"
              style={{ padding: '0.4rem 0.6rem' }}
            >
              <LogOut size={13} />
            </motion.button>
          )}

          <button
            className="mobile-btn"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Menu"
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            className="mobile-menu open"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            {LINKS.map((l) => (
              <button
                key={l.id}
                className={`nav-link ${activeView === l.id ? 'active' : ''}`}
                onClick={() => go(l.id)}
                style={{ display: 'flex', alignItems: 'center', gap: 8 }}
              >
                <l.Icon size={14} /> {l.label}
              </button>
            ))}
            {!isAdmin && (
              <button
                className="nav-link"
                onClick={() => { onLoginClick(); setMobileOpen(false) }}
                style={{ display: 'flex', alignItems: 'center', gap: 8 }}
              >
                <Lock size={13} /> Admin Login
              </button>
            )}
            {isAdmin && inAdminArea && (
              <button className="nav-link" onClick={() => go('home')} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <HomeIcon size={13} /> Back to site
              </button>
            )}
            {isAdmin && !inAdminArea && (
              <button className="nav-link" onClick={() => go('admin')} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <LayoutDashboard size={13} /> Admin Panel
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  )
}

import { useState, useCallback } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Navbar from './components/Navbar'
import Home from './components/Home'
import Rooms from './components/Rooms'
import Book from './components/Book'
import MyBookings from './components/MyBookings'
import Footer from './components/Footer'
import AdminLogin from './components/AdminLogin'
import AdminDashboard from './components/admin/AdminDashboard'
import AdminReservations from './components/admin/AdminReservations'
import AdminGuests from './components/admin/AdminGuests'
import AdminInventory from './components/admin/AdminInventory'
import Toast from './components/Toast'
import { isAdminLoggedIn, logoutAdmin } from './auth'
import { Shield } from 'lucide-react'

export default function App() {
  const [view, setView] = useState('home')
  const [toast, setToast] = useState(null)
  const [isAdmin, setIsAdmin] = useState(isAdminLoggedIn())
  const [showLogin, setShowLogin] = useState(false)

  const showToast = useCallback((message, type = 'info') => {
    setToast({ message, type, id: Date.now() })
    setTimeout(() => setToast(null), 3500)
  }, [])

  // Guard: if user is NOT admin but tries to view admin pages, redirect home
  const navigate = (v) => {
    if (v.startsWith('admin') && !isAdmin) {
      setShowLogin(true)
      return
    }
    setView(v)
  }

  const handleLoginSuccess = () => {
    setIsAdmin(true)
    setShowLogin(false)
    setView('admin')
    showToast('Welcome back! You are now logged in as admin.', 'success')
  }

  const handleLogout = () => {
    logoutAdmin()
    setIsAdmin(false)
    setView('home')
    showToast('You have been signed out.', 'info')
  }

  const inAdminArea = view.startsWith('admin')

  return (
    <>
      <Navbar
        activeView={view}
        onNavigate={navigate}
        isAdmin={isAdmin}
        onLoginClick={() => setShowLogin(true)}
        onLogout={handleLogout}
      />

      {/* Admin mode banner */}
      {isAdmin && inAdminArea && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          style={{
            background: 'var(--text)',
            color: 'white',
            padding: '0.6rem 2rem',
            fontSize: '0.8rem',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: '0.5rem',
          }}
        >
          <Shield size={13} />
          <span style={{ fontWeight: 500 }}>Admin mode</span>
          <span style={{ opacity: 0.7 }}>· You're viewing the staff dashboard</span>
        </motion.div>
      )}

      <main className="container">
        <AnimatePresence mode="wait">
          <motion.div
            key={view}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          >
            {view === 'home' && <Home onNav={navigate} />}
            {view === 'rooms' && <Rooms onNav={navigate} />}
            {view === 'book' && <Book toast={showToast} onDone={() => setView('my')} />}
            {view === 'my' && <MyBookings toast={showToast} onNav={navigate} />}

            {view === 'admin' && isAdmin && <AdminDashboard onNav={navigate} toast={showToast} />}
            {view === 'admin-reservations' && isAdmin && <AdminReservations toast={showToast} />}
            {view === 'admin-guests' && isAdmin && <AdminGuests />}
            {view === 'admin-inventory' && isAdmin && <AdminInventory toast={showToast} />}
          </motion.div>
        </AnimatePresence>
      </main>

      <Footer />

      {/* Login modal */}
      <AnimatePresence>
        {showLogin && (
          <AdminLogin
            onClose={() => setShowLogin(false)}
            onSuccess={handleLoginSuccess}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>{toast && <Toast key={toast.id} {...toast} />}</AnimatePresence>
    </>
  )
}

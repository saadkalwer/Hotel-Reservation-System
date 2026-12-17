import { useState, useCallback } from 'react'
import Navbar from './components/Navbar'
import Dashboard from './components/Dashboard'
import Rooms from './components/Rooms'
import Book from './components/Book'
import Reservations from './components/Reservations'
import Guests from './components/Guests'
import Admin from './components/Admin'
import Toast from './components/Toast'

export default function App() {
  const [view, setView] = useState('dashboard')
  const [toast, setToast] = useState(null)

  const showToast = useCallback((message, type = 'info') => {
    setToast({ message, type, id: Date.now() })
    setTimeout(() => setToast(null), 3500)
  }, [])

  return (
    <>
      <Navbar activeView={view} onNavigate={setView} />
      <main className="container">
        {view === 'dashboard' && <Dashboard onNavigate={setView} toast={showToast} />}
        {view === 'rooms' && <Rooms onNavigate={setView} />}
        {view === 'book' && (
          <Book toast={showToast} onDone={() => setView('reservations')} />
        )}
        {view === 'reservations' && <Reservations toast={showToast} />}
        {view === 'guests' && <Guests />}
        {view === 'admin' && <Admin toast={showToast} />}
      </main>
      {toast && <Toast key={toast.id} {...toast} />}
    </>
  )
}

import {
  LayoutDashboard,
  BedDouble,
  CalendarPlus,
  ListChecks,
  Users,
  Settings,
} from 'lucide-react'

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Overview', Icon: LayoutDashboard },
  { id: 'rooms', label: 'Rooms', Icon: BedDouble },
  { id: 'book', label: 'New Booking', Icon: CalendarPlus },
  { id: 'reservations', label: 'Reservations', Icon: ListChecks },
  { id: 'guests', label: 'Guests', Icon: Users },
  { id: 'admin', label: 'Admin', Icon: Settings },
]

export default function Navbar({ activeView, onNavigate }) {
  return (
    <nav className="navbar">
      <div className="nav-inner">
        <div className="nav-brand">
          <span className="logo">GP</span>
          <div className="brand-text">
            <h1>Grand Palace Hotel</h1>
            <p>Reservation Management</p>
          </div>
        </div>

        <ul className="nav-menu">
          {NAV_ITEMS.map(({ id, label, Icon }) => (
            <li key={id}>
              <a
                href="#"
                className={`nav-link ${activeView === id ? 'active' : ''}`}
                onClick={(e) => {
                  e.preventDefault()
                  onNavigate(id)
                }}
              >
                <Icon size={15} />
                <span>{label}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  )
}

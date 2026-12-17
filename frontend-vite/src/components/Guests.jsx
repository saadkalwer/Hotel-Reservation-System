import { useEffect, useState, useMemo } from 'react'
import { Search, Download } from 'lucide-react'
import { api, fmtDate, downloadCSV } from '../api'

export default function Guests() {
  const [guests, setGuests] = useState([])
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    api('/guests/')
      .then((data) => {
        setGuests(data)
        setLoading(false)
      })
      .catch((e) => {
        setError(e.message)
        setLoading(false)
      })
  }, [])

  const filtered = useMemo(() => {
    if (!query.trim()) return guests
    const q = query.toLowerCase().trim()
    return guests.filter(
      (g) =>
        g.full_name?.toLowerCase().includes(q) ||
        g.email?.toLowerCase().includes(q) ||
        g.phone?.toLowerCase().includes(q) ||
        g.cnic?.toLowerCase().includes(q)
    )
  }, [guests, query])

  const exportCSV = () => {
    const rows = filtered.map((g) => ({
      ID: g.id,
      Name: g.full_name,
      Email: g.email,
      Phone: g.phone,
      CNIC: g.cnic || '',
      Address: g.address || '',
      Joined: g.created_at,
    }))
    downloadCSV(rows, 'guests.csv')
  }

  return (
    <section className="view">
      <div className="page-header">
        <div>
          <h2 className="page-title">Guest Directory</h2>
          <p className="page-subtitle">
            {guests.length} guest{guests.length !== 1 ? 's' : ''} on file
          </p>
        </div>
        <div className="header-actions">
          <button
            className="btn btn-ghost btn-sm"
            onClick={exportCSV}
            disabled={!filtered.length}
          >
            <Download size={14} /> Export CSV
          </button>
        </div>
      </div>

      <div className="table-wrapper">
        <div className="table-toolbar">
          <div className="search-input">
            <Search size={15} />
            <input
              type="search"
              placeholder="Search by name, email, phone, or CNIC…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>CNIC</th>
                <th>Joined</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td colSpan="6" className="loading">
                    Loading guests…
                  </td>
                </tr>
              )}
              {error && (
                <tr>
                  <td colSpan="6">
                    <div
                      className="empty-state"
                      style={{ background: 'transparent', border: 'none' }}
                    >
                      Error: {error}
                    </div>
                  </td>
                </tr>
              )}
              {!loading && !error && filtered.length === 0 && (
                <tr>
                  <td colSpan="6">
                    <div
                      className="empty-state"
                      style={{ background: 'transparent', border: 'none' }}
                    >
                      {guests.length === 0
                        ? 'No guests yet. Guests are added automatically when a booking is made.'
                        : 'No results. Try a different search.'}
                    </div>
                  </td>
                </tr>
              )}
              {filtered.map((g) => (
                <tr key={g.id}>
                  <td className="cell-id">#{g.id}</td>
                  <td>{g.full_name}</td>
                  <td>{g.email}</td>
                  <td>{g.phone}</td>
                  <td>{g.cnic || '—'}</td>
                  <td>{fmtDate(g.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  )
}

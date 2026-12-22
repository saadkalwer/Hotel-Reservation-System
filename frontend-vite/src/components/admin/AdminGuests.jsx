import { useEffect, useState, useMemo } from 'react'
import { Search, Download } from 'lucide-react'
import { api, fmtDate, downloadCSV } from '../../api'

export default function AdminGuests() {
  const [guests, setGuests] = useState([])
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api('/guests/')
      .then((d) => { setGuests(d); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  const filtered = useMemo(() => {
    if (!query.trim()) return guests
    const q = query.toLowerCase()
    return guests.filter((g) =>
      g.full_name?.toLowerCase().includes(q) ||
      g.email?.toLowerCase().includes(q) ||
      g.phone?.toLowerCase().includes(q) ||
      g.cnic?.toLowerCase().includes(q)
    )
  }, [guests, query])

  const exportCSV = () => {
    downloadCSV(filtered.map((g) => ({
      ID: g.id, Name: g.full_name, Email: g.email, Phone: g.phone,
      CNIC: g.cnic || '', Address: g.address || '', Joined: g.created_at,
    })), 'guests.csv')
  }

  return (
    <section>
      <div className="page-head">
        <div>
          <div className="eyebrow">Directory</div>
          <h1>Guests</h1>
          <p className="sub">{guests.length} guest{guests.length !== 1 ? 's' : ''} on file</p>
        </div>
        <div className="head-actions">
          <button className="btn btn-ghost btn-sm" onClick={exportCSV} disabled={!filtered.length}>
            <Download size={14} /> Export CSV
          </button>
        </div>
      </div>

      <div className="table-wrap">
        <div className="table-tools">
          <div className="search-input">
            <Search size={15} />
            <input type="search" placeholder="Search name, email, phone or CNIC…"
              value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
        </div>
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr><th>Name</th><th>Email</th><th>Phone</th><th>CNIC</th><th>Joined</th></tr>
            </thead>
            <tbody>
              {loading && <tr><td colSpan="5" className="loading">Loading…</td></tr>}
              {!loading && filtered.length === 0 && (
                <tr><td colSpan="5"><div className="empty" style={{ background: 'transparent', border: 'none' }}>
                  {guests.length === 0 ? 'No guests yet. Added automatically on first booking.' : 'No results.'}
                </div></td></tr>
              )}
              {!loading && filtered.map((g) => (
                <tr key={g.id}>
                  <td><strong>{g.full_name}</strong></td>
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

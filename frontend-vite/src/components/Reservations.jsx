import { useEffect, useState, useCallback, useMemo } from 'react'
import { Search, LogIn, LogOut, X, FileText, Download } from 'lucide-react'
import { api, fmtMoney, fmtDate, bookingReference, downloadCSV } from '../api'
import Modal from './Modal'
import Invoice from './Invoice'

export default function Reservations({ toast }) {
  const [reservations, setReservations] = useState([])
  const [status, setStatus] = useState('')
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [invoiceFor, setInvoiceFor] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const path = status ? `/reservations/?status=${status}` : '/reservations/'
      const data = await api(path)
      setReservations(data)
    } catch (e) {
      toast(e.message, 'error')
    } finally {
      setLoading(false)
    }
  }, [status, toast])

  useEffect(() => {
    load()
  }, [load])

  const filtered = useMemo(() => {
    if (!query.trim()) return reservations
    const q = query.toLowerCase().trim()
    return reservations.filter((r) => {
      return (
        bookingReference(r.id).toLowerCase().includes(q) ||
        r.guest?.full_name?.toLowerCase().includes(q) ||
        r.guest?.email?.toLowerCase().includes(q) ||
        r.room?.room_number?.toLowerCase().includes(q)
      )
    })
  }, [reservations, query])

  const changeStatus = async (id, newStatus) => {
    try {
      await api(`/reservations/${id}/status?status=${newStatus}`, { method: 'PATCH' })
      toast(`Status updated to ${newStatus.replace('_', ' ')}`, 'success')
      load()
    } catch (e) {
      toast(e.message, 'error')
    }
  }

  const cancelRes = async (id) => {
    if (!confirm('Cancel this reservation?')) return
    try {
      await api(`/reservations/${id}/cancel`, { method: 'POST' })
      toast('Reservation cancelled', 'success')
      load()
    } catch (e) {
      toast(e.message, 'error')
    }
  }

  const exportCSV = () => {
    const rows = filtered.map((r) => ({
      Reference: bookingReference(r.id),
      Guest: r.guest?.full_name || '',
      Email: r.guest?.email || '',
      Phone: r.guest?.phone || '',
      Room: r.room?.room_number || '',
      Type: r.room?.room_type || '',
      CheckIn: r.check_in,
      CheckOut: r.check_out,
      Guests: r.num_guests,
      Total: r.total_amount,
      Status: r.status,
      Created: r.created_at,
    }))
    downloadCSV(rows, `reservations-${new Date().toISOString().split('T')[0]}.csv`)
  }

  return (
    <section className="view">
      <div className="page-header">
        <div>
          <h2 className="page-title">Reservations</h2>
          <p className="page-subtitle">
            {reservations.length} total · showing {filtered.length}
          </p>
        </div>
        <div className="header-actions">
          <button className="btn btn-ghost btn-sm" onClick={exportCSV} disabled={!filtered.length}>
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
              placeholder="Search by reference, guest name, email, or room…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            style={{
              padding: '0.55rem 0.75rem',
              border: '1px solid var(--border-strong)',
              borderRadius: '6px',
              fontSize: '0.88rem',
              fontFamily: 'inherit',
            }}
          >
            <option value="">All Status</option>
            <option value="confirmed">Confirmed</option>
            <option value="checked_in">Checked In</option>
            <option value="checked_out">Checked Out</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Reference</th>
                <th>Guest</th>
                <th>Room</th>
                <th>Check-in</th>
                <th>Check-out</th>
                <th>Total</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td colSpan="8" className="loading">
                    Loading reservations…
                  </td>
                </tr>
              )}
              {!loading && filtered.length === 0 && (
                <tr>
                  <td colSpan="8">
                    <div
                      className="empty-state"
                      style={{ background: 'transparent', border: 'none' }}
                    >
                      {reservations.length === 0
                        ? 'No reservations yet. Create one from New Booking.'
                        : 'No results. Try a different search.'}
                    </div>
                  </td>
                </tr>
              )}
              {!loading &&
                filtered.map((r) => (
                  <tr key={r.id}>
                    <td className="cell-id">{bookingReference(r.id)}</td>
                    <td>
                      {r.guest?.full_name || '—'}
                      <small>{r.guest?.email || ''}</small>
                    </td>
                    <td>
                      Room {r.room?.room_number || '—'}
                      <small>{r.room?.room_type || ''}</small>
                    </td>
                    <td>{fmtDate(r.check_in)}</td>
                    <td>{fmtDate(r.check_out)}</td>
                    <td className="cell-amount">{fmtMoney(r.total_amount)}</td>
                    <td>
                      <span className={`status-badge status-${r.status}`}>
                        {r.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td>
                      <div className="row-actions">
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={() => setInvoiceFor(r)}
                          title="View invoice"
                        >
                          <FileText size={13} />
                        </button>
                        {r.status === 'confirmed' && (
                          <>
                            <button
                              className="btn btn-success btn-sm"
                              onClick={() => changeStatus(r.id, 'checked_in')}
                            >
                              <LogIn size={12} /> Check In
                            </button>
                            <button
                              className="btn btn-danger btn-sm"
                              onClick={() => cancelRes(r.id)}
                            >
                              <X size={12} />
                            </button>
                          </>
                        )}
                        {r.status === 'checked_in' && (
                          <button
                            className="btn btn-primary btn-sm"
                            onClick={() => changeStatus(r.id, 'checked_out')}
                          >
                            <LogOut size={12} /> Check Out
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>

      {invoiceFor && (
        <Modal onClose={() => setInvoiceFor(null)} title="Reservation Invoice" wide>
          <Invoice booking={invoiceFor} />
          <div className="form-row" style={{ justifyContent: 'flex-end', marginTop: '1rem' }}>
            <button className="btn btn-primary" onClick={() => window.print()}>
              Print / Download
            </button>
          </div>
        </Modal>
      )}
    </section>
  )
}

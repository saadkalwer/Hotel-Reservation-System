import { useEffect, useState, useCallback, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, LogIn, LogOut, X, FileText, Download } from 'lucide-react'
import { api, fmtMoney, fmtDate, bookingRef, niceStatus, downloadCSV } from '../../api'
import Modal from '../Modal'
import Invoice from '../Invoice'

export default function AdminReservations({ toast }) {
  const [list, setList] = useState([])
  const [status, setStatus] = useState('')
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [invoiceFor, setInvoiceFor] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const path = status ? `/reservations/?status=${status}` : '/reservations/'
      setList(await api(path))
    } catch (e) { toast(e.message, 'error') }
    finally { setLoading(false) }
  }, [status, toast])

  useEffect(() => { load() }, [load])

  const filtered = useMemo(() => {
    if (!query.trim()) return list
    const q = query.toLowerCase().trim()
    return list.filter((r) =>
      bookingRef(r.id).toLowerCase().includes(q) ||
      r.guest?.full_name?.toLowerCase().includes(q) ||
      r.guest?.email?.toLowerCase().includes(q) ||
      r.room?.room_number?.toLowerCase().includes(q)
    )
  }, [list, query])

  const changeStatus = async (id, s) => {
    try {
      await api(`/reservations/${id}/status?status=${s}`, { method: 'PATCH' })
      toast(`Status updated to ${niceStatus(s)}`, 'success')
      load()
    } catch (e) { toast(e.message, 'error') }
  }

  const cancel = async (id) => {
    if (!confirm('Cancel this reservation?')) return
    try {
      await api(`/reservations/${id}/cancel`, { method: 'POST' })
      toast('Cancelled', 'success'); load()
    } catch (e) { toast(e.message, 'error') }
  }

  const exportCSV = () => {
    const rows = filtered.map((r) => ({
      Reference: bookingRef(r.id),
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
    }))
    downloadCSV(rows, `reservations-${new Date().toISOString().split('T')[0]}.csv`)
  }

  return (
    <section>
      <div className="page-head">
        <div>
          <div className="eyebrow">Guest Register</div>
          <h1>Reservations</h1>
          <p className="sub">{list.length} on file · showing {filtered.length}</p>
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
            <input type="search" placeholder="Search reference, name, email or room…"
              value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
          <select className="filter-select" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All reservations</option>
            <option value="confirmed">Confirmed</option>
            <option value="checked_in">Checked in</option>
            <option value="checked_out">Checked out</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Reference</th><th>Guest</th><th>Room</th><th>Arrival</th>
                <th>Departure</th><th>Total</th><th>Status</th><th></th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr><td colSpan="8" className="loading">Loading…</td></tr>
              )}
              {!loading && filtered.length === 0 && (
                <tr><td colSpan="8"><div className="empty" style={{ background: 'transparent', border: 'none' }}>
                  {list.length === 0 ? 'No reservations yet.' : 'No results match your search.'}
                </div></td></tr>
              )}
              <AnimatePresence>
                {!loading && filtered.map((r, i) => (
                  <motion.tr key={r.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.03, duration: 0.3 }}
                  >
                    <td className="ref">{bookingRef(r.id)}</td>
                    <td>{r.guest?.full_name || '—'}<small>{r.guest?.email || ''}</small></td>
                    <td>Room {r.room?.room_number || '—'}<small>{r.room?.room_type || ''}</small></td>
                    <td>{fmtDate(r.check_in)}</td>
                    <td>{fmtDate(r.check_out)}</td>
                    <td className="amount">{fmtMoney(r.total_amount)}</td>
                    <td><span className={`status status-${r.status}`}>{niceStatus(r.status)}</span></td>
                    <td>
                      <div className="row-actions">
                        <button className="btn btn-ghost btn-sm" onClick={() => setInvoiceFor(r)}>
                          <FileText size={12} />
                        </button>
                        {r.status === 'confirmed' && (
                          <>
                            <button className="btn btn-outline btn-sm" onClick={() => changeStatus(r.id, 'checked_in')}>
                              <LogIn size={12} /> In
                            </button>
                            <button className="btn btn-danger btn-sm" onClick={() => cancel(r.id)}>
                              <X size={12} />
                            </button>
                          </>
                        )}
                        {r.status === 'checked_in' && (
                          <button className="btn btn-primary btn-sm" onClick={() => changeStatus(r.id, 'checked_out')}>
                            <LogOut size={12} /> Out
                          </button>
                        )}
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      </div>

      {invoiceFor && (
        <Modal onClose={() => setInvoiceFor(null)} title={bookingRef(invoiceFor.id)} wide>
          <Invoice booking={invoiceFor} />
          <div className="form-row" style={{ justifyContent: 'flex-end', marginTop: '1rem' }}>
            <button className="btn btn-primary" onClick={() => window.print()}>Print</button>
          </div>
        </Modal>
      )}
    </section>
  )
}

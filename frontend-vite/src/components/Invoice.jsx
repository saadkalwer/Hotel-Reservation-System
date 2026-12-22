import { fmtMoney, fmtDate, priceBreakdown, bookingRef } from '../api'
import { roomName } from './RoomCard'

export default function Invoice({ booking }) {
  if (!booking) return null

  const { room, guest, check_in, check_out, id, num_guests } = booking
  const nights = Math.ceil((new Date(check_out) - new Date(check_in)) / 86400000)
  const { subtotal, tax, service, total } = priceBreakdown(room?.price_per_night || 0, nights)

  return (
    <div className="invoice invoice-print">
      <div className="inv-head">
        <div className="inv-brand">
          <h2>Hotel Serenity<em>.</em> Lahore</h2>
          <p>12 The Mall, Gulberg III, Lahore 54660<br />+92 42 3636 7788 · hello@serenity.pk</p>
        </div>
        <div className="inv-meta">
          <div className="lab">Confirmation</div>
          <div className="ref">{bookingRef(id)}</div>
          <div className="date">Issued {fmtDate(new Date())}</div>
        </div>
      </div>

      <div className="inv-grid">
        <div>
          <h4>Guest</h4>
          <p>
            <strong>{guest?.full_name || '—'}</strong>
            {guest?.email && <>{guest.email}<br /></>}
            {guest?.phone && <>{guest.phone}<br /></>}
            {guest?.cnic && <>CNIC: {guest.cnic}</>}
          </p>
        </div>
        <div>
          <h4>Stay</h4>
          <p>
            <strong>{room ? roomName(room) : 'Room'}</strong>
            Room {room?.room_number} · {room?.room_type}<br />
            {fmtDate(check_in)} → {fmtDate(check_out)}<br />
            {nights} night{nights > 1 ? 's' : ''} · {num_guests} guest{num_guests > 1 ? 's' : ''}
          </p>
        </div>
      </div>

      <table className="inv-table">
        <thead>
          <tr><th>Description</th><th className="r">Rate</th><th className="r">Qty</th><th className="r">Amount</th></tr>
        </thead>
        <tbody>
          <tr>
            <td>{room ? roomName(room) : 'Room'}</td>
            <td className="r">{fmtMoney(room?.price_per_night || 0)}</td>
            <td className="r">{nights} night{nights > 1 ? 's' : ''}</td>
            <td className="r">{fmtMoney(subtotal)}</td>
          </tr>
        </tbody>
      </table>

      <div className="inv-totals">
        <div className="r"><span>Subtotal</span><span className="n">{fmtMoney(subtotal)}</span></div>
        <div className="r"><span>GST (16%)</span><span className="n">{fmtMoney(tax)}</span></div>
        <div className="r"><span>Service charge (5%)</span><span className="n">{fmtMoney(service)}</span></div>
        <div className="r grand"><span>Total</span><span className="n">{fmtMoney(total)}</span></div>
      </div>

      <div className="inv-foot">Thank you for choosing Hotel Serenity. We look forward to welcoming you.</div>
    </div>
  )
}

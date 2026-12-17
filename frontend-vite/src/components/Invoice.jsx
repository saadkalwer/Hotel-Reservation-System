import { fmtMoney, fmtDate, priceBreakdown, bookingReference } from '../api'

export default function Invoice({ booking }) {
  if (!booking) return null

  const { room, guest, check_in, check_out, id, num_guests } = booking
  const nights = Math.ceil(
    (new Date(check_out) - new Date(check_in)) / 86400000
  )
  const { subtotal, tax, service, total } = priceBreakdown(
    room?.price_per_night || 0,
    nights
  )

  return (
    <div className="invoice invoice-print">
      <div className="invoice-header">
        <div className="invoice-brand">
          <h2>Grand Palace Hotel</h2>
          <p>
            12 Main Boulevard, Gulberg III, Lahore<br />
            +92 42 1234 5678 · bookings@grandpalace.pk
          </p>
        </div>
        <div className="invoice-meta">
          <div className="label">Booking Ref</div>
          <div className="num">{bookingReference(id)}</div>
          <div style={{ marginTop: '0.5rem', fontSize: '0.78rem', color: 'var(--text-dim)' }}>
            Issued {fmtDate(new Date())}
          </div>
        </div>
      </div>

      <div className="invoice-grid">
        <div className="invoice-block">
          <h4>Guest</h4>
          <p>
            <strong>{guest?.full_name || '—'}</strong>
            {guest?.email && <>{guest.email}<br /></>}
            {guest?.phone && <>{guest.phone}<br /></>}
            {guest?.cnic && <>CNIC: {guest.cnic}<br /></>}
            {guest?.address && <>{guest.address}</>}
          </p>
        </div>
        <div className="invoice-block">
          <h4>Stay Details</h4>
          <p>
            <strong>Room {room?.room_number} — {room?.room_type}</strong>
            Check-in: {fmtDate(check_in)}<br />
            Check-out: {fmtDate(check_out)}<br />
            Guests: {num_guests}<br />
            Nights: {nights}
          </p>
        </div>
      </div>

      <table className="invoice-table">
        <thead>
          <tr>
            <th>Description</th>
            <th className="right">Rate</th>
            <th className="right">Qty</th>
            <th className="right">Amount</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Room {room?.room_number} — {room?.room_type}</td>
            <td className="right">{fmtMoney(room?.price_per_night || 0)}</td>
            <td className="right">{nights} night{nights > 1 ? 's' : ''}</td>
            <td className="right">{fmtMoney(subtotal)}</td>
          </tr>
        </tbody>
      </table>

      <div className="invoice-totals">
        <div className="row">
          <span>Subtotal</span>
          <span>{fmtMoney(subtotal)}</span>
        </div>
        <div className="row">
          <span>GST (16%)</span>
          <span>{fmtMoney(tax)}</span>
        </div>
        <div className="row">
          <span>Service charge (5%)</span>
          <span>{fmtMoney(service)}</span>
        </div>
        <div className="row grand">
          <span>Total</span>
          <span>{fmtMoney(total)}</span>
        </div>
      </div>

      <p
        style={{
          marginTop: '1.5rem',
          paddingTop: '1rem',
          borderTop: '1px solid var(--border)',
          fontSize: '0.78rem',
          color: 'var(--text-dim)',
          textAlign: 'center',
        }}
      >
        Thank you for choosing Grand Palace Hotel. Please present this reference at check-in.
      </p>
    </div>
  )
}

const BASE = '/api'

export async function api(path, options = {}) {
  const res = await fetch(BASE + path, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Request failed' }))
    throw new Error(err.detail || 'Request failed')
  }
  return res.status === 204 ? null : res.json()
}

export const fmtMoney = (v) =>
  'PKR ' + Number(v).toLocaleString('en-PK', { maximumFractionDigits: 0 })

export const fmtDate = (d) => {
  if (!d) return '-'
  return new Date(d).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

export const todayISO = (offset = 0) => {
  const d = new Date()
  d.setDate(d.getDate() + offset)
  return d.toISOString().split('T')[0]
}

// Tax + service charge calculation
export const TAX_RATE = 0.16 // 16% GST (Pakistan)
export const SERVICE_RATE = 0.05 // 5% service charge

export function priceBreakdown(roomRate, nights) {
  const subtotal = roomRate * nights
  const tax = Math.round(subtotal * TAX_RATE)
  const service = Math.round(subtotal * SERVICE_RATE)
  const total = subtotal + tax + service
  return { subtotal, tax, service, total, nights }
}

// Amenities (hardcoded per type since backend doesn't store them)
export const AMENITIES_BY_TYPE = {
  Single: ['wifi', 'ac', 'tv'],
  Double: ['wifi', 'ac', 'tv', 'breakfast'],
  Deluxe: ['wifi', 'ac', 'tv', 'breakfast', 'minibar'],
  Suite: ['wifi', 'ac', 'tv', 'breakfast', 'minibar', 'jacuzzi', 'balcony'],
}

// Static room photos — Unsplash, cached and stable
export const IMAGE_BY_TYPE = {
  Single:
    'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=600&q=80',
  Double:
    'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=600&q=80',
  Deluxe:
    'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=600&q=80',
  Suite:
    'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=600&q=80',
}

// CSV export helper
export function downloadCSV(rows, filename = 'export.csv') {
  if (!rows.length) return
  const headers = Object.keys(rows[0])
  const escape = (v) => {
    const s = v == null ? '' : String(v)
    return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s
  }
  const csv = [headers.join(','), ...rows.map((r) => headers.map((h) => escape(r[h])).join(','))].join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export function bookingReference(id) {
  return 'GPH-' + String(id).padStart(5, '0')
}

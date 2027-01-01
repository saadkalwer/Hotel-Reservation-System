import { useState } from 'react'
import { motion } from 'framer-motion'
import { Lock, User, AlertCircle } from 'lucide-react'
import Modal from './Modal'
import { loginAdmin, ADMIN_EMAIL, ADMIN_PASSWORD } from '../auth'

export default function AdminLogin({ onClose, onSuccess }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    setTimeout(() => {
      if (loginAdmin(email, password)) {
        onSuccess()
      } else {
        setError('Invalid email or password. Please try again.')
      }
      setLoading(false)
    }, 500)
  }

  return (
    <Modal onClose={onClose} title="Admin login">
      <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
        <motion.div
          initial={{ scale: 0, rotate: -15 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 260, damping: 18 }}
          style={{
            width: 56, height: 56,
            background: 'var(--brand-tint)',
            color: 'var(--brand)',
            borderRadius: '50%',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '0.75rem',
          }}
        >
          <Lock size={22} />
        </motion.div>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          Sign in with your staff credentials to access the admin panel.
        </p>
      </div>

      <form onSubmit={submit}>
        <div className="form-group" style={{ marginBottom: '1rem' }}>
          <label>Email address</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@serenity.pk"
            autoFocus
          />
        </div>
        <div className="form-group" style={{ marginBottom: '1rem' }}>
          <label>Password</label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
          />
        </div>

        {error && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            style={{
              padding: '0.75rem 1rem',
              background: 'var(--danger-soft)',
              color: 'var(--danger)',
              borderRadius: 'var(--radius-sm)',
              fontSize: '0.85rem',
              fontWeight: 500,
              marginBottom: '1rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
            }}
          >
            <AlertCircle size={16} /> {error}
          </motion.div>
        )}

        <motion.button
          type="submit"
          className="btn btn-primary btn-lg"
          disabled={loading}
          whileTap={{ scale: 0.97 }}
          style={{ width: '100%', justifyContent: 'center' }}
        >
          {loading ? 'Signing in…' : 'Sign in'}
        </motion.button>
      </form>

      <div
        style={{
          marginTop: '1.5rem',
          padding: '1rem',
          background: 'var(--surface-alt)',
          borderRadius: 'var(--radius-sm)',
          fontSize: '0.82rem',
          color: 'var(--text-muted)',
        }}
      >
        <div style={{ fontWeight: 600, color: 'var(--text)', marginBottom: '0.4rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <User size={13} /> Demo credentials
        </div>
        Email: <code style={{ background: 'var(--surface)', padding: '1px 5px', borderRadius: 3, color: 'var(--brand)' }}>{ADMIN_EMAIL}</code>
        <br />
        Password: <code style={{ background: 'var(--surface)', padding: '1px 5px', borderRadius: 3, color: 'var(--brand)' }}>{ADMIN_PASSWORD}</code>
      </div>
    </Modal>
  )
}

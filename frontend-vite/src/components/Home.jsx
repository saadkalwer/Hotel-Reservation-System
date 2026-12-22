import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Sparkles, MapPin, Clock, Coffee, ArrowRight } from 'lucide-react'
import { api } from '../api'
import RoomCard from './RoomCard'

export default function Home({ onNav }) {
  const [rooms, setRooms] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api('/rooms/')
      .then((d) => { setRooms(d.slice(0, 3)); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  return (
    <section>
      {/* Hero */}
      <motion.div
        className="hero"
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="hero-content">
          <motion.div
            className="hero-badge"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2, duration: 0.5 }}
          >
            <Sparkles size={13} /> A Heritage Property Since 1998
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          >
            Experience <span className="highlight">timeless</span> luxury in the heart of Lahore.
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45, duration: 0.6 }}
          >
            Eight thoughtfully-designed rooms, a jasmine-lined courtyard, and the warmest welcome in old Lahore. No sign-up needed — just pick your dates and we'll take care of the rest.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.6 }}
            style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}
          >
            <motion.button
              className="btn btn-accent btn-lg"
              onClick={() => onNav('book')}
              whileTap={{ scale: 0.97 }}
            >
              Book your stay <ArrowRight size={16} />
            </motion.button>
            <motion.button
              className="btn btn-white btn-lg"
              onClick={() => onNav('rooms')}
              whileTap={{ scale: 0.97 }}
            >
              Browse rooms
            </motion.button>
          </motion.div>
        </div>
      </motion.div>

      {/* Highlights */}
      <motion.div
        className="highlights-grid"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.2 }}
        variants={{
          hidden: {},
          visible: { transition: { staggerChildren: 0.1 } },
        }}
      >
        {[
          { Icon: MapPin, title: 'Heart of the city', text: 'Steps from Liberty Market, the Lahore Museum and the gardens of Jinnah Park.' },
          { Icon: Clock, title: '24-hour concierge', text: 'Airport transfers, city tours, dinner reservations and laundry — all on request.' },
          { Icon: Coffee, title: 'Award-winning kitchen', text: 'The Verandah has been recognised for its Mughlai breakfast and afternoon tea.' },
        ].map(({ Icon, title, text }) => (
          <motion.div
            key={title}
            className="highlight-card"
            variants={{
              hidden: { opacity: 0, y: 24 },
              visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } },
            }}
          >
            <div className="highlight-icon">
              <Icon size={22} />
            </div>
            <h3>{title}</h3>
            <p>{text}</p>
          </motion.div>
        ))}
      </motion.div>

      {/* Featured rooms */}
      <div className="section-head">
        <div>
          <div className="eyebrow">Featured</div>
          <h2>Our most-loved rooms</h2>
          <p>A selection from our collection, each with its own character and story.</p>
        </div>
        <button className="btn btn-ghost" onClick={() => onNav('rooms')}>
          View all rooms <ArrowRight size={14} />
        </button>
      </div>

      {loading ? (
        <div className="room-grid">
          {[1, 2, 3].map((i) => (
            <div key={i} style={{ background: 'var(--surface)', borderRadius: 'var(--radius)', overflow: 'hidden', border: '1px solid var(--border)' }}>
              <div className="skeleton" style={{ height: 220, borderRadius: 0 }}></div>
              <div style={{ padding: '1.25rem' }}>
                <div className="skeleton sk-line" style={{ width: '40%' }}></div>
                <div className="skeleton sk-line" style={{ width: '80%' }}></div>
                <div className="skeleton sk-line" style={{ width: '60%' }}></div>
              </div>
            </div>
          ))}
        </div>
      ) : rooms.length === 0 ? (
        <div className="empty">
          <strong>No rooms yet.</strong> If you're staff, go to Admin → Rooms and load the sample data to get started.
        </div>
      ) : (
        <div className="room-grid">
          {rooms.map((r, i) => (
            <RoomCard key={r.id} room={r} onBook={() => onNav('book')} index={i} />
          ))}
        </div>
      )}
    </section>
  )
}

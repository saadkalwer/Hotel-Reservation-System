import { motion } from 'framer-motion'
import { Users, Maximize2, Star } from 'lucide-react'
import { PHOTOS } from '../api'

export default function RoomCard({ room, onBook, index = 0 }) {
  return (
    <motion.article
      className="room-card"
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.06, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="room-img">
        <img
          src={PHOTOS[room.room_type]}
          alt={`Room ${room.room_number}`}
          loading="lazy"
          onError={(e) => { e.currentTarget.style.display = 'none' }}
        />
        <span className="room-tag">{room.room_type}</span>
        <span className="room-rating">
          <Star size={11} className="star" fill="currentColor" />
          4.{7 + (room.id % 3)}
        </span>
      </div>
      <div className="room-body">
        <div className="room-eyebrow">Room {room.room_number}</div>
        <h3>{roomName(room)}</h3>
        <p className="room-blurb">
          {room.description || 'A thoughtfully appointed room with modern amenities and warm hospitality.'}
        </p>
        <div className="room-details">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <Users size={13} /> Sleeps {room.capacity}
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <Maximize2 size={13} /> {room.capacity * 15 + 10} m²
          </span>
        </div>
        <div className="room-foot">
          <div className="room-price">
            <span className="cur">PKR</span>{Number(room.price_per_night).toLocaleString('en-PK')}
            <span className="unit">per night</span>
          </div>
          {onBook && (
            <motion.button
              className="btn btn-primary btn-sm"
              onClick={() => onBook(room)}
              whileTap={{ scale: 0.95 }}
            >
              Book
            </motion.button>
          )}
        </div>
      </div>
    </motion.article>
  )
}

export function roomName(room) {
  const names = {
    '101': 'Garden Single',
    '102': 'Courtyard Single',
    '201': 'Heritage Double',
    '202': 'Verandah Double',
    '301': 'Executive King',
    '302': 'Deluxe Terrace',
    '401': 'The Diwan Suite',
    '402': 'The Mughal Suite',
  }
  return names[room.room_number] || `${room.room_type} Room`
}

import { fmtMoney, AMENITIES_BY_TYPE, IMAGE_BY_TYPE } from '../api'
import Amenities from './Amenities'

export default function RoomCard({ room, onBook, available = true }) {
  const img = IMAGE_BY_TYPE[room.room_type]
  const amenities = AMENITIES_BY_TYPE[room.room_type] || []

  return (
    <div className="room-card">
      <div className="room-image">
        {img && (
          <img
            src={img}
            alt={`${room.room_type} room`}
            loading="lazy"
            onError={(e) => {
              e.currentTarget.style.display = 'none'
            }}
          />
        )}
        <span className={`room-tag ${!available ? 'sold' : ''}`}>
          {available ? room.room_type : 'Unavailable'}
        </span>
      </div>
      <div className="room-content">
        <div className="room-topline">
          <h3>Room {room.room_number}</h3>
          <span className="room-num">Sleeps {room.capacity}</span>
        </div>
        <div className="description">
          {room.description || 'Comfortable, well-appointed room with modern amenities.'}
        </div>
        <Amenities list={amenities} />
        <div className="room-meta">
          <div className="room-price">
            {fmtMoney(room.price_per_night)}
            <span>per night · incl. taxes extra</span>
          </div>
          {onBook && (
            <button className="btn btn-primary btn-sm" onClick={() => onBook(room)}>
              Book Now
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

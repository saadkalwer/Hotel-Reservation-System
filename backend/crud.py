from sqlalchemy.orm import Session
from sqlalchemy import and_, or_, func
from datetime import date
from . import models, schemas


# Room CRUD
def get_room(db: Session, room_id: int):
    return db.query(models.Room).filter(models.Room.id == room_id).first()


def get_room_by_number(db: Session, room_number: str):
    return db.query(models.Room).filter(models.Room.room_number == room_number).first()


def get_rooms(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.Room).offset(skip).limit(limit).all()


def create_room(db: Session, room: schemas.RoomCreate):
    db_room = models.Room(**room.model_dump())
    db.add(db_room)
    db.commit()
    db.refresh(db_room)
    return db_room


def update_room(db: Session, room_id: int, room_update: schemas.RoomUpdate):
    db_room = get_room(db, room_id)
    if not db_room:
        return None
    update_data = room_update.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_room, key, value)
    db.commit()
    db.refresh(db_room)
    return db_room


def delete_room(db: Session, room_id: int):
    db_room = get_room(db, room_id)
    if db_room:
        db.delete(db_room)
        db.commit()
    return db_room


def get_available_rooms(db: Session, check_in: date, check_out: date,
                        room_type: str = None, capacity: int = None):
    # Rooms not reserved in the given date range
    reserved_room_ids = db.query(models.Reservation.room_id).filter(
        and_(
            models.Reservation.status.in_(["confirmed", "checked_in"]),
            or_(
                and_(
                    models.Reservation.check_in <= check_in,
                    models.Reservation.check_out > check_in
                ),
                and_(
                    models.Reservation.check_in < check_out,
                    models.Reservation.check_out >= check_out
                ),
                and_(
                    models.Reservation.check_in >= check_in,
                    models.Reservation.check_out <= check_out
                )
            )
        )
    ).subquery()

    query = db.query(models.Room).filter(
        and_(
            models.Room.is_available == True,
            ~models.Room.id.in_(reserved_room_ids)
        )
    )

    if room_type:
        query = query.filter(models.Room.room_type == room_type)
    if capacity:
        query = query.filter(models.Room.capacity >= capacity)

    return query.all()


# Guest CRUD
def get_guest(db: Session, guest_id: int):
    return db.query(models.Guest).filter(models.Guest.id == guest_id).first()


def get_guest_by_email(db: Session, email: str):
    return db.query(models.Guest).filter(models.Guest.email == email).first()


def get_guests(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.Guest).offset(skip).limit(limit).all()


def create_guest(db: Session, guest: schemas.GuestCreate):
    db_guest = models.Guest(**guest.model_dump())
    db.add(db_guest)
    db.commit()
    db.refresh(db_guest)
    return db_guest


def delete_guest(db: Session, guest_id: int):
    db_guest = get_guest(db, guest_id)
    if db_guest:
        db.delete(db_guest)
        db.commit()
    return db_guest


# Reservation CRUD
def get_reservation(db: Session, reservation_id: int):
    return db.query(models.Reservation).filter(models.Reservation.id == reservation_id).first()


def get_reservations(db: Session, skip: int = 0, limit: int = 100, status: str = None):
    query = db.query(models.Reservation)
    if status:
        query = query.filter(models.Reservation.status == status)
    return query.order_by(models.Reservation.created_at.desc()).offset(skip).limit(limit).all()


def create_reservation(db: Session, reservation: schemas.ReservationCreate):
    room = get_room(db, reservation.room_id)
    if not room:
        return None

    nights = (reservation.check_out - reservation.check_in).days
    if nights <= 0:
        return None

    total = nights * room.price_per_night

    db_reservation = models.Reservation(
        **reservation.model_dump(),
        total_amount=total,
        status="confirmed"
    )
    db.add(db_reservation)
    db.commit()
    db.refresh(db_reservation)
    return db_reservation


def update_reservation_status(db: Session, reservation_id: int, status: str):
    db_res = get_reservation(db, reservation_id)
    if not db_res:
        return None
    db_res.status = status
    db.commit()
    db.refresh(db_res)
    return db_res


def cancel_reservation(db: Session, reservation_id: int):
    return update_reservation_status(db, reservation_id, "cancelled")


def delete_reservation(db: Session, reservation_id: int):
    db_res = get_reservation(db, reservation_id)
    if db_res:
        db.delete(db_res)
        db.commit()
    return db_res


# Dashboard stats
def get_dashboard_stats(db: Session):
    total_rooms = db.query(func.count(models.Room.id)).scalar() or 0
    total_guests = db.query(func.count(models.Guest.id)).scalar() or 0

    today = date.today()
    active = db.query(models.Reservation).filter(
        and_(
            models.Reservation.status.in_(["confirmed", "checked_in"]),
            models.Reservation.check_out >= today
        )
    ).count()

    occupied_room_ids = db.query(models.Reservation.room_id).filter(
        and_(
            models.Reservation.status.in_(["confirmed", "checked_in"]),
            models.Reservation.check_in <= today,
            models.Reservation.check_out > today
        )
    ).distinct().count()

    available_rooms = total_rooms - occupied_room_ids

    revenue = db.query(func.sum(models.Reservation.total_amount)).filter(
        models.Reservation.status != "cancelled"
    ).scalar() or 0.0

    occupancy = (occupied_room_ids / total_rooms * 100) if total_rooms > 0 else 0.0

    return {
        "total_rooms": total_rooms,
        "available_rooms": available_rooms,
        "total_guests": total_guests,
        "active_reservations": active,
        "total_revenue": round(revenue, 2),
        "occupancy_rate": round(occupancy, 2)
    }

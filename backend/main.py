from fastapi import FastAPI, Depends, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import date
import os

from . import crud, models, schemas
from .database import engine, get_db

# Create tables
models.Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Hotel Reservation System API",
    description="Hotel booking and management system",
    version="1.0.0"
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ================= ROOMS =================
@app.post("/api/rooms/", response_model=schemas.Room, tags=["Rooms"])
def create_room(room: schemas.RoomCreate, db: Session = Depends(get_db)):
    existing = crud.get_room_by_number(db, room.room_number)
    if existing:
        raise HTTPException(status_code=400, detail="Room number already exists")
    return crud.create_room(db, room)


@app.get("/api/rooms/", response_model=List[schemas.Room], tags=["Rooms"])
def list_rooms(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return crud.get_rooms(db, skip=skip, limit=limit)


@app.get("/api/rooms/{room_id}", response_model=schemas.Room, tags=["Rooms"])
def get_room(room_id: int, db: Session = Depends(get_db)):
    room = crud.get_room(db, room_id)
    if not room:
        raise HTTPException(status_code=404, detail="Room not found")
    return room


@app.put("/api/rooms/{room_id}", response_model=schemas.Room, tags=["Rooms"])
def update_room(room_id: int, room: schemas.RoomUpdate, db: Session = Depends(get_db)):
    updated = crud.update_room(db, room_id, room)
    if not updated:
        raise HTTPException(status_code=404, detail="Room not found")
    return updated


@app.delete("/api/rooms/{room_id}", tags=["Rooms"])
def delete_room(room_id: int, db: Session = Depends(get_db)):
    room = crud.delete_room(db, room_id)
    if not room:
        raise HTTPException(status_code=404, detail="Room not found")
    return {"message": "Room deleted successfully"}


@app.get("/api/rooms/available/search", response_model=List[schemas.Room], tags=["Rooms"])
def search_available_rooms(
    check_in: date = Query(...),
    check_out: date = Query(...),
    room_type: Optional[str] = None,
    capacity: Optional[int] = None,
    db: Session = Depends(get_db)
):
    if check_out <= check_in:
        raise HTTPException(status_code=400, detail="Check-out must be after check-in")
    return crud.get_available_rooms(db, check_in, check_out, room_type, capacity)


# ================= GUESTS =================
@app.post("/api/guests/", response_model=schemas.Guest, tags=["Guests"])
def create_guest(guest: schemas.GuestCreate, db: Session = Depends(get_db)):
    existing = crud.get_guest_by_email(db, guest.email)
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    return crud.create_guest(db, guest)


@app.get("/api/guests/", response_model=List[schemas.Guest], tags=["Guests"])
def list_guests(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return crud.get_guests(db, skip=skip, limit=limit)


@app.get("/api/guests/{guest_id}", response_model=schemas.Guest, tags=["Guests"])
def get_guest(guest_id: int, db: Session = Depends(get_db)):
    guest = crud.get_guest(db, guest_id)
    if not guest:
        raise HTTPException(status_code=404, detail="Guest not found")
    return guest


@app.delete("/api/guests/{guest_id}", tags=["Guests"])
def delete_guest(guest_id: int, db: Session = Depends(get_db)):
    guest = crud.delete_guest(db, guest_id)
    if not guest:
        raise HTTPException(status_code=404, detail="Guest not found")
    return {"message": "Guest deleted successfully"}


# ================= RESERVATIONS =================
@app.post("/api/reservations/", response_model=schemas.Reservation, tags=["Reservations"])
def create_reservation(reservation: schemas.ReservationCreate, db: Session = Depends(get_db)):
    guest = crud.get_guest(db, reservation.guest_id)
    if not guest:
        raise HTTPException(status_code=404, detail="Guest not found")

    room = crud.get_room(db, reservation.room_id)
    if not room:
        raise HTTPException(status_code=404, detail="Room not found")

    if reservation.check_out <= reservation.check_in:
        raise HTTPException(status_code=400, detail="Check-out must be after check-in")

    available = crud.get_available_rooms(db, reservation.check_in, reservation.check_out)
    if room not in available:
        raise HTTPException(status_code=400, detail="Room not available for these dates")

    if reservation.num_guests > room.capacity:
        raise HTTPException(status_code=400, detail=f"Room capacity is {room.capacity}")

    return crud.create_reservation(db, reservation)


@app.post("/api/reservations/book", response_model=schemas.Reservation, tags=["Reservations"])
def book_reservation(data: schemas.ReservationWithGuest, db: Session = Depends(get_db)):
    """Create guest (if new) and reservation in one call — used by the frontend booking form."""
    guest = crud.get_guest_by_email(db, data.email)
    if not guest:
        guest_data = schemas.GuestCreate(
            full_name=data.full_name,
            email=data.email,
            phone=data.phone,
            cnic=data.cnic,
            address=data.address
        )
        guest = crud.create_guest(db, guest_data)

    room = crud.get_room(db, data.room_id)
    if not room:
        raise HTTPException(status_code=404, detail="Room not found")

    if data.check_out <= data.check_in:
        raise HTTPException(status_code=400, detail="Check-out must be after check-in")

    available = crud.get_available_rooms(db, data.check_in, data.check_out)
    if room not in available:
        raise HTTPException(status_code=400, detail="Room not available for these dates")

    if data.num_guests > room.capacity:
        raise HTTPException(status_code=400, detail=f"Room capacity is {room.capacity}")

    res_data = schemas.ReservationCreate(
        guest_id=guest.id,
        room_id=data.room_id,
        check_in=data.check_in,
        check_out=data.check_out,
        num_guests=data.num_guests
    )
    return crud.create_reservation(db, res_data)


@app.get("/api/reservations/", response_model=List[schemas.Reservation], tags=["Reservations"])
def list_reservations(
    skip: int = 0,
    limit: int = 100,
    status: Optional[str] = None,
    db: Session = Depends(get_db)
):
    return crud.get_reservations(db, skip=skip, limit=limit, status=status)


@app.get("/api/reservations/{reservation_id}", response_model=schemas.Reservation, tags=["Reservations"])
def get_reservation(reservation_id: int, db: Session = Depends(get_db)):
    res = crud.get_reservation(db, reservation_id)
    if not res:
        raise HTTPException(status_code=404, detail="Reservation not found")
    return res


@app.patch("/api/reservations/{reservation_id}/status", response_model=schemas.Reservation, tags=["Reservations"])
def change_status(reservation_id: int, status: str, db: Session = Depends(get_db)):
    valid = ["confirmed", "checked_in", "checked_out", "cancelled"]
    if status not in valid:
        raise HTTPException(status_code=400, detail=f"Status must be one of {valid}")
    res = crud.update_reservation_status(db, reservation_id, status)
    if not res:
        raise HTTPException(status_code=404, detail="Reservation not found")
    return res


@app.post("/api/reservations/{reservation_id}/cancel", response_model=schemas.Reservation, tags=["Reservations"])
def cancel(reservation_id: int, db: Session = Depends(get_db)):
    res = crud.cancel_reservation(db, reservation_id)
    if not res:
        raise HTTPException(status_code=404, detail="Reservation not found")
    return res


@app.delete("/api/reservations/{reservation_id}", tags=["Reservations"])
def delete_reservation(reservation_id: int, db: Session = Depends(get_db)):
    res = crud.delete_reservation(db, reservation_id)
    if not res:
        raise HTTPException(status_code=404, detail="Reservation not found")
    return {"message": "Reservation deleted successfully"}


# ================= DASHBOARD =================
@app.get("/api/dashboard/stats", response_model=schemas.DashboardStats, tags=["Dashboard"])
def dashboard_stats(db: Session = Depends(get_db)):
    return crud.get_dashboard_stats(db)


# ================= SEED DATA =================
@app.post("/api/seed", tags=["Utility"])
def seed_data(db: Session = Depends(get_db)):
    """Insert sample rooms for testing."""
    if crud.get_rooms(db):
        return {"message": "Data already seeded"}

    sample_rooms = [
        {"room_number": "101", "room_type": "Single", "price_per_night": 3500, "capacity": 1,
         "description": "Cozy single room with city view"},
        {"room_number": "102", "room_type": "Single", "price_per_night": 3500, "capacity": 1,
         "description": "Single room with garden view"},
        {"room_number": "201", "room_type": "Double", "price_per_night": 6000, "capacity": 2,
         "description": "Spacious double room with balcony"},
        {"room_number": "202", "room_type": "Double", "price_per_night": 6000, "capacity": 2,
         "description": "Modern double room"},
        {"room_number": "301", "room_type": "Deluxe", "price_per_night": 9500, "capacity": 3,
         "description": "Deluxe room with king bed and mini bar"},
        {"room_number": "302", "room_type": "Deluxe", "price_per_night": 9500, "capacity": 3,
         "description": "Deluxe room with sea view"},
        {"room_number": "401", "room_type": "Suite", "price_per_night": 18000, "capacity": 4,
         "description": "Executive suite with living area"},
        {"room_number": "402", "room_type": "Suite", "price_per_night": 22000, "capacity": 4,
         "description": "Presidential suite with jacuzzi"},
    ]

    for r in sample_rooms:
        crud.create_room(db, schemas.RoomCreate(**r))

    return {"message": f"Seeded {len(sample_rooms)} rooms"}


# ================= FRONTEND =================
FRONTEND_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "frontend")

if os.path.isdir(FRONTEND_DIR):
    app.mount("/static", StaticFiles(directory=FRONTEND_DIR), name="static")

    @app.get("/", include_in_schema=False)
    def serve_index():
        return FileResponse(os.path.join(FRONTEND_DIR, "index.html"))


@app.get("/api/health", tags=["Utility"])
def health():
    return {"status": "ok", "service": "Hotel Reservation System"}

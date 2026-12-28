from pydantic import BaseModel, EmailStr
from datetime import date, datetime
from typing import Optional, List


# Room Schemas
class RoomBase(BaseModel):
    room_number: str
    room_type: str
    price_per_night: float
    capacity: int
    description: Optional[str] = None
    is_available: bool = True


class RoomCreate(RoomBase):
    pass


class RoomUpdate(BaseModel):
    room_type: Optional[str] = None
    price_per_night: Optional[float] = None
    capacity: Optional[int] = None
    description: Optional[str] = None
    is_available: Optional[bool] = None


class Room(RoomBase):
    id: int

    class Config:
        from_attributes = True


# Guest Schemas
class GuestBase(BaseModel):
    full_name: str
    email: EmailStr
    phone: str
    cnic: Optional[str] = None
    address: Optional[str] = None


class GuestCreate(GuestBase):
    pass


class Guest(GuestBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True


# Reservation Schemas
class ReservationBase(BaseModel):
    guest_id: int
    room_id: int
    check_in: date
    check_out: date
    num_guests: int = 1


class ReservationCreate(ReservationBase):
    pass


class ReservationWithGuest(BaseModel):
    full_name: str
    email: EmailStr
    phone: str
    cnic: Optional[str] = None
    address: Optional[str] = None
    room_id: int
    check_in: date
    check_out: date
    num_guests: int = 1


class Reservation(ReservationBase):
    id: int
    total_amount: float
    status: str
    created_at: datetime
    guest: Optional[Guest] = None
    room: Optional[Room] = None

    class Config:
        from_attributes = True


class ReservationUpdate(BaseModel):
    status: Optional[str] = None
    check_in: Optional[date] = None
    check_out: Optional[date] = None


# Availability check
class AvailabilityRequest(BaseModel):
    check_in: date
    check_out: date
    room_type: Optional[str] = None
    capacity: Optional[int] = None


# Dashboard stats
class DashboardStats(BaseModel):
    total_rooms: int
    available_rooms: int
    total_guests: int
    active_reservations: int
    total_revenue: float
    occupancy_rate: float

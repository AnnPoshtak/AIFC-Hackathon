from datetime import datetime, timezone
from sqlalchemy import Boolean, Column, DateTime, Float, ForeignKey, Integer, JSON, String, Text
from sqlalchemy.orm import relationship

from database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(String, primary_key=True, index=True)  # Google "sub" або "demo"
    email = Column(String, unique=True, index=True, nullable=True)
    points = Column(Integer, nullable=False, default=0)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    sessions = relationship("Session", back_populates="user", cascade="all, delete-orphan")


class Session(Base):
    __tablename__ = "sessions"

    token = Column(String, primary_key=True, index=True)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    user = relationship("User", back_populates="sessions")

class Location(Base):
    __tablename__ = "locations"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    title = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    address = Column(String, nullable=True)
    google_maps_url = Column(String, nullable=True)
    lat = Column(Float, nullable=False)
    lng = Column(Float, nullable=False)
    is_free = Column(Boolean, nullable=False, default=True)
    price_note = Column(String, nullable=True)
    stay_duration_minutes = Column(Integer, nullable=False, default=30)
    categories = Column(JSON, nullable=False, default=list)

class Tour(Base):
    __tablename__ = "tours"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)  # nullable=True на випадок, якщо юзер ще не залогінений
    status = Column(String, nullable=False, default="active")  # 'active' | 'completed' | 'abandoned'
    current_stop_index = Column(Integer, nullable=False, default=0)
    total_duration_minutes = Column(Integer, nullable=False, default=0)
    total_distance_meters = Column(Integer, nullable=False, default=0)
    earned_points = Column(Integer, nullable=False, default=0)
    stops = Column(JSON, nullable=False, default=list)
    completed_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
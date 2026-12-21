from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from database import get_db
from models import Location, Tour
from routing import build_tour_stops

router = APIRouter(prefix="/api/tours", tags=["tours"])


class UserLocationIn(BaseModel):
    lat: float
    lng: float


class GenerateTourRequest(BaseModel):
    userLocation: UserLocationIn | None = None
    categories: list[str] = Field(default_factory=list)
    maxDurationMinutes: int = Field(gt=0, le=720)
    onlyFree: bool = False
    excludedLocationIds: list[int] = Field(default_factory=list)
    seed: int | None = None


@router.post("/generate")
def generate_tour(payload: GenerateTourRequest, db: Session = Depends(get_db)):
    locations = db.query(Location).all()
    if not locations:
        raise HTTPException(status_code=404, detail="У базі даних ще немає локацій")

    result = build_tour_stops(
        locations=locations,
        start_lat=payload.userLocation.lat if payload.userLocation else 48.5079,
        start_lng=payload.userLocation.lng if payload.userLocation else 32.2623,
        max_duration_minutes=payload.maxDurationMinutes,
        categories=payload.categories,
        only_free=payload.onlyFree,
        excluded_location_ids=payload.excludedLocationIds,
        seed=payload.seed,
    )

    if not result["stops"]:
        raise HTTPException(
            status_code=404,
            detail="Не вдалося підібрати локації під ці фільтри та час. Спробуйте збільшити час або обрати більше категорій.",
        )

    tour = Tour(
        user_id=None,
        status="active",
        current_stop_index=0,
        total_duration_minutes=result["totalDurationMinutes"],
        total_distance_meters=result["totalDistanceMeters"],
        earned_points=0,
        stops=result["stops"],
    )
    db.add(tour)
    db.commit()
    db.refresh(tour)

    return {
        "tourId": tour.id,
        "fromUserLocation": payload.userLocation is not None,
        "startLocation": (
            {"lat": payload.userLocation.lat, "lng": payload.userLocation.lng}
            if payload.userLocation
            else {"lat": 48.5079, "lng": 32.2623}
        ),
        "totalDurationMinutes": tour.total_duration_minutes,
        "totalDistanceMeters": tour.total_distance_meters,
        "stops": tour.stops,
    }
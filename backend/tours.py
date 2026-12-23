from datetime import datetime, timezone

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from pydantic import BaseModel, Field
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from starlette.responses import Response

from auth import get_current_user
from database import get_db
from models import Location, Tour, TourPhoto, User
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


class RouteProgressUpdate(BaseModel):
    currentIndex: int = Field(ge=0)
    phase: str = Field(pattern="^(navigate|task)$")
    completedIds: list[int] = Field(default_factory=list)
    skippedIds: list[int] = Field(default_factory=list)
    tasksByStop: dict[str, dict] = Field(default_factory=dict)
    answersByStop: dict[str, str] = Field(default_factory=dict)
    evaluationsByStop: dict[str, dict] = Field(default_factory=dict)


def _serialize_tour(tour: Tour) -> dict:
    progress = tour.progress or {}
    return {
        "tourId": tour.id,
        "status": tour.status,
        "currentStopIndex": tour.current_stop_index,
        "earnedPoints": tour.earned_points,
        "progress": progress,
        "startLocation": progress.get("startLocation"),
        "fromUserLocation": progress.get("fromUserLocation", False),
        "totalDurationMinutes": tour.total_duration_minutes,
        "totalDistanceMeters": tour.total_distance_meters,
        "stops": tour.stops or [],
        "createdAt": tour.created_at.isoformat() if tour.created_at else None,
        "completedAt": tour.completed_at.isoformat() if tour.completed_at else None,
    }


def _owned_tour(db: Session, tour_id: int, user: User) -> Tour:
    tour = db.query(Tour).filter(Tour.id == tour_id, Tour.owner_id == user.id).first()
    if not tour:
        raise HTTPException(status_code=404, detail="Маршрут не знайдено")
    return tour


def _ukrainian_date(value: datetime | None) -> str:
    if not value:
        return ""
    months = (
        "січня", "лютого", "березня", "квітня", "травня", "червня",
        "липня", "серпня", "вересня", "жовтня", "листопада", "грудня",
    )
    return f"{value.day} {months[value.month - 1]}"


@router.post("/generate")
def generate_tour(
    payload: GenerateTourRequest,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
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

    start_location = (
        {"lat": payload.userLocation.lat, "lng": payload.userLocation.lng}
        if payload.userLocation
        else {"lat": 48.5079, "lng": 32.2623}
    )
    tour = Tour(
        owner_id=user.id,
        status="draft",
        current_stop_index=0,
        total_duration_minutes=result["totalDurationMinutes"],
        total_distance_meters=result["totalDistanceMeters"],
        earned_points=0,
        stops=result["stops"],
        progress={
            "currentIndex": 0,
            "phase": "navigate",
            "completedIds": [],
            "skippedIds": [],
            "tasksByStop": {},
            "answersByStop": {},
            "evaluationsByStop": {},
            "startLocation": start_location,
            "fromUserLocation": payload.userLocation is not None,
        },
    )
    db.add(tour)
    db.commit()
    db.refresh(tour)

    return {
        "tourId": tour.id,
        "status": tour.status,
        "currentStopIndex": tour.current_stop_index,
        "earnedPoints": tour.earned_points,
        "progress": tour.progress,
        "fromUserLocation": payload.userLocation is not None,
        "startLocation": start_location,
        "totalDurationMinutes": tour.total_duration_minutes,
        "totalDistanceMeters": tour.total_distance_meters,
        "stops": tour.stops,
    }


@router.get("/active")
def get_active_tour(
    db: Session = Depends(get_db), user: User = Depends(get_current_user)
):
    tour = (
        db.query(Tour)
        .filter(Tour.owner_id == user.id, Tour.status == "active")
        .order_by(Tour.created_at.desc())
        .first()
    )
    return {"tour": _serialize_tour(tour) if tour else None}


@router.get("/draft")
def get_latest_draft(
    db: Session = Depends(get_db), user: User = Depends(get_current_user)
):
    tour = (
        db.query(Tour)
        .filter(Tour.owner_id == user.id, Tour.status == "draft")
        .order_by(Tour.created_at.desc(), Tour.id.desc())
        .first()
    )
    return {"tour": _serialize_tour(tour) if tour else None}


@router.get("/history")
def get_tour_history(
    db: Session = Depends(get_db), user: User = Depends(get_current_user)
):
    tours = (
        db.query(Tour)
        .filter(Tour.owner_id == user.id, Tour.status == "completed")
        .order_by(Tour.completed_at.desc(), Tour.id.desc())
        .all()
    )
    history = []
    for tour in tours:
        progress = tour.progress or {}
        completed_ids = set(progress.get("completedIds", []))
        tasks = progress.get("tasksByStop", {})
        evaluations = progress.get("evaluationsByStop", {})
        history.append({
            "id": tour.id,
            "title": f"Маршрут від «{tour.stops[0]['title']}»" if tour.stops else "Міська прогулянка",
            "date": _ukrainian_date(tour.completed_at),
            "duration": f"{tour.total_duration_minutes // 60} год {tour.total_duration_minutes % 60} хв".replace("0 год ", ""),
            "company": "Самостійно",
            "aiScore": tour.earned_points,
            "steps": [
                {
                    "order": stop.get("order", index + 1),
                    "place": stop.get("title", "Локація"),
                    "taskSummary": tasks.get(str(stop.get("locationId")), {}).get("title", "Завдання виконано") if stop.get("locationId") in completed_ids else "Локацію пропущено",
                    "points": int(evaluations.get(str(stop.get("locationId")), {}).get("earnedPoints", 0)) if stop.get("locationId") in completed_ids else 0,
                }
                for index, stop in enumerate(tour.stops or [])
            ],
        })
    return {"history": history}


@router.post("/{tour_id}/start")
def start_tour(
    tour_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    tour = _owned_tour(db, tour_id, user)
    if tour.status != "draft":
        raise HTTPException(status_code=409, detail="Цей маршрут уже не можна почати")

    previous_active = db.query(Tour).filter(
        Tour.owner_id == user.id, Tour.status == "active", Tour.id != tour.id
    ).all()
    for previous in previous_active:
        previous.status = "abandoned"
    tour.status = "active"
    db.commit()
    db.refresh(tour)
    return _serialize_tour(tour)


@router.patch("/{tour_id}/progress")
def update_tour_progress(
    tour_id: int,
    payload: RouteProgressUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    tour = _owned_tour(db, tour_id, user)
    if tour.status != "active":
        raise HTTPException(status_code=409, detail="Маршрут не активний")

    stops = tour.stops or []
    if payload.currentIndex > len(stops):
        raise HTTPException(status_code=422, detail="Некоректний індекс маршруту")
    if payload.currentIndex > tour.current_stop_index + 1:
        raise HTTPException(status_code=422, detail="Не можна пропускати кроки маршруту")
    valid_ids = {stop.get("locationId") for stop in stops}
    if not set(payload.completedIds + payload.skippedIds).issubset(valid_ids):
        raise HTTPException(status_code=422, detail="Локація не належить цьому маршруту")

    state = dict(tour.progress or {})
    previous_completed = set(state.get("completedIds", []))
    previous_skipped = set(state.get("skippedIds", []))
    if set(payload.completedIds) & previous_skipped or set(payload.skippedIds) & previous_completed:
        raise HTTPException(status_code=409, detail="Статус точки вже збережений")
    incoming_statuses = set(payload.completedIds + payload.skippedIds)
    new_statuses = incoming_statuses - previous_completed - previous_skipped
    current_stop_id = stops[tour.current_stop_index].get("locationId") if tour.current_stop_index < len(stops) else None
    if new_statuses and (current_stop_id is None or not new_statuses.issubset({current_stop_id})):
        raise HTTPException(status_code=422, detail="Можна оновити лише поточну точку маршруту")
    if new_statuses and state.get("phase") != "task":
        raise HTTPException(status_code=409, detail="Спочатку підтвердьте прибуття до точки")
    submitted_tasks = {**state.get("tasksByStop", {}), **payload.tasksByStop}
    submitted_answers = {**state.get("answersByStop", {}), **payload.answersByStop}
    for location_id in set(payload.completedIds) - previous_completed:
        task = submitted_tasks.get(str(location_id))
        answer = submitted_answers.get(str(location_id), "")
        if not task:
            raise HTTPException(status_code=422, detail="Завдання для точки не збережене")
        if task.get("type") == "photo" and not answer.startswith("photo:"):
            raise HTTPException(status_code=422, detail="Спочатку збережіть фото-відповідь")
        if task.get("type") != "photo" and not answer.strip():
            raise HTTPException(status_code=422, detail="Введіть текстову відповідь")
    if payload.currentIndex == tour.current_stop_index + 1 and current_stop_id not in incoming_statuses | previous_completed | previous_skipped:
        raise HTTPException(status_code=422, detail="Завершіть або пропустіть поточну точку перед переходом далі")

    completed = previous_completed | set(payload.completedIds)
    skipped = (previous_skipped | set(payload.skippedIds)) - completed
    new_completions = completed - previous_completed

    submitted_evaluations = {**state.get("evaluationsByStop", {}), **payload.evaluationsByStop}
    earned = sum(
        int(submitted_evaluations.get(str(loc_id), {}).get("earnedPoints", 0))
        for loc_id in new_completions
    )

    state.update({
        "currentIndex": max(tour.current_stop_index, payload.currentIndex),
        "phase": payload.phase,
        "completedIds": list(completed),
        "skippedIds": list(skipped),
        "tasksByStop": submitted_tasks,
        "answersByStop": submitted_answers,
        "evaluationsByStop": submitted_evaluations,
    })
    tour.progress = state
    tour.current_stop_index = state["currentIndex"]
    if earned:
        tour.earned_points += earned
        user.points += earned
    if state["currentIndex"] >= len(stops):
        finished_ids = completed | skipped
        if not valid_ids.issubset(finished_ids):
            raise HTTPException(status_code=422, detail="Спочатку завершіть або пропустіть усі точки")
        state["phase"] = "finished"
        tour.progress = state
        tour.status = "completed"
        tour.completed_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(tour)
    return {"tour": _serialize_tour(tour), "totalPoints": user.points}


@router.post("/{tour_id}/cancel")
def cancel_tour(
    tour_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    tour = _owned_tour(db, tour_id, user)
    if tour.status == "active":
        tour.status = "abandoned"
        db.commit()
    return {"ok": True}


@router.post("/{tour_id}/stops/{location_id}/photo")
async def save_stop_photo(
    tour_id: int,
    location_id: int,
    image: UploadFile = File(...),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    tour = _owned_tour(db, tour_id, user)
    state = dict(tour.progress or {})
    current_index = tour.current_stop_index
    stops = tour.stops or []
    if tour.status != "active" or current_index >= len(stops):
        raise HTTPException(status_code=409, detail="Немає активного фото-завдання")
    if state.get("phase") != "task" or stops[current_index].get("locationId") != location_id:
        raise HTTPException(status_code=409, detail="Фото можна додати лише для поточної точки")
    task = state.get("tasksByStop", {}).get(str(location_id))
    if not task or task.get("type") != "photo":
        raise HTTPException(status_code=409, detail="Для цієї точки не призначено фото-завдання")
    if image.content_type not in {"image/jpeg", "image/png", "image/webp"}:
        raise HTTPException(status_code=415, detail="Підтримуються JPEG, PNG та WebP")

    content = await image.read(5 * 1024 * 1024 + 1)
    if len(content) > 5 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="Розмір фото має бути до 5 МБ")
    if not content:
        raise HTTPException(status_code=400, detail="Файл фото порожній")

    photo = db.query(TourPhoto).filter(
        TourPhoto.tour_id == tour.id,
        TourPhoto.location_id == location_id,
        TourPhoto.owner_id == user.id,
    ).first()
    if photo:
        photo.data = content
        photo.mime_type = image.content_type
    else:
        photo = TourPhoto(
            tour_id=tour.id,
            owner_id=user.id,
            location_id=location_id,
            mime_type=image.content_type,
            data=content,
        )
        db.add(photo)
    db.flush()
    state["answersByStop"] = {
        **state.get("answersByStop", {}),
        str(location_id): f"photo:{photo.id}",
    }
    tour.progress = state
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409, detail="Не вдалося зберегти фото. Спробуй ще раз")
    return {"photoId": photo.id, "saved": True}


@router.get("/{tour_id}/stops/{location_id}/photo")
def get_stop_photo(
    tour_id: int,
    location_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    _owned_tour(db, tour_id, user)
    photo = db.query(TourPhoto).filter(
        TourPhoto.tour_id == tour_id,
        TourPhoto.location_id == location_id,
        TourPhoto.owner_id == user.id,
    ).first()
    if not photo:
        raise HTTPException(status_code=404, detail="Фото ще не збережено")
    return Response(
        content=photo.data,
        media_type=photo.mime_type,
        headers={"Cache-Control": "private, no-store"},
    )


@router.delete("/{tour_id}/stops/{location_id}/photo")
def delete_stop_photo(
    tour_id: int,
    location_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    tour = _owned_tour(db, tour_id, user)
    photo = db.query(TourPhoto).filter(
        TourPhoto.tour_id == tour_id,
        TourPhoto.location_id == location_id,
        TourPhoto.owner_id == user.id,
    ).first()
    if photo:
        db.delete(photo)
    state = dict(tour.progress or {})
    answers = dict(state.get("answersByStop", {}))
    answers.pop(str(location_id), None)
    state["answersByStop"] = answers
    tour.progress = state
    db.commit()
    return {"ok": True}
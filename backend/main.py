"""CityQuest backend. Запуск: uvicorn main:app --reload"""
from __future__ import annotations

import os
import secrets
import uuid
from typing import Literal, Optional

from fastapi import Depends, FastAPI, File, Form, Header, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

import ai
import store
from routing import build_route, load_places

app = FastAPI(title="CityQuest API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Авторизація через Google -------------------------------------------
# GOOGLE_CLIENT_ID  — Client ID з Google Cloud Console (OAuth client, Web application)
# REQUIRE_AUTH=1    — вимагати вхід; без нього, якщо токена нема, працює користувач «demo»
GOOGLE_CLIENT_ID = os.getenv("GOOGLE_CLIENT_ID")
REQUIRE_AUTH = os.getenv("REQUIRE_AUTH") == "1"
sessions: dict[str, dict] = {}  # токен -> дані користувача (у пам'яті)
DEMO_USER = {"id": "demo", "email": None, "name": "Demo", "picture": None}


class GoogleLogin(BaseModel):
    credential: str  # ID-токен, який фронтенд отримав від Google


def current_user(authorization: Optional[str] = Header(None)) -> dict:
    if authorization:
        user = sessions.get(authorization.removeprefix("Bearer ").strip())
        if user:
            return user
        raise HTTPException(401, "Недійсний токен. Увійдіть ще раз")
    if REQUIRE_AUTH:
        raise HTTPException(401, "Потрібен вхід через Google")
    return DEMO_USER


PLACES = load_places()
PLACES_BY_ID = {p["id"]: p for p in PLACES}


class RouteRequest(BaseModel):
    company: Literal["alone", "couple", "friends", "family"] = "friends"
    minutes: int = Field(120, ge=30, le=480)
    start_lat: float = 48.5079
    start_lon: float = 32.2623
    categories: Optional[list[str]] = None


@app.get("/health")
def health():
    return {"status": "ok", "ai_enabled": ai.ai_enabled()}


@app.post("/api/auth/google")
def google_login(body: GoogleLogin):
    if not GOOGLE_CLIENT_ID:
        raise HTTPException(503, "На сервері не задано GOOGLE_CLIENT_ID")
    from google.auth.transport import requests as g_requests  # pip install google-auth requests
    from google.oauth2 import id_token

    try:
        info = id_token.verify_oauth2_token(body.credential, g_requests.Request(), GOOGLE_CLIENT_ID)
    except ValueError:
        raise HTTPException(401, "Невірний токен Google")
    user = {
        "id": info["sub"],
        "email": info.get("email"),
        "name": info.get("name"),
        "picture": info.get("picture"),
    }
    token = secrets.token_urlsafe(32)
    sessions[token] = user
    return {"token": token, "user": user}


@app.get("/api/auth/me")
def me(user: dict = Depends(current_user)):
    return user


@app.get("/api/places")
def places():
    return PLACES


@app.post("/api/route")
def create_route(req: RouteRequest, user: dict = Depends(current_user)):
    route = build_route(PLACES, req.start_lat, req.start_lon, req.minutes, req.categories)
    if not route["stops"]:
        raise HTTPException(422, "Не вдалося скласти маршрут за такий час. Збільште час.")
    tasks = ai.generate_tasks(route["stops"], req.company)
    route["id"] = uuid.uuid4().hex[:8]
    route["owner"] = user["id"]
    route["tasks"] = [
        {**t, "id": f"{route['id']}-{i}", "done": False, "score": None}
        for i, t in enumerate(tasks)
    ]
    store.routes[route["id"]] = route
    return route


@app.get("/api/route/{route_id}")
def get_route(route_id: str):
    route = store.routes.get(route_id)
    if not route:
        raise HTTPException(404, "Маршрут не знайдено")
    return route


@app.post("/api/route/{route_id}/tasks/{task_id}/submit")
async def submit_task(
    route_id: str,
    task_id: str,
    photo: Optional[UploadFile] = File(None),
    answer: Optional[str] = Form(None),
    user: dict = Depends(current_user),
):
    route = store.routes.get(route_id)
    if not route:
        raise HTTPException(404, "Маршрут не знайдено")
    if route.get("owner") != user["id"]:
        raise HTTPException(403, "Це не ваш маршрут")
    task = next((t for t in route["tasks"] if t["id"] == task_id), None)
    if not task:
        raise HTTPException(404, "Завдання не знайдено")
    if task["done"]:
        raise HTTPException(409, "Завдання вже виконано")
    if not photo and not answer:
        raise HTTPException(422, "Потрібне фото або відповідь")

    image = await photo.read() if photo else None
    place = PLACES_BY_ID[task["place_id"]]
    result = ai.evaluate(task, place, image, photo.content_type if photo else None, answer)

    task["done"], task["score"] = True, result["score"]
    profile = store.add_points(user["id"], result["score"])
    return {"task_id": task_id, **result, "profile": profile}


@app.get("/api/profile")
def profile(user: dict = Depends(current_user)):
    return {**store.get_profile(user["id"]), "name": user["name"], "email": user["email"], "picture": user["picture"]}
import os
import secrets
from typing import Optional

from fastapi import APIRouter, Depends, Header, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session as DBSession

from database import get_db
from models import Session, User

router = APIRouter(prefix="/api/auth", tags=["auth"])

GOOGLE_CLIENT_ID = os.getenv("GOOGLE_CLIENT_ID")
REQUIRE_AUTH = os.getenv("REQUIRE_AUTH") == "1"


class GoogleLogin(BaseModel):
    credential: str


def _get_or_create_demo_user(db: DBSession) -> User:
    user = db.get(User, "demo")
    if not user:
        user = User(id="demo", email=None, points=0)
        db.add(user)
        db.commit()
        db.refresh(user)
    return user


def get_current_user(
    authorization: Optional[str] = Header(None),
    db: DBSession = Depends(get_db),
) -> User:
    if authorization:
        token = authorization.removeprefix("Bearer ").strip()
        session = db.get(Session, token)
        if session and session.user:
            return session.user
        raise HTTPException(401, "Недійсний токен. Увійдіть ще раз")

    if REQUIRE_AUTH:
        raise HTTPException(401, "Потрібен вхід через Google")

    return _get_or_create_demo_user(db)


@router.post("/google")
def google_login(body: GoogleLogin, db: DBSession = Depends(get_db)):
    if not GOOGLE_CLIENT_ID:
        raise HTTPException(503, "На сервері не задано GOOGLE_CLIENT_ID")

    from google.auth.transport import requests as g_requests
    from google.oauth2 import id_token

    try:
        info = id_token.verify_oauth2_token(
            body.credential, g_requests.Request(), GOOGLE_CLIENT_ID
        )
    except ValueError:
        raise HTTPException(401, "Невірний токен Google")

    user_id = info["sub"]
    user = db.get(User, user_id)
    if not user:
        user = User(
            id=user_id,
            email=info.get("email"),
            points=0,
        )
        db.add(user)
    else:
        user.email = info.get("email")

    token = secrets.token_urlsafe(32)
    db.add(Session(token=token, user_id=user.id))
    db.commit()
    db.refresh(user)

    return {
        "token": token,
        "user": {
            "id": user.id,
            "email": user.email,
            "points": user.points,
        },
    }


@router.post("/logout")
def logout(
    authorization: Optional[str] = Header(None),
    db: DBSession = Depends(get_db),
):
    if authorization:
        token = authorization.removeprefix("Bearer ").strip()
        session = db.get(Session, token)
        if session:
            db.delete(session)
            db.commit()
    return {"ok": True}


@router.get("/me")
def me(user: User = Depends(get_current_user)):
    return {
        "id": user.id,
        "email": user.email,
        "points": user.points,
    }
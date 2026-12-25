import html
import os
import httpx
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

router = APIRouter(prefix="/api", tags=["reports"])

TELEGRAM_BOT_TOKEN = os.getenv("TELEGRAM_BOT_TOKEN")
TELEGRAM_CHAT_ID = os.getenv("TELEGRAM_CHAT_ID")


class AiReportPayload(BaseModel):
    task_id: str | int | None = None
    task_title: str | None = None
    task_type: str | None = None
    user_answer: str | None = None
    ai_feedback: str | None = None
    earned_points: int | None = None


@router.post("/report-ai")
async def report_ai_mistake(payload: AiReportPayload):
    if not TELEGRAM_BOT_TOKEN or not TELEGRAM_CHAT_ID:
        raise HTTPException(
            status_code=500,
            detail="Telegram credentials are not configured",
        )

    title = html.escape(str(payload.task_title or "Без назви"))
    task_id = html.escape(str(payload.task_id or "—"))
    answer = html.escape(str(payload.user_answer or "Фото / не передано"))
    feedback = html.escape(str(payload.ai_feedback or "—"))

    text = (
        "🚨 <b>Помічено помилку ШІ-гіда</b>\n\n"
        f"<b>Завдання:</b> {title} (ID: <code>{task_id}</code>)\n"
        f"<b>Тип:</b> {payload.task_type or '—'}\n"
        f"<b>Бали:</b> {payload.earned_points if payload.earned_points is not None else '—'}\n\n"
        f"<b>Відповідь користувача:</b>\n{answer}\n\n"
        f"<b>Відгук ШІ:</b>\n{feedback}"
    )

    url = f"https://api.telegram.org/bot{TELEGRAM_BOT_TOKEN}/sendMessage"

    async with httpx.AsyncClient(timeout=10.0) as client:
        response = await client.post(
            url,
            json={
                "chat_id": TELEGRAM_CHAT_ID,
                "text": text,
                "parse_mode": "HTML",
            },
        )

    if response.status_code != 200:
        raise HTTPException(
            status_code=502,
            detail="Не вдалося надіслати повідомлення в Telegram",
        )

    return {"ok": True}
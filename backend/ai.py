"""Gemini: генерація завдань і оцінка відповідей.

Без GEMINI_API_KEY працює «заглушка», щоб фронтенд і демо не залежали від ШІ.
"""
from __future__ import annotations

import json
import os

MODEL = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")
API_KEY = os.getenv("GEMINI_API_KEY")

_client = None


def _get_client():
    global _client
    if _client is None:
        from google import genai  # pip install google-genai
        _client = genai.Client(api_key=API_KEY)
    return _client


def ai_enabled() -> bool:
    return bool(API_KEY)


def _fallback_task(place: dict) -> dict:
    return {
        "place_id": place["id"],
        "type": "photo",
        "story": place["description"],
        "text": f"Сфотографуй найцікавішу деталь: {place['name']}.",
    }


def generate_tasks(stops: list[dict], company: str) -> list[dict]:
    """Одне завдання на кожну точку, одним запитом до Gemini."""
    if not ai_enabled():
        return [_fallback_task(p) for p in stops]

    from google.genai import types

    places_text = "\n".join(f"- id={p['id']}; {p['name']}: {p['description']}" for p in stops)
    prompt = (
        "Ти гід-квестмейкер по місту Кропивницький. Українською мовою для компанії "
        f"«{company}» для кожного місця придумай: коротку цікаву історію (1–2 речення, "
        "лише достовірні факти з опису) і ОДНЕ завдання. type = \"photo\" (зробити фото "
        "чогось конкретного, що видно на місці) або \"riddle\" (загадка/питання, відповідь "
        "на яке можна знайти на місці). Не вигадуй фактів.\n"
        'Поверни JSON-масив: [{"place_id":"...","type":"photo|riddle","story":"...","text":"..."}].\n'
        f"Місця:\n{places_text}"
    )
    try:
        resp = _get_client().models.generate_content(
            model=MODEL,
            contents=prompt,
            config=types.GenerateContentConfig(response_mime_type="application/json"),
        )
        data = json.loads(resp.text)
        by_id = {t["place_id"]: t for t in data if isinstance(t, dict) and "place_id" in t}
        return [by_id.get(p["id"]) or _fallback_task(p) for p in stops]
    except Exception:
        return [_fallback_task(p) for p in stops]


def evaluate(task: dict, place: dict, image: bytes | None, mime: str | None, answer: str | None) -> dict:
    """Повертає {score: 0-100, comment: str}."""
    if not ai_enabled():
        return {"score": 80, "comment": "Демо-режим: ШІ вимкнено, завдання зараховано."}

    from google.genai import types

    prompt = (
        f"Місце: {place['name']}. Завдання: {task['text']}\n"
        "Оціни виконання від 0 до 100: чи на фото/у відповіді справді те, що просили? "
        "Будь доброзичливим. Коментар 1–2 речення українською.\n"
        'Поверни JSON: {"score": число, "comment": "..."}'
    )
    contents: list = [prompt]
    if answer:
        contents.append(f"Відповідь користувача: {answer}")
    if image:
        contents.append(types.Part.from_bytes(data=image, mime_type=mime or "image/jpeg"))
    try:
        resp = _get_client().models.generate_content(
            model=MODEL,
            contents=contents,
            config=types.GenerateContentConfig(response_mime_type="application/json"),
        )
        data = json.loads(resp.text)
        score = max(0, min(100, int(data.get("score", 0))))
        return {"score": score, "comment": str(data.get("comment", ""))}
    except Exception:
        return {"score": 50, "comment": "Не вдалося перевірити ШІ, зараховано частково."}

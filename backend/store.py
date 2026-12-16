"""Сховище в пам'яті. Для хакатону достатньо; потім можна замінити на SQLite."""
from __future__ import annotations

routes: dict[str, dict] = {}
profiles: dict[str, dict] = {}

TITLES = ["Шукач маршрутів", "Мандрівник", "Знавець міста", "Хроніка міста"]
POINTS_PER_LEVEL = 100


def get_profile(user_id: str) -> dict:
    p = profiles.setdefault(user_id, {"points": 0})
    level = p["points"] // POINTS_PER_LEVEL + 1
    return {
        "user_id": user_id,
        "points": p["points"],
        "level": level,
        "title": TITLES[min(level - 1, len(TITLES) - 1)],
        "points_to_next_level": POINTS_PER_LEVEL - p["points"] % POINTS_PER_LEVEL,
    }


def add_points(user_id: str, points: int) -> dict:
    profiles.setdefault(user_id, {"points": 0})["points"] += points
    return get_profile(user_id)

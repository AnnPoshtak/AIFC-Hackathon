"""Побудова маршруту — звичайний алгоритм, без ШІ."""
from __future__ import annotations

import json
import math
from pathlib import Path

PLACES_FILE = Path(__file__).parent / "places.json"

WALK_SPEED_KMH = 4.5      # середня швидкість пішки
DETOUR_FACTOR = 1.3       # дороги не по прямій
DEFAULT_START_BACK = False


def load_places() -> list[dict]:
    return json.loads(PLACES_FILE.read_text(encoding="utf-8"))


def haversine_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    r = 6371.0
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dphi = p2 - p1
    dlmb = math.radians(lon2 - lon1)
    a = math.sin(dphi / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dlmb / 2) ** 2
    return 2 * r * math.asin(math.sqrt(a))


def walk_minutes(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    km = haversine_km(lat1, lon1, lat2, lon2) * DETOUR_FACTOR
    return km / WALK_SPEED_KMH * 60


def build_route(
    places: list[dict],
    start_lat: float,
    start_lon: float,
    minutes: int,
    categories: list[str] | None = None,
) -> dict:
    """Жадібно: щоразу йдемо до найближчого місця, поки влазимо в час."""
    pool = [p for p in places if not categories or p["category"] in categories]
    cur_lat, cur_lon = start_lat, start_lon
    left = float(minutes)
    stops: list[dict] = []
    total_walk = 0.0

    while pool:
        pool.sort(key=lambda p: walk_minutes(cur_lat, cur_lon, p["lat"], p["lon"]))
        nxt = None
        for p in pool:
            walk = walk_minutes(cur_lat, cur_lon, p["lat"], p["lon"])
            if walk + p["visit_minutes"] <= left:
                nxt = (p, walk)
                break
        if nxt is None:
            break
        p, walk = nxt
        pool.remove(p)
        left -= walk + p["visit_minutes"]
        total_walk += walk
        cur_lat, cur_lon = p["lat"], p["lon"]
        stops.append({**p, "walk_minutes_from_previous": round(walk)})

    used = minutes - left
    return {
        "stops": stops,
        "total_minutes": round(used),
        "walk_minutes": round(total_walk),
    }

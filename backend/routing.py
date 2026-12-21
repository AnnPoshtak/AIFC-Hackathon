import math
import random
from typing import Sequence

from models import Location

WALK_SPEED_KMH = 4.0
DETOUR_FACTOR = 1.35
DEFAULT_UNLIMITED_STAY_MINUTES = 15  # коротка міська пауза на локації без точного часу відвідування


def haversine_meters(lat1: float, lng1: float, lat2: float, lng2: float) -> float:
    """Відстань по прямій між двома координатами в метрах."""
    r = 6_371_000.0
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dphi = math.radians(lat2 - lat1)
    dlmb = math.radians(lng2 - lng1)
    a = (
        math.sin(dphi / 2) ** 2
        + math.cos(p1) * math.cos(p2) * math.sin(dlmb / 2) ** 2
    )
    return 2 * r * math.asin(math.sqrt(a))


def distance_and_walk_time(lat1: float, lng1: float, lat2: float, lng2: float) -> tuple[int, int]:
    """Повертає (відстань_у_метрах, час_ходьби_у_хвилинах) з урахуванням кривизни вулиць."""
    meters = haversine_meters(lat1, lng1, lat2, lng2) * DETOUR_FACTOR
    km = meters / 1000.0
    minutes = (km / WALK_SPEED_KMH) * 60.0
    return round(meters), max(1, round(minutes)) if meters > 20 else 0


def _normalize_category(value: str) -> str:
    aliases = {
        "history": "історія",
        "nature": "природа",
        "parks": "природа",
        "culture": "культура",
        "museums": "культура",
        "architecture": "архітектура",
        "science": "наука",
        "art": "мистецтво",
        "literature": "література",
        "religion": "релігія",
        "sport": "спорт",
        "entertainment": "розваги",
        "kids": "відпочинок з дітьми",
    }
    normalized = " ".join((value or "").strip().lower().split())
    return aliases.get(normalized, normalized)


def _matches_categories(location: Location, requested_categories: list[str]) -> bool:
    if not requested_categories:
        return True
    loc_cats = {_normalize_category(c) for c in (location.categories or [])}
    req_cats = {_normalize_category(c) for c in requested_categories if c.strip()}
    return bool(loc_cats & req_cats)


def build_tour_stops(
    locations: Sequence[Location],
    start_lat: float,
    start_lng: float,
    max_duration_minutes: int,
    categories: list[str] | None = None,
    only_free: bool = False,
    excluded_location_ids: list[int] | None = None,
    seed: int | None = None,
) -> dict:
    """
    Жадібний алгоритм: щоразу обираємо найближчу локацію, яка підходить
    під фільтри і вкладається в залишок часу.
    """
    req_cats = categories or []
    base_pool = [
        loc
        for loc in locations
        if (not only_free or loc.is_free) and _matches_categories(loc, req_cats)
    ]

    excluded_ids = set(excluded_location_ids or [])
    pool = [loc for loc in base_pool if loc.id not in excluded_ids]

    # Якщо повторна генерація виключила занадто багато локацій — дозволяємо
    # повторно використати базовий пул, але seed усе одно змінить маршрут.
    if not pool:
        pool = list(base_pool)

    cur_lat, cur_lng = start_lat, start_lng
    left_minutes = max_duration_minutes
    total_duration = 0
    total_distance = 0
    stops: list[dict] = []

    rng = random.Random(seed if seed is not None else random.SystemRandom().randint(1, 2**63 - 1))

    while pool:
        # Сортуємо локації за відстанню і випадково вибираємо одну з кількох
        # найближчих придатних точок. Це дає новий маршрут при перегенерації.
        pool.sort(key=lambda loc: haversine_meters(cur_lat, cur_lng, loc.lat, loc.lng))

        candidates = []
        for loc in pool:
            dist_m, walk_min = distance_and_walk_time(cur_lat, cur_lng, loc.lat, loc.lng)
            stay_min = (
                loc.stay_duration_minutes
                if loc.stay_duration_minutes > 0
                else DEFAULT_UNLIMITED_STAY_MINUTES
            )
            if walk_min + stay_min <= left_minutes:
                candidates.append((loc, dist_m, walk_min, stay_min))

        if not candidates:
            break

        # У міксі переважають короткі локації: памʼятники, деталі фасадів,
        # сквери та пішохідні точки. Великі музеї й виставки додаються рідше,
        # щоб маршрут відчувався різноманітним, а не проходив лише крізь 1–2 точки.
        small = [item for item in candidates if item[3] <= 20]
        medium = [item for item in candidates if 20 < item[3] <= 45]
        large = [item for item in candidates if item[3] > 45]

        roll = rng.random()
        if roll < 0.70 and small:
            preferred = small
        elif roll < 0.92 and medium:
            preferred = medium
        elif large:
            preferred = large
        else:
            preferred = candidates

        candidate_count = min(5, len(preferred))
        chosen = rng.choice(preferred[:candidate_count])

        loc, dist_m, walk_min, stay_min = chosen
        pool.remove(loc)

        step_time = walk_min + stay_min
        left_minutes -= step_time
        total_duration += step_time
        total_distance += dist_m
        cur_lat, cur_lng = loc.lat, loc.lng

        stops.append(
            {
                "order": len(stops) + 1,
                "locationId": loc.id,
                "title": loc.title,
                "address": loc.address,
                "description": loc.description,
                "googleMapsUrl": loc.google_maps_url,
                "lat": loc.lat,
                "lng": loc.lng,
                "isFree": loc.is_free,
                "distanceFromPrevMeters": dist_m,
                "walkTimeFromPrevMinutes": walk_min,
                "stayDurationMinutes": stay_min,
            }
        )

    return {
        "totalDurationMinutes": total_duration,
        "totalDistanceMeters": total_distance,
        "stops": stops,
    }


def build_random_tour_stops(
    locations: Sequence[Location],
    start_lat: float,
    start_lng: float,
    max_duration_minutes: int,
    seed: int | None = None,
    exclude_ids: list[int] | None = None,
) -> dict:
    """
    Генерує випадковий маршрут з урахуванням максимальної тривалості
    та можливістю виключення певних локацій за їхніми ID.
    """
    if seed is not None:
        random.seed(seed)

    available_locations = [
        loc for loc in locations if loc.id not in (exclude_ids or [])
    ]
    random.shuffle(available_locations)

    cur_lat, cur_lng = start_lat, start_lng
    left_minutes = max_duration_minutes
    total_duration = 0
    total_distance = 0
    stops: list[dict] = []

    for loc in available_locations:
        dist_m, walk_min = distance_and_walk_time(cur_lat, cur_lng, loc.lat, loc.lng)
        stay_min = (
            loc.stay_duration_minutes
            if loc.stay_duration_minutes > 0
            else DEFAULT_UNLIMITED_STAY_MINUTES
        )
        if walk_min + stay_min <= left_minutes:
            stops.append(
                {
                    "order": len(stops) + 1,
                    "locationId": loc.id,
                    "title": loc.title,
                    "address": loc.address,
                    "description": loc.description,
                    "googleMapsUrl": loc.google_maps_url,
                    "lat": loc.lat,
                    "lng": loc.lng,
                    "isFree": loc.is_free,
                    "distanceFromPrevMeters": dist_m,
                    "walkTimeFromPrevMinutes": walk_min,
                    "stayDurationMinutes": stay_min,
                }
            )
            step_time = walk_min + stay_min
            left_minutes -= step_time
            total_duration += step_time
            total_distance += dist_m
            cur_lat, cur_lng = loc.lat, loc.lng

    return {
        "totalDurationMinutes": total_duration,
        "totalDistanceMeters": total_distance,
        "stops": stops,
    }
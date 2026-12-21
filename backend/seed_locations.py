import csv
import io
import re
import urllib.request

from database import Base, SessionLocal, engine
from models import Location

SPREADSHEET_ID = "1yE8VOwbOBWG1Wmvy5BHm5V5i-i3DLFJGcNkUXb0iumM"
GID = "0"
CSV_URL = f"https://docs.google.com/spreadsheets/d/{SPREADSHEET_ID}/export?format=csv&gid={GID}"

# Приблизні межі Кропивницького та найближчих околиць для sanity-check
KROP_LAT_MIN, KROP_LAT_MAX = 48.40, 48.62
KROP_LNG_MIN, KROP_LNG_MAX = 32.10, 32.40


def _is_valid_coords(lat: float, lng: float) -> bool:
    return -90.0 <= lat <= 90.0 and -180.0 <= lng <= 180.0


def _is_in_city(lat: float, lng: float) -> bool:
    return KROP_LAT_MIN <= lat <= KROP_LAT_MAX and KROP_LNG_MIN <= lng <= KROP_LNG_MAX


def _find_coords_in_text(text: str, is_html: bool = False) -> tuple[float | None, float | None, str]:
    """
    Шукає координати у тексті.
    Повертає (lat, lng, source), де source показує, наскільки точний це збіг.
    """
    # 1. Найточніші координати саме піна (мітки закладу)
    exact_patterns = (
        (r"!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)", "pin(!3d!4d)"),
        (r"[?&](?:q|ll)=(-?\d+\.\d+),(-?\d+\.\d+)", "query(q/ll)"),
    )
    for pattern, source in exact_patterns:
        match = re.search(pattern, text)
        if match:
            lat, lng = float(match.group(1)), float(match.group(2))
            if _is_valid_coords(lat, lng):
                return lat, lng, source

    # 2. Fallback на центр камери — ТІЛЬКИ для URL (у HTML там часто сміття)
    if not is_html:
        fallback_patterns = (
            (r"@(-?\d+\.\d+),(-?\d+\.\d+)", "camera(@)"),
            (r"center=(-?\d+\.\d+)%2C(-?\d+\.\d+)", "center(%2C)"),
            (r"center=(-?\d+\.\d+),(-?\d+\.\d+)", "center(,)"),
        )
        for pattern, source in fallback_patterns:
            match = re.search(pattern, text)
            if match:
                lat, lng = float(match.group(1)), float(match.group(2))
                if _is_valid_coords(lat, lng):
                    return lat, lng, source

    return None, None, ""


def extract_coords(url: str) -> tuple[float | None, float | None, str]:
    """Витягує (lat, lng, source) із посилання Google Maps (у тому числі скороченого)."""
    if not url:
        return None, None, ""

    # Спочатку пробуємо прямо в переданому URL
    lat, lng, source = _find_coords_in_text(url, is_html=False)
    if lat is not None and source in ("pin(!3d!4d)", "query(q/ll)"):
        return lat, lng, source

    # Якщо координати в самому URL не знайдені або це лише центр камери (@) —
    # розгортаємо посилання й перевіряємо фінальний URL та HTML
    try:
        req = urllib.request.Request(
            url,
            headers={
                "User-Agent": (
                    "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 "
                    "(KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
                ),
                "Accept-Language": "uk-UA,uk;q=0.9,en;q=0.8",
            },
        )
        with urllib.request.urlopen(req, timeout=12) as resp:
            full_url = resp.geturl()

            # 1) Шукаємо в фінальному URL (пріоритет — пін)
            f_lat, f_lng, f_source = _find_coords_in_text(full_url, is_html=False)
            if f_lat is not None and f_source in ("pin(!3d!4d)", "query(q/ll)"):
                return f_lat, f_lng, f_source

            # 2) Якщо в URL не було точного піна — перевіряємо HTML
            html = resp.read().decode("utf-8", errors="ignore")
            h_lat, h_lng, h_source = _find_coords_in_text(html, is_html=True)
            if h_lat is not None:
                return h_lat, h_lng, f"html:{h_source}"

            # 3) Якщо і в HTML немає піна — беремо центр камери з фінального URL
            if f_lat is not None:
                return f_lat, f_lng, f_source

            # 4) Останній шанс — якщо був центр камери в початковому URL
            if lat is not None:
                return lat, lng, source

            print(f"  [DEBUG] Не знайдено координат. Final URL: {full_url[:140]}")
    except Exception as e:
        print(f"  [DEBUG] Помилка запиту {url}: {e}")
        # Якщо мережа не відповіла, але в початковому URL хоч щось було
        if lat is not None:
            return lat, lng, f"fallback:{source}"

    return None, None, ""


def parse_free_and_note(value: str) -> tuple[bool, str | None]:
    """Розбиває 'Ні(іноді безкоштовні дні)' на (False, 'іноді безкоштовні дні')."""
    text = (value or "").strip()
    note_match = re.search(r"\((.*?)\)", text)
    price_note = note_match.group(1).strip() if note_match else None

    main_part = re.sub(r"\(.*?\)", "", text).strip().lower()
    is_free = main_part in ("так", "true", "1", "yes", "безкоштовно", "+")
    return is_free, (price_note or None)


def parse_categories(value: str) -> list[str]:
    if not value:
        return []
    return [item.strip() for item in value.split(",") if item.strip()]


def parse_duration(value: str, default: int = 30) -> int:
    """Повертає тривалість у хвилинах або 0, якщо час не обмежений."""
    text = (value or "").strip().lower()
    if any(phrase in text for phrase in ("скільки завгодно", "без обмежень", "необмежено")):
        return 0
    match = re.search(r"\d+", text)
    return int(match.group()) if match else default


def clean_text(value: str | None) -> str | None:
    if not value:
        return None
    cleaned = re.sub(r"\s+", " ", value).strip()
    return cleaned or None


def sync_locations():
    Base.metadata.create_all(bind=engine)

    print("Завантажую Google Таблицю...")
    with urllib.request.urlopen(CSV_URL, timeout=15) as response:
        content = response.read().decode("utf-8")

    rows = list(csv.reader(io.StringIO(content)))
    header_idx = None
    for i, row in enumerate(rows):
        if row and "Назва локації" in row[0]:
            header_idx = i
            break

    if header_idx is None:
        print("Помилка: не знайдено рядок із заголовком 'Назва локації'")
        return

    headers = [h.strip() for h in rows[header_idx]]
    data_rows = rows[header_idx + 1 :]

    db = SessionLocal()
    added, updated, skipped = 0, 0, 0

    try:
        for raw_row in data_rows:
            if not raw_row or not any(cell.strip() for cell in raw_row):
                continue

            row = {headers[i]: (raw_row[i] if i < len(raw_row) else "") for i in range(len(headers))}

            title = clean_text(row.get("Назва локації"))
            if not title:
                continue

            maps_url = clean_text(row.get("Google Maps"))
            lat, lng, source = extract_coords(maps_url or "")

            if lat is None or lng is None:
                print(f"[SKIP] Не вдалося витягнути координати для: {title}")
                skipped += 1
                continue

            warn = ""
            if not _is_in_city(lat, lng):
                warn = "  <-- УВАГА: координати поза межами міста!"
            elif "camera" in source or "center" in source:
                warn = "  <-- (взято центр камери, бажано перевірити пін)"

            print(f"[OK] {title}: {lat}, {lng} [{source}]{warn}")

            is_free, price_note = parse_free_and_note(row.get("Безкоштовно?", ""))

            data = {
                "title": title,
                "description": clean_text(row.get("Короткий опис")),
                "address": clean_text(row.get("Адреса")),
                "google_maps_url": maps_url,
                "lat": lat,
                "lng": lng,
                "is_free": is_free,
                "price_note": price_note,
                "stay_duration_minutes": parse_duration(row.get("час відвідування в хвилинах", ""), default=30),
                "categories": parse_categories(row.get("Категорія", "")),
            }

            existing = db.query(Location).filter(Location.title == title).first()
            if existing:
                for key, val in data.items():
                    setattr(existing, key, val)
                updated += 1
            else:
                db.add(Location(**data))
                added += 1

        db.commit()
        print(f"\nГотово! Додано: {added}, оновлено: {updated}, пропущено: {skipped}")
    finally:
        db.close()


if __name__ == "__main__":
    sync_locations()
import csv
import io
import re
import json
import time
import urllib.parse
import urllib.request

from database import Base, SessionLocal, engine
from models import Location

SPREADSHEET_ID = "1yE8VOwbOBWG1Wmvy5BHm5V5i-i3DLFJGcNkUXb0iumM"
GID = "0"
CSV_URL = f"https://docs.google.com/spreadsheets/d/{SPREADSHEET_ID}/export?format=csv&gid={GID}"


def _find_coords_in_text(text: str) -> tuple[float | None, float | None]:
    for pattern in (
        r"!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)",
        r"[?&](?:q|ll)=(-?\d+\.\d+),(-?\d+\.\d+)",
    ):
        match = re.search(pattern, text)
        if match:
            return float(match.group(1)), float(match.group(2))
    return None, None


def extract_coords(url: str) -> tuple[float | None, float | None]:
    """Витягує (lat, lng) із посилання Google Maps (навіть якщо воно скорочене)."""
    if not url:
        return None, None

    # Спочатку пробуємо знайти прямо в переданому URL
    lat, lng = _find_coords_in_text(url)
    if lat is not None:
        return lat, lng

    # Якщо це коротке посилання — робимо запит і дивимось фінальний URL + тіло сторінки
    try:
        req = urllib.request.Request(
            url,
            headers={
                "User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/120.0 Safari/537.36",
                "Accept-Language": "uk-UA,uk;q=0.9,en;q=0.8",
            },
        )
        with urllib.request.urlopen(req, timeout=10) as resp:
            full_url = resp.geturl()
            lat, lng = _find_coords_in_text(full_url)
            if lat is not None:
                return lat, lng

            html = resp.read().decode("utf-8", errors="ignore")
            lat, lng = _find_coords_in_text(html)
            if lat is not None:
                return lat, lng

            print(f"  [DEBUG] Не знайдено координат. Final URL: {full_url[:120]}")
    except Exception as e:
        print(f"  [DEBUG] Помилка запиту {url}: {e}")

    return None, None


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
    with urllib.request.urlopen(CSV_URL) as response:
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
            lat, lng = extract_coords(maps_url or "")

            if lat is None or lng is None:
                lat, lng = geocode_address(title, clean_text(row.get("Адреса")))
                if lat is not None:
                    time.sleep(1.1)

            if lat is None or lng is None:
                print(f"[SKIP] Не вдалося витягнути координати для: {title}")
                skipped += 1
                continue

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
        print(f"Готово! Додано: {added}, оновлено: {updated}, пропущено: {skipped}")
    finally:
        db.close()


def geocode_address(title: str, address: str | None) -> tuple[float | None, float | None]:
    """Резерв для коротких Google-посилань, що не містять координат точки."""
    query_parts = [title]
    if address:
        query_parts.append(address)
    query_parts.append("Кропивницький, Україна")
    query = ", ".join(query_parts)

    try:
        url = (
            "https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1"
            "&addressdetails=1&accept-language=uk&q="
            + urllib.parse.quote(query)
        )
        req = urllib.request.Request(
            url,
            headers={"User-Agent": "CityQuest/1.0 (annposhtak@gmail.com)"},
        )
        with urllib.request.urlopen(req, timeout=12) as response:
            data = json.loads(response.read().decode("utf-8"))
        if data:
            return float(data[0]["lat"]), float(data[0]["lon"])
    except Exception as e:
        print(f"  [DEBUG] Геокодування не вдалося для {title}: {e}")

    return None, None


if __name__ == "__main__":
    sync_locations()
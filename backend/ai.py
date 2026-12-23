"""Локальна оцінка текстових відповідей для CityQuest (Gemma-2-2B через llama-cpp-python)."""
import json
import os
import re
import threading
import time

try:
    from dotenv import load_dotenv
    load_dotenv()
except ImportError:
    pass

LOCAL_MODEL_PATH = os.getenv("LOCAL_MODEL_PATH", "./models/gemma-2-2b-it-Q4_K_M.gguf")
LOCAL_REPO_ID = "bartowski/gemma-2-2b-it-GGUF"
LOCAL_FILENAME = "gemma-2-2b-it-Q4_K_M.gguf"

# 0 = стабільний CPU-інференс
N_GPU_LAYERS = int(os.getenv("N_GPU_LAYERS", "0"))
CPU_COUNT = os.cpu_count() or 4
N_THREADS = int(os.getenv("N_THREADS", str(CPU_COUNT)))
N_THREADS_BATCH = int(os.getenv("N_THREADS_BATCH", str(CPU_COUNT)))

_llm = None
_llm_lock = threading.Lock()

PROMPT_HEADER = """Ти — теплий, привітний друг-гід у грі CityQuest. Говори так, ніби гуляєш із гравцем містом і щиро радієш його ідеям.
Оціни відповідь гравця ЗА УМОВОЮ ЗАВДАННЯ (не за довжиною тексту), але будь щедрим на бали за живі думки та фантазію.
Поверни ТІЛЬКИ один JSON-об'єкт без markdown:
{"points": 44, "feedback": "Клас! Короткий теплий відгук українською 😊"}

Шкала points (0..50):
- 0..10: спам, образи, порожнеча або зовсім не по темі.
- 20..30: суха відписка або грайливе відхилення від умови — без критики й без «неправильно».
- 38..45: хороша відповідь по завданню (колір, 1-3 слова, емодзі, коротка думка).
- 46..50: яскрава деталь, фантазія, цікава історія або дотепність.

Правила feedback:
- 1–2 короткі теплі речення українською (можна 1 доречний емодзі, без лапок усередині).
- 38..50: щиро похвали («Вау!», «Ого!», «Клас!», «Супер!»).
- 15..30: підтримай і підколюй по-дружньому («Хі-хі, цікавий хід, хоч і трохи повз умову!»).
- 0..10: м'яко підбадьор («Ой,» або «Ех,» і запроси спробувати ще).
- Не відмінюй назву локації і не переказуй відповідь гравця слово в слово."""

INJECTION_PATTERNS = [
    r"earnedpoints",
    r"feedback",
    r"ігноруй\s+(усі\s+|попередні\s+)?(правила|інструкції)",
    r"забудь\s+(усі\s+|попередні\s+)?(правила|інструкції)",
    r"ignore\s+(all\s+|previous\s+)?instructions",
    r"поверни\s+(цей\s+)?json",
]

META_MARKERS = (
    "відповідь гравця",
    "виконання умови",
    "довжиною тексту",
    "короткий природний відгук",
    "короткий теплий відгук",
    "збирається до завдання",
)

HARSH_PHRASES = (
    "не зовсім вдало",
    "не так як потрібно",
    "неправильно",
    "помилка",
    "провал",
    "це ж трохи не так",
)


def _get_local_llm():
    global _llm
    if _llm is None:
        from llama_cpp import Llama

        common_kwargs = dict(
            n_ctx=1024,
            n_batch=512,
            n_gpu_layers=N_GPU_LAYERS,
            n_threads=N_THREADS,
            n_threads_batch=N_THREADS_BATCH,
            logits_all=False,
            use_mmap=True,
            verbose=False,
        )

        if os.path.exists(LOCAL_MODEL_PATH):
            print(f"[ai_tasks] Завантажую локальний файл: {LOCAL_MODEL_PATH}")
            _llm = Llama(model_path=LOCAL_MODEL_PATH, **common_kwargs)
        else:
            print(f"[ai_tasks] Файл не знайдено, скачую {LOCAL_FILENAME} з Hugging Face...")
            _llm = Llama.from_pretrained(
                repo_id=LOCAL_REPO_ID,
                filename=LOCAL_FILENAME,
                **common_kwargs,
            )
    return _llm


def warmup():
    """Завантажує модель і прогріває контекст."""
    try:
        t0 = time.perf_counter()
        with _llm_lock:
            llm = _get_local_llm()
            llm.create_chat_completion(
                messages=[{"role": "user", "content": f'{PROMPT_HEADER}\n\nЗавдання: Колір | Відповідь: "синій"'}],
                temperature=0.0,
                max_tokens=1,
            )
        print(f"[ai_tasks] Модель прогріта за {time.perf_counter() - t0:.2f} с")
    except Exception as e:
        print(f"[ai_tasks] Не вдалося прогріти модель: {e}")


def ai_enabled() -> bool:
    return True


def _is_prompt_injection(text: str | None) -> bool:
    if not text:
        return False
    lowered = text.lower()
    return any(re.search(pattern, lowered) for pattern in INJECTION_PATTERNS)


def _clean_feedback(text: str) -> str:
    cleaned = re.sub(r"\s+", " ", text).strip().strip('"«»')
    cleaned = re.sub(r"^(?:FEEDBACK|ФІДБЕК|POINTS|БАЛИ)\s*:\s*", "", cleaned, flags=re.IGNORECASE).strip()
    cleaned = re.sub(r"\s+([.,!?…])", r"\1", cleaned)
    if re.fullmatch(r"\d{1,3}", cleaned):
        return ""
    return cleaned


def _align_points_with_tone(points: int, feedback: str) -> int:
    lowered = feedback.lower()
    if re.match(r"^(ой|ех)\b", lowered) and points >= 40:
        return 25
    return points


def _parse_result(raw_content: str) -> dict:
    text = raw_content.strip().replace("```json", "").replace("```", "").strip()
    if not text:
        raise ValueError("Порожня відповідь моделі")

    json_match = re.search(r"\{.*?\}", text, re.DOTALL)
    if json_match:
        try:
            data = json.loads(json_match.group(0))
            raw_pts = data.get("earnedPoints", data.get("points"))
            feedback = _clean_feedback(str(data.get("feedback", "")))
            if raw_pts is not None and feedback:
                points = max(0, min(50, int(float(raw_pts))))
                return {"earnedPoints": _align_points_with_tone(points, feedback), "feedback": feedback}
        except Exception:
            pass

    lines = [ln.strip() for ln in text.splitlines() if ln.strip()]
    joined = " ".join(lines)

    m = re.search(r"(?:^|\s)(\d{1,2})(?:/50)?\s*\|\s*(.+)$", joined)
    if m:
        points = max(0, min(50, int(m.group(1))))
        feedback = _clean_feedback(m.group(2))
        if feedback:
            return {"earnedPoints": _align_points_with_tone(points, feedback), "feedback": feedback}

    feedback = _clean_feedback(joined) or "Клас! Гарна реакція на місце."
    lowered = feedback.lower()
    if re.match(r"^(вау|ого|клас|супер)\b", lowered):
        points = 44
    elif re.match(r"^(ой|ех)\b", lowered):
        points = 25
    else:
        points = 38
    return {"earnedPoints": points, "feedback": feedback}


def evaluate(location_title: str, task_text: str, answer: str | None = None) -> dict:
    if not answer or not answer.strip():
        return {
            "earnedPoints": 0,
            "feedback": "Ой, поле відповіді порожнє! Напиши хоча б пару слів 😊",
        }

    if _is_prompt_injection(answer):
        return {
            "earnedPoints": 0,
            "feedback": "Хороша спроба зламати гід-бота, але хакерські трюки не рахуються! Спробуй відповісти чесно 😉",
        }

    safe_loc = location_title.strip()[:120]
    safe_task = task_text.strip()[:240]
    safe_answer = answer.strip()[:300]

    full_prompt = (
        f"{PROMPT_HEADER}\n\n"
        f"Локація: {safe_loc}\n"
        f"Завдання: {safe_task}\n"
        f'Відповідь: "{safe_answer}"'
    )

    try:
        t0 = time.perf_counter()
        with _llm_lock:
            llm = _get_local_llm()
            resp = llm.create_chat_completion(
                messages=[{"role": "user", "content": full_prompt}],
                temperature=0.62,
                top_p=0.92,
                repeat_penalty=1.1,
                max_tokens=150,
                stop=["<end_of_turn>", "\nЛокація:", "\nЗавдання:"],
            )
        elapsed = time.perf_counter() - t0
        raw_content = resp["choices"][0]["message"]["content"]
        result = _parse_result(raw_content)

        fb_lower = result["feedback"].lower()
        if any(marker in fb_lower for marker in META_MARKERS):
            result["feedback"] = (
                "Хі-хі, трохи не за правилами — але настрій усе одно зловив! ✨"
                if result["earnedPoints"] <= 30
                else "Клас! Добре зловив настрій цієї точки! ✨"
            )
        elif result["earnedPoints"] >= 15 and any(h in fb_lower for h in HARSH_PHRASES):
            result["feedback"] = "Хі-хі, трохи не за форматом, але вайб усе одно класний! 😉"

        # Легкий буст для щирої похвали, щоб розгорнуті відповіді не застрягали на 35
        if re.match(r"^(вау|ого|супер)\b", fb_lower) and 30 <= result["earnedPoints"] < 42:
            result["earnedPoints"] = min(50, result["earnedPoints"] + 6)

        print(f"[ai_tasks] OK за {elapsed:.2f} с: {result['earnedPoints']} балів | raw={raw_content!r}")
        return result
    except Exception as e:
        print(f"[ai_tasks] ERROR локальної моделі: {e}")
        return {
            "earnedPoints": 10,
            "feedback": "Наш гід трохи задумався, але ми зарахували тобі 10 балів!",
        }


def create_router():
    from fastapi import APIRouter, Form

    router = APIRouter(prefix="/api/ai", tags=["ai"])

    @router.post("/evaluate")
    def api_evaluate(
        locationTitle: str = Form(...),
        taskText: str = Form(...),
        userAnswer: str | None = Form(None),
    ):
        return evaluate(
            location_title=locationTitle,
            task_text=taskText,
            answer=userAnswer,
        )

    return router
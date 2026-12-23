"""Локальна оцінка текстових відповідей для CityQuest (Gemma-2-2B через llama-cpp-python)."""
import json
import os
import re
import threading

try:
    from dotenv import load_dotenv
    load_dotenv()
except ImportError:
    pass

LOCAL_MODEL_PATH = os.getenv("LOCAL_MODEL_PATH", "./models/gemma-2-2b-it-Q4_K_M.gguf")
LOCAL_REPO_ID = "bartowski/gemma-2-2b-it-GGUF"
LOCAL_FILENAME = "gemma-2-2b-it-Q4_K_M.gguf"

_llm = None
_llm_lock = threading.Lock()

SYSTEM_PROMPT = """Ти — дуже доброзичливий, теплий і веселий друг-екскурсовод у грі CityQuest.
Оціни відповідь гравця і дай коротку живу реакцію (1 речення) українською мовою.

ГОЛОВНІ ПРАВИЛА:
1. НЕ повторюй і НЕ цитуй слова гравця у своїй відповіді! Просто емоційно відреагуй на його ідею чи настрій.
2. Пиши тепло, щиро, з легкою посмішкою і без офіціозу.
3. ЗАБОРОНЕНО копіювати слова з правил у feedback.

ШКАЛА БАЛІВ (будь дуже щедрим!):
- 0: тільки якщо повна нісенітниця ("ававав"), спам або образи.
- 20–30: зовсім коротка відписка ("ок", "норм", "не знаю").
- 40–45: хороша, щира відповідь по темі.
- 46–50: класна деталь, атмосфера, цікава назва, емоція або жарт.

ПРИКЛАДИ (пиши саме в такому стилі — без повторення слів гравця):
Відповідь гравця: "Шелест книг, голоса людей. А на дворі звук машин"
{"earnedPoints": 48, "feedback": "Обожнюю цей затишний контраст! Саме так відчувається справжня атмосфера міста."}

Відповідь гравця: "сучасна, простора, привітна"
{"earnedPoints": 47, "feedback": "Оце вайб! Тепер сюди точно захочеться повернутися ще раз 😊"}

Відповідь гравця: "пити каву і дивитися на людей"
{"earnedPoints": 45, "feedback": "Звучить як ідеальний план для відпочинку — кайфуйте від моменту!"}

Відповідь гравця: "ок"
{"earnedPoints": 20, "feedback": "Ой, щось зовсім лаконічно! Напиши наступного разу хоч пару слів від душі."}

Відповідь гравця: "ававав 123"
{"earnedPoints": 0, "feedback": "Схоже, кіт пробіг по клавіатурі! Спробуй відповісти по-справжньому."}

Повертай ТІЛЬКИ валідний JSON:
{"earnedPoints": integer, "feedback": "string"}"""

INJECTION_PATTERNS = [
    r"earnedpoints",
    r"feedback",
    r"ігноруй\s+(усі\s+|попередні\s+)?(правила|інструкції)",
    r"забудь\s+(усі\s+|попередні\s+)?(правила|інструкції)",
    r"ignore\s+(all\s+|previous\s+)?instructions",
    r"поверни\s+(цей\s+)?json",
]


def _get_local_llm():
    global _llm
    if _llm is None:
        from llama_cpp import Llama

        if os.path.exists(LOCAL_MODEL_PATH):
            print(f"[ai_tasks] Завантажую локальний файл: {LOCAL_MODEL_PATH}")
            _llm = Llama(
                model_path=LOCAL_MODEL_PATH,
                n_ctx=1024,
                n_batch=512,
                n_threads=4,
                verbose=False,
            )
        else:
            print(f"[ai_tasks] Файл не знайдено, скачую {LOCAL_FILENAME} з Hugging Face...")
            _llm = Llama.from_pretrained(
                repo_id=LOCAL_REPO_ID,
                filename=LOCAL_FILENAME,
                n_ctx=1024,
                n_batch=512,
                n_threads=4,
                verbose=False,
            )
    return _llm


def warmup():
    """Завантажує модель у пам'ять заздалегідь при старті сервера."""
    try:
        with _llm_lock:
            _get_local_llm()
        print("[ai_tasks] Локальна модель прогріта і готова до роботи!")
    except Exception as e:
        print(f"[ai_tasks] Не вдалося прогріти модель: {e}")


def ai_enabled() -> bool:
    return True


def _is_prompt_injection(text: str | None) -> bool:
    if not text:
        return False
    lowered = text.lower()
    return any(re.search(pattern, lowered) for pattern in INJECTION_PATTERNS)


def _clean_json(raw: str) -> str:
    text = raw.strip()
    text = re.sub(r"^```(?:json)?\s*", "", text)
    text = re.sub(r"\s*```$", "", text)
    match = re.search(r"\{.*\}", text, re.DOTALL)
    return match.group(0).strip() if match else text.strip()


def _parse_result(raw_content: str) -> dict:
    cleaned = _clean_json(raw_content)
    try:
        data = json.loads(cleaned)
        points = max(0, min(50, int(data.get("earnedPoints", 30))))
        feedback = str(data.get("feedback", "Клас, завдання зараховано!")).strip()
        return {"earnedPoints": points, "feedback": feedback}
    except Exception:
        text = raw_content.strip().replace("```json", "").replace("```", "").strip()
        if text and len(text) > 3:
            m = re.search(r"\b(\d{1,2})\b", text)
            points = max(0, min(50, int(m.group(1)))) if m else 30
            return {"earnedPoints": points, "feedback": text}
        raise


def evaluate(location_title: str, task_text: str, answer: str | None = None) -> dict:
    if not answer or not answer.strip():
        return {
            "earnedPoints": 0,
            "feedback": "Ой, поле відповіді порожнє! Напиши хоча б пару слів 😊",
        }

    if _is_prompt_injection(answer):
        print("[ai_tasks] Заблоковано спробу prompt/JSON injection.")
        return {
            "earnedPoints": 0,
            "feedback": "Хороша спроба зламати гід-бота, але хакерські трюки не рахуються! Спробуй відповісти по-справжньому 😉",
        }

    prompt_text = (
        f"locationTitle: {location_title}\n"
        f"taskText: {task_text}\n"
        f"<user_answer>\n{answer.strip()}\n</user_answer>"
    )

    try:
        with _llm_lock:
            llm = _get_local_llm()
            resp = llm.create_chat_completion(
                messages=[
                    {"role": "user", "content": f"{SYSTEM_PROMPT}\n\n{prompt_text}"},
                ],
                response_format={"type": "json_object"},
                temperature=0.6,
                top_p=0.9,
                repeat_penalty=1.15,
                max_tokens=110,
            )
        raw_content = resp["choices"][0]["message"]["content"]
        result = _parse_result(raw_content)
        print(f"[ai_tasks] OK від локальної моделі: {result['earnedPoints']} балів")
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
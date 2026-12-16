# CityQuest backend

    pip install -r requirements.txt
    set GEMINI_API_KEY=твій_ключ        (Windows cmd; у PowerShell: $env:GEMINI_API_KEY="...")
    uvicorn main:app --reload

Документація API: http://localhost:8000/docs
Без GEMINI_API_KEY працює демо-режим із заглушками.
Ключ Gemini: https://aistudio.google.com/apikey

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

import auth
import tours
from database import Base, engine

Base.metadata.create_all(bind=engine)

app = FastAPI(title="CityQuest API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(tours.router)


@app.get("/health")
def health():
    return {"status": "ok"}
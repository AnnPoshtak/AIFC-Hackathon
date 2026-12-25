from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import inspect, text

import auth
import reports  # <-- 1. імпорт
import tours
from ai import create_router, warmup
from database import Base, engine

Base.metadata.create_all(bind=engine)

# `create_all` does not add columns to an existing SQLite database.
tour_columns = {column["name"] for column in inspect(engine).get_columns("tours")}
with engine.begin() as connection:
    if "progress" not in tour_columns:
        connection.execute(text("ALTER TABLE tours ADD COLUMN progress JSON NOT NULL DEFAULT '{}'"))
    if "owner_id" not in tour_columns:
        connection.execute(text("ALTER TABLE tours ADD COLUMN owner_id VARCHAR REFERENCES users(id)"))


@asynccontextmanager
async def lifespan(app: FastAPI):
    warmup()
    yield


app = FastAPI(title="CityQuest API", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(tours.router)
app.include_router(reports.router)  # <-- 2. підключення
app.include_router(create_router())


@app.get("/health")
def health():
    return {"status": "ok"}
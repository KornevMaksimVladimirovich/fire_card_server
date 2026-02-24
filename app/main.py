from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from app.routers import cards, generate, rtp, parameters
from app.database import init_db
from pathlib import Path
from app.references import build_code_tables

app = FastAPI(title="Fire Card API")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # В продакшене указать конкретные домены
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(cards.router)
app.include_router(generate.router)
app.include_router(rtp.router)
app.include_router(parameters.router)
# Подключаем статические файлы (фронтенд)
static_dir = Path(__file__).parent.parent / "static"
app.mount("/", StaticFiles(directory=static_dir, html=True), name="static")

# Роутеры API


@app.on_event("startup")
def startup():
    init_db()
    # Загружаем справочники при старте
    
    # build_code_tables()
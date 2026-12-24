from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import uvicorn

from config import settings
from app.core.database import engine, Base, SessionLocal
from app.services.seeder import seed_initial_data
from app.api.routes import router as api_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_initial_data(db)
    finally:
        db.close()
    print("✅ PostgreSQL подключен, стартовые данные для Сити Парк Отель Сочи загружены.")
    yield


app = FastAPI(
    title="Feedbacket API",
    description="Система управления отзывами для Сити Парк Отель Сочи",
    version="2.0.0",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router)


@app.get("/")
def root():
    return {"status": "online", "docs": "/docs"}


if __name__ == "__main__":
    uvicorn.run("main:app", host=settings.app_host, port=settings.app_port, reload=settings.debug)
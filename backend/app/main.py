from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from .database import engine, Base, SessionLocal
from .seed import seed_database
from .routes import students, subjects, attendance, dashboard, analytics, at_risk, reports, settings


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Ensure database schema is created on startup
    Base.metadata.create_all(bind=engine)
    # Seed initial data if empty
    db = SessionLocal()
    try:
        seed_database(db)
    finally:
        db.close()
    yield


app = FastAPI(
    title="RollCall — Smart Attendance & Learning Analytics API",
    description="Backend API for managing college students, smart attendance, and machine learning risk analytics.",
    version="1.0.0",
    lifespan=lifespan
)

# Enable CORS for frontend Vite dev server and codespaces
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(dashboard.router)
app.include_router(students.router)
app.include_router(subjects.router)
app.include_router(attendance.router)
app.include_router(analytics.router)
app.include_router(at_risk.router)
app.include_router(reports.router)
app.include_router(settings.router)


@app.get("/")
def root():
    return {
        "app": "RollCall",
        "subtitle": "Smart Attendance & Learning Analytics",
        "status": "online",
        "docs": "/docs"
    }

from dotenv import load_dotenv
import os

env_path = os.path.join(os.path.dirname(__file__), ".env")
load_dotenv(dotenv_path=env_path)
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.database import engine, Base
from app.routes import auth, reports, leaderboard, map_routes, analytics, admin, departments

Base.metadata.create_all(bind=engine)

app = FastAPI(title="CivicLens API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router,             prefix="/auth",         tags=["Auth"])
app.include_router(reports.router,          prefix="/reports",      tags=["Reports"])
app.include_router(leaderboard.router,      prefix="/leaderboard",  tags=["Leaderboard"])
app.include_router(map_routes.router,       prefix="/map",          tags=["Map"])
app.include_router(analytics.router,        prefix="/analytics",    tags=["Analytics"])
app.include_router(admin.router,            prefix="/admin",        tags=["Admin"])
app.include_router(departments.router,      prefix="/departments",  tags=["Departments"])

@app.get("/")
def root():
    return {"message": "CivicLens API running", "docs": "/docs"}

@app.get("/health")
def health():
    return {"status": "healthy"}

import os
print("CLOUDINARY KEY:", os.getenv("CLOUDINARY_API_KEY"))
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.models import Report

router = APIRouter()

@router.get("/heatmap")
def get_heatmap(db: Session = Depends(get_db)):
    reports = db.query(Report).all()
    return [
        {
            "id": str(r.id),
            "lat": r.gps_latitude,
            "lng": r.gps_longitude,
            "severity": r.severity_score,
            "issue_type": r.issue_type,
            "status": r.status,
            "address": r.address,
        }
        for r in reports
    ]

@router.get("/pins")
def get_pins(db: Session = Depends(get_db)):
    return get_heatmap(db)
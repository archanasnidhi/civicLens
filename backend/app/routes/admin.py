# admin.py
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.models import Report

router = APIRouter()

@router.get("/tickets")
def get_admin_tickets(department_id: str = None, db: Session = Depends(get_db)):
    q = db.query(Report)
    if department_id:
        q = q.filter(Report.department_id == department_id)
    reports = q.order_by(Report.pressure_score.desc()).all()
    return [
        {
            "id": str(r.id),
            "ticket_id": f"CL-{str(r.id)[:4].upper()}",
            "issue_type": r.issue_type,
            "address": r.address,
            "severity_score": r.severity_score,
            "pressure_score": r.pressure_score,
            "status": r.status,
            "upvote_count": r.upvote_count,
            "deadline": str(r.deadline) if r.deadline else None,
            "created_at": str(r.created_at),
        }
        for r in reports
    ]
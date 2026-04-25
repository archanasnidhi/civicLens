# ============ analytics.py ============
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.core.database import get_db
from app.models.models import Report

router = APIRouter()

@router.get("/city")
def get_city_analytics(db: Session = Depends(get_db)):
    total = db.query(Report).count()
    resolved = db.query(Report).filter(Report.status == "Resolved").count()
    critical = db.query(Report).filter(Report.severity_score >= 8).count()
    active = db.query(Report).filter(Report.status != "Resolved").count()

    # Issue type breakdown
    type_counts = db.query(Report.issue_type, func.count(Report.id)).group_by(Report.issue_type).all()

    return {
        "total_reports": total,
        "resolved": resolved,
        "critical": critical,
        "active": active,
        "resolution_rate": round((resolved / total * 100) if total > 0 else 0, 1),
        "issue_types": [{"type": t, "count": c} for t, c in type_counts if t],
    }
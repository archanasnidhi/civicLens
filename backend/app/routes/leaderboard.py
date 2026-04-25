# ============ leaderboard.py ============
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.models import Municipality

router = APIRouter()

@router.get("/municipalities")
def get_leaderboard(db: Session = Depends(get_db)):
    munis = db.query(Municipality).order_by(Municipality.leaderboard_rank.asc()).all()
    return [
        {
            "id": str(m.id),
            "rank": m.leaderboard_rank,
            "name": m.name,
            "city": m.city,
            "avg_resolution_days": round(m.average_resolution_time, 1),
            "total_reports": m.total_reports,
            "resolved_count": m.resolved_count,
            "resolution_rate": round((m.resolved_count / m.total_reports * 100) if m.total_reports > 0 else 0, 1),
            "score": round(m.leaderboard_score, 1),
            "twitter_handle": m.twitter_handle,
        }
        for m in munis
    ]
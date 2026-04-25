from sqlalchemy.orm import Session
from app.models.models import Municipality, Report
from datetime import datetime

def recalculate_leaderboard(db: Session, municipality_id: str = None):
    query = db.query(Municipality)
    if municipality_id:
        query = query.filter(Municipality.id == municipality_id)
    
    munis = query.all()
    for muni in munis:
        reports = db.query(Report).filter(Report.municipality_id == muni.id).all()
        total = len(reports)
        resolved = [r for r in reports if r.status == "Resolved"]
        
        muni.total_reports = total
        muni.resolved_count = len(resolved)
        muni.pending_count = total - len(resolved)
        
        if resolved:
            avg_days = sum(
                (r.updated_at - r.created_at).total_seconds() / 86400
                for r in resolved
            ) / len(resolved)
            muni.average_resolution_time = round(avg_days, 1)
        
        resolution_rate = (len(resolved) / total * 100) if total > 0 else 0
        speed_score = max(0, 100 - (muni.average_resolution_time * 2))
        muni.leaderboard_score = round(speed_score * 0.6 + resolution_rate * 0.4, 1)
        muni.last_calculated_at = datetime.utcnow()
    
    db.commit()
    
    # Assign ranks
    all_munis = db.query(Municipality).order_by(Municipality.leaderboard_score.desc()).all()
    for i, m in enumerate(all_munis):
        m.leaderboard_rank = i + 1
    db.commit()
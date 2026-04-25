# report_service.py
from datetime import datetime, timedelta
from math import radians, sin, cos, sqrt, atan2
from sqlalchemy.orm import Session
from app.models.models import Cluster
import httpx

def assign_deadline(severity_score: float) -> datetime:
    if severity_score >= 8:
        return datetime.utcnow() + timedelta(hours=48)
    elif severity_score >= 5:
        return datetime.utcnow() + timedelta(days=7)
    else:
        return datetime.utcnow() + timedelta(days=30)

def calculate_pressure(report) -> float:
    days_open = (datetime.utcnow() - report.created_at).days
    score = (report.severity_score * 10) + (report.upvote_count * 0.5) + (days_open * 2)
    return min(score, 100.0)

def haversine_distance(lat1, lng1, lat2, lng2) -> float:
    R = 6371000
    phi1, phi2 = radians(lat1), radians(lat2)
    dphi = radians(lat2 - lat1)
    dlambda = radians(lng2 - lng1)
    a = sin(dphi/2)**2 + cos(phi1)*cos(phi2)*sin(dlambda/2)**2
    return R * 2 * atan2(sqrt(a), sqrt(1-a))

def detect_duplicate(db: Session, lat: float, lng: float, issue_type: str):
    clusters = db.query(Cluster).filter(Cluster.issue_type == issue_type).all()
    for cluster in clusters:
        dist = haversine_distance(lat, lng, cluster.location_lat, cluster.location_lng)
        if dist <= cluster.radius_meters:
            cluster.report_count += 1
            cluster.updated_at = datetime.utcnow()
            db.commit()
            return cluster.id
    new_cluster = Cluster(location_lat=lat, location_lng=lng, issue_type=issue_type)
    db.add(new_cluster)
    db.commit()
    db.refresh(new_cluster)
    return new_cluster.id

async def get_address(lat: float, lng: float) -> str:
    try:
        url = f"https://nominatim.openstreetmap.org/reverse?lat={lat}&lon={lng}&format=json"
        async with httpx.AsyncClient() as client:
            resp = await client.get(url, headers={"User-Agent": "CivicLens/1.0"}, timeout=5)
            data = resp.json()
            return data.get("display_name", f"{lat:.4f}° N, {lng:.4f}° E")[:200]
    except:
        return f"{lat:.4f}° N, {lng:.4f}° E"
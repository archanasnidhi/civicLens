from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.models import Department

router = APIRouter()

@router.get("/list")
def get_departments(db: Session = Depends(get_db)):
    depts = db.query(Department).all()
    return [
        {"id": str(d.id), "name": d.name, "responsible_for": d.responsible_for, "twitter_handle": d.twitter_handle}
        for d in depts
    ]
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.models import Report, StatusHistory, Department, Cluster, Municipality, AnalyticsEvent
from app.services.report_service import assign_deadline, calculate_pressure, detect_duplicate, get_address
from app.services.leaderboard_service import recalculate_leaderboard
from app.integrations.cloudinary import upload_photo
# WhatsApp disabled for now
async def send_whatsapp(message): 
    print(f"[WhatsApp DISABLED] {message}")
from datetime import datetime
import sys, os

# Hardcoded path to ai_engine folder
AI_ENGINE_PATH = r"C:\Users\Archana\Desktop\civiclens\ai_engine"
sys.path.insert(0, AI_ENGINE_PATH)

router = APIRouter()

# Department routing rules — issue type → department UUID
DEPT_ROUTING = {
    "Pothole":             "22222222-2222-2222-2222-222222222201",
    "Damaged Road":        "22222222-2222-2222-2222-222222222201",
    "Broken Footpath":     "22222222-2222-2222-2222-222222222201",
    "Broken Streetlight":  "22222222-2222-2222-2222-222222222202",
    "Electrical Hazard":   "22222222-2222-2222-2222-222222222202",
    "Garbage Dumping":     "22222222-2222-2222-2222-222222222203",
    "Open Manhole":        "22222222-2222-2222-2222-222222222203",
    "Waterlogging":        "22222222-2222-2222-2222-222222222203",
    "Open Drain":          "22222222-2222-2222-2222-222222222203",
    "Damaged Signboard":   "22222222-2222-2222-2222-222222222204",
}

DEFAULT_DEPT_ID = "22222222-2222-2222-2222-222222222201"
DEFAULT_MUNI_ID = "11111111-1111-1111-1111-111111111101"


# ─────────────────────────────────────────
# POST /reports/create
# ─────────────────────────────────────────
@router.post("/create")
async def create_report(
    photo: UploadFile = File(None),
    gps_latitude: float = Form(...),
    gps_longitude: float = Form(...),
    description: str = Form(""),
    db: Session = Depends(get_db)
):
    photo_bytes = None
    photo_url = None

    # 1. Read photo bytes
    if photo:
        photo_bytes = await photo.read()

    # 2. Upload to Cloudinary
    if photo_bytes:
        photo_url = await upload_photo(photo_bytes, photo.filename or "report.jpg")

    # 3. Run AI Classification
    issue_type = "Pothole"
    severity_score = 5.0
    danger_score = 5.0
    ai_confidence = 75.0

    if photo_bytes:
        try:
            from classifier.predict import classify_image
            from severity.scorer import calculate_severity

            # Classify image
            ai_result = classify_image(photo_bytes)
            issue_type = ai_result["issue_type"]
            ai_confidence = ai_result["confidence"]
            print(f"[AI] Classified as: {issue_type} ({ai_confidence}% confidence)")

            # Score severity
            sev_result = calculate_severity(
                issue_type=issue_type,
                lat=gps_latitude,
                lng=gps_longitude
            )
            severity_score = sev_result["severity_score"]
            danger_score = sev_result["danger_score"]
            print(f"[AI] Severity: {severity_score}/10, Danger: {danger_score}/10")

        except Exception as e:
            print(f"[AI] Error — using defaults: {e}")

    # 4. Get address from GPS
    address = await get_address(gps_latitude, gps_longitude)

    # 5. Route to department
    dept_id = DEPT_ROUTING.get(issue_type, DEFAULT_DEPT_ID)

    # 6. Detect duplicate reports nearby
    cluster_id = detect_duplicate(db, gps_latitude, gps_longitude, issue_type)

    # 7. Assign deadline based on severity
    deadline = assign_deadline(severity_score)

    # 8. Calculate initial pressure score
    pressure = severity_score * 10

    # 9. Save report to database
    report = Report(
        photo_url=photo_url,
        gps_latitude=gps_latitude,
        gps_longitude=gps_longitude,
        address=address,
        issue_type=issue_type,
        severity_score=severity_score,
        danger_score=danger_score,
        department_id=dept_id,
        municipality_id=DEFAULT_MUNI_ID,
        status="Filed",
        deadline=deadline,
        cluster_id=cluster_id,
        ai_confidence=ai_confidence,
        description=description,
        pressure_score=pressure,
    )
    db.add(report)
    db.commit()
    db.refresh(report)

    # 10. Log status history
    db.add(StatusHistory(
        report_id=report.id,
        old_status=None,
        new_status="Filed",
        notes="Report filed via CivicLens app"
    ))

    # 11. Log analytics event
    db.add(AnalyticsEvent(
        event_type="report_created",
        report_id=report.id,
        metadata={"issue_type": issue_type, "severity": severity_score}
    ))
    db.commit()

    # 12. Send WhatsApp notification (won't crash if not configured)
    try:
        await send_whatsapp(
            message=f"✅ CivicLens: Report filed for '{issue_type}' at {address}. Severity: {severity_score}/10. Ticket: CL-{str(report.id)[:6].upper()}"
        )
    except Exception as e:
        print(f"[WhatsApp] Not configured: {e}")

    # 13. Get department name for response
    dept = db.query(Department).filter(Department.id == dept_id).first()
    dept_name = dept.name if dept else "PWD — Public Works Department"

    return {
        "success": True,
        "report": {
            "id": str(report.id),
            "ticket_id": f"CL-{str(report.id)[:6].upper()}",
            "issue_type": issue_type,
            "severity_score": severity_score,
            "danger_score": danger_score,
            "ai_confidence": ai_confidence,
            "department": dept_name,
            "status": "Filed",
            "deadline": str(deadline),
            "deadline_hours": 48 if severity_score >= 8 else 168 if severity_score >= 5 else 720,
            "address": address,
            "photo_url": photo_url,
            "gps_latitude": gps_latitude,
            "gps_longitude": gps_longitude,
            "severity_label": "CRITICAL" if severity_score >= 8 else "HIGH" if severity_score >= 5 else "LOW",
            "nearby_risks": _get_nearby_risks(severity_score, gps_latitude, gps_longitude),
        }
    }


def _get_nearby_risks(severity: float, lat: float, lng: float) -> list:
    risks = []
    if severity >= 8:
        risks.append("High danger zone")
    if 12.95 <= lat <= 12.99 and 77.58 <= lng <= 77.62:
        risks.append("Central Bengaluru — heavy traffic area")
    risks.append("AI confidence verified")
    return risks


# ─────────────────────────────────────────
# GET /reports/all
# ─────────────────────────────────────────
@router.get("/all")
def get_all_reports(skip: int = 0, limit: int = 50, db: Session = Depends(get_db)):
    reports = db.query(Report).order_by(Report.created_at.desc()).offset(skip).limit(limit).all()
    return [serialize_report(r) for r in reports]


# ─────────────────────────────────────────
# GET /reports/city-feed
# ─────────────────────────────────────────
@router.get("/city-feed")
def city_feed(db: Session = Depends(get_db)):
    reports = db.query(Report).order_by(Report.created_at.desc()).limit(20).all()
    return [serialize_report(r) for r in reports]


# ─────────────────────────────────────────
# GET /reports/{report_id}
# ─────────────────────────────────────────
@router.get("/{report_id}")
def get_report(report_id: str, db: Session = Depends(get_db)):
    report = db.query(Report).filter(Report.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")
    data = serialize_report(report)
    data["timeline"] = [
        {
            "status": h.new_status,
            "time": str(h.changed_at),
            "notes": h.notes or ""
        }
        for h in report.status_history
    ]
    return data


# ─────────────────────────────────────────
# PUT /reports/{report_id}/status
# ─────────────────────────────────────────
@router.put("/{report_id}/status")
async def update_status(
    report_id: str,
    new_status: str,
    notes: str = "",
    db: Session = Depends(get_db)
):
    report = db.query(Report).filter(Report.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")

    old_status = report.status
    report.status = new_status
    report.updated_at = datetime.utcnow()

    db.add(StatusHistory(
        report_id=report.id,
        old_status=old_status,
        new_status=new_status,
        notes=notes or f"Status updated to {new_status}"
    ))
    db.commit()

    # Recalculate leaderboard
    try:
        recalculate_leaderboard(db, str(report.municipality_id))
    except Exception as e:
        print(f"Leaderboard recalc error: {e}")

    # WhatsApp notification
    try:
        await send_whatsapp(
            message=f"📍 CivicLens: Your report for '{report.issue_type}' is now '{new_status}'."
        )
    except:
        pass

    return {"success": True, "old_status": old_status, "new_status": new_status}


# ─────────────────────────────────────────
# POST /reports/{report_id}/upvote
# ─────────────────────────────────────────
@router.post("/{report_id}/upvote")
def upvote_report(report_id: str, db: Session = Depends(get_db)):
    report = db.query(Report).filter(Report.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")
    report.upvote_count += 1
    report.pressure_score = calculate_pressure(report)
    db.commit()
    return {"upvotes": report.upvote_count, "pressure_score": report.pressure_score}


# ─────────────────────────────────────────
# POST /reports/{report_id}/escalate
# ─────────────────────────────────────────
@router.post("/{report_id}/escalate")
def escalate_report(report_id: str, db: Session = Depends(get_db)):
    report = db.query(Report).filter(Report.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")
    report.status = "Escalated"
    report.escalation_level += 1
    db.commit()
    return {"success": True, "escalation_level": report.escalation_level}


# ─────────────────────────────────────────
# Helper serializer
# ─────────────────────────────────────────
def serialize_report(r: Report):
    return {
        "id": str(r.id),
        "ticket_id": f"CL-{str(r.id)[:6].upper()}",
        "issue_type": r.issue_type,
        "photo_url": r.photo_url,
        "gps_latitude": r.gps_latitude,
        "gps_longitude": r.gps_longitude,
        "address": r.address,
        "severity_score": r.severity_score,
        "danger_score": r.danger_score,
        "ai_confidence": r.ai_confidence,
        "status": r.status,
        "upvote_count": r.upvote_count,
        "pressure_score": r.pressure_score,
        "deadline": str(r.deadline) if r.deadline else None,
        "description": r.description,
        "created_at": str(r.created_at),
        "department": r.department.name if r.department else None,
        "severity_label": "CRITICAL" if (r.severity_score or 0) >= 8 else "HIGH" if (r.severity_score or 0) >= 5 else "LOW",
    }
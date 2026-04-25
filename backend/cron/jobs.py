"""
cron/jobs.py
Run this as a separate process: python cron/jobs.py
Runs 3 background jobs on a schedule.
"""
from apscheduler.schedulers.blocking import BlockingScheduler
from datetime import datetime, timedelta
from sqlalchemy.orm import Session
import sys, os
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

from app.core.database import SessionLocal
from app.models.models import Report, Municipality
from app.services.leaderboard_service import recalculate_leaderboard
async def send_escalation_alert(*args, **kwargs): pass
async def send_daily_digest(*args, **kwargs): pass
import asyncio

scheduler = BlockingScheduler()


# =============================================
# JOB 1: Check overdue reports and escalate
# Runs every 30 minutes
# =============================================
@scheduler.scheduled_job("interval", minutes=30, id="escalation_checker")
def check_deadlines():
    db: Session = SessionLocal()
    try:
        now = datetime.utcnow()
        overdue = db.query(Report).filter(
            Report.deadline < now,
            Report.status.notin_(["Resolved", "Escalated"])
        ).all()

        for report in overdue:
            days_overdue = (now - report.deadline).days
            print(f"[CRON] Escalating report {report.id} — {days_overdue} days overdue")

            report.status = "Escalated"
            report.escalation_level += 1
            report.updated_at = now

            # Send escalation email
            asyncio.run(send_escalation_alert(
                report_id=str(report.id),
                issue_type=report.issue_type or "Unknown",
                location=report.address or "Unknown",
                days_overdue=days_overdue
            ))

        db.commit()
        print(f"[CRON] Escalation check done. {len(overdue)} reports escalated.")
    except Exception as e:
        print(f"[CRON] Escalation error: {e}")
    finally:
        db.close()


# =============================================
# JOB 2: Recalculate leaderboard
# Runs every 1 hour
# =============================================
@scheduler.scheduled_job("interval", hours=1, id="leaderboard_updater")
def update_leaderboard():
    db: Session = SessionLocal()
    try:
        recalculate_leaderboard(db)
        print(f"[CRON] Leaderboard recalculated at {datetime.utcnow()}")
    except Exception as e:
        print(f"[CRON] Leaderboard error: {e}")
    finally:
        db.close()


# =============================================
# JOB 3: Send daily digest to admins
# Runs every day at 8:00 AM IST (2:30 AM UTC)
# =============================================
@scheduler.scheduled_job("cron", hour=2, minute=30, id="daily_digest")
def send_daily_digest_job():
    db: Session = SessionLocal()
    try:
        from app.models.models import Department
        depts = db.query(Department).all()
        for dept in depts:
            pending = db.query(Report).filter(
                Report.department_id == dept.id,
                Report.status.in_(["Filed", "Acknowledged"])
            ).count()
            overdue = db.query(Report).filter(
                Report.department_id == dept.id,
                Report.deadline < datetime.utcnow(),
                Report.status.notin_(["Resolved"])
            ).count()
            resolved_today = db.query(Report).filter(
                Report.department_id == dept.id,
                Report.status == "Resolved",
                Report.updated_at >= datetime.utcnow() - timedelta(days=1)
            ).count()

            asyncio.run(send_daily_digest(
                department_name=dept.name,
                pending=pending,
                overdue=overdue,
                resolved=resolved_today
            ))
            print(f"[CRON] Daily digest sent for {dept.name}")
    except Exception as e:
        print(f"[CRON] Daily digest error: {e}")
    finally:
        db.close()


if __name__ == "__main__":
    print("Starting CivicLens cron scheduler...")
    print("Jobs: escalation (30min), leaderboard (1hr), digest (daily 8AM)")
    scheduler.start()
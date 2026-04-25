# ============ sendgrid.py ============
import httpx
from app.core.config import settings

async def send_email(to_email: str, subject: str, body: str):
    if not settings.SENDGRID_API_KEY:
        print(f"[Email DEMO] To: {to_email} | Subject: {subject}")
        return {"status": "demo_mode"}
    try:
        url = "https://api.sendgrid.com/v3/mail/send"
        headers = {"Authorization": f"Bearer {settings.SENDGRID_API_KEY}", "Content-Type": "application/json"}
        payload = {
            "personalizations": [{"to": [{"email": to_email}]}],
            "from": {"email": "noreply@civiclens.in"},
            "subject": subject,
            "content": [{"type": "text/plain", "value": body}]
        }
        async with httpx.AsyncClient() as client:
            resp = await client.post(url, json=payload, headers=headers, timeout=10)
            return {"status": "sent", "code": resp.status_code}
    except Exception as e:
        print(f"SendGrid error: {e}")
        return {"error": str(e)}

async def send_escalation_alert(report_id: str, issue_type: str, location: str, days_overdue: int):
    subject = f"🚨 ESCALATION: {issue_type} overdue by {days_overdue} days"
    body = f"""
CivicLens Escalation Alert

Report ID: {report_id}
Issue: {issue_type}
Location: {location}
Overdue by: {days_overdue} days

Please take immediate action.

- CivicLens System
    """
    await send_email("admin@bbmp.gov.in", subject, body)

async def send_daily_digest(department_name: str, pending: int, overdue: int, resolved: int):
    subject = f"CivicLens Daily Digest — {department_name}"
    body = f"""
Daily Report Summary for {department_name}

Pending tickets:  {pending}
Overdue tickets:  {overdue}
Resolved today:   {resolved}

Login to admin dashboard: http://civiclens.in/admin

- CivicLens System
    """
    await send_email("pwd@bbmp.gov.in", subject, body)
# ============ whatsapp.py ============
import httpx
from app.core.config import settings

async def send_whatsapp(message: str, phone: str = None):
    if not settings.WHATSAPP_API_TOKEN or not settings.WHATSAPP_PHONE_ID:
        print(f"[WhatsApp DEMO] {message}")
        return {"status": "demo_mode"}
    try:
        url = f"https://graph.facebook.com/v17.0/{settings.WHATSAPP_PHONE_ID}/messages"
        headers = {"Authorization": f"Bearer {settings.WHATSAPP_API_TOKEN}", "Content-Type": "application/json"}
        payload = {
            "messaging_product": "whatsapp",
            "to": phone or "919999999999",
            "type": "text",
            "text": {"body": message}
        }
        async with httpx.AsyncClient() as client:
            resp = await client.post(url, json=payload, headers=headers, timeout=10)
            return resp.json()
    except Exception as e:
        print(f"WhatsApp error: {e}")
        return {"error": str(e)}
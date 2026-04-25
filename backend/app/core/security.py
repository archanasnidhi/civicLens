from datetime import datetime, timedelta
from jose import JWTError, jwt
from .config import settings
import random

def create_access_token(data: dict):
    expire = datetime.utcnow() + timedelta(hours=settings.JWT_EXPIRE_HOURS)
    data.update({"exp": expire})
    return jwt.encode(data, settings.JWT_SECRET, algorithm=settings.JWT_ALGORITHM)

def verify_token(token: str):
    try:
        return jwt.decode(token, settings.JWT_SECRET, algorithms=[settings.JWT_ALGORITHM])
    except JWTError:
        return None

def generate_otp():
    return str(random.randint(100000, 999999))

# In-memory OTP store (use Redis in production)
otp_store = {}

def save_otp(phone: str, otp: str):
    otp_store[phone] = {"otp": otp, "expires": datetime.utcnow() + timedelta(minutes=10)}

def verify_otp(phone: str, otp: str) -> bool:
    stored = otp_store.get(phone)
    if not stored:
        return False
    if datetime.utcnow() > stored["expires"]:
        del otp_store[phone]
        return False
    if stored["otp"] == otp:
        del otp_store[phone]
        return True
    return False
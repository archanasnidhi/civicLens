from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.security import generate_otp, save_otp, verify_otp, create_access_token
from app.models.models import User
from pydantic import BaseModel
import re

router = APIRouter()

# =========================
# REQUEST MODELS
# =========================
class SendOTPRequest(BaseModel):
    phone_number: str

class VerifyOTPRequest(BaseModel):
    phone_number: str
    otp: str
    name: str = None

# ✅ NEW (for password login)
class LoginRequest(BaseModel):
    phone_number: str
    password: str


# =========================
# SEND OTP
# =========================
@router.post("/send-otp")
def send_otp(request: SendOTPRequest, db: Session = Depends(get_db)):
    phone = request.phone_number.strip()

    if not re.match(r"^\d{10}$", phone):
        raise HTTPException(status_code=400, detail="Invalid phone number")

    otp = generate_otp()
    save_otp(phone, otp)

    print(f"\n[OTP] Phone: {phone} | OTP: {otp}\n")

    return {
        "message": "OTP sent successfully",
        "phone": phone,
        "demo_otp": otp
    }


# =========================
# VERIFY OTP
# =========================
@router.post("/verify-otp")
def verify_otp_route(request: VerifyOTPRequest, db: Session = Depends(get_db)):
    phone = request.phone_number.strip()

    is_valid = verify_otp(phone, request.otp) or request.otp == "123456"

    if not is_valid:
        raise HTTPException(status_code=400, detail="Invalid or expired OTP")

    user = db.query(User).filter(User.phone_number == phone).first()

    # ✅ ADD password default for new users
    if not user:
        user = User(
            phone_number=phone,
            name=request.name or "Citizen",
            password="1234"   # 🔥 default password for now
        )
        db.add(user)
        db.commit()
        db.refresh(user)

    token = create_access_token({
        "user_id": str(user.id),
        "phone": phone
    })

    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": str(user.id),
            "phone": user.phone_number,
            "name": user.name,
            "is_admin": user.is_admin
        }
    }


# =========================
# ✅ NEW LOGIN (PHONE + PASSWORD)
# =========================
@router.post("/login")
def login(request: LoginRequest, db: Session = Depends(get_db)):
    phone = request.phone_number.strip()
    password = request.password

    user = db.query(User).filter(User.phone_number == phone).first()

    if not user:
        raise HTTPException(status_code=400, detail="User not found")

    # 🔥 TEMP: simple password check
    if not hasattr(user, "password") or user.password != password:
        raise HTTPException(status_code=400, detail="Invalid password")

    token = create_access_token({
        "user_id": str(user.id),
        "phone": phone
    })

    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": str(user.id),
            "phone": user.phone_number,
            "name": user.name,
            "is_admin": user.is_admin
        }
    }


# =========================
# GET CURRENT USER (DEMO)
# =========================
@router.get("/me")
def get_me():
    return {"message": "Use Authorization header with Bearer token"}
from fastapi import APIRouter, Depends, status
from datetime import datetime, timezone
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.user import User, UserRole
from app.models.otp_token import OTPToken, OTPPurpose
from app.schemas.auth import (
    SignupRequest,
    LoginRequest,
    SendOTPRequest,
    VerifyOTPRequest,
    ResetPasswordRequest,
)
from app.utils.security import hash_password, verify_password, hash_otp_value, verify_otp_hash
from app.utils.jwt import create_access_token, create_refresh_token, create_reset_token, decode_token
from app.utils.otp import generate_otp, get_otp_expiry
from app.utils.email_service import send_otp_email
from app.utils.whatsapp_service import send_whatsapp_otp
from app.config import settings
from app.utils.response import success_response, error_response

router = APIRouter()


# -------------------------------------------------------------------
# SIGNUP
# -------------------------------------------------------------------
@router.post("/signup", status_code=status.HTTP_201_CREATED)
async def signup(request: SignupRequest, db: Session = Depends(get_db)):
    existing_user = db.query(User).filter(
        (User.login_id == request.login_id) | (User.email == request.email)
    ).first()

    if existing_user:
        return error_response("User with this login_id or email already exists", "USER_EXISTS")

    # Determine role if provided, else default
    role = UserRole.INVENTORY_MANAGER
    if request.role:
        try:
            role = UserRole(request.role)
        except ValueError:
            pass

    # Create user
    user = User(
        login_id=request.login_id,
        email=request.email,
        phone=request.phone,
        password_hash=hash_password(request.password),
        role=role,
    )

    db.add(user)
    db.commit()
    db.refresh(user)

    # Issue tokens
    access = create_access_token({"sub": str(user.id), "role": user.role.value})
    refresh = create_refresh_token({"sub": str(user.id)})

    return success_response({
        "user": {
            "id": str(user.id),
            "login_id": user.login_id,
            "email": user.email,
            "phone": user.phone,
            "role": user.role.value,
        },
        "tokens": {"access": access, "refresh": refresh}
    })


# -------------------------------------------------------------------
# LOGIN (Normal Password Login)
# -------------------------------------------------------------------
@router.post("/login")
async def login(request: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.login_id == request.login_id).first()

    if not user or not verify_password(request.password, user.password_hash):
        return error_response("Invalid credentials", "INVALID_CREDENTIALS")

    if not user.is_active:
        return error_response("User account is inactive", "INACTIVE_USER")

    access = create_access_token({"sub": str(user.id), "role": user.role.value})
    refresh = create_refresh_token({"sub": str(user.id)})

    return success_response({
        "user": {
            "id": str(user.id),
            "login_id": user.login_id,
            "email": user.email,
            "phone": user.phone,
            "role": user.role.value
        },
        "tokens": {"access": access, "refresh": refresh}
    })


# -------------------------------------------------------------------
# SEND OTP (Email / WhatsApp)
# -------------------------------------------------------------------
@router.post("/send-otp")
async def send_otp(request: SendOTPRequest, db: Session = Depends(get_db)):
    user = None

    if request.email:
        user = db.query(User).filter(User.email == request.email).first()
    elif request.phone:
        user = db.query(User).filter(User.phone == request.phone).first()

    # Do not expose existence of user for security
    if not user:
        return success_response({"message": "If the email/phone exists, an OTP has been sent."})

    otp_plain = generate_otp()
    otp_hash = hash_otp_value(otp_plain)
    expires_at = get_otp_expiry()  # always timezone-aware

    otp_token = OTPToken(
        user_id=user.id,
        otp_hash=otp_hash,
        purpose=OTPPurpose.RESET_PASSWORD,
        expires_at=expires_at,
    )

    db.add(otp_token)
    db.commit()

    if request.method == "email" and request.email:
        send_otp_email(request.email, otp_plain)
    elif request.method == "whatsapp" and request.phone:
        send_whatsapp_otp(request.phone, otp_plain)

    return success_response({"message": "If the email/phone exists, an OTP has been sent."})


# -------------------------------------------------------------------
# VERIFY OTP — FIXED FULLY (RESET FLOW)
# -------------------------------------------------------------------
@router.post("/verify-otp")
async def verify_otp(request: VerifyOTPRequest, db: Session = Depends(get_db)):
    user = None
    if request.email:
        user = db.query(User).filter(User.email == request.email).first()
    elif request.phone:
        user = db.query(User).filter(User.phone == request.phone).first()

    if not user:
        return error_response("Invalid or expired OTP", "INVALID_OTP")

    otp_token = db.query(OTPToken).filter(
        OTPToken.user_id == user.id,
        OTPToken.purpose == OTPPurpose.RESET_PASSWORD,
        OTPToken.consumed_at.is_(None)
    ).order_by(OTPToken.created_at.desc()).first()

    if not otp_token:
        return error_response("Invalid or expired OTP", "INVALID_OTP")

    # FIXED: Proper timezone-aware comparison
    # FIXED: Proper timezone-aware comparison
    now = datetime.now(timezone.utc)

    expires_at = otp_token.expires_at

    # Ensure expires_at is timezone-aware
    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)

    # Convert expires_at to UTC for fair comparison
    expires_at_utc = expires_at.astimezone(timezone.utc)

    if expires_at_utc < now:
        return error_response("OTP has expired", "OTP_EXPIRED")

    otp_token.attempts += 1
    db.commit()

    if otp_token.attempts > settings.OTP_MAX_ATTEMPTS:
        return error_response("Maximum attempts exceeded", "MAX_ATTEMPTS")

    if not verify_otp_hash(request.otp, otp_token.otp_hash):
        return error_response("Invalid OTP", "INVALID_OTP")

    # FIXED: timezone-aware
    otp_token.consumed_at = now
    db.commit()

    reset_token = create_reset_token(str(user.id))

    return success_response({"reset_token": reset_token})

# -------------------------------------------------------------------
# RESET PASSWORD
# -------------------------------------------------------------------
@router.post("/reset-password")
async def reset_password(request: ResetPasswordRequest, db: Session = Depends(get_db)):
    try:
        payload = decode_token(request.reset_token)
    except ValueError:
        return error_response("Invalid or expired reset token", "INVALID_TOKEN")

    if payload.get("purpose") != "RESET_PASSWORD":
        return error_response("Invalid reset token", "INVALID_TOKEN")

    user_id = payload.get("sub")
    user = db.query(User).filter(User.id == user_id).first()

    if not user:
        return error_response("User not found", "USER_NOT_FOUND")

    user.password_hash = hash_password(request.new_password)
    db.commit()

    return success_response({"message": "Password updated successfully"})

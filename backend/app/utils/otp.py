import secrets
from datetime import datetime, timedelta, timezone
from app.config import settings


def generate_otp() -> str:
    """Generate a 6-digit numeric OTP"""
    return f"{secrets.randbelow(10**6):06d}"


def get_otp_expiry() -> datetime:
    """Return OTP expiry as a timezone-aware UTC timestamp"""
    # Always return aware datetime
    return datetime.now(timezone.utc) + timedelta(minutes=settings.OTP_EXPIRY_MIN)


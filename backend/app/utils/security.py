from passlib.context import CryptContext
from passlib.hash import bcrypt

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def hash_password(password: str) -> str:
    """Hash a password using bcrypt"""
    return pwd_context.hash(password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify a password against a hash"""
    return pwd_context.verify(plain_password, hashed_password)


def hash_otp_value(otp: str) -> str:
    """Hash an OTP value"""
    return bcrypt.hash(otp)


def verify_otp_hash(otp: str, otp_hash: str) -> bool:
    """Verify an OTP against its hash"""
    try:
        return bcrypt.verify(otp, otp_hash)
    except Exception:
        return False



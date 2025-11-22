from pydantic import BaseModel, EmailStr
from typing import Optional


class SignupRequest(BaseModel):
    login_id: str
    email: EmailStr
    password: str
    phone: Optional[str] = None
    role: Optional[str] = None


class LoginRequest(BaseModel):
    login_id: str
    password: str


class SendOTPRequest(BaseModel):
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    method: str  # "email" or "whatsapp"


class VerifyOTPRequest(BaseModel):
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    otp: str


class ResetPasswordRequest(BaseModel):
    reset_token: str
    new_password: str


class TokenResponse(BaseModel):
    access: str
    refresh: str


class AuthResponse(BaseModel):
    user: dict
    tokens: TokenResponse


class OTPResponse(BaseModel):
    message: str


class ResetTokenResponse(BaseModel):
    reset_token: str


class PasswordResetResponse(BaseModel):
    message: str



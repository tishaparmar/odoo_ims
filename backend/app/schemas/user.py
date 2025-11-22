from pydantic import BaseModel
from datetime import datetime
from typing import Optional
import uuid


class UserBase(BaseModel):
    login_id: str
    email: str
    phone: Optional[str] = None
    role: str


class UserCreate(UserBase):
    password: str


class UserResponse(UserBase):
    id: uuid.UUID
    is_active: bool
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True



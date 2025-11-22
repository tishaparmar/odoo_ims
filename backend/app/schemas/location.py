from pydantic import BaseModel
from datetime import datetime
from typing import Optional, List
import uuid


class LocationBase(BaseModel):
    warehouse_id: uuid.UUID
    code: str
    name: str


class LocationCreate(LocationBase):
    pass


class LocationUpdate(BaseModel):
    code: Optional[str] = None
    name: Optional[str] = None
    is_active: Optional[bool] = None


class LocationResponse(LocationBase):
    id: uuid.UUID
    is_active: bool
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class LocationListResponse(BaseModel):
    locations: List[LocationResponse]



from pydantic import BaseModel
from datetime import datetime
from typing import Optional, List
import uuid


class WarehouseBase(BaseModel):
    code: str
    name: str


class WarehouseCreate(WarehouseBase):
    pass


class WarehouseUpdate(BaseModel):
    code: Optional[str] = None
    name: Optional[str] = None
    is_active: Optional[bool] = None


class WarehouseResponse(WarehouseBase):
    id: uuid.UUID
    is_active: bool
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class WarehouseListResponse(BaseModel):
    warehouses: List[WarehouseResponse]



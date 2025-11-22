from pydantic import BaseModel
from datetime import datetime
from typing import Optional, List
from decimal import Decimal
import uuid


class ProductBase(BaseModel):
    name: str
    sku: str
    category_id: Optional[uuid.UUID] = None
    unit_of_measure: str
    reorder_level: Optional[Decimal] = None


class ProductCreate(ProductBase):
    pass


class ProductUpdate(BaseModel):
    name: Optional[str] = None
    sku: Optional[str] = None
    category_id: Optional[uuid.UUID] = None
    unit_of_measure: Optional[str] = None
    reorder_level: Optional[Decimal] = None
    is_active: Optional[bool] = None


class ProductResponse(ProductBase):
    id: uuid.UUID
    is_active: bool
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class ProductListResponse(BaseModel):
    products: List[ProductResponse]
    total: int
    page: int
    page_size: int


class ProductSearchRequest(BaseModel):
    search: Optional[str] = None
    category_id: Optional[uuid.UUID] = None
    page: int = 1
    page_size: int = 20



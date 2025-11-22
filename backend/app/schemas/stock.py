from pydantic import BaseModel
from datetime import datetime
from typing import Optional, List
from decimal import Decimal
import uuid


class StockLevelResponse(BaseModel):
    id: uuid.UUID
    product_id: uuid.UUID
    product_name: str
    product_sku: str
    location_id: uuid.UUID
    location_name: str
    location_code: str
    warehouse_id: uuid.UUID
    warehouse_name: str
    quantity: Decimal
    reserved_quantity: Decimal
    available_quantity: Decimal

    class Config:
        from_attributes = True


class StockQueryRequest(BaseModel):
    product_id: Optional[uuid.UUID] = None
    location_id: Optional[uuid.UUID] = None
    warehouse_id: Optional[uuid.UUID] = None
    mode: Optional[str] = "per_location"  # "per_location" or "aggregate"
    page: int = 1
    page_size: int = 50


class StockListResponse(BaseModel):
    stock: List[StockLevelResponse]
    total: int
    page: int
    page_size: int


class LowStockItem(BaseModel):
    product_id: uuid.UUID
    product_name: str
    product_sku: str
    current_quantity: Decimal
    reorder_level: Decimal
    location_name: str
    warehouse_name: str


class LowStockResponse(BaseModel):
    items: List[LowStockItem]
    total: int



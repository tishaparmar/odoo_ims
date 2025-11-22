from pydantic import BaseModel
from datetime import datetime
from typing import Optional, List
from decimal import Decimal
import uuid


class OperationLineBase(BaseModel):
    product_id: uuid.UUID
    expected_qty: Optional[Decimal] = None
    received_qty: Optional[Decimal] = None
    requested_qty: Optional[Decimal] = None
    delivered_qty: Optional[Decimal] = None
    quantity: Optional[Decimal] = None
    current_qty: Optional[Decimal] = None
    adjusted_qty: Optional[Decimal] = None
    location_id: Optional[uuid.UUID] = None
    from_location_id: Optional[uuid.UUID] = None
    to_location_id: Optional[uuid.UUID] = None
    cost: Optional[Decimal] = None
    price: Optional[Decimal] = None


class OperationLineCreate(OperationLineBase):
    pass


class OperationLineResponse(OperationLineBase):
    id: uuid.UUID
    operation_id: uuid.UUID
    created_at: datetime

    class Config:
        from_attributes = True


class OperationBase(BaseModel):
    operation_type: str  # RECEIPT, DELIVERY, TRANSFER, ADJUSTMENT
    warehouse_id: Optional[uuid.UUID] = None
    from_warehouse_id: Optional[uuid.UUID] = None
    to_warehouse_id: Optional[uuid.UUID] = None
    supplier_id: Optional[str] = None
    customer_id: Optional[str] = None
    reason: Optional[str] = None
    expected_date: Optional[datetime] = None
    scheduled_date: Optional[datetime] = None
    notes: Optional[str] = None
    lines: List[OperationLineCreate]


class OperationCreate(OperationBase):
    pass


class OperationUpdate(BaseModel):
    status: Optional[str] = None
    expected_date: Optional[datetime] = None
    scheduled_date: Optional[datetime] = None
    completed_date: Optional[datetime] = None
    notes: Optional[str] = None
    lines: Optional[List[OperationLineCreate]] = None


class OperationResponse(OperationBase):
    id: uuid.UUID
    operation_number: str
    status: str
    completed_date: Optional[datetime] = None
    created_at: datetime
    updated_at: Optional[datetime] = None
    line_items: List[OperationLineResponse] = []

    class Config:
        from_attributes = True


class OperationListResponse(BaseModel):
    operations: List[OperationResponse]
    total: int
    page: int
    page_size: int



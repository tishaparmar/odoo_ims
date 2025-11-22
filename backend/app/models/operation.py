import uuid
from datetime import datetime
from sqlalchemy import Column, String, DateTime, ForeignKey, Enum, Text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from app.database import Base
import enum


class OperationStatus(str, enum.Enum):
    DRAFT = "draft"
    READY = "ready"
    DONE = "done"
    CANCELLED = "cancelled"
    IN_TRANSIT = "in_transit"  # For transfers


class OperationType(str, enum.Enum):
    RECEIPT = "RECEIPT"
    DELIVERY = "DELIVERY"
    TRANSFER = "TRANSFER"
    ADJUSTMENT = "ADJUSTMENT"


class Operation(Base):
    __tablename__ = "operations"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    operation_number = Column(String, unique=True, nullable=False, index=True)
    operation_type = Column(Enum(OperationType), nullable=False)
    status = Column(Enum(OperationStatus), nullable=False, default=OperationStatus.DRAFT)
    
    # Warehouse references
    warehouse_id = Column(UUID(as_uuid=True), ForeignKey("warehouses.id"), nullable=True)  # Nullable for transfers
    from_warehouse_id = Column(UUID(as_uuid=True), ForeignKey("warehouses.id"), nullable=True)  # For transfers
    to_warehouse_id = Column(UUID(as_uuid=True), ForeignKey("warehouses.id"), nullable=True)  # For transfers
    
    # Additional fields
    supplier_id = Column(String, nullable=True)  # For receipts
    customer_id = Column(String, nullable=True)  # For deliveries
    reason = Column(String, nullable=True)  # For adjustments
    expected_date = Column(DateTime(timezone=True), nullable=True)
    scheduled_date = Column(DateTime(timezone=True), nullable=True)
    completed_date = Column(DateTime(timezone=True), nullable=True)
    notes = Column(Text, nullable=True)
    
    created_at = Column(DateTime(timezone=True), default=datetime.utcnow)
    updated_at = Column(DateTime(timezone=True), onupdate=datetime.utcnow)
    created_by_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=True)

    # Relationships
    lines = relationship("OperationLine", back_populates="operation", cascade="all, delete-orphan")
    stock_moves = relationship("StockMove", back_populates="operation")



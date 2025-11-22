import uuid
from datetime import datetime
from sqlalchemy import Column, String, DateTime, ForeignKey, Numeric
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from app.database import Base


class OperationLine(Base):
    __tablename__ = "operation_lines"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    operation_id = Column(UUID(as_uuid=True), ForeignKey("operations.id", ondelete="CASCADE"), nullable=False)
    product_id = Column(UUID(as_uuid=True), ForeignKey("products.id"), nullable=False)
    
    # Quantities
    expected_qty = Column(Numeric(10, 2), nullable=False, default=0)
    received_qty = Column(Numeric(10, 2), nullable=False, default=0)  # For receipts
    requested_qty = Column(Numeric(10, 2), nullable=False, default=0)  # For deliveries
    delivered_qty = Column(Numeric(10, 2), nullable=False, default=0)  # For deliveries
    quantity = Column(Numeric(10, 2), nullable=False, default=0)  # For transfers/adjustments
    current_qty = Column(Numeric(10, 2), nullable=True)  # For adjustments
    adjusted_qty = Column(Numeric(10, 2), nullable=True)  # For adjustments
    
    # Location references
    location_id = Column(UUID(as_uuid=True), ForeignKey("locations.id"), nullable=True)
    from_location_id = Column(UUID(as_uuid=True), ForeignKey("locations.id"), nullable=True)  # For transfers
    to_location_id = Column(UUID(as_uuid=True), ForeignKey("locations.id"), nullable=True)  # For transfers
    
    # Pricing
    cost = Column(Numeric(10, 2), nullable=True)
    price = Column(Numeric(10, 2), nullable=True)
    
    created_at = Column(DateTime(timezone=True), default=datetime.utcnow)
    updated_at = Column(DateTime(timezone=True), onupdate=datetime.utcnow)

    # Relationships
    operation = relationship("Operation", back_populates="lines")
    product = relationship("Product", back_populates="operation_lines")



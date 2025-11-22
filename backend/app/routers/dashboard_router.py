from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func, and_, or_
from datetime import datetime, timedelta
from app.database import get_db
from app.dependencies import get_current_active_user
from app.models.user import User
from app.models.operation import Operation, OperationType, OperationStatus
from app.models.product import Product
from app.models.warehouse import Warehouse
from app.models.location import Location
from app.models.stock_level import StockLevel
from app.schemas.dashboard import (
    DashboardSummary,
    ReceiptStats,
    DeliveryStats,
    TransferStats,
    AdjustmentStats,
    LowStockSummary,
)
from decimal import Decimal

router = APIRouter()


@router.get("/summary", response_model=DashboardSummary)
async def get_dashboard_summary(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Get dashboard summary statistics"""
    today_start = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)
    
    # Receipts stats
    receipts_query = db.query(Operation).filter(Operation.operation_type == OperationType.RECEIPT)
    receipts_total = receipts_query.count()
    receipts_to_receive = receipts_query.filter(Operation.status == OperationStatus.READY).count()
    receipts_waiting = receipts_query.filter(Operation.status == OperationStatus.DRAFT).count()
    receipts_done_today = receipts_query.filter(
        Operation.status == OperationStatus.DONE,
        Operation.completed_date >= today_start
    ).count()
    
    # Deliveries stats
    deliveries_query = db.query(Operation).filter(Operation.operation_type == OperationType.DELIVERY)
    deliveries_total = deliveries_query.count()
    deliveries_to_deliver = deliveries_query.filter(Operation.status == OperationStatus.READY).count()
    deliveries_waiting = deliveries_query.filter(Operation.status == OperationStatus.DRAFT).count()
    
    # Late deliveries (scheduled_date < today and status != DONE)
    deliveries_late = deliveries_query.filter(
        Operation.scheduled_date < today_start,
        Operation.status != OperationStatus.DONE,
        Operation.status != OperationStatus.CANCELLED
    ).count()
    
    deliveries_done_today = deliveries_query.filter(
        Operation.status == OperationStatus.DONE,
        Operation.completed_date >= today_start
    ).count()
    
    # Transfers stats
    transfers_query = db.query(Operation).filter(Operation.operation_type == OperationType.TRANSFER)
    transfers_total = transfers_query.count()
    transfers_in_transit = transfers_query.filter(Operation.status == OperationStatus.IN_TRANSIT).count()
    transfers_done_today = transfers_query.filter(
        Operation.status == OperationStatus.DONE,
        Operation.completed_date >= today_start
    ).count()
    
    # Adjustments stats
    adjustments_query = db.query(Operation).filter(Operation.operation_type == OperationType.ADJUSTMENT)
    adjustments_total = adjustments_query.count()
    adjustments_draft = adjustments_query.filter(Operation.status == OperationStatus.DRAFT).count()
    adjustments_approved_today = adjustments_query.filter(
        Operation.status == OperationStatus.DONE,
        Operation.completed_date >= today_start
    ).count()
    
    # Low stock items
    low_stock_query = db.query(
        StockLevel,
        Product
    ).join(
        Product, StockLevel.product_id == Product.id
    ).filter(
        Product.reorder_level.isnot(None),
        Product.is_active == True,
        StockLevel.quantity <= Product.reorder_level
    )
    
    low_stock_count = low_stock_query.count()
    low_stock_items_data = []
    for stock_level, product in low_stock_query.limit(10).all():
        low_stock_items_data.append({
            "product_id": str(product.id),
            "product_name": product.name,
            "product_sku": product.sku,
            "current_quantity": float(stock_level.quantity),
            "reorder_level": float(product.reorder_level),
        })
    
    # Operations today (all types)
    operations_today = db.query(Operation).filter(
        Operation.created_at >= today_start
    ).count()
    
    # Total SKUs
    total_skus = db.query(Product).filter(Product.is_active == True).count()
    
    # Total warehouses
    total_warehouses = db.query(Warehouse).filter(Warehouse.is_active == True).count()
    
    # Total locations
    total_locations = db.query(Location).filter(Location.is_active == True).count()
    
    return DashboardSummary(
        receipts=ReceiptStats(
            to_receive=receipts_to_receive,
            waiting=receipts_waiting,
            done_today=receipts_done_today,
            total=receipts_total
        ),
        deliveries=DeliveryStats(
            to_deliver=deliveries_to_deliver,
            waiting=deliveries_waiting,
            late=deliveries_late,
            done_today=deliveries_done_today,
            total=deliveries_total
        ),
        transfers=TransferStats(
            in_transit=transfers_in_transit,
            done_today=transfers_done_today,
            total=transfers_total
        ),
        adjustments=AdjustmentStats(
            draft=adjustments_draft,
            approved_today=adjustments_approved_today,
            total=adjustments_total
        ),
        low_stock_items=LowStockSummary(
            count=low_stock_count,
            items=low_stock_items_data
        ),
        operations_today=operations_today,
        total_skus=total_skus,
        total_warehouses=total_warehouses,
        total_locations=total_locations
    )



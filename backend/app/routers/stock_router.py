from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from sqlalchemy import func, and_
from typing import Optional
from decimal import Decimal
from app.database import get_db
from app.dependencies import get_current_active_user
from app.models.user import User
from app.models.stock_level import StockLevel
from app.models.product import Product
from app.models.location import Location
from app.models.warehouse import Warehouse
from app.schemas.stock import (
    StockLevelResponse,
    StockQueryRequest,
    StockListResponse,
    LowStockItem,
    LowStockResponse,
)
import uuid

router = APIRouter()


@router.get("", response_model=StockListResponse)
async def get_stock(
    product_id: Optional[uuid.UUID] = Query(None),
    location_id: Optional[uuid.UUID] = Query(None),
    warehouse_id: Optional[uuid.UUID] = Query(None),
    mode: str = Query("per_location", regex="^(per_location|aggregate)$"),
    page: int = Query(1, ge=1),
    page_size: int = Query(50, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Get stock levels with filters"""
    query = db.query(
        StockLevel,
        Product,
        Location,
        Warehouse
    ).join(
        Product, StockLevel.product_id == Product.id
    ).join(
        Location, StockLevel.location_id == Location.id
    ).join(
        Warehouse, Location.warehouse_id == Warehouse.id
    )
    
    # Apply filters
    if product_id:
        query = query.filter(StockLevel.product_id == product_id)
    
    if location_id:
        query = query.filter(StockLevel.location_id == location_id)
    
    if warehouse_id:
        query = query.filter(Warehouse.id == warehouse_id)
    
    if mode == "aggregate":
        # Aggregate by product
        query = query.group_by(
            Product.id,
            Product.name,
            Product.sku
        ).with_entities(
            Product.id.label("product_id"),
            Product.name.label("product_name"),
            Product.sku.label("product_sku"),
            func.sum(StockLevel.quantity).label("total_quantity"),
            func.sum(StockLevel.reserved_quantity).label("total_reserved")
        )
        
        total = query.count()
        offset = (page - 1) * page_size
        results = query.offset(offset).limit(page_size).all()
        
        stock_items = []
        for row in results:
            stock_items.append(StockLevelResponse(
                id=uuid.uuid4(),  # Dummy ID for aggregate
                product_id=row.product_id,
                product_name=row.product_name,
                product_sku=row.product_sku,
                location_id=uuid.uuid4(),  # Dummy
                location_name="Aggregated",
                location_code="AGG",
                warehouse_id=uuid.uuid4(),  # Dummy
                warehouse_name="All Warehouses",
                quantity=row.total_quantity or Decimal("0"),
                reserved_quantity=row.total_reserved or Decimal("0"),
                available_quantity=(row.total_quantity or Decimal("0")) - (row.total_reserved or Decimal("0"))
            ))
        
        return StockListResponse(
            stock=stock_items,
            total=total,
            page=page,
            page_size=page_size
        )
    else:
        # Per location mode
        total = query.count()
        offset = (page - 1) * page_size
        results = query.offset(offset).limit(page_size).all()
        
        stock_items = []
        for stock_level, product, location, warehouse in results:
            stock_items.append(StockLevelResponse(
                id=stock_level.id,
                product_id=product.id,
                product_name=product.name,
                product_sku=product.sku,
                location_id=location.id,
                location_name=location.name,
                location_code=location.code,
                warehouse_id=warehouse.id,
                warehouse_name=warehouse.name,
                quantity=stock_level.quantity,
                reserved_quantity=stock_level.reserved_quantity,
                available_quantity=stock_level.quantity - stock_level.reserved_quantity
            ))
        
        return StockListResponse(
            stock=stock_items,
            total=total,
            page=page,
            page_size=page_size
        )


@router.get("/low-stock", response_model=LowStockResponse)
async def get_low_stock(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Get products with stock below reorder level"""
    # Query stock levels with products that have reorder_level set
    query = db.query(
        StockLevel,
        Product,
        Location,
        Warehouse
    ).join(
        Product, StockLevel.product_id == Product.id
    ).join(
        Location, StockLevel.location_id == Location.id
    ).join(
        Warehouse, Location.warehouse_id == Warehouse.id
    ).filter(
        Product.reorder_level.isnot(None),
        Product.is_active == True
    )
    
    results = query.all()
    
    low_stock_items = []
    for stock_level, product, location, warehouse in results:
        if stock_level.quantity <= product.reorder_level:
            low_stock_items.append(LowStockItem(
                product_id=product.id,
                product_name=product.name,
                product_sku=product.sku,
                current_quantity=stock_level.quantity,
                reorder_level=product.reorder_level,
                location_name=location.name,
                warehouse_name=warehouse.name
            ))
    
    return LowStockResponse(
        items=low_stock_items,
        total=len(low_stock_items)
    )



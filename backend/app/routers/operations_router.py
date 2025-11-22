from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import Optional, List
from datetime import datetime
from decimal import Decimal
from app.database import get_db
from app.dependencies import get_current_active_user
from app.models.user import User
from app.models.operation import Operation, OperationType, OperationStatus
from app.models.operation_line import OperationLine
from app.models.product import Product
from app.models.location import Location
from app.models.warehouse import Warehouse
from app.models.stock_level import StockLevel
from app.models.stock_move import StockMove, MoveType
from app.schemas.operation import (
    OperationCreate,
    OperationUpdate,
    OperationResponse,
    OperationListResponse,
    OperationLineResponse,
)
import uuid

router = APIRouter()


def generate_operation_number(operation_type: OperationType, db: Session) -> str:
    """Generate unique operation number"""
    prefix = {
        OperationType.RECEIPT: "REC",
        OperationType.DELIVERY: "DEL",
        OperationType.TRANSFER: "TRF",
        OperationType.ADJUSTMENT: "ADJ",
    }[operation_type]
    
    # Get count of operations with this type
    count = db.query(Operation).filter(
        Operation.operation_type == operation_type
    ).count()
    
    year = datetime.now().year
    number = f"{prefix}-{year}-{str(count + 1).zfill(3)}"
    return number


def update_stock_level(
    db: Session,
    product_id: uuid.UUID,
    location_id: uuid.UUID,
    quantity_change: Decimal,
    reserved_change: Decimal = Decimal("0")
):
    """Update or create stock level"""
    stock_level = db.query(StockLevel).filter(
        StockLevel.product_id == product_id,
        StockLevel.location_id == location_id
    ).first()
    
    if stock_level:
        stock_level.quantity += quantity_change
        stock_level.reserved_quantity += reserved_change
    else:
        stock_level = StockLevel(
            product_id=product_id,
            location_id=location_id,
            quantity=quantity_change,
            reserved_quantity=reserved_change
        )
        db.add(stock_level)
    
    return stock_level


@router.get("", response_model=OperationListResponse)
async def list_operations(
    operation_type: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    warehouse_id: Optional[uuid.UUID] = Query(None),
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """List operations with filters"""
    query = db.query(Operation)
    
    if operation_type:
        try:
            op_type = OperationType(operation_type)
            query = query.filter(Operation.operation_type == op_type)
        except ValueError:
            pass
    
    if status:
        try:
            op_status = OperationStatus(status)
            query = query.filter(Operation.status == op_status)
        except ValueError:
            pass
    
    if warehouse_id:
        query = query.filter(
            (Operation.warehouse_id == warehouse_id) |
            (Operation.from_warehouse_id == warehouse_id) |
            (Operation.to_warehouse_id == warehouse_id)
        )
    
    total = query.count()
    offset = (page - 1) * page_size
    operations = query.order_by(Operation.created_at.desc()).offset(offset).limit(page_size).all()
    
    result = []
    for op in operations:
        lines = db.query(OperationLine).filter(OperationLine.operation_id == op.id).all()
        op_dict = OperationResponse.model_validate(op)
        op_dict.line_items = [OperationLineResponse.model_validate(l) for l in lines]
        result.append(op_dict)
    
    return OperationListResponse(
        operations=result,
        total=total,
        page=page,
        page_size=page_size
    )


@router.get("/{operation_id}", response_model=OperationResponse)
async def get_operation(
    operation_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Get an operation by ID"""
    operation = db.query(Operation).filter(Operation.id == operation_id).first()
    if not operation:
        raise HTTPException(status_code=404, detail="Operation not found")
    
    lines = db.query(OperationLine).filter(OperationLine.operation_id == operation.id).all()
    result = OperationResponse.model_validate(operation)
    result.line_items = [OperationLineResponse.model_validate(l) for l in lines]
    return result


@router.post("/receipts", response_model=OperationResponse, status_code=status.HTTP_201_CREATED)
async def create_receipt(
    request: OperationCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Create a receipt operation"""
    if request.operation_type != "RECEIPT":
        raise HTTPException(status_code=400, detail="Invalid operation type for receipt endpoint")
    
    # Validate warehouse
    if not request.warehouse_id:
        raise HTTPException(status_code=400, detail="warehouse_id is required")
    
    warehouse = db.query(Warehouse).filter(Warehouse.id == request.warehouse_id).first()
    if not warehouse:
        raise HTTPException(status_code=400, detail="Warehouse not found")
    
    # Create operation
    operation = Operation(
        operation_number=generate_operation_number(OperationType.RECEIPT, db),
        operation_type=OperationType.RECEIPT,
        status=OperationStatus.DRAFT,
        warehouse_id=request.warehouse_id,
        supplier_id=request.supplier_id,
        expected_date=request.expected_date,
        notes=request.notes,
        created_by_id=current_user.id,
    )
    db.add(operation)
    db.flush()
    
    # Create lines
    for line_data in request.lines:
        product = db.query(Product).filter(Product.id == line_data.product_id).first()
        if not product:
            raise HTTPException(status_code=400, detail=f"Product {line_data.product_id} not found")
        
        location = None
        if line_data.location_id:
            location = db.query(Location).filter(Location.id == line_data.location_id).first()
            if not location:
                raise HTTPException(status_code=400, detail=f"Location {line_data.location_id} not found")
        
        line = OperationLine(
            operation_id=operation.id,
            product_id=line_data.product_id,
            expected_qty=line_data.expected_qty or Decimal("0"),
            received_qty=line_data.received_qty or Decimal("0"),
            location_id=line_data.location_id,
            cost=line_data.cost,
        )
        db.add(line)
    
    db.commit()
    db.refresh(operation)
    
    lines = db.query(OperationLine).filter(OperationLine.operation_id == operation.id).all()
    result = OperationResponse.model_validate(operation)
    result.line_items = [OperationLineResponse.model_validate(l) for l in lines]
    return result


@router.post("/deliveries", response_model=OperationResponse, status_code=status.HTTP_201_CREATED)
async def create_delivery(
    request: OperationCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Create a delivery operation"""
    if request.operation_type != "DELIVERY":
        raise HTTPException(status_code=400, detail="Invalid operation type for delivery endpoint")
    
    if not request.warehouse_id:
        raise HTTPException(status_code=400, detail="warehouse_id is required")
    
    warehouse = db.query(Warehouse).filter(Warehouse.id == request.warehouse_id).first()
    if not warehouse:
        raise HTTPException(status_code=400, detail="Warehouse not found")
    
    operation = Operation(
        operation_number=generate_operation_number(OperationType.DELIVERY, db),
        operation_type=OperationType.DELIVERY,
        status=OperationStatus.DRAFT,
        warehouse_id=request.warehouse_id,
        customer_id=request.customer_id,
        scheduled_date=request.scheduled_date,
        notes=request.notes,
        created_by_id=current_user.id,
    )
    db.add(operation)
    db.flush()
    
    for line_data in request.lines:
        product = db.query(Product).filter(Product.id == line_data.product_id).first()
        if not product:
            raise HTTPException(status_code=400, detail=f"Product {line_data.product_id} not found")
        
        location = None
        if line_data.location_id:
            location = db.query(Location).filter(Location.id == line_data.location_id).first()
            if not location:
                raise HTTPException(status_code=400, detail=f"Location {line_data.location_id} not found")
        
        line = OperationLine(
            operation_id=operation.id,
            product_id=line_data.product_id,
            requested_qty=line_data.requested_qty or Decimal("0"),
            delivered_qty=line_data.delivered_qty or Decimal("0"),
            location_id=line_data.location_id,
            price=line_data.price,
        )
        db.add(line)
    
    db.commit()
    db.refresh(operation)
    
    lines = db.query(OperationLine).filter(OperationLine.operation_id == operation.id).all()
    result = OperationResponse.model_validate(operation)
    result.line_items = [OperationLineResponse.model_validate(l) for l in lines]
    return result


@router.post("/transfers", response_model=OperationResponse, status_code=status.HTTP_201_CREATED)
async def create_transfer(
    request: OperationCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Create a transfer operation"""
    if request.operation_type != "TRANSFER":
        raise HTTPException(status_code=400, detail="Invalid operation type for transfer endpoint")
    
    if not request.from_warehouse_id or not request.to_warehouse_id:
        raise HTTPException(status_code=400, detail="from_warehouse_id and to_warehouse_id are required")
    
    from_warehouse = db.query(Warehouse).filter(Warehouse.id == request.from_warehouse_id).first()
    to_warehouse = db.query(Warehouse).filter(Warehouse.id == request.to_warehouse_id).first()
    
    if not from_warehouse or not to_warehouse:
        raise HTTPException(status_code=400, detail="Warehouse not found")
    
    operation = Operation(
        operation_number=generate_operation_number(OperationType.TRANSFER, db),
        operation_type=OperationType.TRANSFER,
        status=OperationStatus.DRAFT,
        from_warehouse_id=request.from_warehouse_id,
        to_warehouse_id=request.to_warehouse_id,
        scheduled_date=request.scheduled_date,
        notes=request.notes,
        created_by_id=current_user.id,
    )
    db.add(operation)
    db.flush()
    
    for line_data in request.lines:
        product = db.query(Product).filter(Product.id == line_data.product_id).first()
        if not product:
            raise HTTPException(status_code=400, detail=f"Product {line_data.product_id} not found")
        
        if not line_data.from_location_id or not line_data.to_location_id:
            raise HTTPException(status_code=400, detail="from_location_id and to_location_id are required")
        
        from_location = db.query(Location).filter(Location.id == line_data.from_location_id).first()
        to_location = db.query(Location).filter(Location.id == line_data.to_location_id).first()
        
        if not from_location or not to_location:
            raise HTTPException(status_code=400, detail="Location not found")
        
        line = OperationLine(
            operation_id=operation.id,
            product_id=line_data.product_id,
            quantity=line_data.quantity or Decimal("0"),
            from_location_id=line_data.from_location_id,
            to_location_id=line_data.to_location_id,
        )
        db.add(line)
    
    db.commit()
    db.refresh(operation)
    
    lines = db.query(OperationLine).filter(OperationLine.operation_id == operation.id).all()
    result = OperationResponse.model_validate(operation)
    result.line_items = [OperationLineResponse.model_validate(l) for l in lines]
    return result


@router.post("/adjustments", response_model=OperationResponse, status_code=status.HTTP_201_CREATED)
async def create_adjustment(
    request: OperationCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Create an adjustment operation"""
    if request.operation_type != "ADJUSTMENT":
        raise HTTPException(status_code=400, detail="Invalid operation type for adjustment endpoint")
    
    if not request.warehouse_id:
        raise HTTPException(status_code=400, detail="warehouse_id is required")
    
    warehouse = db.query(Warehouse).filter(Warehouse.id == request.warehouse_id).first()
    if not warehouse:
        raise HTTPException(status_code=400, detail="Warehouse not found")
    
    operation = Operation(
        operation_number=generate_operation_number(OperationType.ADJUSTMENT, db),
        operation_type=OperationType.ADJUSTMENT,
        status=OperationStatus.DRAFT,
        warehouse_id=request.warehouse_id,
        reason=request.reason,
        notes=request.notes,
        created_by_id=current_user.id,
    )
    db.add(operation)
    db.flush()
    
    for line_data in request.lines:
        product = db.query(Product).filter(Product.id == line_data.product_id).first()
        if not product:
            raise HTTPException(status_code=400, detail=f"Product {line_data.product_id} not found")
        
        if not line_data.location_id:
            raise HTTPException(status_code=400, detail="location_id is required")
        
        location = db.query(Location).filter(Location.id == line_data.location_id).first()
        if not location:
            raise HTTPException(status_code=400, detail=f"Location {line_data.location_id} not found")
        
        line = OperationLine(
            operation_id=operation.id,
            product_id=line_data.product_id,
            current_qty=line_data.current_qty,
            adjusted_qty=line_data.adjusted_qty,
            location_id=line_data.location_id,
        )
        db.add(line)
    
    db.commit()
    db.refresh(operation)
    
    lines = db.query(OperationLine).filter(OperationLine.operation_id == operation.id).all()
    result = OperationResponse.model_validate(operation)
    result.line_items = [OperationLineResponse.model_validate(l) for l in lines]
    return result


@router.put("/{operation_id}", response_model=OperationResponse)
async def update_operation(
    operation_id: uuid.UUID,
    request: OperationUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Update an operation (status transitions and stock moves)"""
    operation = db.query(Operation).filter(Operation.id == operation_id).first()
    if not operation:
        raise HTTPException(status_code=404, detail="Operation not found")
    
    # Handle status transitions
    old_status = operation.status
    if request.status:
        try:
            new_status = OperationStatus(request.status)
            
            # Validate status transition
            valid_transitions = {
                OperationStatus.DRAFT: [OperationStatus.READY, OperationStatus.CANCELLED],
                OperationStatus.READY: [OperationStatus.DONE, OperationStatus.CANCELLED],
                OperationStatus.IN_TRANSIT: [OperationStatus.DONE, OperationStatus.CANCELLED],
            }
            
            if new_status in valid_transitions.get(old_status, []):
                operation.status = new_status
                
                # If moving to DONE, process stock moves
                if new_status == OperationStatus.DONE and old_status != OperationStatus.DONE:
                    process_stock_moves(db, operation)
                    operation.completed_date = datetime.utcnow()
        except ValueError:
            raise HTTPException(status_code=400, detail="Invalid status")
    
    # Update other fields
    if request.expected_date is not None:
        operation.expected_date = request.expected_date
    if request.scheduled_date is not None:
        operation.scheduled_date = request.scheduled_date
    if request.completed_date is not None:
        operation.completed_date = request.completed_date
    if request.notes is not None:
        operation.notes = request.notes
    
    # Update lines if provided
    if request.lines:
        # Delete existing lines
        db.query(OperationLine).filter(OperationLine.operation_id == operation.id).delete()
        
        # Create new lines
        for line_data in request.lines:
            line = OperationLine(
                operation_id=operation.id,
                **line_data.model_dump(exclude_unset=True)
            )
            db.add(line)
    
    db.commit()
    db.refresh(operation)
    
    lines = db.query(OperationLine).filter(OperationLine.operation_id == operation.id).all()
    result = OperationResponse.model_validate(operation)
    result.line_items = [OperationLineResponse.model_validate(l) for l in lines]
    return result


def process_stock_moves(db: Session, operation: Operation):
    """Process stock moves when operation is marked as DONE"""
    lines = db.query(OperationLine).filter(OperationLine.operation_id == operation.id).all()
    
    for line in lines:
        if operation.operation_type == OperationType.RECEIPT:
            # IN: Add stock to location
            if line.location_id and line.received_qty:
                update_stock_level(db, line.product_id, line.location_id, line.received_qty)
                stock_move = StockMove(
                    operation_id=operation.id,
                    product_id=line.product_id,
                    move_type=MoveType.IN,
                    quantity=line.received_qty,
                    to_location_id=line.location_id,
                    reference=operation.operation_number,
                )
                db.add(stock_move)
        
        elif operation.operation_type == OperationType.DELIVERY:
            # OUT: Remove stock from location
            if line.location_id and line.delivered_qty:
                # Check available stock
                stock_level = db.query(StockLevel).filter(
                    StockLevel.product_id == line.product_id,
                    StockLevel.location_id == line.location_id
                ).first()
                
                if not stock_level or stock_level.quantity < line.delivered_qty:
                    raise HTTPException(
                        status_code=400,
                        detail=f"Insufficient stock for product {line.product_id} at location {line.location_id}"
                    )
                
                update_stock_level(db, line.product_id, line.location_id, -line.delivered_qty)
                stock_move = StockMove(
                    operation_id=operation.id,
                    product_id=line.product_id,
                    move_type=MoveType.OUT,
                    quantity=line.delivered_qty,
                    from_location_id=line.location_id,
                    reference=operation.operation_number,
                )
                db.add(stock_move)
        
        elif operation.operation_type == OperationType.TRANSFER:
            # TRANSFER: Move stock between locations
            if line.from_location_id and line.to_location_id and line.quantity:
                # Check available stock
                stock_level = db.query(StockLevel).filter(
                    StockLevel.product_id == line.product_id,
                    StockLevel.location_id == line.from_location_id
                ).first()
                
                if not stock_level or stock_level.quantity < line.quantity:
                    raise HTTPException(
                        status_code=400,
                        detail=f"Insufficient stock for product {line.product_id} at location {line.from_location_id}"
                    )
                
                # Remove from source
                update_stock_level(db, line.product_id, line.from_location_id, -line.quantity)
                # Add to destination
                update_stock_level(db, line.product_id, line.to_location_id, line.quantity)
                
                stock_move = StockMove(
                    operation_id=operation.id,
                    product_id=line.product_id,
                    move_type=MoveType.TRANSFER,
                    quantity=line.quantity,
                    from_location_id=line.from_location_id,
                    to_location_id=line.to_location_id,
                    reference=operation.operation_number,
                )
                db.add(stock_move)
        
        elif operation.operation_type == OperationType.ADJUSTMENT:
            # ADJUSTMENT: Adjust stock level
            if line.location_id and line.current_qty is not None and line.adjusted_qty is not None:
                difference = line.adjusted_qty - line.current_qty
                update_stock_level(db, line.product_id, line.location_id, difference)
                
                stock_move = StockMove(
                    operation_id=operation.id,
                    product_id=line.product_id,
                    move_type=MoveType.ADJUSTMENT,
                    quantity=difference,
                    to_location_id=line.location_id,
                    reference=operation.operation_number,
                )
                db.add(stock_move)



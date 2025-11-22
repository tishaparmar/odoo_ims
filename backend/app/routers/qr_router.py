from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
import qrcode
import io
import base64
import json
from app.database import get_db
from app.dependencies import get_current_active_user
from app.models.user import User
from app.models.product import Product
from app.models.location import Location
from app.models.operation import Operation
from app.schemas.qr import QRGenerateResponse, QRResolveRequest, QRResolveResponse
import uuid

router = APIRouter()


def generate_qr_code(data: dict) -> str:
    """Generate QR code and return base64 encoded image"""
    qr = qrcode.QRCode(version=1, box_size=10, border=5)
    qr.add_data(json.dumps(data, default=str))
    qr.make(fit=True)
    
    img = qr.make_image(fill_color="black", back_color="white")
    buffer = io.BytesIO()
    img.save(buffer, format="PNG")
    buffer.seek(0)
    
    img_base64 = base64.b64encode(buffer.getvalue()).decode()
    return f"data:image/png;base64,{img_base64}"


@router.get("/product/{product_id}", response_model=QRGenerateResponse)
async def generate_product_qr(
    product_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Generate QR code for a product"""
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    
    payload = {
        "type": "product",
        "id": str(product.id),
        "sku": product.sku,
    }
    
    qr_image = generate_qr_code(payload)
    
    return QRGenerateResponse(
        payload=payload,
        qr_image_base64=qr_image
    )


@router.get("/location/{location_id}", response_model=QRGenerateResponse)
async def generate_location_qr(
    location_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Generate QR code for a location"""
    location = db.query(Location).filter(Location.id == location_id).first()
    if not location:
        raise HTTPException(status_code=404, detail="Location not found")
    
    payload = {
        "type": "location",
        "id": str(location.id),
        "code": location.code,
    }
    
    qr_image = generate_qr_code(payload)
    
    return QRGenerateResponse(
        payload=payload,
        qr_image_base64=qr_image
    )


@router.get("/operation/{operation_id}", response_model=QRGenerateResponse)
async def generate_operation_qr(
    operation_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Generate QR code for an operation"""
    operation = db.query(Operation).filter(Operation.id == operation_id).first()
    if not operation:
        raise HTTPException(status_code=404, detail="Operation not found")
    
    payload = {
        "type": "operation",
        "id": str(operation.id),
        "operation_number": operation.operation_number,
    }
    
    qr_image = generate_qr_code(payload)
    
    return QRGenerateResponse(
        payload=payload,
        qr_image_base64=qr_image
    )


@router.post("/resolve", response_model=QRResolveResponse)
async def resolve_qr(
    request: QRResolveRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Resolve QR code payload and return expanded model info"""
    payload = request.payload
    qr_type = payload.get("type")
    qr_id = payload.get("id")
    
    if not qr_type or not qr_id:
        raise HTTPException(status_code=400, detail="Invalid QR payload")
    
    try:
        entity_id = uuid.UUID(qr_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid ID format")
    
    if qr_type == "product":
        product = db.query(Product).filter(Product.id == entity_id).first()
        if not product:
            raise HTTPException(status_code=404, detail="Product not found")
        
        return QRResolveResponse(
            type="product",
            data={
                "id": str(product.id),
                "name": product.name,
                "sku": product.sku,
                "unit_of_measure": product.unit_of_measure,
                "reorder_level": float(product.reorder_level) if product.reorder_level else None,
                "is_active": product.is_active,
            }
        )
    
    elif qr_type == "location":
        location = db.query(Location).filter(Location.id == entity_id).first()
        if not location:
            raise HTTPException(status_code=404, detail="Location not found")
        
        return QRResolveResponse(
            type="location",
            data={
                "id": str(location.id),
                "code": location.code,
                "name": location.name,
                "warehouse_id": str(location.warehouse_id),
                "is_active": location.is_active,
            }
        )
    
    elif qr_type == "operation":
        operation = db.query(Operation).filter(Operation.id == entity_id).first()
        if not operation:
            raise HTTPException(status_code=404, detail="Operation not found")
        
        return QRResolveResponse(
            type="operation",
            data={
                "id": str(operation.id),
                "operation_number": operation.operation_number,
                "operation_type": operation.operation_type.value,
                "status": operation.status.value,
                "warehouse_id": str(operation.warehouse_id) if operation.warehouse_id else None,
            }
        )
    
    else:
        raise HTTPException(status_code=400, detail="Unknown QR type")



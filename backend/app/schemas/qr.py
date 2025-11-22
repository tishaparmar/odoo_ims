from pydantic import BaseModel
from typing import Dict, Any
from typing import Optional
import uuid


class QRPayload(BaseModel):
    type: str  # "product", "location", "operation"
    id: uuid.UUID
    sku: Optional[str] = None
    code: Optional[str] = None
    operation_number: Optional[str] = None


class QRGenerateResponse(BaseModel):
    payload: Dict[str, Any]
    qr_image_base64: str


class QRResolveRequest(BaseModel):
    payload: Dict[str, Any]


class QRResolveResponse(BaseModel):
    type: str
    data: Dict[str, Any]



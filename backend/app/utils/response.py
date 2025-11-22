from typing import Any, Optional
from pydantic import BaseModel


class APIResponse(BaseModel):
    success: bool
    data: Any = None
    error: Optional[dict] = None


def success_response(data: Any = None) -> dict:
    """Create a success response"""
    return {
        "success": True,
        "data": data,
        "error": None
    }


def error_response(message: str, code: Optional[str] = None) -> dict:
    """Create an error response"""
    return {
        "success": False,
        "data": None,
        "error": {
            "message": message,
            "code": code
        }
    }



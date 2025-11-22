from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.database import engine, Base
from app.routers import (
    auth_router,
    product_router,
    settings_router,
    operations_router,
    stock_router,
    dashboard_router,
    qr_router,
)

from app.models import *

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Inventory Management System API",
    description="Backend API for IMS",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routers
app.include_router(auth_router.router, prefix="/auth", tags=["auth"])
app.include_router(product_router.router, prefix="/products", tags=["products"])
app.include_router(settings_router.router, prefix="/settings", tags=["settings"])
app.include_router(operations_router.router, prefix="/operations", tags=["operations"])
app.include_router(stock_router.router, prefix="/stock", tags=["stock"])
app.include_router(dashboard_router.router, prefix="/dashboard", tags=["dashboard"])
app.include_router(qr_router.router, prefix="/qr", tags=["qr"])


@app.get("/")
async def root():
    return {"message": "IMS API", "version": "1.0.0"}


@app.get("/health")
async def health():
    return {"status": "healthy"}

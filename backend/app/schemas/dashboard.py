from pydantic import BaseModel
from typing import List, Dict, Any


class ReceiptStats(BaseModel):
    to_receive: int
    waiting: int
    done_today: int
    total: int


class DeliveryStats(BaseModel):
    to_deliver: int
    waiting: int
    late: int
    done_today: int
    total: int


class TransferStats(BaseModel):
    in_transit: int
    done_today: int
    total: int


class AdjustmentStats(BaseModel):
    draft: int
    approved_today: int
    total: int


class LowStockSummary(BaseModel):
    count: int
    items: List[Dict[str, Any]]


class DashboardSummary(BaseModel):
    receipts: ReceiptStats
    deliveries: DeliveryStats
    transfers: TransferStats
    adjustments: AdjustmentStats
    low_stock_items: LowStockSummary
    operations_today: int
    total_skus: int
    total_warehouses: int
    total_locations: int



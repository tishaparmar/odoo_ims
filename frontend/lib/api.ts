// API for Inventory Management System
// Real backend API integration with fallback to mock data

import { v4 as uuidv4 } from "uuid"

// ============== API CONFIGURATION ==============

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"

// Helper function to get auth token
function getAuthToken(): string | null {
  if (typeof window === "undefined") return null
  return localStorage.getItem("access_token")
}

// Helper function to make authenticated API calls
async function apiCall<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getAuthToken()
  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  })

  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: "Unknown error" }))
    throw new Error(error.detail || error.message || `API error: ${response.status}`)
  }

  return response.json()
}

// ============== TYPES ==============

export type Product = {
  id: string
  name: string
  sku: string
  category: string
  description?: string
  quantity: number
  unit: string
  cost: number
  price: number
  reorderPoint: number
  status: "in_stock" | "low_stock" | "out_of_stock"
  createdAt: string
  updatedAt: string
}

export type Warehouse = {
  id: string
  name: string
  code: string
  address: string
  city: string
  state: string
  zipCode: string
  capacity: number
  currentStock: number
  status: "active" | "inactive"
  createdAt: string
}

export type Location = {
  id: string
  warehouseId: string
  name: string
  code: string
  zone: string
  aisle: string
  rack: string
  bin: string
  capacity: number
  currentStock: number
  status: "available" | "full" | "reserved"
  createdAt: string
}

export type Category = {
  id: string
  name: string
  description?: string
  parentId?: string
  productCount: number
  createdAt: string
}

export type Receipt = {
  id: string
  receiptNumber: string
  warehouseId: string
  supplierId: string
  status: "draft" | "ready" | "done" | "cancelled"
  expectedDate: string
  receivedDate?: string
  notes?: string
  lineItems: ReceiptLineItem[]
  createdAt: string
  updatedAt: string
}

export type ReceiptLineItem = {
  id: string
  productId: string
  productName: string
  expectedQty: number
  receivedQty: number
  locationId: string
  cost: number
}

export type Delivery = {
  id: string
  deliveryNumber: string
  warehouseId: string
  customerId: string
  status: "draft" | "ready" | "done" | "cancelled"
  scheduledDate: string
  deliveredDate?: string
  notes?: string
  lineItems: DeliveryLineItem[]
  createdAt: string
  updatedAt: string
}

export type DeliveryLineItem = {
  id: string
  productId: string
  productName: string
  requestedQty: number
  deliveredQty: number
  locationId: string
  price: number
}

export type Transfer = {
  id: string
  transferNumber: string
  fromWarehouseId: string
  toWarehouseId: string
  status: "draft" | "ready" | "in_transit" | "done" | "cancelled"
  scheduledDate: string
  completedDate?: string
  notes?: string
  lineItems: TransferLineItem[]
  createdAt: string
  updatedAt: string
}

export type TransferLineItem = {
  id: string
  productId: string
  productName: string
  quantity: number
  fromLocationId: string
  toLocationId: string
}

export type Adjustment = {
  id: string
  adjustmentNumber: string
  warehouseId: string
  reason: "damaged" | "lost" | "found" | "correction" | "other"
  status: "draft" | "approved" | "cancelled"
  date: string
  notes?: string
  lineItems: AdjustmentLineItem[]
  createdAt: string
  updatedAt: string
}

export type AdjustmentLineItem = {
  id: string
  productId: string
  productName: string
  locationId: string
  currentQty: number
  adjustedQty: number
  difference: number
}

// ============== MOCK DATA ==============

const mockProducts: Product[] = [
  {
    id: "prod-001",
    name: "Modern Sofa",
    sku: "FURN-SOFA-001",
    category: "Furniture",
    description: "Contemporary 3-seater sofa with premium fabric",
    quantity: 45,
    unit: "Units",
    cost: 450.0,
    price: 899.0,
    reorderPoint: 10,
    status: "in_stock",
    createdAt: "2024-01-15T10:00:00Z",
    updatedAt: "2024-01-15T10:00:00Z",
  },
  {
    id: "prod-002",
    name: "Office Chair",
    sku: "FURN-CHAIR-002",
    category: "Furniture",
    description: "Ergonomic office chair with lumbar support",
    quantity: 12,
    unit: "Units",
    cost: 120.0,
    price: 250.0,
    reorderPoint: 15,
    status: "low_stock",
    createdAt: "2024-01-15T10:00:00Z",
    updatedAt: "2024-01-15T10:00:00Z",
  },
  {
    id: "prod-003",
    name: "Wooden Desk",
    sku: "FURN-DESK-003",
    category: "Furniture",
    description: "Solid oak wood desk with drawers",
    quantity: 0,
    unit: "Units",
    cost: 200.0,
    price: 450.0,
    reorderPoint: 5,
    status: "out_of_stock",
    createdAt: "2024-01-15T10:00:00Z",
    updatedAt: "2024-01-15T10:00:00Z",
  },
  {
    id: "prod-004",
    name: "LED Lamp",
    sku: "LIGH-LAMP-001",
    category: "Lighting",
    description: "Dimmable LED desk lamp",
    quantity: 150,
    unit: "Units",
    cost: 25.0,
    price: 60.0,
    reorderPoint: 20,
    status: "in_stock",
    createdAt: "2024-01-15T10:00:00Z",
    updatedAt: "2024-01-15T10:00:00Z",
  },
  {
    id: "prod-005",
    name: "Wall Shelf",
    sku: "FURN-SHELF-001",
    category: "Furniture",
    description: "Floating wall shelf, white finish",
    quantity: 8,
    unit: "Units",
    cost: 30.0,
    price: 75.0,
    reorderPoint: 12,
    status: "low_stock",
    createdAt: "2024-01-15T10:00:00Z",
    updatedAt: "2024-01-15T10:00:00Z",
  },
]

const mockWarehouses: Warehouse[] = [
  {
    id: "wh-001",
    name: "Main Warehouse",
    code: "WH-MAIN",
    address: "123 Industrial Blvd",
    city: "Austin",
    state: "TX",
    zipCode: "78701",
    capacity: 10000,
    currentStock: 6500,
    status: "active",
    createdAt: "2024-01-01T10:00:00Z",
  },
  {
    id: "wh-002",
    name: "East Distribution Center",
    code: "WH-EAST",
    address: "456 Commerce St",
    city: "Dallas",
    state: "TX",
    zipCode: "75201",
    capacity: 8000,
    currentStock: 4200,
    status: "active",
    createdAt: "2024-01-01T10:00:00Z",
  },
]

const mockLocations: Location[] = [
  {
    id: "loc-001",
    warehouseId: "wh-001",
    name: "Zone A - Aisle 1",
    code: "A1-R1-B1",
    zone: "A",
    aisle: "1",
    rack: "R1",
    bin: "B1",
    capacity: 100,
    currentStock: 75,
    status: "available",
    createdAt: "2024-01-01T10:00:00Z",
  },
  {
    id: "loc-002",
    warehouseId: "wh-001",
    name: "Zone A - Aisle 2",
    code: "A2-R1-B1",
    zone: "A",
    aisle: "2",
    rack: "R1",
    bin: "B1",
    capacity: 100,
    currentStock: 100,
    status: "full",
    createdAt: "2024-01-01T10:00:00Z",
  },
  {
    id: "loc-003",
    warehouseId: "wh-002",
    name: "Zone B - Aisle 1",
    code: "B1-R1-B1",
    zone: "B",
    aisle: "1",
    rack: "R1",
    bin: "B1",
    capacity: 80,
    currentStock: 45,
    status: "available",
    createdAt: "2024-01-01T10:00:00Z",
  },
]

const mockCategories: Category[] = [
  {
    id: "cat-001",
    name: "Furniture",
    description: "All furniture items",
    productCount: 4,
    createdAt: "2024-01-01T10:00:00Z",
  },
  {
    id: "cat-002",
    name: "Lighting",
    description: "Lighting fixtures and accessories",
    productCount: 1,
    createdAt: "2024-01-01T10:00:00Z",
  },
  {
    id: "cat-003",
    name: "Electronics",
    description: "Electronic devices and gadgets",
    productCount: 0,
    createdAt: "2024-01-01T10:00:00Z",
  },
]

const mockReceipts: Receipt[] = [
  {
    id: "rcpt-001",
    receiptNumber: "REC-2024-001",
    warehouseId: "wh-001",
    supplierId: "supp-001",
    status: "done",
    expectedDate: "2024-01-20T00:00:00Z",
    receivedDate: "2024-01-20T14:30:00Z",
    notes: "All items received in good condition",
    lineItems: [
      {
        id: "rcpt-item-001",
        productId: "prod-001",
        productName: "Modern Sofa",
        expectedQty: 20,
        receivedQty: 20,
        locationId: "loc-001",
        cost: 450.0,
      },
    ],
    createdAt: "2024-01-18T10:00:00Z",
    updatedAt: "2024-01-20T14:30:00Z",
  },
]

const mockDeliveries: Delivery[] = [
  {
    id: "del-001",
    deliveryNumber: "DEL-2024-001",
    warehouseId: "wh-001",
    customerId: "cust-001",
    status: "done",
    scheduledDate: "2024-01-21T00:00:00Z",
    deliveredDate: "2024-01-21T16:00:00Z",
    notes: "Delivered to main office",
    lineItems: [
      {
        id: "del-item-001",
        productId: "prod-002",
        productName: "Office Chair",
        requestedQty: 10,
        deliveredQty: 10,
        locationId: "loc-001",
        price: 250.0,
      },
    ],
    createdAt: "2024-01-19T10:00:00Z",
    updatedAt: "2024-01-21T16:00:00Z",
  },
]

const mockTransfers: Transfer[] = [
  {
    id: "trf-001",
    transferNumber: "TRF-2024-001",
    fromWarehouseId: "wh-001",
    toWarehouseId: "wh-002",
    status: "done",
    scheduledDate: "2024-01-22T00:00:00Z",
    completedDate: "2024-01-22T18:00:00Z",
    notes: "Standard transfer",
    lineItems: [
      {
        id: "trf-item-001",
        productId: "prod-004",
        productName: "LED Lamp",
        quantity: 50,
        fromLocationId: "loc-001",
        toLocationId: "loc-003",
      },
    ],
    createdAt: "2024-01-20T10:00:00Z",
    updatedAt: "2024-01-22T18:00:00Z",
  },
]

const mockAdjustments: Adjustment[] = [
  {
    id: "adj-001",
    adjustmentNumber: "ADJ-2024-001",
    warehouseId: "wh-001",
    reason: "correction",
    status: "approved",
    date: "2024-01-23T00:00:00Z",
    notes: "Stock count correction",
    lineItems: [
      {
        id: "adj-item-001",
        productId: "prod-005",
        productName: "Wall Shelf",
        locationId: "loc-001",
        currentQty: 10,
        adjustedQty: 8,
        difference: -2,
      },
    ],
    createdAt: "2024-01-23T10:00:00Z",
    updatedAt: "2024-01-23T12:00:00Z",
  },
]

// ============== UTILITY FUNCTIONS ==============

function updateProductStatus(product: Product): Product {
  if (product.quantity === 0) {
    product.status = "out_of_stock"
  } else if (product.quantity <= product.reorderPoint) {
    product.status = "low_stock"
  } else {
    product.status = "in_stock"
  }
  return product
}

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

// ============== PRODUCTS API ==============

export const productsApi = {
  list: async (): Promise<Product[]> => {
    await delay(300)
    return [...mockProducts]
  },

  get: async (id: string): Promise<Product | null> => {
    await delay(200)
    return mockProducts.find((p) => p.id === id) || null
  },

  create: async (data: Omit<Product, "id" | "createdAt" | "updatedAt" | "status">): Promise<Product> => {
    await delay(400)
    const newProduct: Product = {
      ...data,
      id: `prod-${uuidv4().slice(0, 8)}`,
      status: "in_stock",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    updateProductStatus(newProduct)
    mockProducts.push(newProduct)
    return newProduct
  },

  update: async (id: string, data: Partial<Omit<Product, "id" | "createdAt">>): Promise<Product | null> => {
    await delay(400)
    const index = mockProducts.findIndex((p) => p.id === id)
    if (index === -1) return null

    mockProducts[index] = {
      ...mockProducts[index],
      ...data,
      updatedAt: new Date().toISOString(),
    }
    updateProductStatus(mockProducts[index])
    return mockProducts[index]
  },

  remove: async (id: string): Promise<boolean> => {
    await delay(300)
    const index = mockProducts.findIndex((p) => p.id === id)
    if (index === -1) return false

    mockProducts.splice(index, 1)
    return true
  },
}

// ============== WAREHOUSES API ==============

export const warehousesApi = {
  list: async (): Promise<Warehouse[]> => {
    await delay(300)
    return [...mockWarehouses]
  },

  get: async (id: string): Promise<Warehouse | null> => {
    await delay(200)
    return mockWarehouses.find((w) => w.id === id) || null
  },

  create: async (data: Omit<Warehouse, "id" | "createdAt" | "currentStock">): Promise<Warehouse> => {
    await delay(400)
    const newWarehouse: Warehouse = {
      ...data,
      id: `wh-${uuidv4().slice(0, 8)}`,
      currentStock: 0,
      createdAt: new Date().toISOString(),
    }
    mockWarehouses.push(newWarehouse)
    return newWarehouse
  },

  update: async (id: string, data: Partial<Omit<Warehouse, "id" | "createdAt">>): Promise<Warehouse | null> => {
    await delay(400)
    const index = mockWarehouses.findIndex((w) => w.id === id)
    if (index === -1) return null

    mockWarehouses[index] = {
      ...mockWarehouses[index],
      ...data,
    }
    return mockWarehouses[index]
  },

  remove: async (id: string): Promise<boolean> => {
    await delay(300)
    const index = mockWarehouses.findIndex((w) => w.id === id)
    if (index === -1) return false

    mockWarehouses.splice(index, 1)
    return true
  },
}

// ============== LOCATIONS API ==============

export const locationsApi = {
  list: async (warehouseId?: string): Promise<Location[]> => {
    await delay(300)
    if (warehouseId) {
      return mockLocations.filter((l) => l.warehouseId === warehouseId)
    }
    return [...mockLocations]
  },

  get: async (id: string): Promise<Location | null> => {
    await delay(200)
    return mockLocations.find((l) => l.id === id) || null
  },

  create: async (data: Omit<Location, "id" | "createdAt" | "currentStock">): Promise<Location> => {
    await delay(400)
    const newLocation: Location = {
      ...data,
      id: `loc-${uuidv4().slice(0, 8)}`,
      currentStock: 0,
      createdAt: new Date().toISOString(),
    }
    mockLocations.push(newLocation)
    return newLocation
  },

  update: async (id: string, data: Partial<Omit<Location, "id" | "createdAt">>): Promise<Location | null> => {
    await delay(400)
    const index = mockLocations.findIndex((l) => l.id === id)
    if (index === -1) return null

    mockLocations[index] = {
      ...mockLocations[index],
      ...data,
    }
    return mockLocations[index]
  },

  remove: async (id: string): Promise<boolean> => {
    await delay(300)
    const index = mockLocations.findIndex((l) => l.id === id)
    if (index === -1) return false

    mockLocations.splice(index, 1)
    return true
  },
}

// ============== CATEGORIES API ==============

export const categoriesApi = {
  list: async (): Promise<Category[]> => {
    await delay(300)
    return [...mockCategories]
  },

  get: async (id: string): Promise<Category | null> => {
    await delay(200)
    return mockCategories.find((c) => c.id === id) || null
  },

  create: async (data: Omit<Category, "id" | "createdAt" | "productCount">): Promise<Category> => {
    await delay(400)
    const newCategory: Category = {
      ...data,
      id: `cat-${uuidv4().slice(0, 8)}`,
      productCount: 0,
      createdAt: new Date().toISOString(),
    }
    mockCategories.push(newCategory)
    return newCategory
  },

  update: async (id: string, data: Partial<Omit<Category, "id" | "createdAt">>): Promise<Category | null> => {
    await delay(400)
    const index = mockCategories.findIndex((c) => c.id === id)
    if (index === -1) return null

    mockCategories[index] = {
      ...mockCategories[index],
      ...data,
    }
    return mockCategories[index]
  },

  remove: async (id: string): Promise<boolean> => {
    await delay(300)
    const index = mockCategories.findIndex((c) => c.id === id)
    if (index === -1) return false

    mockCategories.splice(index, 1)
    return true
  },
}

// ============== RECEIPTS API ==============

// Helper to convert backend operation to frontend receipt format
function operationToReceipt(op: any): Receipt {
  return {
    id: op.id,
    receiptNumber: op.operation_number,
    warehouseId: op.warehouse_id || "",
    supplierId: op.supplier_id || "",
    status: op.status.toLowerCase(),
    expectedDate: op.expected_date || op.created_at,
    receivedDate: op.completed_date,
    notes: op.notes || "",
    lineItems: (op.line_items || []).map((line: any) => ({
      id: line.id,
      productId: line.product_id,
      productName: "", // Will be populated if needed
      expectedQty: parseFloat(line.expected_qty || 0),
      receivedQty: parseFloat(line.received_qty || 0),
      locationId: line.location_id || "",
      cost: parseFloat(line.cost || 0),
    })),
    createdAt: op.created_at,
    updatedAt: op.updated_at || op.created_at,
  }
}

export const receiptsApi = {
  list: async (): Promise<Receipt[]> => {
    try {
      const response = await apiCall<{ operations: any[] }>("/operations?operation_type=RECEIPT")
      return response.operations.map(operationToReceipt)
    } catch (error) {
      console.error("Failed to fetch receipts from backend, using mock data", error)
      await delay(300)
      return [...mockReceipts]
    }
  },

  get: async (id: string): Promise<Receipt | null> => {
    try {
      const operation = await apiCall<any>(`/operations/${id}`)
      if (operation.operation_type !== "RECEIPT") return null
      return operationToReceipt(operation)
    } catch (error) {
      console.error("Failed to fetch receipt from backend, using mock data", error)
      await delay(200)
      return mockReceipts.find((r) => r.id === id) || null
    }
  },

  create: async (data: Omit<Receipt, "id" | "receiptNumber" | "createdAt" | "updatedAt">): Promise<Receipt> => {
    try {
      // Convert frontend format to backend format
      const backendPayload = {
        operation_type: "RECEIPT",
        warehouse_id: data.warehouseId,
        supplier_id: data.supplierId || undefined,
        expected_date: data.expectedDate ? new Date(data.expectedDate).toISOString() : undefined,
        notes: data.notes || undefined,
        lines: data.lineItems.map((item) => ({
          product_id: item.productId,
          expected_qty: item.expectedQty.toString(),
          received_qty: item.receivedQty.toString(),
          location_id: item.locationId || undefined,
          cost: item.cost ? item.cost.toString() : undefined,
        })),
      }

      const operation = await apiCall<any>("/operations/receipts", {
        method: "POST",
        body: JSON.stringify(backendPayload),
      })

      return operationToReceipt(operation)
    } catch (error) {
      console.error("Failed to create receipt in backend, using mock data", error)
      await delay(400)
      const receiptCount = mockReceipts.length + 1
      const newReceipt: Receipt = {
        ...data,
        id: `rcpt-${uuidv4().slice(0, 8)}`,
        receiptNumber: `REC-2024-${String(receiptCount).padStart(3, "0")}`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }
      mockReceipts.push(newReceipt)
      return newReceipt
    }
  },

  update: async (id: string, data: Partial<Omit<Receipt, "id" | "createdAt">>): Promise<Receipt | null> => {
    try {
      const updatePayload: any = {}
      if (data.status) updatePayload.status = data.status.toUpperCase()
      if (data.expectedDate) updatePayload.expected_date = new Date(data.expectedDate).toISOString()
      if (data.notes !== undefined) updatePayload.notes = data.notes
      if (data.lineItems) {
        updatePayload.lines = data.lineItems.map((item) => ({
          product_id: item.productId,
          expected_qty: item.expectedQty.toString(),
          received_qty: item.receivedQty.toString(),
          location_id: item.locationId || undefined,
          cost: item.cost ? item.cost.toString() : undefined,
        }))
      }

      const operation = await apiCall<any>(`/operations/${id}`, {
        method: "PUT",
        body: JSON.stringify(updatePayload),
      })

      return operationToReceipt(operation)
    } catch (error) {
      console.error("Failed to update receipt in backend, using mock data", error)
      await delay(400)
      const index = mockReceipts.findIndex((r) => r.id === id)
      if (index === -1) return null

      mockReceipts[index] = {
        ...mockReceipts[index],
        ...data,
        updatedAt: new Date().toISOString(),
      }
      return mockReceipts[index]
    }
  },

  remove: async (id: string): Promise<boolean> => {
    try {
      // Backend doesn't have DELETE endpoint, so we'll update status to cancelled
      await apiCall<any>(`/operations/${id}`, {
        method: "PUT",
        body: JSON.stringify({ status: "CANCELLED" }),
      })
      return true
    } catch (error) {
      console.error("Failed to delete receipt in backend, using mock data", error)
      await delay(300)
      const index = mockReceipts.findIndex((r) => r.id === id)
      if (index === -1) return false

      mockReceipts.splice(index, 1)
      return true
    }
  },
}

// ============== DELIVERIES API ==============

// Helper to convert backend operation to frontend delivery format
function operationToDelivery(op: any): Delivery {
  return {
    id: op.id,
    deliveryNumber: op.operation_number,
    warehouseId: op.warehouse_id || "",
    customerId: op.customer_id || "",
    status: op.status.toLowerCase(),
    scheduledDate: op.scheduled_date || op.created_at,
    deliveredDate: op.completed_date,
    notes: op.notes || "",
    lineItems: (op.line_items || []).map((line: any) => ({
      id: line.id,
      productId: line.product_id,
      productName: "", // Will be populated if needed
      requestedQty: parseFloat(line.requested_qty || 0),
      deliveredQty: parseFloat(line.delivered_qty || 0),
      locationId: line.location_id || "",
      price: parseFloat(line.price || 0),
    })),
    createdAt: op.created_at,
    updatedAt: op.updated_at || op.created_at,
  }
}

export const deliveriesApi = {
  list: async (): Promise<Delivery[]> => {
    try {
      const response = await apiCall<{ operations: any[] }>("/operations?operation_type=DELIVERY")
      return response.operations.map(operationToDelivery)
    } catch (error) {
      console.error("Failed to fetch deliveries from backend, using mock data", error)
      await delay(300)
      return [...mockDeliveries]
    }
  },

  get: async (id: string): Promise<Delivery | null> => {
    try {
      const operation = await apiCall<any>(`/operations/${id}`)
      if (operation.operation_type !== "DELIVERY") return null
      return operationToDelivery(operation)
    } catch (error) {
      console.error("Failed to fetch delivery from backend, using mock data", error)
      await delay(200)
      return mockDeliveries.find((d) => d.id === id) || null
    }
  },

  create: async (data: Omit<Delivery, "id" | "deliveryNumber" | "createdAt" | "updatedAt">): Promise<Delivery> => {
    try {
      // Convert frontend format to backend format
      const backendPayload = {
        operation_type: "DELIVERY",
        warehouse_id: data.warehouseId,
        customer_id: data.customerId || undefined,
        scheduled_date: data.scheduledDate ? new Date(data.scheduledDate).toISOString() : undefined,
        notes: data.notes || undefined,
        lines: data.lineItems.map((item) => ({
          product_id: item.productId,
          requested_qty: item.requestedQty.toString(),
          delivered_qty: item.deliveredQty.toString(),
          location_id: item.locationId || undefined,
          price: item.price ? item.price.toString() : undefined,
        })),
      }

      const operation = await apiCall<any>("/operations/deliveries", {
        method: "POST",
        body: JSON.stringify(backendPayload),
      })

      return operationToDelivery(operation)
    } catch (error) {
      console.error("Failed to create delivery in backend, using mock data", error)
      await delay(400)
      const deliveryCount = mockDeliveries.length + 1
      const newDelivery: Delivery = {
        ...data,
        id: `del-${uuidv4().slice(0, 8)}`,
        deliveryNumber: `DEL-2024-${String(deliveryCount).padStart(3, "0")}`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }
      mockDeliveries.push(newDelivery)
      return newDelivery
    }
  },

  update: async (id: string, data: Partial<Omit<Delivery, "id" | "createdAt">>): Promise<Delivery | null> => {
    try {
      const updatePayload: any = {}
      if (data.status) updatePayload.status = data.status.toUpperCase()
      if (data.scheduledDate) updatePayload.scheduled_date = new Date(data.scheduledDate).toISOString()
      if (data.notes !== undefined) updatePayload.notes = data.notes
      if (data.lineItems) {
        updatePayload.lines = data.lineItems.map((item) => ({
          product_id: item.productId,
          requested_qty: item.requestedQty.toString(),
          delivered_qty: item.deliveredQty.toString(),
          location_id: item.locationId || undefined,
          price: item.price ? item.price.toString() : undefined,
        }))
      }

      const operation = await apiCall<any>(`/operations/${id}`, {
        method: "PUT",
        body: JSON.stringify(updatePayload),
      })

      return operationToDelivery(operation)
    } catch (error) {
      console.error("Failed to update delivery in backend, using mock data", error)
      await delay(400)
      const index = mockDeliveries.findIndex((d) => d.id === id)
      if (index === -1) return null

      mockDeliveries[index] = {
        ...mockDeliveries[index],
        ...data,
        updatedAt: new Date().toISOString(),
      }
      return mockDeliveries[index]
    }
  },

  remove: async (id: string): Promise<boolean> => {
    try {
      // Backend doesn't have DELETE endpoint, so we'll update status to cancelled
      await apiCall<any>(`/operations/${id}`, {
        method: "PUT",
        body: JSON.stringify({ status: "CANCELLED" }),
      })
      return true
    } catch (error) {
      console.error("Failed to delete delivery in backend, using mock data", error)
      await delay(300)
      const index = mockDeliveries.findIndex((d) => d.id === id)
      if (index === -1) return false

      mockDeliveries.splice(index, 1)
      return true
    }
  },
}

// ============== TRANSFERS API ==============

// Helper to convert backend operation to frontend transfer format
function operationToTransfer(op: any): Transfer {
  return {
    id: op.id,
    transferNumber: op.operation_number,
    fromWarehouseId: op.from_warehouse_id || "",
    toWarehouseId: op.to_warehouse_id || "",
    status: op.status.toLowerCase(),
    scheduledDate: op.scheduled_date || op.created_at,
    completedDate: op.completed_date,
    notes: op.notes || "",
    lineItems: (op.line_items || []).map((line: any) => ({
      id: line.id,
      productId: line.product_id,
      productName: "", // Will be populated if needed
      quantity: parseFloat(line.quantity || 0),
      fromLocationId: line.from_location_id || "",
      toLocationId: line.to_location_id || "",
    })),
    createdAt: op.created_at,
    updatedAt: op.updated_at || op.created_at,
  }
}

export const transfersApi = {
  list: async (): Promise<Transfer[]> => {
    try {
      const response = await apiCall<{ operations: any[] }>("/operations?operation_type=TRANSFER")
      return response.operations.map(operationToTransfer)
    } catch (error) {
      console.error("Failed to fetch transfers from backend, using mock data", error)
      await delay(300)
      return [...mockTransfers]
    }
  },

  get: async (id: string): Promise<Transfer | null> => {
    try {
      const operation = await apiCall<any>(`/operations/${id}`)
      if (operation.operation_type !== "TRANSFER") return null
      return operationToTransfer(operation)
    } catch (error) {
      console.error("Failed to fetch transfer from backend, using mock data", error)
      await delay(200)
      return mockTransfers.find((t) => t.id === id) || null
    }
  },

  create: async (data: Omit<Transfer, "id" | "transferNumber" | "createdAt" | "updatedAt">): Promise<Transfer> => {
    try {
      // Convert frontend format to backend format
      const backendPayload = {
        operation_type: "TRANSFER",
        from_warehouse_id: data.fromWarehouseId,
        to_warehouse_id: data.toWarehouseId,
        scheduled_date: data.scheduledDate ? new Date(data.scheduledDate).toISOString() : undefined,
        notes: data.notes || undefined,
        lines: data.lineItems.map((item) => ({
          product_id: item.productId,
          quantity: item.quantity.toString(),
          from_location_id: item.fromLocationId || undefined,
          to_location_id: item.toLocationId || undefined,
        })),
      }

      const operation = await apiCall<any>("/operations/transfers", {
        method: "POST",
        body: JSON.stringify(backendPayload),
      })

      return operationToTransfer(operation)
    } catch (error) {
      console.error("Failed to create transfer in backend, using mock data", error)
      await delay(400)
      const transferCount = mockTransfers.length + 1
      const newTransfer: Transfer = {
        ...data,
        id: `trf-${uuidv4().slice(0, 8)}`,
        transferNumber: `TRF-2024-${String(transferCount).padStart(3, "0")}`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }
      mockTransfers.push(newTransfer)
      return newTransfer
    }
  },

  update: async (id: string, data: Partial<Omit<Transfer, "id" | "createdAt">>): Promise<Transfer | null> => {
    try {
      const updatePayload: any = {}
      if (data.status) updatePayload.status = data.status.toUpperCase()
      if (data.scheduledDate) updatePayload.scheduled_date = new Date(data.scheduledDate).toISOString()
      if (data.notes !== undefined) updatePayload.notes = data.notes
      if (data.lineItems) {
        updatePayload.lines = data.lineItems.map((item) => ({
          product_id: item.productId,
          quantity: item.quantity.toString(),
          from_location_id: item.fromLocationId || undefined,
          to_location_id: item.toLocationId || undefined,
        }))
      }

      const operation = await apiCall<any>(`/operations/${id}`, {
        method: "PUT",
        body: JSON.stringify(updatePayload),
      })

      return operationToTransfer(operation)
    } catch (error) {
      console.error("Failed to update transfer in backend, using mock data", error)
      await delay(400)
      const index = mockTransfers.findIndex((t) => t.id === id)
      if (index === -1) return null

      mockTransfers[index] = {
        ...mockTransfers[index],
        ...data,
        updatedAt: new Date().toISOString(),
      }
      return mockTransfers[index]
    }
  },

  remove: async (id: string): Promise<boolean> => {
    try {
      // Backend doesn't have DELETE endpoint, so we'll update status to cancelled
      await apiCall<any>(`/operations/${id}`, {
        method: "PUT",
        body: JSON.stringify({ status: "CANCELLED" }),
      })
      return true
    } catch (error) {
      console.error("Failed to delete transfer in backend, using mock data", error)
      await delay(300)
      const index = mockTransfers.findIndex((t) => t.id === id)
      if (index === -1) return false

      mockTransfers.splice(index, 1)
      return true
    }
  },
}

// ============== ADJUSTMENTS API ==============

export const adjustmentsApi = {
  list: async (): Promise<Adjustment[]> => {
    await delay(300)
    return [...mockAdjustments]
  },

  get: async (id: string): Promise<Adjustment | null> => {
    await delay(200)
    return mockAdjustments.find((a) => a.id === id) || null
  },

  create: async (
    data: Omit<Adjustment, "id" | "adjustmentNumber" | "createdAt" | "updatedAt">,
  ): Promise<Adjustment> => {
    await delay(400)
    const adjustmentCount = mockAdjustments.length + 1
    const newAdjustment: Adjustment = {
      ...data,
      id: `adj-${uuidv4().slice(0, 8)}`,
      adjustmentNumber: `ADJ-2024-${String(adjustmentCount).padStart(3, "0")}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    mockAdjustments.push(newAdjustment)
    return newAdjustment
  },

  update: async (id: string, data: Partial<Omit<Adjustment, "id" | "createdAt">>): Promise<Adjustment | null> => {
    await delay(400)
    const index = mockAdjustments.findIndex((a) => a.id === id)
    if (index === -1) return null

    mockAdjustments[index] = {
      ...mockAdjustments[index],
      ...data,
      updatedAt: new Date().toISOString(),
    }
    return mockAdjustments[index]
  },

  remove: async (id: string): Promise<boolean> => {
    await delay(300)
    const index = mockAdjustments.findIndex((a) => a.id === id)
    if (index === -1) return false

    mockAdjustments.splice(index, 1)
    return true
  },
}

// ============== MOVE HISTORY API ==============

export type MoveHistory = {
  id: string
  type: "receipt" | "delivery" | "transfer" | "adjustment"
  documentNumber: string
  productId: string
  productName: string
  quantity: number
  from?: string
  to?: string
  warehouseId: string
  date: string
  status: string
}

export const moveHistoryApi = {
  list: async (): Promise<MoveHistory[]> => {
    await delay(300)
    const history: MoveHistory[] = []

    // Convert receipts to history
    mockReceipts.forEach((receipt) => {
      receipt.lineItems.forEach((item) => {
        history.push({
          id: `hist-${receipt.id}-${item.id}`,
          type: "receipt",
          documentNumber: receipt.receiptNumber,
          productId: item.productId,
          productName: item.productName,
          quantity: item.receivedQty,
          to: receipt.warehouseId,
          warehouseId: receipt.warehouseId,
          date: receipt.receivedDate || receipt.expectedDate,
          status: receipt.status,
        })
      })
    })

    // Convert deliveries to history
    mockDeliveries.forEach((delivery) => {
      delivery.lineItems.forEach((item) => {
        history.push({
          id: `hist-${delivery.id}-${item.id}`,
          type: "delivery",
          documentNumber: delivery.deliveryNumber,
          productId: item.productId,
          productName: item.productName,
          quantity: -item.deliveredQty,
          from: delivery.warehouseId,
          warehouseId: delivery.warehouseId,
          date: delivery.deliveredDate || delivery.scheduledDate,
          status: delivery.status,
        })
      })
    })

    // Convert transfers to history
    mockTransfers.forEach((transfer) => {
      transfer.lineItems.forEach((item) => {
        history.push({
          id: `hist-${transfer.id}-${item.id}`,
          type: "transfer",
          documentNumber: transfer.transferNumber,
          productId: item.productId,
          productName: item.productName,
          quantity: item.quantity,
          from: transfer.fromWarehouseId,
          to: transfer.toWarehouseId,
          warehouseId: transfer.fromWarehouseId,
          date: transfer.completedDate || transfer.scheduledDate,
          status: transfer.status,
        })
      })
    })

    // Convert adjustments to history
    mockAdjustments.forEach((adjustment) => {
      adjustment.lineItems.forEach((item) => {
        history.push({
          id: `hist-${adjustment.id}-${item.id}`,
          type: "adjustment",
          documentNumber: adjustment.adjustmentNumber,
          productId: item.productId,
          productName: item.productName,
          quantity: item.difference,
          warehouseId: adjustment.warehouseId,
          date: adjustment.date,
          status: adjustment.status,
        })
      })
    })

    // Sort by date descending
    history.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())

    return history
  },
}

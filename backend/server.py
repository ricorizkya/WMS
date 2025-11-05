from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone
from enum import Enum


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI(title="Shoe Manufacturing ERP API")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Enums for status tracking
class OrderStatus(str, Enum):
    DRAFT = "draft"
    APPROVED = "approved"
    IN_PRODUCTION = "in_production"
    COMPLETED = "completed"
    DELIVERED = "delivered"
    CANCELLED = "cancelled"

class MaterialType(str, Enum):
    RAW_MATERIAL = "raw_material"
    FINISHED_GOOD = "finished_good"
    WORK_IN_PROGRESS = "work_in_progress"

class ProductionStatus(str, Enum):
    PENDING = "pending"
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"
    ON_HOLD = "on_hold"

# Pydantic Models
class Customer(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    email: str
    phone: str
    address: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class CustomerCreate(BaseModel):
    name: str
    email: str
    phone: str
    address: str

class Product(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    sku: str
    category: str
    size: str
    color: str
    description: str
    unit_price: float
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ProductCreate(BaseModel):
    name: str
    sku: str
    category: str
    size: str
    color: str
    description: str
    unit_price: float

class CustomerPO(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    po_number: str
    customer_id: str
    customer_name: str
    items: List[Dict[str, Any]]
    total_amount: float
    status: OrderStatus
    order_date: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    delivery_date: Optional[datetime] = None

class CustomerPOCreate(BaseModel):
    po_number: str
    customer_id: str
    customer_name: str
    items: List[Dict[str, Any]]
    total_amount: float
    delivery_date: Optional[datetime] = None

class Material(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    sku: str
    type: MaterialType
    unit: str
    current_stock: int
    minimum_stock: int
    unit_cost: float
    supplier: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class MaterialCreate(BaseModel):
    name: str
    sku: str
    type: MaterialType
    unit: str
    current_stock: int
    minimum_stock: int
    unit_cost: float
    supplier: str

class WorkOrder(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    wo_number: str
    po_id: str
    product_id: str
    product_name: str
    quantity: int
    status: ProductionStatus
    assigned_line: str
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class WorkOrderCreate(BaseModel):
    wo_number: str
    po_id: str
    product_id: str
    product_name: str
    quantity: int
    assigned_line: str
    start_date: Optional[datetime] = None

class DeliveryOrder(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    do_number: str
    po_id: str
    customer_name: str
    items: List[Dict[str, Any]]
    delivery_address: str
    status: str
    tracking_number: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    shipped_at: Optional[datetime] = None

class DeliveryOrderCreate(BaseModel):
    do_number: str
    po_id: str
    customer_name: str
    items: List[Dict[str, Any]]
    delivery_address: str
    tracking_number: Optional[str] = None

class Vendor(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    email: str
    phone: str
    address: str
    rating: float = 0.0
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class VendorCreate(BaseModel):
    name: str
    email: str
    phone: str
    address: str

class Invoice(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    invoice_number: str
    po_id: str
    customer_name: str
    amount: float
    tax_amount: float
    total_amount: float
    status: str = "pending"
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class InvoiceCreate(BaseModel):
    invoice_number: str
    po_id: str
    customer_name: str
    amount: float
    tax_amount: float
    total_amount: float

class RouteCardStep(BaseModel):
    step: int
    station: str
    code: str
    description: str
    estimated_time: str
    status: str
    start_time: Optional[datetime] = None
    end_time: Optional[datetime] = None
    operator: str
    notes: Optional[str] = None

class RouteCard(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    product_name: str
    product_sku: str
    order_qty: int
    route_steps: List[Dict[str, Any]]
    materials: List[Dict[str, Any]]
    quality_checks: List[Dict[str, Any]]
    timeline: Dict[str, Any]
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class RouteCardCreate(BaseModel):
    product_name: str
    product_sku: str
    order_qty: int
    route_steps: List[Dict[str, Any]]
    materials: List[Dict[str, Any]]

# API Routes

# Dashboard endpoints
@api_router.get("/dashboard/summary")
async def get_dashboard_summary():
    try:
        # Get counts and summaries for dashboard
        total_orders = await db.customer_pos.count_documents({})
        orders_in_production = await db.work_orders.count_documents({"status": "in_progress"})
        low_stock_materials = await db.materials.count_documents({"$expr": {"$lte": ["$current_stock", "$minimum_stock"]}})
        pending_deliveries = await db.delivery_orders.count_documents({"status": "pending"})
        
        # Recent orders
        recent_orders = await db.customer_pos.find({}, {"_id": 0}).sort("order_date", -1).limit(5).to_list(length=None)
        
        # Low stock alerts
        low_stock = await db.materials.find({"$expr": {"$lte": ["$current_stock", "$minimum_stock"]}}, {"_id": 0}).limit(5).to_list(length=None)
        
        return {
            "total_orders": total_orders,
            "orders_in_production": orders_in_production,
            "low_stock_materials": low_stock_materials,
            "pending_deliveries": pending_deliveries,
            "recent_orders": [CustomerPO(**order) for order in recent_orders],
            "low_stock_items": [Material(**item) for item in low_stock]
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Customer Management
@api_router.post("/customers", response_model=Customer)
async def create_customer(customer: CustomerCreate):
    customer_dict = customer.dict()
    customer_obj = Customer(**customer_dict)
    await db.customers.insert_one(customer_obj.dict())
    return customer_obj

@api_router.get("/customers", response_model=List[Customer])
async def get_customers():
    customers = await db.customers.find({}, {"_id": 0}).to_list(length=None)
    return [Customer(**customer) for customer in customers]

@api_router.get("/customers/{customer_id}", response_model=Customer)
async def get_customer(customer_id: str):
    customer = await db.customers.find_one({"id": customer_id}, {"_id": 0})
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")
    return Customer(**customer)

# Customer PO Management
@api_router.post("/customer-pos", response_model=CustomerPO)
async def create_customer_po(po: CustomerPOCreate):
    po_dict = po.dict()
    po_dict["status"] = OrderStatus.DRAFT
    po_obj = CustomerPO(**po_dict)
    await db.customer_pos.insert_one(po_obj.dict())
    return po_obj

@api_router.get("/customer-pos", response_model=List[CustomerPO])
async def get_customer_pos():
    pos = await db.customer_pos.find({}, {"_id": 0}).to_list(length=None)
    return [CustomerPO(**po) for po in pos]

@api_router.put("/customer-pos/{po_id}/status")
async def update_po_status(po_id: str, status: OrderStatus):
    result = await db.customer_pos.update_one(
        {"id": po_id}, 
        {"$set": {"status": status}}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="PO not found")
    return {"message": "Status updated successfully"}

# Product Management
@api_router.post("/products", response_model=Product)
async def create_product(product: ProductCreate):
    product_dict = product.dict()
    product_obj = Product(**product_dict)
    await db.products.insert_one(product_obj.dict())
    return product_obj

@api_router.get("/products", response_model=List[Product])
async def get_products():
    products = await db.products.find({}, {"_id": 0}).to_list(length=None)
    return [Product(**product) for product in products]

# Material Management
@api_router.post("/materials", response_model=Material)
async def create_material(material: MaterialCreate):
    material_dict = material.dict()
    material_obj = Material(**material_dict)
    await db.materials.insert_one(material_obj.dict())
    return material_obj

@api_router.get("/materials", response_model=List[Material])
async def get_materials():
    materials = await db.materials.find({}, {"_id": 0}).to_list(length=None)
    return [Material(**material) for material in materials]

@api_router.get("/materials/low-stock", response_model=List[Material])
async def get_low_stock_materials():
    materials = await db.materials.find(
        {"$expr": {"$lte": ["$current_stock", "$minimum_stock"]}},
        {"_id": 0}
    ).to_list(length=None)
    return [Material(**material) for material in materials]

@api_router.put("/materials/{material_id}/stock")
async def update_material_stock(material_id: str, quantity: int, operation: str):
    if operation == "add":
        result = await db.materials.update_one(
            {"id": material_id},
            {"$inc": {"current_stock": quantity}}
        )
    elif operation == "subtract":
        result = await db.materials.update_one(
            {"id": material_id},
            {"$inc": {"current_stock": -quantity}}
        )
    else:
        raise HTTPException(status_code=400, detail="Invalid operation")
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Material not found")
    return {"message": "Stock updated successfully"}

# Work Order Management
@api_router.post("/work-orders", response_model=WorkOrder)
async def create_work_order(wo: WorkOrderCreate):
    wo_dict = wo.dict()
    wo_dict["status"] = ProductionStatus.PENDING
    wo_obj = WorkOrder(**wo_dict)
    await db.work_orders.insert_one(wo_obj.dict())
    return wo_obj

@api_router.get("/work-orders", response_model=List[WorkOrder])
async def get_work_orders():
    work_orders = await db.work_orders.find({}, {"_id": 0}).to_list(length=None)
    return [WorkOrder(**wo) for wo in work_orders]

@api_router.put("/work-orders/{wo_id}/status")
async def update_work_order_status(wo_id: str, status: ProductionStatus):
    update_data = {"status": status}
    if status == ProductionStatus.IN_PROGRESS:
        update_data["start_date"] = datetime.now(timezone.utc)
    elif status == ProductionStatus.COMPLETED:
        update_data["end_date"] = datetime.now(timezone.utc)
    
    result = await db.work_orders.update_one(
        {"id": wo_id},
        {"$set": update_data}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Work Order not found")
    return {"message": "Status updated successfully"}

# Delivery Management
@api_router.post("/delivery-orders", response_model=DeliveryOrder)
async def create_delivery_order(do: DeliveryOrderCreate):
    do_dict = do.dict()
    do_dict["status"] = "pending"
    do_obj = DeliveryOrder(**do_dict)
    await db.delivery_orders.insert_one(do_obj.dict())
    return do_obj

@api_router.get("/delivery-orders", response_model=List[DeliveryOrder])
async def get_delivery_orders():
    delivery_orders = await db.delivery_orders.find({}, {"_id": 0}).to_list(length=None)
    return [DeliveryOrder(**do) for do in delivery_orders]

@api_router.put("/delivery-orders/{do_id}/ship")
async def ship_delivery_order(do_id: str, tracking_number: str):
    result = await db.delivery_orders.update_one(
        {"id": do_id},
        {"$set": {
            "status": "shipped",
            "tracking_number": tracking_number,
            "shipped_at": datetime.now(timezone.utc)
        }}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Delivery Order not found")
    return {"message": "Order shipped successfully"}

# Vendor Management
@api_router.post("/vendors", response_model=Vendor)
async def create_vendor(vendor: VendorCreate):
    vendor_dict = vendor.dict()
    vendor_obj = Vendor(**vendor_dict)
    await db.vendors.insert_one(vendor_obj.dict())
    return vendor_obj

@api_router.get("/vendors", response_model=List[Vendor])
async def get_vendors():
    vendors = await db.vendors.find({}, {"_id": 0}).to_list(length=None)
    return [Vendor(**vendor) for vendor in vendors]

# Invoice Management
@api_router.post("/invoices", response_model=Invoice)
async def create_invoice(invoice: InvoiceCreate):
    invoice_dict = invoice.dict()
    invoice_obj = Invoice(**invoice_dict)
    await db.invoices.insert_one(invoice_obj.dict())
    return invoice_obj

@api_router.get("/invoices", response_model=List[Invoice])
async def get_invoices():
    invoices = await db.invoices.find({}, {"_id": 0}).to_list(length=None)
    return [Invoice(**invoice) for invoice in invoices]

@api_router.put("/invoices/{invoice_id}/pay")
async def mark_invoice_paid(invoice_id: str):
    result = await db.invoices.update_one(
        {"id": invoice_id},
        {"$set": {"status": "paid"}}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Invoice not found")
    return {"message": "Invoice marked as paid"}

# Route Card Management
@api_router.post("/route-cards", response_model=RouteCard)
async def create_route_card(route_card: RouteCardCreate):
    route_card_dict = route_card.dict()
    route_card_dict["quality_checks"] = []
    route_card_dict["timeline"] = {
        "created": datetime.now(timezone.utc).isoformat(),
        "started": datetime.now(timezone.utc).isoformat(),
        "estimated_completion": (datetime.now(timezone.utc)).isoformat(),
        "actual_completion": None
    }
    route_card_obj = RouteCard(**route_card_dict)
    await db.route_cards.insert_one(route_card_obj.dict())
    return route_card_obj

@api_router.get("/route-cards", response_model=List[RouteCard])
async def get_route_cards():
    route_cards = await db.route_cards.find({}, {"_id": 0}).to_list(length=None)
    return [RouteCard(**rc) for rc in route_cards]

@api_router.get("/route-cards/{route_card_id}", response_model=RouteCard)
async def get_route_card(route_card_id: str):
    route_card = await db.route_cards.find_one({"id": route_card_id}, {"_id": 0})
    if not route_card:
        raise HTTPException(status_code=404, detail="Route card not found")
    return RouteCard(**route_card)

@api_router.put("/route-cards/{route_card_id}/step/{step_number}/status")
async def update_route_step_status(route_card_id: str, step_number: int, status: str):
    route_card = await db.route_cards.find_one({"id": route_card_id})
    if not route_card:
        raise HTTPException(status_code=404, detail="Route card not found")
    
    # Update specific step status
    route_steps = route_card.get("route_steps", [])
    for step in route_steps:
        if step.get("step") == step_number:
            step["status"] = status
            if status == "in_progress":
                step["start_time"] = datetime.now(timezone.utc).isoformat()
            elif status == "completed":
                step["end_time"] = datetime.now(timezone.utc).isoformat()
    
    result = await db.route_cards.update_one(
        {"id": route_card_id},
        {"$set": {"route_steps": route_steps}}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Route card not found")
    return {"message": "Step status updated successfully"}

# Sample data initialization
@api_router.post("/init-sample-data")
async def initialize_sample_data():
    try:
        # Clear existing data
        await db.customers.delete_many({})
        await db.products.delete_many({})
        await db.materials.delete_many({})
        await db.customer_pos.delete_many({})
        await db.work_orders.delete_many({})
        await db.delivery_orders.delete_many({})
        await db.vendors.delete_many({})
        await db.invoices.delete_many({})
        
        # Sample customers
        customers = [
            {"id": str(uuid.uuid4()), "name": "Nike Indonesia", "email": "procurement@nike.co.id", "phone": "+62-21-5555-0001", "address": "Jakarta", "created_at": datetime.now(timezone.utc)},
            {"id": str(uuid.uuid4()), "name": "Adidas Asia Pacific", "email": "orders@adidas.com.sg", "phone": "+65-6555-0002", "address": "Singapore", "created_at": datetime.now(timezone.utc)},
            {"id": str(uuid.uuid4()), "name": "Local Distributor A", "email": "orders@localdist.co.id", "phone": "+62-21-5555-0003", "address": "Bandung", "created_at": datetime.now(timezone.utc)}
        ]
        await db.customers.insert_many(customers)
        
        # Sample products
        products = [
            {"id": str(uuid.uuid4()), "name": "Running Shoes Pro", "sku": "RS-PRO-001", "category": "Running", "size": "42", "color": "Black", "description": "Professional running shoes", "unit_price": 850000.0, "created_at": datetime.now(timezone.utc)},
            {"id": str(uuid.uuid4()), "name": "Casual Sneakers", "sku": "CS-CAS-002", "category": "Casual", "size": "40", "color": "White", "description": "Comfortable casual sneakers", "unit_price": 650000.0, "created_at": datetime.now(timezone.utc)},
            {"id": str(uuid.uuid4()), "name": "Basketball Shoes Elite", "sku": "BS-ELT-003", "category": "Basketball", "size": "44", "color": "Red", "description": "High-performance basketball shoes", "unit_price": 1200000.0, "created_at": datetime.now(timezone.utc)}
        ]
        await db.products.insert_many(products)
        
        # Sample materials
        materials = [
            {"id": str(uuid.uuid4()), "name": "Leather Upper", "sku": "MAT-LTH-001", "type": "raw_material", "unit": "sqm", "current_stock": 50, "minimum_stock": 100, "unit_cost": 125000.0, "supplier": "PT Kulit Nusantara", "created_at": datetime.now(timezone.utc)},
            {"id": str(uuid.uuid4()), "name": "Rubber Sole", "sku": "MAT-RUB-002", "type": "raw_material", "unit": "pairs", "current_stock": 200, "minimum_stock": 150, "unit_cost": 75000.0, "supplier": "CV Karet Jaya", "created_at": datetime.now(timezone.utc)},
            {"id": str(uuid.uuid4()), "name": "Textile Lining", "sku": "MAT-TXT-003", "type": "raw_material", "unit": "meters", "current_stock": 25, "minimum_stock": 80, "unit_cost": 35000.0, "supplier": "Tekstil Maju", "created_at": datetime.now(timezone.utc)},
            {"id": str(uuid.uuid4()), "name": "Metal Eyelets", "sku": "MAT-MET-004", "type": "raw_material", "unit": "pcs", "current_stock": 500, "minimum_stock": 200, "unit_cost": 2500.0, "supplier": "Logam Precision", "created_at": datetime.now(timezone.utc)},
            # WIP Materials
            {"id": str(uuid.uuid4()), "name": "WMNS Benassi JDI - Screen Process", "sku": "WIP-SCR-001", "type": "work_in_progress", "unit": "pcs", "current_stock": 250, "minimum_stock": 0, "unit_cost": 450000.0, "supplier": "Screen Department", "created_at": datetime.now(timezone.utc)},
            {"id": str(uuid.uuid4()), "name": "Air Max 270 - Embroidery Process", "sku": "WIP-EMB-001", "type": "work_in_progress", "unit": "pcs", "current_stock": 120, "minimum_stock": 0, "unit_cost": 680000.0, "supplier": "Embroidery Department", "created_at": datetime.now(timezone.utc)},
            {"id": str(uuid.uuid4()), "name": "React Element 55 - Insole Fitting", "sku": "WIP-INS-001", "type": "work_in_progress", "unit": "pcs", "current_stock": 300, "minimum_stock": 0, "unit_cost": 720000.0, "supplier": "Insole Department", "created_at": datetime.now(timezone.utc)},
            {"id": str(uuid.uuid4()), "name": "Jordan Retro 1 - Spray Painting", "sku": "WIP-SPR-001", "type": "work_in_progress", "unit": "pcs", "current_stock": 180, "minimum_stock": 0, "unit_cost": 850000.0, "supplier": "Paint Department", "created_at": datetime.now(timezone.utc)}
        ]
        await db.materials.insert_many(materials)
        
        # Sample customer POs
        pos = [
            {"id": str(uuid.uuid4()), "po_number": "PO-NIKE-2024-001", "customer_id": customers[0]["id"], "customer_name": "Nike Indonesia", "items": [{"product": "Running Shoes Pro", "quantity": 500, "price": 850000}], "total_amount": 425000000.0, "status": "approved", "order_date": datetime.now(timezone.utc), "delivery_date": datetime(2024, 12, 15)},
            {"id": str(uuid.uuid4()), "po_number": "PO-ADIDAS-2024-002", "customer_id": customers[1]["id"], "customer_name": "Adidas Asia Pacific", "items": [{"product": "Basketball Shoes Elite", "quantity": 300, "price": 1200000}], "total_amount": 360000000.0, "status": "in_production", "order_date": datetime.now(timezone.utc), "delivery_date": datetime(2024, 12, 20)},
            {"id": str(uuid.uuid4()), "po_number": "PO-LOCAL-2024-003", "customer_id": customers[2]["id"], "customer_name": "Local Distributor A", "items": [{"product": "Casual Sneakers", "quantity": 200, "price": 650000}], "total_amount": 130000000.0, "status": "draft", "order_date": datetime.now(timezone.utc), "delivery_date": datetime(2024, 12, 10)}
        ]
        await db.customer_pos.insert_many(pos)
        
        # Sample work orders
        work_orders = [
            {"id": str(uuid.uuid4()), "wo_number": "WO-2024-001", "po_id": pos[0]["id"], "product_id": products[0]["id"], "product_name": "Running Shoes Pro", "quantity": 500, "status": "in_progress", "assigned_line": "Line A", "start_date": datetime.now(timezone.utc), "created_at": datetime.now(timezone.utc)},
            {"id": str(uuid.uuid4()), "wo_number": "WO-2024-002", "po_id": pos[1]["id"], "product_id": products[2]["id"], "product_name": "Basketball Shoes Elite", "quantity": 300, "status": "pending", "assigned_line": "Line B", "created_at": datetime.now(timezone.utc)}
        ]
        await db.work_orders.insert_many(work_orders)
        
        # Sample vendors
        vendors = [
            {"id": str(uuid.uuid4()), "name": "PT Kulit Nusantara", "email": "sales@kulitnusantara.co.id", "phone": "+62-21-5555-1001", "address": "Sukabumi", "rating": 4.5, "created_at": datetime.now(timezone.utc)},
            {"id": str(uuid.uuid4()), "name": "CV Karet Jaya", "email": "info@karetjaya.com", "phone": "+62-21-5555-1002", "address": "Bogor", "rating": 4.2, "created_at": datetime.now(timezone.utc)}
        ]
        await db.vendors.insert_many(vendors)
        
        # Sample route cards
        route_cards = [
            {
                "id": str(uuid.uuid4()),
                "product_name": "WMNS Benassi JDI-343881",
                "product_sku": "343881-001",
                "order_qty": 500,
                "materials": [
                    {
                        "name": "Strap Component", 
                        "code": "STRAP-SM-001",
                        "type": "Main Component",
                        "qty": "500 pcs",
                        "color": "Silver Metalic",
                        "status": "available"
                    },
                    {
                        "name": "Chemical (SB) Bondace 233 BF", 
                        "code": "CHM-BD-233",
                        "type": "Chemical",
                        "qty": "2.5 L",
                        "specification": "Bondace 233 BF",
                        "status": "available"
                    },
                    {
                        "name": "M-4100 Clear", 
                        "code": "CHM-M4100",
                        "type": "Chemical",
                        "qty": "1.8 L",
                        "specification": "M-4100 Clear Adhesive",
                        "status": "available"
                    },
                    {
                        "name": "MSP#60 Series", 
                        "code": "MSP-60-SER",
                        "type": "Chemical",
                        "qty": "1.2 L",
                        "specification": "MSP#60 Series",
                        "status": "available"
                    },
                    {
                        "name": "MSP#60 SUV 1000-Clear", 
                        "code": "MSP-60-SUV",
                        "type": "Chemical", 
                        "qty": "0.8 L",
                        "specification": "MSP#60 SUV 1000-Clear",
                        "status": "available"
                    }
                ],
                "route_steps": [
                    {
                        "step": 1,
                        "station": "Warehouse Incoming",
                        "code": "WHS-IN",
                        "description": "Material receiving and quality inspection",
                        "estimated_time": "30 mins",
                        "status": "completed",
                        "start_time": "2024-12-01 08:00",
                        "end_time": "2024-12-01 08:30",
                        "operator": "John Doe",
                        "notes": "All materials received in good condition"
                    },
                    {
                        "step": 2,
                        "station": "Printing",
                        "code": "PRT-001", 
                        "description": "Logo and design printing on strap component",
                        "estimated_time": "2 hours",
                        "status": "completed",
                        "start_time": "2024-12-01 09:00",
                        "end_time": "2024-12-01 11:00",
                        "operator": "Sarah Wilson",
                        "notes": "Nike logo printed successfully, quality checked"
                    },
                    {
                        "step": 3,
                        "station": "HF Welding",
                        "code": "HFW-001",
                        "description": "High frequency welding for component assembly",
                        "estimated_time": "3 hours",
                        "status": "in_progress", 
                        "start_time": "2024-12-01 11:30",
                        "end_time": None,
                        "operator": "Michael Chen",
                        "notes": "Chemical bonding process in progress"
                    },
                    {
                        "step": 4,
                        "station": "WHS Finish Good",
                        "code": "WHS-FG",
                        "description": "Final inspection and packaging",
                        "estimated_time": "1 hour",
                        "status": "pending",
                        "start_time": None,
                        "end_time": None,
                        "operator": "To be assigned",
                        "notes": "Awaiting completion of HF Welding"
                    }
                ],
                "quality_checks": [
                    {
                        "checkpoint": "Material Incoming",
                        "status": "passed",
                        "inspector": "QC Team A",
                        "date": "2024-12-01 08:15",
                        "notes": "All materials meet specifications"
                    },
                    {
                        "checkpoint": "Post Printing",
                        "status": "passed", 
                        "inspector": "QC Team B",
                        "date": "2024-12-01 11:00",
                        "notes": "Print quality excellent, color match confirmed"
                    },
                    {
                        "checkpoint": "HF Welding Process",
                        "status": "in_progress",
                        "inspector": "QC Team C",
                        "date": None,
                        "notes": "Ongoing monitoring"
                    }
                ],
                "timeline": {
                    "created": "2024-12-01 07:30",
                    "started": "2024-12-01 08:00", 
                    "estimated_completion": "2024-12-01 16:00",
                    "actual_completion": None
                },
                "created_at": datetime.now(timezone.utc)
            }
        ]
        await db.route_cards.insert_many(route_cards)
        
        return {"message": "Sample data initialized successfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
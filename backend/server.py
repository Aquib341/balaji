from dotenv import load_dotenv
load_dotenv()

import os
import asyncio
import logging
import uuid
from pathlib import Path
from datetime import datetime, timezone, timedelta
from typing import List, Optional

import bcrypt
import jwt as pyjwt
import resend
from fastapi import FastAPI, APIRouter, HTTPException, Depends, Request, Response
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, Field, ConfigDict, EmailStr


# ---------- DB ----------
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

JWT_SECRET = os.environ['JWT_SECRET']
JWT_ALGO = "HS256"
ADMIN_EMAIL = os.environ.get("ADMIN_EMAIL", "admin@balajifoodproducts.com")
ADMIN_PASSWORD = os.environ.get("ADMIN_PASSWORD", "Balaji@1999")
RESEND_API_KEY = os.environ.get("RESEND_API_KEY", "")
SENDER_EMAIL = os.environ.get("SENDER_EMAIL", "onboarding@resend.dev")
NOTIFY_EMAIL = os.environ.get("NOTIFY_EMAIL", "Balajeefoodproductss@gmail.com")

if RESEND_API_KEY:
    resend.api_key = RESEND_API_KEY


# ---------- App ----------
app = FastAPI(title="Balaji Food Products API")
api = APIRouter(prefix="/api")
auth_router = APIRouter(prefix="/api/auth")
logger = logging.getLogger(__name__)
logging.basicConfig(level=logging.INFO)


# ---------- Helpers ----------
def hash_password(p: str) -> str:
    return bcrypt.hashpw(p.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")


def verify_password(p: str, h: str) -> bool:
    try:
        return bcrypt.checkpw(p.encode("utf-8"), h.encode("utf-8"))
    except Exception:
        return False


def create_access_token(user_id: str, email: str) -> str:
    payload = {
        "sub": user_id,
        "email": email,
        "exp": datetime.now(timezone.utc) + timedelta(hours=8),
        "type": "access",
    }
    return pyjwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGO)


async def get_current_admin(request: Request) -> dict:
    token = request.cookies.get("access_token")
    if not token:
        h = request.headers.get("Authorization", "")
        if h.startswith("Bearer "):
            token = h[7:]
    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    try:
        payload = pyjwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGO])
        if payload.get("type") != "access":
            raise HTTPException(status_code=401, detail="Invalid token type")
        user = await db.users.find_one({"id": payload["sub"]}, {"_id": 0, "password_hash": 0})
        if not user or user.get("role") != "admin":
            raise HTTPException(status_code=401, detail="Not authorized")
        return user
    except pyjwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except pyjwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")


# ---------- Models ----------
class LoginIn(BaseModel):
    email: EmailStr
    password: str


class Product(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    subtitle: str = ""
    description: str = ""
    image: str = ""
    accent: str = "#DC2626"
    flavorNotes: List[str] = []
    retail: float
    wholesale: float
    unit: str = "kg"
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


class ProductIn(BaseModel):
    name: str
    subtitle: str = ""
    description: str = ""
    image: str = ""
    accent: str = "#DC2626"
    flavorNotes: List[str] = []
    retail: float
    wholesale: float
    unit: str = "kg"


class OrderItem(BaseModel):
    product_id: str
    name: str
    qty: float
    rate: float
    amount: float


class OrderIn(BaseModel):
    customer_name: str
    business: str = ""
    phone: str
    email: str = ""
    address: str
    city: str = ""
    pincode: str = ""
    notes: str = ""
    items: List[OrderItem]


class Order(OrderIn):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    status: str = "new"  # new | confirmed | shipped | delivered | cancelled
    subtotal: float = 0
    total: float = 0
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


class OrderStatusIn(BaseModel):
    status: str


class InquiryCreate(BaseModel):
    name: str
    business: Optional[str] = ""
    phone: str
    email: Optional[str] = ""
    product: Optional[str] = ""
    quantity: Optional[str] = ""
    message: Optional[str] = ""


class Inquiry(InquiryCreate):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


# ---------- Email ----------
def order_html(order: dict) -> str:
    rows = "".join(
        f"<tr><td style='padding:8px;border-bottom:1px solid #eee'>{i['name']}</td>"
        f"<td style='padding:8px;border-bottom:1px solid #eee;text-align:right'>{i['qty']} kg</td>"
        f"<td style='padding:8px;border-bottom:1px solid #eee;text-align:right'>₹{i['rate']:.0f}</td>"
        f"<td style='padding:8px;border-bottom:1px solid #eee;text-align:right'>₹{i['amount']:.2f}</td></tr>"
        for i in order["items"]
    )
    return f"""
    <div style='font-family:Arial,sans-serif;max-width:640px;margin:0 auto;background:#fff;border:1px solid #eee'>
      <div style='background:#DC2626;color:#fff;padding:18px 24px'>
        <h2 style='margin:0;font-family:Georgia,serif'>BALAJI FOOD PRODUCTS</h2>
        <div style='font-size:12px;opacity:.9'>New Order Received · #{order['id'][:8]}</div>
      </div>
      <div style='padding:24px'>
        <h3 style='margin:0 0 8px'>Customer</h3>
        <p style='margin:0;color:#555'>
          <b>{order['customer_name']}</b>{(' (' + order['business'] + ')') if order.get('business') else ''}<br/>
          Phone: {order['phone']}<br/>
          Email: {order.get('email','-')}<br/>
          <b>Delivery:</b> {order['address']}{', ' + order['city'] if order.get('city') else ''} {order.get('pincode','')}
        </p>
        <h3 style='margin:18px 0 8px'>Items</h3>
        <table style='width:100%;border-collapse:collapse'>
          <thead><tr style='background:#f7f4ef'>
            <th style='padding:8px;text-align:left'>Product</th>
            <th style='padding:8px;text-align:right'>Qty</th>
            <th style='padding:8px;text-align:right'>Rate</th>
            <th style='padding:8px;text-align:right'>Amount</th>
          </tr></thead>
          <tbody>{rows}</tbody>
        </table>
        <p style='text-align:right;font-size:18px;margin-top:18px'><b>Total: ₹{order['total']:.2f}</b></p>
        {('<p style="background:#fff7e6;padding:12px;border-left:3px solid #F59E0B"><b>Notes:</b> ' + order['notes'] + '</p>') if order.get('notes') else ''}
      </div>
      <div style='background:#0A0908;color:#A19991;padding:14px 24px;font-size:11px'>FSSAI FSSL22813003004493 · G.C. Mondal Road, Raniganj, West Bengal</div>
    </div>"""


async def send_order_email(order: dict):
    if not RESEND_API_KEY:
        logger.info("RESEND_API_KEY not set; skipping email send for order %s", order["id"])
        return
    try:
        params = {
            "from": SENDER_EMAIL,
            "to": [NOTIFY_EMAIL],
            "subject": f"New Order #{order['id'][:8]} — ₹{order['total']:.2f}",
            "html": order_html(order),
        }
        await asyncio.to_thread(resend.Emails.send, params)
        logger.info("Order email sent for %s", order["id"])
    except Exception as e:
        logger.error("Resend send failed: %s", e)


# ---------- Seed ----------
SEED_PRODUCTS = [
    {"id": "chanachur", "name": "Chanachur", "subtitle": "Premium Bengali Mix",
     "description": "A timeless Bengali classic. Crispy sev, roasted lentils, peanuts and curry leaves tossed with a closely-guarded masala blend.",
     "image": "https://customer-assets.emergentagent.com/job_db788abd-2349-4fb1-bdb8-56e37dafbb00/artifacts/gstdxbn8_WhatsApp%20Image%202026-06-23%20at%2019.22.34.jpeg",
     "accent": "#16a34a", "flavorNotes": ["Roasted Cumin", "Black Salt", "Curry Leaf"],
     "retail": 120, "wholesale": 95, "unit": "kg"},
    {"id": "mix-namkeen", "name": "Mix Namkeen", "subtitle": "Classic Indian Trail",
     "description": "An indulgent medley of sev, boondi, peanuts and crunchy lentils — the everyday tea-time companion of millions.",
     "image": "https://customer-assets.emergentagent.com/job_db788abd-2349-4fb1-bdb8-56e37dafbb00/artifacts/t6u4lbsb_WhatsApp%20Image%202026-06-23%20at%2019.22.35.jpeg",
     "accent": "#dc2626", "flavorNotes": ["Asafoetida", "Coriander", "Rock Salt"],
     "retail": 140, "wholesale": 110, "unit": "kg"},
    {"id": "lite-chira-mixture", "name": "Lite Chira Mixture", "subtitle": "Light · Crunchy · Bengali",
     "description": "Pressed flattened rice with peanuts, raisins and gentle spices — the lighter snack for any time of day.",
     "image": "https://customer-assets.emergentagent.com/job_db788abd-2349-4fb1-bdb8-56e37dafbb00/artifacts/c2iwrxqq_WhatsApp%20Image%202026-06-23%20at%2019.22.34%20%281%29.jpeg",
     "accent": "#f59e0b", "flavorNotes": ["Bengali Panch Phoron", "Mustard Oil Hint", "Raisin Sweetness"],
     "retail": 130, "wholesale": 100, "unit": "kg"},
    {"id": "sev", "name": "Sev", "subtitle": "Hand-extruded Crunch",
     "description": "Fine, golden gram-flour strands fried to a feather-light crunch. Perfect on its own or as a chaat topping.",
     "image": "https://customer-assets.emergentagent.com/job_db788abd-2349-4fb1-bdb8-56e37dafbb00/artifacts/rvcuityz_WhatsApp%20Image%202026-06-23%20at%2019.22.36.jpeg",
     "accent": "#b45309", "flavorNotes": ["Carom Seed", "White Pepper", "Pure Gram Flour"],
     "retail": 160, "wholesale": 125, "unit": "kg"},
    {"id": "special-jhal-mixture", "name": "Special Jhal Mixture", "subtitle": "The Bengali Fire",
     "description": "Our signature jhal — bold red-chilli heat layered over a crunchy savoury base. Not for the faint-hearted.",
     "image": "https://customer-assets.emergentagent.com/job_db788abd-2349-4fb1-bdb8-56e37dafbb00/artifacts/t6u4lbsb_WhatsApp%20Image%202026-06-23%20at%2019.22.35.jpeg",
     "accent": "#dc2626", "flavorNotes": ["Bhoot Chilli Hint", "Smoked Paprika", "Mustard Tang"],
     "retail": 150, "wholesale": 120, "unit": "kg"},
]


async def seed_admin_and_products():
    await db.users.create_index("email", unique=True)
    await db.products.create_index("id", unique=True)
    await db.orders.create_index("created_at")

    existing = await db.users.find_one({"email": ADMIN_EMAIL})
    if existing is None:
        await db.users.insert_one({
            "id": str(uuid.uuid4()),
            "email": ADMIN_EMAIL,
            "password_hash": hash_password(ADMIN_PASSWORD),
            "name": "Admin",
            "role": "admin",
            "created_at": datetime.now(timezone.utc).isoformat(),
        })
        logger.info("Admin user seeded: %s", ADMIN_EMAIL)
    elif not verify_password(ADMIN_PASSWORD, existing.get("password_hash", "")):
        await db.users.update_one(
            {"email": ADMIN_EMAIL},
            {"$set": {"password_hash": hash_password(ADMIN_PASSWORD)}},
        )
        logger.info("Admin password refreshed")

    count = await db.products.count_documents({})
    if count == 0:
        await db.products.insert_many([{**p, "created_at": datetime.now(timezone.utc).isoformat()} for p in SEED_PRODUCTS])
        logger.info("Seeded %d products", len(SEED_PRODUCTS))


@app.on_event("startup")
async def startup():
    await seed_admin_and_products()


# ---------- Auth Routes ----------
@auth_router.post("/login")
async def login(payload: LoginIn, response: Response):
    user = await db.users.find_one({"email": payload.email.lower()})
    if not user or not verify_password(payload.password, user.get("password_hash", "")):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    if user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Not an admin account")
    token = create_access_token(user["id"], user["email"])
    response.set_cookie(
        key="access_token", value=token, httponly=True,
        secure=True, samesite="none", max_age=8 * 3600, path="/",
    )
    return {"id": user["id"], "email": user["email"], "name": user.get("name", "Admin"), "role": user["role"], "token": token}


@auth_router.post("/logout")
async def logout(response: Response):
    response.delete_cookie("access_token", path="/")
    return {"ok": True}


@auth_router.get("/me")
async def me(admin: dict = Depends(get_current_admin)):
    return admin


# ---------- Public Routes ----------
@api.get("/")
async def root():
    return {"message": "Balaji Food Products API"}


@api.get("/products", response_model=List[Product])
async def list_products():
    docs = await db.products.find({}, {"_id": 0}).sort("created_at", 1).to_list(500)
    return docs


@api.post("/orders", response_model=Order)
async def create_order(payload: OrderIn):
    if not payload.items:
        raise HTTPException(status_code=400, detail="Order must have at least one item.")
    if not payload.customer_name.strip() or not payload.phone.strip() or not payload.address.strip():
        raise HTTPException(status_code=400, detail="Name, phone and delivery address are required.")
    subtotal = sum(i.amount for i in payload.items)
    order = Order(**payload.model_dump(), subtotal=subtotal, total=subtotal)
    await db.orders.insert_one(order.model_dump())
    asyncio.create_task(send_order_email(order.model_dump()))
    return order


@api.post("/inquiries", response_model=Inquiry)
async def create_inquiry(payload: InquiryCreate):
    if not payload.name.strip() or not payload.phone.strip():
        raise HTTPException(status_code=400, detail="Name and phone are required.")
    inq = Inquiry(**payload.model_dump())
    await db.inquiries.insert_one(inq.model_dump())
    return inq


# ---------- Admin Routes ----------
@api.post("/products", response_model=Product)
async def create_product(payload: ProductIn, _admin: dict = Depends(get_current_admin)):
    p = Product(**payload.model_dump())
    p.id = p.name.lower().replace(" ", "-")[:40] + "-" + p.id[:8]
    doc = p.model_dump()
    await db.products.insert_one(doc)
    return p


@api.put("/products/{product_id}", response_model=Product)
async def update_product(product_id: str, payload: ProductIn, _admin: dict = Depends(get_current_admin)):
    existing = await db.products.find_one({"id": product_id}, {"_id": 0})
    if not existing:
        raise HTTPException(status_code=404, detail="Product not found")
    updated = {**existing, **payload.model_dump()}
    await db.products.update_one({"id": product_id}, {"$set": updated})
    return updated


@api.delete("/products/{product_id}")
async def delete_product(product_id: str, _admin: dict = Depends(get_current_admin)):
    res = await db.products.delete_one({"id": product_id})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Product not found")
    return {"ok": True}


@api.get("/orders", response_model=List[Order])
async def list_orders(_admin: dict = Depends(get_current_admin)):
    docs = await db.orders.find({}, {"_id": 0}).sort("created_at", -1).to_list(1000)
    return docs


@api.patch("/orders/{order_id}", response_model=Order)
async def update_order_status(order_id: str, payload: OrderStatusIn, _admin: dict = Depends(get_current_admin)):
    res = await db.orders.update_one({"id": order_id}, {"$set": {"status": payload.status}})
    if res.matched_count == 0:
        raise HTTPException(status_code=404, detail="Order not found")
    doc = await db.orders.find_one({"id": order_id}, {"_id": 0})
    return doc


@api.get("/inquiries", response_model=List[Inquiry])
async def list_inquiries(_admin: dict = Depends(get_current_admin)):
    docs = await db.inquiries.find({}, {"_id": 0}).sort("created_at", -1).to_list(500)
    return docs


# ---------- Mount ----------
app.include_router(api)
app.include_router(auth_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("shutdown")
async def shutdown():
    client.close()

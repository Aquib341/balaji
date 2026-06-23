from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI(title="Balaji Food Products API")
api_router = APIRouter(prefix="/api")


# ---------- Models ----------
class StatusCheck(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class StatusCheckCreate(BaseModel):
    client_name: str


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


class Product(BaseModel):
    id: str
    name: str
    subtitle: str
    description: str
    retail: float
    wholesale: float
    unit: str = "kg"


# Static product seed (matches frontend lib/data.js)
PRODUCTS = [
    Product(id="chanachur", name="Chanachur", subtitle="Premium Bengali Mix",
            description="Crispy sev, roasted lentils, peanuts and curry leaves with secret masala.",
            retail=120, wholesale=95),
    Product(id="mix-namkeen", name="Mix Namkeen", subtitle="Classic Indian Trail",
            description="Sev, boondi, peanuts and lentils — everyday tea-time companion.",
            retail=140, wholesale=110),
    Product(id="lite-chira-mixture", name="Lite Chira Mixture", subtitle="Light Bengali",
            description="Pressed flattened rice with peanuts, raisins and gentle spices.",
            retail=130, wholesale=100),
    Product(id="sev", name="Sev", subtitle="Hand-extruded Crunch",
            description="Fine, golden gram-flour strands fried to a feather-light crunch.",
            retail=160, wholesale=125),
    Product(id="special-jhal-mixture", name="Special Jhal Mixture", subtitle="Bengali Fire",
            description="Bold red-chilli heat layered over a savoury base.",
            retail=150, wholesale=120),
]


# ---------- Routes ----------
@api_router.get("/")
async def root():
    return {"message": "Balaji Food Products API"}


@api_router.get("/products", response_model=List[Product])
async def get_products():
    return PRODUCTS


@api_router.post("/inquiries", response_model=Inquiry)
async def create_inquiry(payload: InquiryCreate):
    if not payload.name.strip() or not payload.phone.strip():
        raise HTTPException(status_code=400, detail="Name and phone are required.")
    inquiry = Inquiry(**payload.model_dump())
    await db.inquiries.insert_one(inquiry.model_dump())
    return inquiry


@api_router.get("/inquiries", response_model=List[Inquiry])
async def list_inquiries():
    docs = await db.inquiries.find({}, {"_id": 0}).sort("created_at", -1).to_list(500)
    return docs


@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate):
    status_obj = StatusCheck(**input.model_dump())
    doc = status_obj.model_dump()
    doc['timestamp'] = doc['timestamp'].isoformat()
    await db.status_checks.insert_one(doc)
    return status_obj


@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks():
    status_checks = await db.status_checks.find({}, {"_id": 0}).to_list(1000)
    for c in status_checks:
        if isinstance(c['timestamp'], str):
            c['timestamp'] = datetime.fromisoformat(c['timestamp'])
    return status_checks


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()

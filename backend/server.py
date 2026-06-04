from dotenv import load_dotenv
from pathlib import Path

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

import os
import uuid
import logging
from datetime import datetime, timezone
from typing import Optional, List

from fastapi import FastAPI, APIRouter, HTTPException, Request, Response, Depends
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, Field, EmailStr

from auth import (
    hash_password, verify_password, create_access_token, create_refresh_token,
    set_auth_cookies, clear_auth_cookies, get_current_user_from_request,
)
from blockchain import make_block, verify_chain
from seed_data import COFFEE_VARIETIES, PLANTATION_STEPS, PROCESSING_STEPS, generate_market_history

# ---------- DB ----------
mongo_url = os.environ["MONGO_URL"]
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ["DB_NAME"]]

# ---------- App ----------
app = FastAPI(title="SCIMS API")
api = APIRouter(prefix="/api")
logger = logging.getLogger("scims")
logging.basicConfig(level=logging.INFO)

# ---------- Helpers ----------
async def get_user(request: Request) -> dict:
    return await get_current_user_from_request(request, db)


def require_role(*roles):
    async def dep(request: Request) -> dict:
        u = await get_user(request)
        if u.get("role") not in roles and u.get("role") != "admin":
            raise HTTPException(status_code=403, detail=f"Forbidden: requires {roles}")
        return u
    return dep


# ---------- Models ----------
ROLES = {"farmer", "processor", "trader", "consumer", "admin"}


class RegisterIn(BaseModel):
    email: EmailStr
    password: str
    name: str
    role: str
    country: Optional[str] = None


class LoginIn(BaseModel):
    email: EmailStr
    password: str


class FarmIn(BaseModel):
    name: str
    location: str
    altitude_m: int = Field(ge=0, le=4000)
    variety: str
    size_hectares: float = Field(gt=0)


class BatchIn(BaseModel):
    farm_id: str
    variety: str
    weight_kg: float = Field(gt=0)
    harvest_date: str
    notes: Optional[str] = ""


class ProcessIn(BaseModel):
    method: str
    roast_level: str
    moisture_pct: float
    notes: Optional[str] = ""


class TradeIn(BaseModel):
    buyer_name: str
    price_per_kg: float
    quantity_kg: float
    notes: Optional[str] = ""


class GradingIn(BaseModel):
    variety: str
    altitude_m: int
    moisture_pct: float
    defects_per_300g: int
    aroma: int = Field(ge=1, le=10)
    acidity: int = Field(ge=1, le=10)
    body: int = Field(ge=1, le=10)
    sweetness: int = Field(ge=1, le=10)


class ChatIn(BaseModel):
    message: str
    session_id: Optional[str] = None


# ---------- Auth ----------
@api.post("/auth/register")
async def register(payload: RegisterIn, response: Response):
    if payload.role not in ROLES or payload.role == "admin":
        raise HTTPException(status_code=400, detail="Invalid role")
    email = payload.email.lower()
    existing = await db.users.find_one({"email": email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    uid = str(uuid.uuid4())
    user_doc = {
        "id": uid,
        "email": email,
        "name": payload.name,
        "role": payload.role,
        "country": payload.country or "",
        "password_hash": hash_password(payload.password),
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.users.insert_one(user_doc)
    access = create_access_token(uid, email, payload.role)
    refresh = create_refresh_token(uid)
    set_auth_cookies(response, access, refresh)
    user_doc.pop("password_hash"); user_doc.pop("_id", None)
    return user_doc


@api.post("/auth/login")
async def login(payload: LoginIn, response: Response):
    email = payload.email.lower()
    user = await db.users.find_one({"email": email})
    if not user or not verify_password(payload.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    access = create_access_token(user["id"], email, user["role"])
    refresh = create_refresh_token(user["id"])
    set_auth_cookies(response, access, refresh)
    user.pop("password_hash"); user.pop("_id", None)
    return user


@api.post("/auth/logout")
async def logout(response: Response):
    clear_auth_cookies(response)
    return {"ok": True}


@api.get("/auth/me")
async def me(user: dict = Depends(get_user)):
    return user


# ---------- Coffee static info ----------
@api.get("/coffee/varieties")
async def varieties():
    return COFFEE_VARIETIES


@api.get("/coffee/plantation-guide")
async def plantation_guide():
    return PLANTATION_STEPS


@api.get("/coffee/processing-guide")
async def processing_guide():
    return PROCESSING_STEPS


# ---------- Farms ----------
@api.post("/farms")
async def create_farm(payload: FarmIn, user: dict = Depends(require_role("farmer"))):
    farm = {
        "id": str(uuid.uuid4()),
        "owner_id": user["id"],
        "owner_name": user["name"],
        "name": payload.name,
        "location": payload.location,
        "altitude_m": payload.altitude_m,
        "variety": payload.variety,
        "size_hectares": payload.size_hectares,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.farms.insert_one(farm)
    farm.pop("_id", None)
    return farm


@api.get("/farms")
async def list_farms(user: dict = Depends(get_user)):
    q = {} if user["role"] in ("admin", "trader", "consumer") else {"owner_id": user["id"]}
    items = await db.farms.find(q, {"_id": 0}).to_list(500)
    return items


# ---------- Batches & Blockchain ----------
GENESIS_PREV = "0" * 64


async def append_block(batch_id: str, role: str, actor_id: str, actor_name: str, data: dict):
    last = await db.batch_blocks.find({"batch_id": batch_id}, {"_id": 0}).sort("index", -1).to_list(1)
    if last:
        prev = last[0]["hash"]; idx = last[0]["index"] + 1
    else:
        prev = GENESIS_PREV; idx = 0
    block = make_block(idx, prev, data, role, actor_id, actor_name)
    block["batch_id"] = batch_id
    await db.batch_blocks.insert_one(block.copy())
    block.pop("_id", None)
    return block


@api.post("/batches")
async def create_batch(payload: BatchIn, user: dict = Depends(require_role("farmer"))):
    farm = await db.farms.find_one({"id": payload.farm_id, "owner_id": user["id"]}, {"_id": 0})
    if not farm:
        raise HTTPException(status_code=404, detail="Farm not found")
    bid = str(uuid.uuid4())[:8].upper()
    batch = {
        "id": bid,
        "farm_id": payload.farm_id,
        "farm_name": farm["name"],
        "owner_id": user["id"],
        "variety": payload.variety,
        "weight_kg": payload.weight_kg,
        "harvest_date": payload.harvest_date,
        "status": "harvested",
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.batches.insert_one(batch.copy())
    batch.pop("_id", None)
    await append_block(bid, "farmer", user["id"], user["name"], {
        "event": "Harvested",
        "farm": farm["name"],
        "location": farm["location"],
        "altitude_m": farm["altitude_m"],
        "variety": payload.variety,
        "weight_kg": payload.weight_kg,
        "harvest_date": payload.harvest_date,
        "notes": payload.notes,
    })
    return batch


@api.get("/batches")
async def list_batches(user: dict = Depends(get_user)):
    if user["role"] == "farmer":
        q = {"owner_id": user["id"]}
    else:
        q = {}
    items = await db.batches.find(q, {"_id": 0}).sort("created_at", -1).to_list(500)
    return items


@api.get("/batches/{batch_id}")
async def get_batch(batch_id: str):
    b = await db.batches.find_one({"id": batch_id.upper()}, {"_id": 0})
    if not b:
        raise HTTPException(status_code=404, detail="Batch not found")
    return b


@api.post("/batches/{batch_id}/process")
async def process_batch(batch_id: str, payload: ProcessIn, user: dict = Depends(require_role("processor"))):
    b = await db.batches.find_one({"id": batch_id.upper()})
    if not b:
        raise HTTPException(status_code=404, detail="Batch not found")
    block = await append_block(batch_id.upper(), "processor", user["id"], user["name"], {
        "event": "Processed", "method": payload.method, "roast_level": payload.roast_level,
        "moisture_pct": payload.moisture_pct, "notes": payload.notes,
    })
    await db.batches.update_one({"id": batch_id.upper()}, {"$set": {"status": "processed"}})
    return block


@api.post("/batches/{batch_id}/trade")
async def trade_batch(batch_id: str, payload: TradeIn, user: dict = Depends(require_role("trader"))):
    b = await db.batches.find_one({"id": batch_id.upper()})
    if not b:
        raise HTTPException(status_code=404, detail="Batch not found")
    block = await append_block(batch_id.upper(), "trader", user["id"], user["name"], {
        "event": "Traded", "buyer": payload.buyer_name, "price_per_kg": payload.price_per_kg,
        "quantity_kg": payload.quantity_kg, "notes": payload.notes,
    })
    await db.batches.update_one({"id": batch_id.upper()}, {"$set": {"status": "traded"}})
    return block


@api.get("/batches/{batch_id}/trace")
async def trace_batch(batch_id: str):
    bid = batch_id.upper()
    b = await db.batches.find_one({"id": bid}, {"_id": 0})
    if not b:
        raise HTTPException(status_code=404, detail="Batch not found")
    blocks = await db.batch_blocks.find({"batch_id": bid}, {"_id": 0}).sort("index", 1).to_list(200)
    verification = verify_chain(blocks)
    return {"batch": b, "blocks": blocks, "verification": verification}


# ---------- Market & ML forecast ----------
@api.get("/market/prices")
async def market_prices(days: int = 90):
    return generate_market_history(min(max(days, 7), 365))


@api.get("/market/forecast")
async def market_forecast(horizon: int = 14):
    history = generate_market_history(90)
    # Simple linear regression on last 30 points
    n = 30
    pts = history[-n:]
    xs = list(range(n))
    ys = [p["price"] for p in pts]
    mean_x = sum(xs) / n
    mean_y = sum(ys) / n
    num = sum((xs[i] - mean_x) * (ys[i] - mean_y) for i in range(n))
    den = sum((xs[i] - mean_x) ** 2 for i in range(n)) or 1e-9
    slope = num / den
    intercept = mean_y - slope * mean_x
    from datetime import date, timedelta
    base_date = date.fromisoformat(pts[-1]["date"])
    forecast = []
    for h in range(1, horizon + 1):
        x = n - 1 + h
        pred = round(intercept + slope * x, 3)
        forecast.append({"date": (base_date + timedelta(days=h)).isoformat(), "price": pred, "forecast": True})
    return {
        "history": history,
        "forecast": forecast,
        "model": "Linear Regression (least-squares)",
        "slope_per_day": round(slope, 5),
        "intercept": round(intercept, 4),
    }


# ---------- AI: Quality grading + Chat ----------
def _llm_chat():
    from emergentintegrations.llm.chat import LlmChat, UserMessage
    return LlmChat, UserMessage


@api.post("/ai/quality-grade")
async def quality_grade(payload: GradingIn, user: dict = Depends(get_user)):
    # Numeric base score (SCA-inspired heuristic 0-100)
    base = (payload.aroma + payload.acidity + payload.body + payload.sweetness) * 2.0
    altitude_bonus = max(0, min(10, (payload.altitude_m - 800) / 100))
    moisture_penalty = abs(payload.moisture_pct - 11) * 1.5
    defect_penalty = payload.defects_per_300g * 0.4
    score = round(max(0, min(100, 60 + base * 0.25 + altitude_bonus - moisture_penalty - defect_penalty)), 1)
    if score >= 90: grade = "Specialty Grade (Outstanding)"
    elif score >= 85: grade = "Specialty Grade (Excellent)"
    elif score >= 80: grade = "Specialty Grade"
    elif score >= 70: grade = "Premium"
    elif score >= 60: grade = "Exchange Grade"
    else: grade = "Below Standard"

    # GPT recommendation
    ai_text = ""
    try:
        LlmChat, UserMessage = _llm_chat()
        chat = LlmChat(
            api_key=os.environ["EMERGENT_LLM_KEY"],
            session_id=f"grade-{user['id']}-{uuid.uuid4().hex[:6]}",
            system_message=(
                "You are an SCA-certified Q-grader for coffee. Provide a 4-sentence professional "
                "tasting note + 2 concrete improvement recommendations for the farmer/processor."
            ),
        ).with_model("openai", "gpt-4o-mini")
        msg = UserMessage(text=(
            f"Variety: {payload.variety}, Altitude: {payload.altitude_m}m, "
            f"Moisture: {payload.moisture_pct}%, Defects/300g: {payload.defects_per_300g}, "
            f"Sensory (1-10) Aroma:{payload.aroma} Acidity:{payload.acidity} Body:{payload.body} Sweetness:{payload.sweetness}. "
            f"Computed score: {score}. Grade: {grade}."
        ))
        ai_text = await chat.send_message(msg)
    except Exception as e:
        logger.exception("AI grading failed")
        ai_text = f"AI commentary unavailable: {str(e)[:120]}"

    return {"score": score, "grade": grade, "ai_notes": ai_text, "input": payload.model_dump()}


@api.post("/ai/chat")
async def ai_chat(payload: ChatIn, user: dict = Depends(get_user)):
    sid = payload.session_id or f"sess-{user['id']}-{uuid.uuid4().hex[:6]}"
    try:
        LlmChat, UserMessage = _llm_chat()
        chat = LlmChat(
            api_key=os.environ["EMERGENT_LLM_KEY"],
            session_id=sid,
            system_message=(
                "You are AgroBean, an expert agronomic AI assistant for coffee farmers, processors, "
                "traders and consumers. Be concise, practical and friendly. Use bullet points when listing."
            ),
        ).with_model("openai", "gpt-4o-mini")
        reply = await chat.send_message(UserMessage(text=payload.message))
        return {"session_id": sid, "reply": reply}
    except Exception as e:
        logger.exception("AI chat failed")
        raise HTTPException(status_code=502, detail=f"AI service error: {str(e)[:200]}")


# ---------- Insights / Data Mining ----------
@api.get("/insights/dashboard")
async def insights_dashboard():
    total_farms = await db.farms.count_documents({})
    total_batches = await db.batches.count_documents({})
    total_blocks = await db.batch_blocks.count_documents({})
    total_users = await db.users.count_documents({})

    by_variety = await db.batches.aggregate([
        {"$group": {"_id": "$variety", "count": {"$sum": 1}, "weight": {"$sum": "$weight_kg"}}},
        {"$project": {"_id": 0, "variety": "$_id", "count": 1, "weight": 1}},
    ]).to_list(50)

    by_status = await db.batches.aggregate([
        {"$group": {"_id": "$status", "count": {"$sum": 1}}},
        {"$project": {"_id": 0, "status": "$_id", "count": 1}},
    ]).to_list(50)

    top_farms = await db.batches.aggregate([
        {"$group": {"_id": "$farm_name", "weight": {"$sum": "$weight_kg"}, "count": {"$sum": 1}}},
        {"$sort": {"weight": -1}}, {"$limit": 5},
        {"$project": {"_id": 0, "farm": "$_id", "weight": 1, "count": 1}},
    ]).to_list(10)

    return {
        "totals": {
            "farms": total_farms, "batches": total_batches,
            "blocks": total_blocks, "users": total_users,
        },
        "by_variety": by_variety,
        "by_status": by_status,
        "top_farms": top_farms,
    }


# ---------- Health ----------
@api.get("/")
async def root():
    return {"service": "SCIMS API", "status": "ok"}


# ---------- Bootstrap ----------
@app.on_event("startup")
async def on_startup():
    await db.users.create_index("email", unique=True)
    await db.farms.create_index("owner_id")
    await db.batches.create_index("id", unique=True)
    await db.batch_blocks.create_index([("batch_id", 1), ("index", 1)])
    # Seed admin
    admin_email = os.environ.get("ADMIN_EMAIL", "admin@scims.io").lower()
    admin_pw = os.environ.get("ADMIN_PASSWORD", "Admin@123")
    existing = await db.users.find_one({"email": admin_email})
    if not existing:
        await db.users.insert_one({
            "id": str(uuid.uuid4()),
            "email": admin_email,
            "name": "SCIMS Admin",
            "role": "admin",
            "country": "Global",
            "password_hash": hash_password(admin_pw),
            "created_at": datetime.now(timezone.utc).isoformat(),
        })
        logger.info("Seeded admin user.")
    elif not verify_password(admin_pw, existing["password_hash"]):
        await db.users.update_one(
            {"email": admin_email}, {"$set": {"password_hash": hash_password(admin_pw)}},
        )


@app.on_event("shutdown")
async def on_shutdown():
    client.close()


app.include_router(api)
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get("CORS_ORIGINS", "*").split(","),
    allow_methods=["*"],
    allow_headers=["*"],
)

"""SCIMS Backend API tests - end-to-end coverage of auth, coffee info, farms,
batches/blockchain, market forecast, AI grading/chat, insights."""
import os
import uuid
import requests
import pytest

BASE = os.environ.get("REACT_APP_BACKEND_URL")
if not BASE:
    # fallback to read frontend/.env
    with open("/app/frontend/.env") as f:
        for line in f:
            if line.startswith("REACT_APP_BACKEND_URL="):
                BASE = line.strip().split("=", 1)[1]
                break
BASE = BASE.rstrip("/")
API = f"{BASE}/api"

UNIQ = uuid.uuid4().hex[:6]
USERS = {
    "farmer":    {"email": f"farmer_{UNIQ}@test.com",    "password": "Pass@123", "name": "Farmer T",    "role": "farmer",    "country": "ET"},
    "processor": {"email": f"processor_{UNIQ}@test.com", "password": "Pass@123", "name": "Processor T", "role": "processor", "country": "ET"},
    "trader":    {"email": f"trader_{UNIQ}@test.com",    "password": "Pass@123", "name": "Trader T",    "role": "trader",    "country": "DE"},
    "consumer":  {"email": f"consumer_{UNIQ}@test.com",  "password": "Pass@123", "name": "Consumer T",  "role": "consumer",  "country": "US"},
}

state = {"batch_id": None, "farm_id": None}


def _client():
    s = requests.Session(); s.headers.update({"Content-Type": "application/json"}); return s


@pytest.fixture(scope="session")
def sessions():
    out = {}
    for role, u in USERS.items():
        s = _client()
        r = s.post(f"{API}/auth/register", json=u)
        assert r.status_code in (200, 400), f"register {role}: {r.status_code} {r.text}"
        if r.status_code == 400:
            r = s.post(f"{API}/auth/login", json={"email": u["email"], "password": u["password"]})
            assert r.status_code == 200, f"login {role}: {r.text}"
        out[role] = s
    return out


# ---------- health & static ----------
def test_root():
    r = requests.get(f"{API}/")
    assert r.status_code == 200 and r.json().get("status") == "ok"


def test_varieties():
    r = requests.get(f"{API}/coffee/varieties"); assert r.status_code == 200
    data = r.json(); assert isinstance(data, list) and len(data) >= 3
    names = " ".join(str(d) for d in data).lower()
    for v in ("arabica", "robusta", "liberica"): assert v in names


def test_plantation_guide():
    r = requests.get(f"{API}/coffee/plantation-guide")
    assert r.status_code == 200 and len(r.json()) == 8


def test_processing_guide():
    r = requests.get(f"{API}/coffee/processing-guide")
    assert r.status_code == 200 and len(r.json()) == 8


# ---------- auth ----------
def test_auth_full(sessions):
    s = sessions["farmer"]
    # cookies should be set
    assert "access_token" in s.cookies.get_dict()
    r = s.get(f"{API}/auth/me"); assert r.status_code == 200
    me = r.json(); assert me["role"] == "farmer" and me["email"] == USERS["farmer"]["email"]


def test_login_invalid():
    r = requests.post(f"{API}/auth/login", json={"email": "nope@x.com", "password": "x"})
    assert r.status_code == 401


def test_register_admin_blocked():
    r = requests.post(f"{API}/auth/register", json={
        "email": f"hack_{UNIQ}@x.com", "password": "P@ss123", "name": "x", "role": "admin"})
    assert r.status_code == 400


def test_logout(sessions):
    s = _client()
    s.post(f"{API}/auth/login", json={"email": USERS["consumer"]["email"], "password": "Pass@123"})
    r = s.post(f"{API}/auth/logout"); assert r.status_code == 200
    r2 = s.get(f"{API}/auth/me"); assert r2.status_code == 401


# ---------- farms & batches & blockchain ----------
def test_farm_create_and_list(sessions):
    farmer = sessions["farmer"]
    r = farmer.post(f"{API}/farms", json={
        "name": f"TEST_Farm_{UNIQ}", "location": "Yirgacheffe, ET",
        "altitude_m": 1900, "variety": "Arabica", "size_hectares": 5.5})
    assert r.status_code == 200, r.text
    farm = r.json(); state["farm_id"] = farm["id"]
    assert farm["name"].startswith("TEST_Farm")
    r = farmer.get(f"{API}/farms"); assert r.status_code == 200
    assert any(f["id"] == state["farm_id"] for f in r.json())


def test_processor_cannot_create_farm(sessions):
    r = sessions["processor"].post(f"{API}/farms", json={
        "name": "x", "location": "x", "altitude_m": 1500, "variety": "Arabica", "size_hectares": 1.0})
    assert r.status_code == 403


def test_batch_create_role_guard(sessions):
    # Processor cannot create
    r = sessions["processor"].post(f"{API}/batches", json={
        "farm_id": state["farm_id"] or "x", "variety": "Arabica",
        "weight_kg": 100, "harvest_date": "2026-01-15"})
    assert r.status_code == 403
    # Farmer can
    r = sessions["farmer"].post(f"{API}/batches", json={
        "farm_id": state["farm_id"], "variety": "Arabica",
        "weight_kg": 250.5, "harvest_date": "2026-01-15", "notes": "TEST"})
    assert r.status_code == 200, r.text
    state["batch_id"] = r.json()["id"]


def test_process_then_trade_then_trace(sessions):
    bid = state["batch_id"]; assert bid
    # Consumer cannot process
    r = sessions["consumer"].post(f"{API}/batches/{bid}/process", json={
        "method": "Washed", "roast_level": "Medium", "moisture_pct": 11.2})
    assert r.status_code == 403
    # Processor can
    r = sessions["processor"].post(f"{API}/batches/{bid}/process", json={
        "method": "Washed", "roast_level": "Medium", "moisture_pct": 11.2, "notes": "good"})
    assert r.status_code == 200, r.text
    # Trader trade
    r = sessions["trader"].post(f"{API}/batches/{bid}/trade", json={
        "buyer_name": "Acme Roasters", "price_per_kg": 6.5, "quantity_kg": 200, "notes": "EU"})
    assert r.status_code == 200, r.text
    # Trace
    r = requests.get(f"{API}/batches/{bid}/trace"); assert r.status_code == 200
    body = r.json()
    assert body["verification"]["valid"] is True
    blocks = body["blocks"]
    assert len(blocks) == 3
    assert blocks[0]["prev_hash"] == "0" * 64
    assert blocks[1]["prev_hash"] == blocks[0]["hash"]
    assert blocks[2]["prev_hash"] == blocks[1]["hash"]
    roles = [b["role"] for b in blocks]
    assert roles == ["farmer", "processor", "trader"]


# ---------- market ----------
def test_market_forecast():
    r = requests.get(f"{API}/market/forecast?horizon=14"); assert r.status_code == 200
    j = r.json()
    assert len(j["history"]) >= 80
    assert len(j["forecast"]) == 14
    assert "model" in j and "Linear" in j["model"]


# ---------- AI ----------
def test_ai_quality_grade(sessions):
    r = sessions["farmer"].post(f"{API}/ai/quality-grade", json={
        "variety": "Arabica", "altitude_m": 1900, "moisture_pct": 11,
        "defects_per_300g": 2, "aroma": 8, "acidity": 8, "body": 7, "sweetness": 8})
    assert r.status_code == 200, r.text
    j = r.json()
    assert 0 <= j["score"] <= 100
    assert isinstance(j["grade"], str) and len(j["grade"]) > 0
    assert "ai_notes" in j and isinstance(j["ai_notes"], str)


def test_ai_chat(sessions):
    r = sessions["farmer"].post(f"{API}/ai/chat", json={"message": "Give me 2 quick tips for Arabica drying."})
    assert r.status_code == 200, r.text
    j = r.json(); assert j.get("session_id") and j.get("reply")


# ---------- insights ----------
def test_insights():
    r = requests.get(f"{API}/insights/dashboard"); assert r.status_code == 200
    j = r.json()
    for k in ("totals", "by_variety", "by_status", "top_farms"): assert k in j
    assert j["totals"]["batches"] >= 1

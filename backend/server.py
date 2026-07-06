
from dotenv import load_dotenv
from pathlib import Path
ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

import os
import uuid 
import logging
import bcrypt
import jwt
import requests
from datetime import datetime, timezone, timedelta
from typing import Optional, List, Dict

from fastapi import (
    FastAPI, APIRouter, HTTPException, Depends, Request, Header,
    Query, UploadFile, File, WebSocket, WebSocketDisconnect
)
from fastapi.responses import Response as FastAPIResponse
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, EmailStr

# ----------- Setup -----------
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

JWT_ALGORITHM = "HS256"
JWT_SECRET = os.environ['JWT_SECRET']
EMERGENT_KEY = os.environ.get("EMERGENT_LLM_KEY")
APP_NAME = os.environ.get("APP_NAME", "scholarship_portal")

STORAGE_URL = "https://integrations.emergentagent.com/objstore/api/v1/storage"
storage_key: Optional[str] = None

app = FastAPI(title="Scholarship & EWS Portal API")
api_router = APIRouter(prefix="/api")

# ----------- Helpers: hashing & JWT -----------
def hash_password(password: str) -> str:
    salt = bcrypt.gensalt()
    return bcrypt.hashpw(password.encode("utf-8"), salt).decode("utf-8")

def verify_password(plain: str, hashed: str) -> bool:
    return bcrypt.checkpw(plain.encode("utf-8"), hashed.encode("utf-8"))

def create_access_token(user_id: str, email: str, role: str) -> str:
    payload = {
        "sub": user_id, "email": email, "role": role,
        "exp": datetime.now(timezone.utc) + timedelta(days=7),
        "type": "access",
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

async def get_current_user(request: Request) -> dict:
    auth_header = request.headers.get("Authorization", "")
    token = auth_header[7:] if auth_header.startswith("Bearer ") else request.cookies.get("access_token")
    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        user = await db.users.find_one({"id": payload["sub"]}, {"_id": 0, "password_hash": 0})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

async def require_admin(user: dict = Depends(get_current_user)) -> dict:
    if user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    return user

# ----------- Object Storage -----------
def init_storage():
    global storage_key
    if storage_key:
        return storage_key
    if not EMERGENT_KEY:
        raise RuntimeError("EMERGENT_LLM_KEY not configured")
    resp = requests.post(f"{STORAGE_URL}/init", json={"emergent_key": EMERGENT_KEY}, timeout=30)
    resp.raise_for_status()
    storage_key = resp.json()["storage_key"]
    return storage_key

def put_object(path: str, data: bytes, content_type: str) -> dict:
    key = init_storage()
    resp = requests.put(
        f"{STORAGE_URL}/objects/{path}",
        headers={"X-Storage-Key": key, "Content-Type": content_type},
        data=data, timeout=120,
    )
    resp.raise_for_status()
    return resp.json()

def get_object(path: str):
    key = init_storage()
    resp = requests.get(
        f"{STORAGE_URL}/objects/{path}",
        headers={"X-Storage-Key": key}, timeout=60,
    )
    resp.raise_for_status()
    return resp.content, resp.headers.get("Content-Type", "application/octet-stream")

# ----------- WebSocket Manager -----------
class ConnectionManager:
    def __init__(self):
        self.active: Dict[str, List[WebSocket]] = {}

    async def connect(self, user_id: str, ws: WebSocket):
        await ws.accept()
        self.active.setdefault(user_id, []).append(ws)

    def disconnect(self, user_id: str, ws: WebSocket):
        if user_id in self.active and ws in self.active[user_id]:
            self.active[user_id].remove(ws)
            if not self.active[user_id]:
                del self.active[user_id]

    async def send_to_user(self, user_id: str, message: dict):
        for ws in list(self.active.get(user_id, [])):
            try:
                await ws.send_json(message)
            except Exception:
                pass

manager = ConnectionManager()

# ----------- Models -----------
class RegisterReq(BaseModel):
    name: str
    email: EmailStr
    password: str

class LoginReq(BaseModel):
    email: EmailStr
    password: str

class ApplicationCreate(BaseModel):
    application_type: str  # "scholarship" or "ews"
    full_name: str
    father_name: str
    date_of_birth: str
    gender: str
    category: str
    annual_income: float
    address: str
    city: str
    state: str
    pincode: str
    phone: str
    institution: str
    course: str
    year_of_study: str
    bank_account: str
    ifsc_code: str
    purpose: Optional[str] = ""
    document_ids: List[str] = []

class StatusUpdateReq(BaseModel):
    status: str  # pending | verified | approved | rejected
    remarks: Optional[str] = ""

# ----------- Auth Endpoints -----------
@api_router.post("/auth/register")
async def register(req: RegisterReq):
    email = req.email.lower().strip()
    if await db.users.find_one({"email": email}):
        raise HTTPException(status_code=400, detail="Email already registered")
    user_id = str(uuid.uuid4())
    user_doc = {
        "id": user_id, "email": email, "name": req.name,
        "password_hash": hash_password(req.password),
        "role": "student",
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.users.insert_one(user_doc)
    token = create_access_token(user_id, email, "student")
    return {
        "token": token,
        "user": {"id": user_id, "email": email, "name": req.name, "role": "student"},
    }

@api_router.post("/auth/login")
async def login(req: LoginReq):
    email = req.email.lower().strip()
    user = await db.users.find_one({"email": email})
    if not user or not verify_password(req.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    token = create_access_token(user["id"], email, user["role"])
    return {
        "token": token,
        "user": {"id": user["id"], "email": email, "name": user["name"], "role": user["role"]},
    }

@api_router.get("/auth/me")
async def me(user: dict = Depends(get_current_user)):
    return user

# ----------- File Upload -----------
@api_router.post("/upload")
async def upload_file(file: UploadFile = File(...), user: dict = Depends(get_current_user)):
    ext = file.filename.split(".")[-1].lower() if "." in file.filename else "bin"
    if ext not in ["pdf", "jpg", "jpeg", "png", "webp"]:
        raise HTTPException(status_code=400, detail="Only PDF, JPG, PNG, WEBP allowed")
    file_id = str(uuid.uuid4())
    path = f"{APP_NAME}/uploads/{user['id']}/{file_id}.{ext}"
    data = await file.read()
    if len(data) > 10 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="File exceeds 10MB")
    content_type = file.content_type or "application/octet-stream"
    try:
        result = put_object(path, data, content_type)
    except Exception as e:
        logger.exception("Upload failed")
        raise HTTPException(status_code=500, detail=f"Upload failed: {str(e)}")
    doc = {
        "id": file_id,
        "owner_id": user["id"],
        "storage_path": result["path"],
        "original_filename": file.filename,
        "content_type": content_type,
        "size": result.get("size", len(data)),
        "is_deleted": False,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.files.insert_one(doc)
    return {"id": file_id, "filename": file.filename, "content_type": content_type, "size": doc["size"]}

@api_router.get("/files/{file_id}/download")
async def download_file(file_id: str, auth: Optional[str] = Query(None), authorization: Optional[str] = Header(None)):
    token = None
    if authorization and authorization.startswith("Bearer "):
        token = authorization[7:]
    elif auth:
        token = auth
    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        user_id = payload["sub"]
        role = payload.get("role")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")
    record = await db.files.find_one({"id": file_id, "is_deleted": False}, {"_id": 0})
    if not record:
        raise HTTPException(status_code=404, detail="File not found")
    if role != "admin" and record["owner_id"] != user_id:
        raise HTTPException(status_code=403, detail="Forbidden")
    data, ct = get_object(record["storage_path"])
    return FastAPIResponse(content=data, media_type=record.get("content_type", ct))

# ----------- Applications -----------
@api_router.post("/applications")
async def create_application(req: ApplicationCreate, user: dict = Depends(get_current_user)):
    if req.application_type not in ("scholarship", "ews"):
        raise HTTPException(status_code=400, detail="Invalid application type")
    app_id = str(uuid.uuid4())
    now = datetime.now(timezone.utc).isoformat()
    doc = {
        "id": app_id,
        "user_id": user["id"],
        "user_name": user["name"],
        "user_email": user["email"],
        **req.model_dump(),
        "status": "pending",
        "remarks": "",
        "history": [{"status": "pending", "at": now, "by": "system", "note": "Application submitted"}],
        "created_at": now,
        "updated_at": now,
    }
    await db.applications.insert_one(doc)
    doc.pop("_id", None)

    notif = {
        "id": str(uuid.uuid4()),
        "user_id": "admin",
        "title": "New application submitted",
        "message": f"{user['name']} submitted a {req.application_type.upper()} application.",
        "application_id": app_id,
        "read": False,
        "created_at": now,
    }
    await db.notifications.insert_one(notif)
    admins = await db.users.find({"role": "admin"}, {"_id": 0, "id": 1}).to_list(50)
    for a in admins:
        await manager.send_to_user(a["id"], {"type": "new_application", "application": _public_app(doc)})
    await manager.send_to_user("admin", {"type": "new_application", "application": _public_app(doc)})
    return _public_app(doc)

def _public_app(d: dict) -> dict:
    return {k: v for k, v in d.items() if k != "_id"}

@api_router.get("/applications")
async def list_my_applications(user: dict = Depends(get_current_user)):
    docs = await db.applications.find({"user_id": user["id"]}, {"_id": 0}).sort("created_at", -1).to_list(500)
    return docs

@api_router.get("/applications/{app_id}")
async def get_application(app_id: str, user: dict = Depends(get_current_user)):
    doc = await db.applications.find_one({"id": app_id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Not found")
    if user.get("role") != "admin" and doc["user_id"] != user["id"]:
        raise HTTPException(status_code=403, detail="Forbidden")
    if doc.get("document_ids"):
        files = await db.files.find({"id": {"$in": doc["document_ids"]}}, {"_id": 0}).to_list(50)
        doc["documents"] = files
    else:
        doc["documents"] = []
    return doc

# ----------- Admin -----------
@api_router.get("/admin/applications")
async def admin_list_applications(status: Optional[str] = None, _: dict = Depends(require_admin)):
    q = {}
    if status and status != "all":
        q["status"] = status
    docs = await db.applications.find(q, {"_id": 0}).sort("created_at", -1).to_list(1000)
    return docs

@api_router.patch("/admin/applications/{app_id}/status")
async def admin_update_status(app_id: str, req: StatusUpdateReq, admin: dict = Depends(require_admin)):
    if req.status not in ("pending", "verified", "approved", "rejected"):
        raise HTTPException(status_code=400, detail="Invalid status")
    doc = await db.applications.find_one({"id": app_id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Not found")
    now = datetime.now(timezone.utc).isoformat()
    history = doc.get("history", [])
    history.append({"status": req.status, "at": now, "by": admin["email"], "note": req.remarks or ""})
    await db.applications.update_one(
        {"id": app_id},
        {"$set": {"status": req.status, "remarks": req.remarks or "", "history": history, "updated_at": now}},
    )
    notif = {
        "id": str(uuid.uuid4()),
        "user_id": doc["user_id"],
        "title": f"Application {req.status.capitalize()}",
        "message": f"Your {doc['application_type'].upper()} application status changed to {req.status}." + (f" Remarks: {req.remarks}" if req.remarks else ""),
        "application_id": app_id,
        "read": False,
        "created_at": now,
    }
    await db.notifications.insert_one(notif)
    await manager.send_to_user(doc["user_id"], {"type": "status_update", "application_id": app_id, "status": req.status, "remarks": req.remarks})
    updated = await db.applications.find_one({"id": app_id}, {"_id": 0})
    return updated

@api_router.get("/admin/analytics")
async def admin_analytics(_: dict = Depends(require_admin)):
    pipeline_status = [{"$group": {"_id": "$status", "count": {"$sum": 1}}}]
    by_status = {d["_id"]: d["count"] async for d in db.applications.aggregate(pipeline_status)}
    pipeline_type = [{"$group": {"_id": "$application_type", "count": {"$sum": 1}}}]
    by_type = {d["_id"]: d["count"] async for d in db.applications.aggregate(pipeline_type)}
    total = await db.applications.count_documents({})
    users_count = await db.users.count_documents({"role": "student"})
    seven_days_ago = (datetime.now(timezone.utc) - timedelta(days=7)).isoformat()
    recent = await db.applications.find({"created_at": {"$gte": seven_days_ago}}, {"_id": 0, "created_at": 1, "status": 1}).to_list(2000)
    by_day: Dict[str, int] = {}
    for r in recent:
        day = r["created_at"][:10]
        by_day[day] = by_day.get(day, 0) + 1
    trend = [{"day": d, "count": c} for d, c in sorted(by_day.items())]
    return {
        "total_applications": total,
        "students": users_count,
        "by_status": by_status,
        "by_type": by_type,
        "trend": trend,
    }

# ----------- Notifications -----------
@api_router.get("/notifications")
async def list_notifications(user: dict = Depends(get_current_user)):
    target = "admin" if user.get("role") == "admin" else user["id"]
    docs = await db.notifications.find({"user_id": target}, {"_id": 0}).sort("created_at", -1).limit(100).to_list(100)
    return docs

@api_router.patch("/notifications/{notif_id}/read")
async def mark_read(notif_id: str, user: dict = Depends(get_current_user)):
    target = "admin" if user.get("role") == "admin" else user["id"]
    res = await db.notifications.update_one({"id": notif_id, "user_id": target}, {"$set": {"read": True}})
    if res.matched_count == 0:
        raise HTTPException(status_code=404, detail="Not found")
    return {"ok": True}

@api_router.post("/notifications/read-all")
async def mark_all_read(user: dict = Depends(get_current_user)):
    target = "admin" if user.get("role") == "admin" else user["id"]
    await db.notifications.update_many({"user_id": target, "read": False}, {"$set": {"read": True}})
    return {"ok": True}

# ----------- WebSocket -----------
@app.websocket("/api/ws")
async def websocket_endpoint(ws: WebSocket, token: str = Query(...)):
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        user_id = payload["sub"]
        role = payload.get("role")
    except jwt.InvalidTokenError:
        await ws.close(code=4401)
        return
    target_id = "admin" if role == "admin" else user_id
    await manager.connect(target_id, ws)
    try:
        while True:
            await ws.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(target_id, ws)
    except Exception:
        manager.disconnect(target_id, ws)

@api_router.get("/health")
async def health():
    return {"ok": True}

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# ----------- Startup -----------
@app.on_event("startup")
async def startup():
    await db.users.create_index("email", unique=True)
    await db.users.create_index("id", unique=True)
    await db.applications.create_index("id", unique=True)
    await db.applications.create_index("user_id")
    await db.notifications.create_index("user_id")
    await db.files.create_index("id", unique=True)

    admin_email = os.environ.get("ADMIN_EMAIL", "admin@portal.com").lower()
    admin_password = os.environ.get("ADMIN_PASSWORD", "Admin@123")
    existing = await db.users.find_one({"email": admin_email})
    if not existing:
        await db.users.insert_one({
            "id": str(uuid.uuid4()),
            "email": admin_email,
            "name": "Portal Admin",
            "password_hash": hash_password(admin_password),
            "role": "admin",
            "created_at": datetime.now(timezone.utc).isoformat(),
        })
        logger.info(f"Seeded admin: {admin_email}")
    elif not verify_password(admin_password, existing["password_hash"]):
        await db.users.update_one(
            {"email": admin_email},
            {"$set": {"password_hash": hash_password(admin_password), "role": "admin"}},
        )

    try:
        init_storage()
        logger.info("Object storage initialized")
    except Exception as e:
        logger.error(f"Storage init failed: {e}")

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
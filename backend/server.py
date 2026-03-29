from fastapi import FastAPI, APIRouter, HTTPException, Request, Response, Depends
from fastapi.responses import JSONResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from bson import ObjectId
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import bcrypt
import jwt
import secrets

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")

JWT_ALGORITHM = "HS256"

def get_jwt_secret() -> str:
    return os.environ.get("JWT_SECRET", "default-secret-change-in-production")

def hash_password(password: str) -> str:
    salt = bcrypt.gensalt()
    hashed = bcrypt.hashpw(password.encode("utf-8"), salt)
    return hashed.decode("utf-8")

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return bcrypt.checkpw(plain_password.encode("utf-8"), hashed_password.encode("utf-8"))

def create_access_token(user_id: str, email: str) -> str:
    payload = {
        "sub": user_id,
        "email": email,
        "exp": datetime.now(timezone.utc) + timedelta(hours=2),
        "type": "access"
    }
    return jwt.encode(payload, get_jwt_secret(), algorithm=JWT_ALGORITHM)

def create_refresh_token(user_id: str) -> str:
    payload = {
        "sub": user_id,
        "exp": datetime.now(timezone.utc) + timedelta(days=7),
        "type": "refresh"
    }
    return jwt.encode(payload, get_jwt_secret(), algorithm=JWT_ALGORITHM)

async def get_current_user(request: Request) -> dict:
    token = request.cookies.get("access_token")
    if not token:
        auth_header = request.headers.get("Authorization", "")
        if auth_header.startswith("Bearer "):
            token = auth_header[7:]
    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    try:
        payload = jwt.decode(token, get_jwt_secret(), algorithms=[JWT_ALGORITHM])
        if payload.get("type") != "access":
            raise HTTPException(status_code=401, detail="Invalid token type")
        user = await db.users.find_one({"_id": ObjectId(payload["sub"])})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        user["id"] = str(user["_id"])
        user.pop("_id", None)
        user.pop("password_hash", None)
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

async def add_transaction(user_id: str, tx_type: str, amount: float, reason: str):
    tx_id = str(ObjectId())
    tx_doc = {
        "_id": ObjectId(tx_id),
        "id": tx_id,
        "userId": user_id,
        "type": tx_type,
        "amount": amount,
        "reason": reason,
        "createdAt": datetime.now(timezone.utc).isoformat()
    }
    await db.transactions.insert_one(tx_doc)

# --- Pydantic Models ---

class RegisterRequest(BaseModel):
    name: str
    email: EmailStr
    password: str

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    name: str
    email: str
    role: str
    walletBalance: float

class ProductCreate(BaseModel):
    category: str
    designData: dict
    images: List[str]
    sellingPrice: float

class ProductResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    designerId: str
    designerName: str
    category: str
    designData: dict
    images: List[str]
    sellingPrice: float
    status: str
    soldCount: int
    createdAt: str

class StatusUpdateRequest(BaseModel):
    status: str

class OrderCreate(BaseModel):
    productId: str
    size: str
    quantity: int

class OrderResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    userId: str
    userName: str
    productId: str
    productName: str
    size: str
    quantity: int
    totalPrice: float
    status: str
    createdAt: str

class TransactionResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    userId: str
    type: str
    amount: float
    reason: str
    createdAt: str

# --- Auth Endpoints ---

@api_router.post("/auth/register")
async def register(req: RegisterRequest, response: Response):
    email_lower = req.email.lower()
    existing = await db.users.find_one({"email": email_lower})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    user_id = str(ObjectId())
    user_doc = {
        "_id": ObjectId(user_id),
        "name": req.name,
        "email": email_lower,
        "password_hash": hash_password(req.password),
        "role": "user",
        "walletBalance": 10000.0,
        "createdAt": datetime.now(timezone.utc).isoformat()
    }
    await db.users.insert_one(user_doc)
    
    await add_transaction(user_id, "credit", 10000.0, "Welcome bonus - initial wallet balance")
    
    access_token = create_access_token(user_id, email_lower)
    refresh_token = create_refresh_token(user_id)
    
    response.set_cookie(key="access_token", value=access_token, httponly=True, secure=False, samesite="lax", max_age=7200, path="/")
    response.set_cookie(key="refresh_token", value=refresh_token, httponly=True, secure=False, samesite="lax", max_age=604800, path="/")
    
    return UserResponse(id=user_id, name=req.name, email=email_lower, role="user", walletBalance=10000.0)

@api_router.post("/auth/login")
async def login(req: LoginRequest, response: Response):
    email_lower = req.email.lower()
    user = await db.users.find_one({"email": email_lower})
    if not user:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    if not verify_password(req.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    user_id = str(user["_id"])
    access_token = create_access_token(user_id, email_lower)
    refresh_token = create_refresh_token(user_id)
    
    response.set_cookie(key="access_token", value=access_token, httponly=True, secure=False, samesite="lax", max_age=7200, path="/")
    response.set_cookie(key="refresh_token", value=refresh_token, httponly=True, secure=False, samesite="lax", max_age=604800, path="/")
    
    return UserResponse(id=user_id, name=user["name"], email=user["email"], role=user["role"], walletBalance=user["walletBalance"])

@api_router.post("/auth/logout")
async def logout(response: Response, current_user: dict = Depends(get_current_user)):
    response.delete_cookie(key="access_token", path="/")
    response.delete_cookie(key="refresh_token", path="/")
    return {"message": "Logged out successfully"}

@api_router.get("/auth/me")
async def get_me(current_user: dict = Depends(get_current_user)):
    fresh_user = await db.users.find_one({"_id": ObjectId(current_user["id"])})
    return UserResponse(
        id=current_user["id"],
        name=fresh_user["name"],
        email=fresh_user["email"],
        role=fresh_user["role"],
        walletBalance=fresh_user["walletBalance"]
    )

@api_router.post("/auth/refresh")
async def refresh_token(request: Request, response: Response):
    token = request.cookies.get("refresh_token")
    if not token:
        raise HTTPException(status_code=401, detail="No refresh token")
    try:
        payload = jwt.decode(token, get_jwt_secret(), algorithms=[JWT_ALGORITHM])
        if payload.get("type") != "refresh":
            raise HTTPException(status_code=401, detail="Invalid token type")
        user = await db.users.find_one({"_id": ObjectId(payload["sub"])})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        
        user_id = str(user["_id"])
        new_access = create_access_token(user_id, user["email"])
        response.set_cookie(key="access_token", value=new_access, httponly=True, secure=False, samesite="lax", max_age=7200, path="/")
        return {"message": "Token refreshed"}
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Refresh token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid refresh token")

# --- Product Endpoints ---

@api_router.get("/products/my/designs", response_model=List[ProductResponse])
async def get_my_designs(current_user: dict = Depends(get_current_user)):
    products = await db.products.find(
        {"designerId": current_user["id"]},
        {"designData": 0}
    ).to_list(1000)
    return [
        ProductResponse(
            id=str(p["_id"]),
            designerId=p["designerId"],
            designerName=p["designerName"],
            category=p["category"],
            designData={},
            images=p["images"],
            sellingPrice=p["sellingPrice"],
            status=p["status"],
            soldCount=p["soldCount"],
            createdAt=p["createdAt"]
        )
        for p in products
    ]

@api_router.post("/products", response_model=ProductResponse)
async def create_product(product: ProductCreate, current_user: dict = Depends(get_current_user)):
    if product.sellingPrice < 800:
        raise HTTPException(status_code=400, detail="Selling price must be at least 800")
    
    product_id = str(ObjectId())
    product_doc = {
        "_id": ObjectId(product_id),
        "designerId": current_user["id"],
        "designerName": current_user["name"],
        "category": product.category,
        "designData": product.designData,
        "images": product.images,
        "sellingPrice": product.sellingPrice,
        "status": "In Production",
        "soldCount": 0,
        "createdAt": datetime.now(timezone.utc).isoformat()
    }
    await db.products.insert_one(product_doc)
    
    return ProductResponse(
        id=product_id,
        designerId=current_user["id"],
        designerName=current_user["name"],
        category=product.category,
        designData=product.designData,
        images=product.images,
        sellingPrice=product.sellingPrice,
        status="In Production",
        soldCount=0,
        createdAt=product_doc["createdAt"]
    )

@api_router.get("/products", response_model=List[ProductResponse])
async def get_products(status: Optional[str] = None):
    query = {}
    if status:
        query["status"] = status
    
    products = await db.products.find(query, {"designData": 0}).to_list(1000)
    return [
        ProductResponse(
            id=str(p["_id"]),
            designerId=p["designerId"],
            designerName=p["designerName"],
            category=p["category"],
            designData={},
            images=p["images"],
            sellingPrice=p["sellingPrice"],
            status=p["status"],
            soldCount=p["soldCount"],
            createdAt=p["createdAt"]
        )
        for p in products
    ]

@api_router.get("/products/{product_id}", response_model=ProductResponse)
async def get_product(product_id: str):
    product = await db.products.find_one({"_id": ObjectId(product_id)})
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    
    return ProductResponse(
        id=str(product["_id"]),
        designerId=product["designerId"],
        designerName=product["designerName"],
        category=product["category"],
        designData=product["designData"],
        images=product["images"],
        sellingPrice=product["sellingPrice"],
        status=product["status"],
        soldCount=product["soldCount"],
        createdAt=product["createdAt"]
    )

@api_router.patch("/products/{product_id}/status")
async def update_product_status(product_id: str, body: StatusUpdateRequest, current_user: dict = Depends(get_current_user)):
    if current_user["role"] != "manufacturer":
        raise HTTPException(status_code=403, detail="Only manufacturers can update status")
    
    valid_statuses = ["In Production", "Completed"]
    if body.status not in valid_statuses:
        raise HTTPException(status_code=400, detail=f"Invalid status. Must be one of: {valid_statuses}")
    
    result = await db.products.update_one(
        {"_id": ObjectId(product_id)},
        {"$set": {"status": body.status}}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Product not found")
    
    return {"message": "Status updated successfully"}

# --- Order Endpoints ---

@api_router.post("/orders", response_model=OrderResponse)
async def create_order(order: OrderCreate, current_user: dict = Depends(get_current_user)):
    product = await db.products.find_one({"_id": ObjectId(order.productId)})
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    
    if product["status"] != "Completed":
        raise HTTPException(status_code=400, detail="Product is not available for purchase yet")
    
    # Prevent designer from buying own design
    if product["designerId"] == current_user["id"]:
        raise HTTPException(status_code=400, detail="You cannot buy your own design")
    
    designer = await db.users.find_one({"_id": ObjectId(product["designerId"])})
    if not designer:
        raise HTTPException(status_code=404, detail="Designer not found")
    
    manufacturing_cost = 500 * order.quantity
    if designer["walletBalance"] < manufacturing_cost:
        raise HTTPException(status_code=400, detail="Designer has insufficient funds for manufacturing")
    
    customer_payment = product["sellingPrice"] * order.quantity
    
    # Re-fetch current user for fresh balance
    fresh_user = await db.users.find_one({"_id": ObjectId(current_user["id"])})
    if fresh_user["walletBalance"] < customer_payment:
        raise HTTPException(status_code=400, detail="Insufficient wallet balance")
    
    manufacturer = await db.users.find_one({"role": "manufacturer"})
    if not manufacturer:
        raise HTTPException(status_code=500, detail="Manufacturer not found")
    
    admin = await db.users.find_one({"role": "admin"})
    if not admin:
        raise HTTPException(status_code=500, detail="Admin not found")
    
    # 1. Deduct manufacturing cost from designer -> manufacturer
    await db.users.update_one(
        {"_id": ObjectId(product["designerId"])},
        {"$inc": {"walletBalance": -manufacturing_cost}}
    )
    await db.users.update_one(
        {"_id": manufacturer["_id"]},
        {"$inc": {"walletBalance": manufacturing_cost}}
    )
    
    # 2. Customer pays selling price
    await db.users.update_one(
        {"_id": ObjectId(current_user["id"])},
        {"$inc": {"walletBalance": -customer_payment}}
    )
    
    # 3. Split customer payment: 20% admin, 80% designer
    platform_fee = customer_payment * 0.20
    designer_earnings = customer_payment * 0.80
    
    await db.users.update_one(
        {"_id": admin["_id"]},
        {"$inc": {"walletBalance": platform_fee}}
    )
    await db.users.update_one(
        {"_id": ObjectId(product["designerId"])},
        {"$inc": {"walletBalance": designer_earnings}}
    )
    
    # 4. Update sold count
    await db.products.update_one(
        {"_id": ObjectId(order.productId)},
        {"$inc": {"soldCount": order.quantity}}
    )
    
    # 5. Create order
    order_id = str(ObjectId())
    product_name = f"{product['category']} by {product['designerName']}"
    order_doc = {
        "_id": ObjectId(order_id),
        "id": order_id,
        "userId": current_user["id"],
        "userName": current_user["name"],
        "productId": order.productId,
        "productName": product_name,
        "size": order.size,
        "quantity": order.quantity,
        "totalPrice": customer_payment,
        "status": "Confirmed",
        "createdAt": datetime.now(timezone.utc).isoformat()
    }
    await db.orders.insert_one(order_doc)
    
    # 6. Transaction logs
    designer_id = product["designerId"]
    manufacturer_id = str(manufacturer["_id"])
    admin_id = str(admin["_id"])
    
    await add_transaction(current_user["id"], "debit", customer_payment, f"Purchase: {product_name} x{order.quantity}")
    await add_transaction(designer_id, "debit", manufacturing_cost, f"Manufacturing cost: {product_name} x{order.quantity}")
    await add_transaction(manufacturer_id, "credit", manufacturing_cost, f"Manufacturing payment: {product_name} x{order.quantity}")
    await add_transaction(designer_id, "credit", designer_earnings, f"Sales earnings (80%): {product_name} x{order.quantity}")
    await add_transaction(admin_id, "credit", platform_fee, f"Platform fee (20%): {product_name} x{order.quantity}")
    
    return OrderResponse(
        id=order_id,
        userId=current_user["id"],
        userName=current_user["name"],
        productId=order.productId,
        productName=product_name,
        size=order.size,
        quantity=order.quantity,
        totalPrice=customer_payment,
        status="Confirmed",
        createdAt=order_doc["createdAt"]
    )

@api_router.get("/orders", response_model=List[OrderResponse])
async def get_orders(current_user: dict = Depends(get_current_user)):
    if current_user["role"] == "admin":
        orders = await db.orders.find({}).sort("createdAt", -1).to_list(1000)
    else:
        orders = await db.orders.find({"userId": current_user["id"]}).sort("createdAt", -1).to_list(1000)
    
    return [
        OrderResponse(
            id=str(o["_id"]),
            userId=o["userId"],
            userName=o["userName"],
            productId=o["productId"],
            productName=o["productName"],
            size=o["size"],
            quantity=o["quantity"],
            totalPrice=o["totalPrice"],
            status=o["status"],
            createdAt=o["createdAt"]
        )
        for o in orders
    ]

# --- Wallet / Transaction Endpoints ---

@api_router.get("/wallet/balance")
async def get_wallet_balance(current_user: dict = Depends(get_current_user)):
    fresh_user = await db.users.find_one({"_id": ObjectId(current_user["id"])}, {"walletBalance": 1})
    return {"walletBalance": fresh_user["walletBalance"]}

@api_router.get("/transactions", response_model=List[TransactionResponse])
async def get_transactions(current_user: dict = Depends(get_current_user)):
    transactions = await db.transactions.find({"userId": current_user["id"]}).sort("createdAt", -1).to_list(100)
    return [
        TransactionResponse(
            id=str(t["_id"]),
            userId=t["userId"],
            type=t["type"],
            amount=t["amount"],
            reason=t["reason"],
            createdAt=t["createdAt"]
        )
        for t in transactions
    ]

# --- Admin Endpoints ---

@api_router.get("/admin/users")
async def get_all_users(current_user: dict = Depends(get_current_user)):
    if current_user["role"] != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    users = await db.users.find({}, {"password_hash": 0}).to_list(1000)
    return [
        {
            "id": str(u["_id"]),
            "name": u["name"],
            "email": u["email"],
            "role": u["role"],
            "walletBalance": u["walletBalance"],
            "createdAt": u.get("createdAt", "")
        }
        for u in users
    ]

@api_router.get("/admin/stats")
async def get_admin_stats(current_user: dict = Depends(get_current_user)):
    if current_user["role"] != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    user_count = await db.users.count_documents({})
    product_count = await db.products.count_documents({})
    order_count = await db.orders.count_documents({})
    
    return {
        "users": user_count,
        "products": product_count,
        "orders": order_count
    }

# --- Startup ---

@app.on_event("startup")
async def startup_event():
    await db.users.create_index("email", unique=True)
    
    admin_email = os.environ.get("ADMIN_EMAIL", "admin@fashionapp.com")
    admin_password = os.environ.get("ADMIN_PASSWORD", "admin123")
    existing_admin = await db.users.find_one({"email": admin_email})
    
    if existing_admin is None:
        admin_id = str(ObjectId())
        admin_doc = {
            "_id": ObjectId(admin_id),
            "name": "Admin",
            "email": admin_email,
            "password_hash": hash_password(admin_password),
            "role": "admin",
            "walletBalance": 0.0,
            "createdAt": datetime.now(timezone.utc).isoformat()
        }
        await db.users.insert_one(admin_doc)
    elif not verify_password(admin_password, existing_admin["password_hash"]):
        await db.users.update_one(
            {"email": admin_email},
            {"$set": {"password_hash": hash_password(admin_password)}}
        )
    
    manufacturer_email = os.environ.get("MANUFACTURER_EMAIL", "manufacturer@fashionapp.com")
    manufacturer_password = os.environ.get("MANUFACTURER_PASSWORD", "manufacturer123")
    existing_manufacturer = await db.users.find_one({"email": manufacturer_email})
    
    if existing_manufacturer is None:
        manufacturer_id = str(ObjectId())
        manufacturer_doc = {
            "_id": ObjectId(manufacturer_id),
            "name": "Manufacturer",
            "email": manufacturer_email,
            "password_hash": hash_password(manufacturer_password),
            "role": "manufacturer",
            "walletBalance": 0.0,
            "createdAt": datetime.now(timezone.utc).isoformat()
        }
        await db.users.insert_one(manufacturer_doc)
    elif not verify_password(manufacturer_password, existing_manufacturer["password_hash"]):
        await db.users.update_one(
            {"email": manufacturer_email},
            {"$set": {"password_hash": hash_password(manufacturer_password)}}
        )
    
    Path("/app/memory").mkdir(exist_ok=True)
    credentials_content = f"""# Test Credentials

## Admin
- Email: {admin_email}
- Password: {admin_password}
- Role: admin

## Manufacturer
- Email: {manufacturer_email}
- Password: {manufacturer_password}
- Role: manufacturer

## Auth Endpoints
- POST /api/auth/register
- POST /api/auth/login
- POST /api/auth/logout
- GET /api/auth/me
- POST /api/auth/refresh
"""
    with open("/app/memory/test_credentials.md", "w") as f:
        f.write(credentials_content)

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=[os.environ.get('FRONTEND_URL', 'http://localhost:3000'), os.environ.get('CORS_ORIGINS', '*')],
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()

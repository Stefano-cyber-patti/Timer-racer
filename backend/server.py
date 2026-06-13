from fastapi import FastAPI, APIRouter, HTTPException, Header
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime
import stripe

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ.get('DB_NAME', 'timer_run_db')]

# Stripe configuration
STRIPE_SECRET_KEY = os.environ.get('STRIPE_SECRET_KEY', '')
if STRIPE_SECRET_KEY:
    stripe.api_key = STRIPE_SECRET_KEY

# Create the main app without a prefix
app = FastAPI(title="Timer Run API", version="1.0.0")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# ============== HEALTH CHECK ==============

@api_router.get("/health")
async def health_check():
    """Health check endpoint for deployment verification"""
    try:
        # Check MongoDB connection
        await db.command('ping')
        mongo_status = "connected"
    except Exception as e:
        mongo_status = f"error: {str(e)}"
    
    return {
        "status": "healthy",
        "version": "3.2.0",
        "services": {
            "api": "running",
            "mongodb": mongo_status,
            "stripe": "configured" if STRIPE_SECRET_KEY else "not_configured"
        }
    }

# ============== MODELS ==============

class StatusCheck(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=datetime.utcnow)

class StatusCheckCreate(BaseModel):
    client_name: str

# User model
class User(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    device_id: str
    email: Optional[str] = None
    is_pro: bool = False
    stripe_customer_id: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    last_sync: datetime = Field(default_factory=datetime.utcnow)

class UserCreate(BaseModel):
    device_id: str
    email: Optional[str] = None

# SavedTime model
class LapTime(BaseModel):
    lap: int
    time: int
    formattedTime: str

class SavedTime(BaseModel):
    id: str
    date: int  # timestamp
    time: int
    formattedTime: str
    timerType: str
    category: Optional[str] = None
    note: Optional[str] = None
    voiceNoteUri: Optional[str] = None
    laps: Optional[List[LapTime]] = None

# WorkoutSet model
class TimerItem(BaseModel):
    id: str
    type: str  # 'work' or 'rest'
    duration: int
    label: Optional[str] = None

class WorkoutSet(BaseModel):
    id: str
    name: str
    items: List[TimerItem]
    rounds: int
    createdAt: int

# Sync data model
class SyncData(BaseModel):
    savedTimes: List[SavedTime] = []
    workoutSets: List[WorkoutSet] = []
    settings: Optional[Dict[str, Any]] = None

class SyncRequest(BaseModel):
    device_id: str
    data: SyncData
    timestamp: int

class SyncResponse(BaseModel):
    success: bool
    data: Optional[SyncData] = None
    last_sync: int
    message: Optional[str] = None

# Stripe models
class CreateCheckoutRequest(BaseModel):
    device_id: str
    price_id: str
    success_url: str
    cancel_url: str

class SubscriptionStatus(BaseModel):
    is_pro: bool
    subscription_id: Optional[str] = None
    expires_at: Optional[int] = None

# ============== ROUTES ==============

@api_router.get("/")
async def root():
    return {"message": "Timer Run API v1.0", "status": "running"}

@api_router.get("/health")
async def health_check():
    return {"status": "healthy", "database": "connected"}

# Status check routes (existing)
@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate):
    status_dict = input.model_dump()
    status_obj = StatusCheck(**status_dict)
    _ = await db.status_checks.insert_one(status_obj.model_dump())
    return status_obj

@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks():
    status_checks = await db.status_checks.find().to_list(1000)
    return [StatusCheck(**status_check) for status_check in status_checks]

# ============== USER ROUTES ==============

@api_router.post("/users/register", response_model=User)
async def register_user(input: UserCreate):
    """Register a new user or get existing user by device_id"""
    existing = await db.users.find_one({"device_id": input.device_id})
    if existing:
        return User(**existing)
    
    user = User(device_id=input.device_id, email=input.email)
    await db.users.insert_one(user.model_dump())
    return user

@api_router.get("/users/{device_id}", response_model=User)
async def get_user(device_id: str):
    """Get user by device_id"""
    user = await db.users.find_one({"device_id": device_id})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return User(**user)

# ============== SYNC ROUTES ==============

@api_router.post("/sync", response_model=SyncResponse)
async def sync_data(request: SyncRequest):
    """Sync user data to cloud"""
    try:
        device_id = request.device_id
        
        # Find or create user
        user = await db.users.find_one({"device_id": device_id})
        if not user:
            user = User(device_id=device_id)
            await db.users.insert_one(user.model_dump())
            user = user.model_dump()
        
        # Get existing cloud data
        cloud_data = await db.sync_data.find_one({"device_id": device_id})
        
        if cloud_data:
            cloud_timestamp = cloud_data.get("timestamp", 0)
            
            # Merge data - newer wins
            if request.timestamp >= cloud_timestamp:
                # Client data is newer, update cloud
                await db.sync_data.update_one(
                    {"device_id": device_id},
                    {"$set": {
                        "data": request.data.model_dump(),
                        "timestamp": request.timestamp,
                        "updated_at": datetime.utcnow()
                    }}
                )
                return SyncResponse(
                    success=True,
                    data=request.data,
                    last_sync=request.timestamp,
                    message="Data synced to cloud"
                )
            else:
                # Cloud data is newer, return it
                return SyncResponse(
                    success=True,
                    data=SyncData(**cloud_data["data"]),
                    last_sync=cloud_timestamp,
                    message="Cloud data is newer"
                )
        else:
            # No cloud data, save new
            await db.sync_data.insert_one({
                "device_id": device_id,
                "data": request.data.model_dump(),
                "timestamp": request.timestamp,
                "created_at": datetime.utcnow(),
                "updated_at": datetime.utcnow()
            })
            return SyncResponse(
                success=True,
                data=request.data,
                last_sync=request.timestamp,
                message="Data saved to cloud"
            )
            
    except Exception as e:
        logger.error(f"Sync error: {str(e)}")
        return SyncResponse(
            success=False,
            last_sync=0,
            message=str(e)
        )

@api_router.get("/sync/{device_id}", response_model=SyncResponse)
async def get_sync_data(device_id: str):
    """Get synced data for a device"""
    cloud_data = await db.sync_data.find_one({"device_id": device_id})
    
    if not cloud_data:
        return SyncResponse(
            success=True,
            data=SyncData(),
            last_sync=0,
            message="No cloud data found"
        )
    
    return SyncResponse(
        success=True,
        data=SyncData(**cloud_data["data"]),
        last_sync=cloud_data.get("timestamp", 0),
        message="Data retrieved from cloud"
    )

# ============== STRIPE ROUTES ==============

@api_router.post("/stripe/create-checkout")
async def create_checkout_session(request: CreateCheckoutRequest):
    """Create a Stripe checkout session for subscription"""
    if not STRIPE_SECRET_KEY:
        raise HTTPException(status_code=500, detail="Stripe not configured")
    
    try:
        # Find or create user
        user = await db.users.find_one({"device_id": request.device_id})
        customer_id = None
        
        if user and user.get("stripe_customer_id"):
            customer_id = user["stripe_customer_id"]
        else:
            # Create Stripe customer
            customer = stripe.Customer.create(
                metadata={"device_id": request.device_id}
            )
            customer_id = customer.id
            
            # Update user with Stripe customer ID
            if user:
                await db.users.update_one(
                    {"device_id": request.device_id},
                    {"$set": {"stripe_customer_id": customer_id}}
                )
            else:
                new_user = User(device_id=request.device_id, stripe_customer_id=customer_id)
                await db.users.insert_one(new_user.model_dump())
        
        # Create checkout session
        session = stripe.checkout.Session.create(
            customer=customer_id,
            payment_method_types=["card"],
            line_items=[{
                "price": request.price_id,
                "quantity": 1,
            }],
            mode="subscription",
            success_url=request.success_url,
            cancel_url=request.cancel_url,
            metadata={"device_id": request.device_id}
        )
        
        return {"checkout_url": session.url, "session_id": session.id}
        
    except stripe.error.StripeError as e:
        logger.error(f"Stripe error: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))

@api_router.get("/stripe/subscription-status/{device_id}", response_model=SubscriptionStatus)
async def get_subscription_status(device_id: str):
    """Check if user has active Pro subscription"""
    user = await db.users.find_one({"device_id": device_id})
    
    if not user:
        return SubscriptionStatus(is_pro=False)
    
    if user.get("is_pro"):
        return SubscriptionStatus(
            is_pro=True,
            subscription_id=user.get("subscription_id"),
            expires_at=user.get("subscription_expires_at")
        )
    
    # Check Stripe if customer exists
    if user.get("stripe_customer_id") and STRIPE_SECRET_KEY:
        try:
            subscriptions = stripe.Subscription.list(
                customer=user["stripe_customer_id"],
                status="active",
                limit=1
            )
            if subscriptions.data:
                sub = subscriptions.data[0]
                # Update user as Pro
                await db.users.update_one(
                    {"device_id": device_id},
                    {"$set": {
                        "is_pro": True,
                        "subscription_id": sub.id,
                        "subscription_expires_at": sub.current_period_end
                    }}
                )
                return SubscriptionStatus(
                    is_pro=True,
                    subscription_id=sub.id,
                    expires_at=sub.current_period_end
                )
        except stripe.error.StripeError as e:
            logger.error(f"Stripe status check error: {str(e)}")
    
    return SubscriptionStatus(is_pro=False)

@api_router.post("/stripe/webhook")
async def stripe_webhook(request: dict):
    """Handle Stripe webhooks"""
    # In production, verify webhook signature
    event_type = request.get("type")
    data = request.get("data", {}).get("object", {})
    
    if event_type == "checkout.session.completed":
        device_id = data.get("metadata", {}).get("device_id")
        if device_id:
            await db.users.update_one(
                {"device_id": device_id},
                {"$set": {"is_pro": True}}
            )
    
    elif event_type == "customer.subscription.deleted":
        customer_id = data.get("customer")
        await db.users.update_one(
            {"stripe_customer_id": customer_id},
            {"$set": {"is_pro": False}}
        )
    
    return {"received": True}

# ============== USER ACCOUNT ROUTES ==============

class DeleteAccountResponse(BaseModel):
    success: bool
    message: str
    deleted_data: Dict[str, int] = {}

@api_router.delete("/user/{device_id}", response_model=DeleteAccountResponse)
async def delete_user_account(device_id: str):
    """
    Delete user account and all associated data.
    Required for GDPR compliance - Right to be forgotten.
    """
    try:
        deleted_counts = {}
        
        # Delete user document
        user_result = await db.users.delete_one({"device_id": device_id})
        deleted_counts["users"] = user_result.deleted_count
        
        # Delete sync data
        sync_result = await db.sync_data.delete_one({"device_id": device_id})
        deleted_counts["sync_data"] = sync_result.deleted_count
        
        # Delete any saved times
        times_result = await db.saved_times.delete_many({"device_id": device_id})
        deleted_counts["saved_times"] = times_result.deleted_count
        
        # Delete workout history
        workouts_result = await db.workouts.delete_many({"device_id": device_id})
        deleted_counts["workouts"] = workouts_result.deleted_count
        
        # Cancel Stripe subscription if exists
        user = await db.users.find_one({"device_id": device_id})
        if user and user.get("stripe_customer_id") and STRIPE_SECRET_KEY:
            try:
                # Cancel all subscriptions
                subscriptions = stripe.Subscription.list(
                    customer=user["stripe_customer_id"],
                    status="active"
                )
                for sub in subscriptions.data:
                    stripe.Subscription.cancel(sub.id)
                    
                # Optionally delete customer from Stripe
                # stripe.Customer.delete(user["stripe_customer_id"])
            except stripe.error.StripeError as e:
                logger.warning(f"Stripe cleanup warning: {str(e)}")
        
        total_deleted = sum(deleted_counts.values())
        
        return DeleteAccountResponse(
            success=True,
            message=f"Account deleted successfully. {total_deleted} records removed.",
            deleted_data=deleted_counts
        )
        
    except Exception as e:
        logger.error(f"Delete account error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to delete account: {str(e)}")

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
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

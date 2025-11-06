"""Authentication endpoints using Supabase"""

import os
from datetime import datetime
from typing import Optional
from fastapi import APIRouter, HTTPException, Header
from pydantic import BaseModel, EmailStr
from supabase import create_client, Client
from dotenv import load_dotenv

load_dotenv()

router = APIRouter()

# Demo mode flag (when Supabase is not configured)
DEMO_MODE = not os.getenv("SUPABASE_URL") or not os.getenv("SUPABASE_KEY")

# Initialize Supabase client only if credentials are available
supabase_client: Optional[Client] = None
if not DEMO_MODE:
    try:
        supabase_client = create_client(
            os.getenv("SUPABASE_URL"),
            os.getenv("SUPABASE_KEY")
        )
    except Exception as e:
        print(f"Failed to initialize Supabase client: {e}")
        DEMO_MODE = True

# Request/Response models
class SignInRequest(BaseModel):
    email: EmailStr

class VerifyRequest(BaseModel):
    email: EmailStr
    code: str

class SignInResponse(BaseModel):
    success: bool
    message: str
    demo: Optional[bool] = None

class VerifyResponse(BaseModel):
    success: bool
    session_id: Optional[str] = None
    user: Optional[dict] = None

@router.post("/signin", response_model=SignInResponse)
async def sign_in(request: SignInRequest):
    """Sign in with email (send OTP)"""
    
    # Demo mode - always succeed
    if DEMO_MODE:
        return SignInResponse(
            success=True,
            message="Demo mode: Use code 123456",
            demo=True
        )
    
    try:
        response = supabase_client.auth.sign_in_with_otp({
            "email": request.email,
        })
        
        if response.error:
            raise HTTPException(status_code=400, detail=response.error.message)
        
        return SignInResponse(
            success=True,
            message="Verification code sent to your email"
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail="Failed to send verification code")

@router.post("/verify", response_model=VerifyResponse)
async def verify_otp(request: VerifyRequest):
    """Verify OTP code"""
    
    # Demo mode - accept code 123456
    if DEMO_MODE:
        if request.code == "123456":
            return VerifyResponse(
                success=True,
                session_id=f"demo-session-{int(datetime.now().timestamp())}",
                user={
                    "email": request.email,
                    "authenticated": True,
                    "demo": True
                }
            )
        else:
            raise HTTPException(
                status_code=400, 
                detail="Invalid code. Use 123456 for demo."
            )
    
    try:
        response = supabase_client.auth.verify_otp({
            "email": request.email,
            "token": request.code,
            "type": "email"
        })
        
        if response.error:
            raise HTTPException(status_code=400, detail=response.error.message)
        
        return VerifyResponse(
            success=True,
            session_id=response.session.access_token if response.session else None,
            user={
                "email": response.user.email if response.user else None,
                "authenticated": True
            }
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail="Failed to verify code")

@router.post("/signout")
async def sign_out():
    """Sign out user"""
    
    # In demo mode, just return success
    if DEMO_MODE:
        return {"success": True}
    
    try:
        response = supabase_client.auth.sign_out()
        
        if response.error:
            raise HTTPException(status_code=400, detail=response.error.message)
        
        return {"success": True}
    except Exception as e:
        raise HTTPException(status_code=500, detail="Failed to sign out")

@router.get("/user")
async def get_current_user(authorization: Optional[str] = Header(None)):
    """Get current authenticated user"""
    
    # Demo mode
    if DEMO_MODE:
        return {
            "user": {
                "email": "demo@example.com",
                "authenticated": True,
                "demo": True
            }
        }
    
    if not authorization:
        raise HTTPException(status_code=401, detail="No authorization header")
    
    try:
        token = authorization.replace("Bearer ", "")
        response = supabase_client.auth.get_user(token)
        
        if response.error or not response.user:
            raise HTTPException(status_code=401, detail="Invalid session")
        
        return {
            "user": {
                "email": response.user.email,
                "authenticated": True
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail="Failed to get user")

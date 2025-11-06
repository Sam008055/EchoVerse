"""Health check endpoints"""

from datetime import datetime
from fastapi import APIRouter, Response

router = APIRouter()

@router.get("/")
async def health_check():
    """Health check endpoint to verify service status"""
    return {
        "status": "healthy",
        "timestamp": datetime.utcnow().isoformat(),
        "service": "EchoVerse TTS Backend (Python)",
        "version": "2.0.0"
    }

@router.get("/ready")
async def readiness_check():
    """Readiness check for deployment"""
    return {
        "ready": True,
        "timestamp": datetime.utcnow().isoformat()
    }

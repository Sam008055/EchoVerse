"""
EchoVerse TTS Backend API - Python/FastAPI Version
High-performance text-to-speech API with multiple providers
"""

import os
import json
import uuid
import asyncio
from pathlib import Path
from typing import Optional, Dict, Any
from datetime import datetime

from fastapi import FastAPI, HTTPException, Form, Request, Header
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse, StreamingResponse
from pydantic import BaseModel
import uvicorn
from dotenv import load_dotenv

# Import routers
from routers import auth, tts, health

# Load environment variables
load_dotenv()

# Create FastAPI app
app = FastAPI(
    title="EchoVerse TTS Backend",
    description="AI-Powered Text-to-Speech Platform",
    version="2.0.0"
)

# CORS Configuration
origins = [
    "http://localhost:3000",
    "http://localhost:3001",
    "http://localhost:5173",
    "http://localhost:5174",
    os.getenv("FRONTEND_URL", "")
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin for origin in origins if origin],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Create necessary directories
def create_directories():
    """Create required directories for the application"""
    directories = ['temp', 'audio_cache']
    for directory in directories:
        Path(directory).mkdir(exist_ok=True)

# Include routers
app.include_router(health.router, prefix="/api/health", tags=["Health"])
app.include_router(auth.router, prefix="/api/auth", tags=["Authentication"])
app.include_router(tts.router, prefix="/api", tags=["TTS"])

# Startup event
@app.on_event("startup")
async def startup_event():
    """Initialize application on startup"""
    create_directories()
    print("""
╔═══════════════════════════════════════════════════╗
║                                                   ║
║     🎙️  EchoVerse TTS Backend Server             ║
║         (Python/FastAPI Edition)                 ║
║                                                   ║
║     Server running on: http://localhost:8000     ║
║                                                   ║
║     API Docs: http://localhost:8000/docs         ║
║                                                   ║
║     Endpoints:                                    ║
║     • Health: GET  /api/health                   ║
║     • Auth:   POST /api/auth/signin              ║
║     • TTS:    POST /api/generate                 ║
║                                                   ║
╚═══════════════════════════════════════════════════╝
    """)

# Global exception handler
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    """Handle all uncaught exceptions"""
    return JSONResponse(
        status_code=500,
        content={
            "success": False,
            "error": "Something went wrong!",
            "message": str(exc) if os.getenv("ENV") == "development" else None
        }
    )

if __name__ == "__main__":
    # Run with uvicorn when executed directly
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=int(os.getenv("PORT", 8000)),
        reload=os.getenv("ENV") == "development"
    )

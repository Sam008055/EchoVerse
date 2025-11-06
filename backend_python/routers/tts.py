"""Text-to-Speech endpoints with multiple providers"""

import os
import uuid
import io
from pathlib import Path
from typing import Optional, Dict, Any, List
from fastapi import APIRouter, HTTPException, Form, File, UploadFile
from fastapi.responses import StreamingResponse, JSONResponse
from pydantic import BaseModel

# Import TTS services
from services.gtts_service import GTTSService
from services.elevenlabs_service import ElevenLabsService
from services.openai_service import OpenAIService
from services.webspeech_service import WebSpeechService
from services.ibm_watson_service import IBMWatsonTTSService
from services.watsonx_service import WatsonxService
from services.granite_huggingface_service import GraniteHuggingFaceService
from services.pdf_service import PDFService

router = APIRouter()

# Initialize TTS services
tts_services = {
    "gTTS": GTTSService(),
    "ElevenLabs": ElevenLabsService(),
    "OpenAI": OpenAIService(),
    "WebSpeech": WebSpeechService(),
    "IBMWatson": IBMWatsonTTSService()
}

# Initialize tone adaptation services
watsonx_service = WatsonxService()
granite_service = GraniteHuggingFaceService()

# Initialize PDF service
pdf_service = PDFService()

# Voice mappings for providers
PROVIDER_VOICES = {
    "gTTS": {
        "en-US": "English (US)",
        "en-GB": "English (UK)",
        "es": "Spanish",
        "fr": "French",
        "de": "German",
        "it": "Italian",
        "pt": "Portuguese",
        "hi": "Hindi",
        "ja": "Japanese",
        "ko": "Korean",
        "zh": "Chinese"
    },
    "WebSpeech": {
        "default": "System Default",
        "female": "Female Voice",
        "male": "Male Voice"
    },
    "IBMWatson": {
        "Allison": "Allison (US Female)",
        "Lisa": "Lisa (US Female)",
        "Michael": "Michael (US Male)",
        "Emma": "Emma (US Female, Expressive)",
        "Matthew": "Matthew (US Male, Expressive)",
        "Charlotte": "Charlotte (UK Female)",
        "James": "James (UK Male)",
        "Kate": "Kate (UK Female)",
        "Oliver": "Oliver (AU Male)",
        "Olivia": "Olivia (AU Female)"
    },
    "ElevenLabs": {
        "Rachel": "21m00Tcm4TlvDq8ikWAM",
        "Drew": "29vD33N1CtxCmqQRPOHJ",
        "Clyde": "2EiwWnXFnvU5JabPnv8n",
        "Paul": "5Q0t7uMcjvnagumLfvZi",
        "Domi": "AZnzlk1XvdvUeBnXmlld",
        "Dave": "CYw3kZ02Hs0563khs1Fj",
        "Bella": "EXAVITQu4vr4xnSDxMaL",
        "Antoni": "ErXwobaYiN019PkySvjV",
        "Thomas": "GBv7mTt0atIp3Br8iCZE"
    },
    "OpenAI": {
        "alloy": "alloy",
        "echo": "echo",
        "fable": "fable",
        "onyx": "onyx",
        "nova": "nova",
        "shimmer": "shimmer"
    }
}

# Model mappings for providers
PROVIDER_MODELS = {
    "gTTS": {
        "Standard": {
            "id": "standard",
            "description": "Google Text-to-Speech standard quality"
        }
    },
    "WebSpeech": {
        "Browser TTS": {
            "id": "browser",
            "description": "Browser-based text-to-speech (free)"
        }
    },
    "IBMWatson": {
        "Neural": {
            "id": "neural",
            "description": "IBM Watson Neural voices with natural intonation"
        },
        "Expressive": {
            "id": "expressive",
            "description": "IBM Watson Expressive voices with emotion support"
        }
    },
    "ElevenLabs": {
        "Eleven Multilingual v2": {
            "id": "eleven_multilingual_v2",
            "description": "Most stable model for all languages"
        },
        "Eleven Turbo v2.5": {
            "id": "eleven_turbo_v2_5",
            "description": "Fastest model with great quality"
        },
        "Eleven Monolingual v1": {
            "id": "eleven_monolingual_v1",
            "description": "English only, highest quality"
        }
    },
    "OpenAI": {
        "TTS-1": {
            "id": "tts-1",
            "description": "Standard quality, fast"
        },
        "TTS-1-HD": {
            "id": "tts-1-hd",
            "description": "High definition quality"
        }
    },
    "Google Cloud": {
        "WaveNet": {
            "id": "wavenet",
            "description": "Premium neural voices"
        },
        "Standard": {
            "id": "standard",
            "description": "Basic text-to-speech"
        }
    },
    "Azure": {
        "Neural": {
            "id": "neural",
            "description": "Neural TTS voices"
        },
        "Standard": {
            "id": "standard",
            "description": "Standard TTS voices"
        }
    }
}

class GenerateRequest(BaseModel):
    text: str
    provider: str = "gTTS"
    model: str = "standard"
    voice: str = "en-US"
    stability: Optional[float] = None
    similarity_boost: Optional[float] = None
    style: Optional[str] = None
    speaker_boost: Optional[bool] = None

class ToneAdaptRequest(BaseModel):
    text: str
    tone: str = "neutral"

@router.get("/providers")
async def get_providers():
    """Get available TTS providers"""
    providers = [
        "WebSpeech",    # Free, browser-based
        "gTTS",         # Free, server-based
        "IBMWatson",    # Premium IBM Watson Text-to-Speech
        "ElevenLabs",   # Premium (API key can be added later)
        "OpenAI",       # Premium (API key can be added later)
        "Google Cloud", # Premium (API key can be added later)
        "Azure"         # Premium (API key can be added later)
    ]
    return {"providers": providers}

@router.get("/models/{provider}")
async def get_models(provider: str):
    """Get available models for a provider"""
    models = PROVIDER_MODELS.get(provider, {})
    return {"models": models}

@router.get("/voices/{provider}/{model}")
async def get_voices(provider: str, model: str):
    """Get available voices for a provider and model"""
    voices = PROVIDER_VOICES.get(provider, {})
    return {"voices": voices}

@router.post("/generate")
async def generate_speech(
    text: str = Form(...),
    provider: str = Form("gTTS"),
    model: str = Form("standard"),
    voice: str = Form("en-US"),
    stability: Optional[float] = Form(None),
    similarity_boost: Optional[float] = Form(None),
    style: Optional[str] = Form(None),
    speaker_boost: Optional[bool] = Form(None)
):
    """Generate speech from text"""
    
    if not text:
        raise HTTPException(status_code=400, detail="Text is required")
    
    # For WebSpeech, return instructions for client-side generation
    if provider == "WebSpeech":
        return JSONResponse({
            "success": True,
            "type": "client-side",
            "instructions": {
                "text": text,
                "voice": voice,
                "rate": 1.0,
                "pitch": 1.0
            }
        })
    
    # Check if premium provider needs API key
    premium_providers = ["ElevenLabs", "OpenAI", "Google Cloud", "Azure", "IBMWatson"]
    if provider in premium_providers:
        has_api_key = (
            (provider == "ElevenLabs" and os.getenv("ELEVENLABS_API_KEY")) or
            (provider == "OpenAI" and os.getenv("OPENAI_API_KEY")) or
            (provider == "Google Cloud" and os.getenv("GOOGLE_APPLICATION_CREDENTIALS")) or
            (provider == "Azure" and os.getenv("AZURE_SPEECH_KEY")) or
            (provider == "IBMWatson" and os.getenv("IBM_TTS_API_KEY"))
        )
        
        if not has_api_key:
            raise HTTPException(
                status_code=400,
                detail=f"{provider} requires an API key. Please add it to your .env file."
            )
    
    service = tts_services.get(provider)
    if not service:
        raise HTTPException(status_code=400, detail=f"Provider {provider} not available")
    
    try:
        # Generate audio
        audio_buffer = await service.generate(
            text=text,
            model=model,
            voice=voice,
            stability=stability,
            similarity_boost=similarity_boost,
            style=style,
            speaker_boost=speaker_boost
        )
        
        if not audio_buffer:
            raise HTTPException(status_code=500, detail="Failed to generate audio")
        
        # Save audio to cache
        filename = f"{uuid.uuid4()}.mp3"
        filepath = Path("audio_cache") / filename
        filepath.write_bytes(audio_buffer)
        
        # Return audio as streaming response
        return StreamingResponse(
            io.BytesIO(audio_buffer),
            media_type="audio/mpeg",
            headers={
                "Content-Disposition": f'attachment; filename="{filename}"'
            }
        )
    
    except Exception as e:
        print(f"TTS Generation error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/adapt-tone")
async def adapt_tone(request: ToneAdaptRequest):
    """Adapt text tone using AI"""
    
    if not request.text:
        raise HTTPException(status_code=400, detail="Text is required")
    
    if request.tone not in ["neutral", "suspenseful", "inspiring"]:
        raise HTTPException(
            status_code=400,
            detail="Invalid tone. Must be one of: neutral, suspenseful, inspiring"
        )
    
    try:
        # Use IBM Granite via Hugging Face for tone adaptation
        result = await granite_service.rewrite_with_tone(request.text, request.tone)
        
        return {
            "success": True,
            **result
        }
    
    except Exception as e:
        print(f"Tone adaptation error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/check-ibm-services")
async def check_ibm_services():
    """Check IBM service connections"""
    try:
        watsonx_status = await watsonx_service.check_connection()
        watsontts_status = await tts_services["IBMWatson"].check_connection()
        granite_status = await granite_service.check_connection()
        
        return {
            "success": True,
            "services": {
                "watsonx": watsonx_status,
                "watsonTTS": watsontts_status,
                "granite": granite_status
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/history")
async def get_history():
    """Get generation history (placeholder)"""
    return {
        "history": [],
        "message": "History tracking coming soon"
    }

@router.get("/stats")
async def get_stats():
    """Get usage statistics (placeholder)"""
    return {
        "totalGenerated": 0,
        "charactersProcessed": 0,
        "message": "Stats tracking coming soon"
    }

# PDF Processing Endpoints

@router.post("/pdf/extract")
async def extract_pdf_text(
    file: UploadFile = File(...),
    start_page: Optional[int] = Form(None),
    end_page: Optional[int] = Form(None)
):
    """
    Extract text from a PDF file
    
    Args:
        file: PDF file to extract text from
        start_page: Optional starting page (1-indexed)
        end_page: Optional ending page
    
    Returns:
        Extracted text and metadata
    """
    if not file.filename.lower().endswith('.pdf'):
        raise HTTPException(status_code=400, detail="File must be a PDF")
    
    # Read PDF file
    pdf_bytes = await file.read()
    
    # Check file size (max 10MB)
    if len(pdf_bytes) > 10 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="PDF file too large (max 10MB)")
    
    try:
        # Extract text based on page range
        if start_page is not None or end_page is not None:
            result = await pdf_service.extract_pages(
                pdf_bytes, 
                start_page or 1, 
                end_page
            )
        else:
            result = await pdf_service.extract_text_from_pdf(pdf_bytes)
        
        if not result["success"]:
            raise HTTPException(status_code=400, detail=result.get("error", "Failed to extract text"))
        
        return result
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/pdf/to-audio")
async def pdf_to_audio(
    file: UploadFile = File(...),
    provider: str = Form("gTTS"),
    voice: str = Form("en-US"),
    tone: Optional[str] = Form(None),
    start_page: Optional[int] = Form(None),
    end_page: Optional[int] = Form(None),
    chunk_number: Optional[int] = Form(None)
):
    """
    Convert PDF to audio (audiobook)
    
    Args:
        file: PDF file to convert
        provider: TTS provider to use
        voice: Voice to use
        tone: Optional tone adaptation (neutral, suspenseful, inspiring)
        start_page: Optional starting page
        end_page: Optional ending page
        chunk_number: Optional specific chunk to convert
    
    Returns:
        Audio file or chunk information
    """
    if not file.filename.lower().endswith('.pdf'):
        raise HTTPException(status_code=400, detail="File must be a PDF")
    
    # Read PDF file
    pdf_bytes = await file.read()
    
    # Check file size (max 10MB)
    if len(pdf_bytes) > 10 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="PDF file too large (max 10MB)")
    
    try:
        # Extract text
        if start_page is not None or end_page is not None:
            result = await pdf_service.extract_pages(
                pdf_bytes, 
                start_page or 1, 
                end_page
            )
            text = result.get("text", "")
        else:
            result = await pdf_service.extract_text_from_pdf(pdf_bytes)
            
            # If chunk number is specified, get specific chunk
            if chunk_number is not None and "chunks" in result:
                chunks = result["chunks"]
                if chunk_number < 1 or chunk_number > len(chunks):
                    raise HTTPException(
                        status_code=400, 
                        detail=f"Invalid chunk number. PDF has {len(chunks)} chunks"
                    )
                text = chunks[chunk_number - 1]["text"]
            else:
                text = result.get("full_text", "")
        
        if not text:
            raise HTTPException(status_code=400, detail="No text found in PDF")
        
        # Apply tone adaptation if requested
        if tone and tone in ["neutral", "suspenseful", "inspiring"]:
            tone_result = await granite_service.rewrite_with_tone(text, tone)
            text = tone_result.get("rewritten", text)
        
        # For WebSpeech, return instructions
        if provider == "WebSpeech":
            return JSONResponse({
                "success": True,
                "type": "client-side",
                "instructions": {
                    "text": text,
                    "voice": voice,
                    "rate": 1.0,
                    "pitch": 1.0
                },
                "metadata": result.get("metadata", {}),
                "chunk_info": {
                    "chunk_number": chunk_number,
                    "total_chunks": len(result.get("chunks", []))
                } if chunk_number else None
            })
        
        # Generate audio using selected provider
        service = tts_services.get(provider)
        if not service:
            raise HTTPException(status_code=400, detail=f"Provider {provider} not available")
        
        # Generate audio
        audio_buffer = await service.generate(text=text, voice=voice)
        
        if not audio_buffer:
            raise HTTPException(status_code=500, detail="Failed to generate audio")
        
        # Save audio to cache
        filename = f"pdf_audio_{uuid.uuid4()}.mp3"
        filepath = Path("audio_cache") / filename
        filepath.write_bytes(audio_buffer)
        
        # Return audio as streaming response
        return StreamingResponse(
            io.BytesIO(audio_buffer),
            media_type="audio/mpeg",
            headers={
                "Content-Disposition": f'attachment; filename="{filename}"',
                "X-PDF-Title": result.get("metadata", {}).get("title", "Unknown"),
                "X-Chunk-Number": str(chunk_number) if chunk_number else "",
                "X-Total-Chunks": str(len(result.get("chunks", [])))
            }
        )
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/pdf/chunks")
async def get_pdf_chunks(file: UploadFile = File(...)):
    """
    Get PDF text divided into chunks for sequential audio generation
    
    Args:
        file: PDF file to process
    
    Returns:
        List of text chunks with metadata
    """
    if not file.filename.lower().endswith('.pdf'):
        raise HTTPException(status_code=400, detail="File must be a PDF")
    
    # Read PDF file
    pdf_bytes = await file.read()
    
    # Check file size (max 10MB)
    if len(pdf_bytes) > 10 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="PDF file too large (max 10MB)")
    
    try:
        result = await pdf_service.extract_text_from_pdf(pdf_bytes)
        
        if not result["success"]:
            raise HTTPException(status_code=400, detail=result.get("error", "Failed to extract text"))
        
        return {
            "success": True,
            "metadata": result.get("metadata", {}),
            "chunks": result.get("chunks", []),
            "total_pages": result.get("metadata", {}).get("pages", 0),
            "total_characters": result.get("total_characters", 0),
            "estimated_total_duration": result.get("estimated_audio_duration", "Unknown")
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

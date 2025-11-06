"""ElevenLabs Text-to-Speech Service"""

import os
from typing import Optional, Dict, Any

# httpx is included with supabase so it should be available
try:
    import httpx
    HTTPX_AVAILABLE = True
except ImportError:
    HTTPX_AVAILABLE = False

class ElevenLabsService:
    """ElevenLabs TTS service implementation"""
    
    def __init__(self):
        self.api_key = os.getenv("ELEVENLABS_API_KEY")
        self.base_url = "https://api.elevenlabs.io/v1"
    
    async def generate(
        self,
        text: str,
        voice: str = "Rachel",
        model: str = "eleven_multilingual_v2",
        stability: Optional[float] = None,
        similarity_boost: Optional[float] = None,
        style: Optional[str] = None,
        speaker_boost: Optional[bool] = None,
        **kwargs
    ) -> bytes:
        """
        Generate speech using ElevenLabs API
        
        Args:
            text: Text to convert to speech
            voice: Voice ID
            model: Model ID
            stability: Voice stability (0.0 to 1.0)
            similarity_boost: Voice similarity boost (0.0 to 1.0)
            style: Voice style
            speaker_boost: Enable speaker boost
        
        Returns:
            Audio data as bytes
        """
        if not self.api_key:
            raise Exception("ElevenLabs API key not configured")
        
        # Map voice names to IDs
        voice_ids = {
            "Rachel": "21m00Tcm4TlvDq8ikWAM",
            "Drew": "29vD33N1CtxCmqQRPOHJ",
            "Clyde": "2EiwWnXFnvU5JabPnv8n",
            "Paul": "5Q0t7uMcjvnagumLfvZi",
            "Domi": "AZnzlk1XvdvUeBnXmlld",
            "Dave": "CYw3kZ02Hs0563khs1Fj",
            "Bella": "EXAVITQu4vr4xnSDxMaL",
            "Antoni": "ErXwobaYiN019PkySvjV",
            "Thomas": "GBv7mTt0atIp3Br8iCZE"
        }
        
        voice_id = voice_ids.get(voice, voice)
        
        # Build request payload
        payload = {
            "text": text,
            "model_id": model,
            "voice_settings": {
                "stability": stability or 0.5,
                "similarity_boost": similarity_boost or 0.75
            }
        }
        
        if style:
            payload["voice_settings"]["style"] = style
        if speaker_boost is not None:
            payload["voice_settings"]["use_speaker_boost"] = speaker_boost
        
        try:
            async with httpx.AsyncClient() as client:
                response = await client.post(
                    f"{self.base_url}/text-to-speech/{voice_id}",
                    json=payload,
                    headers={
                        "xi-api-key": self.api_key,
                        "Content-Type": "application/json"
                    }
                )
                
                if response.status_code == 200:
                    return response.content
                else:
                    raise Exception(f"ElevenLabs API error: {response.text}")
        
        except Exception as e:
            print(f"ElevenLabs generation error: {e}")
            raise Exception(f"Failed to generate speech: {str(e)}")
    
    async def check_connection(self) -> Dict[str, Any]:
        """Check ElevenLabs API connection"""
        if not self.api_key:
            return {
                "connected": False,
                "status": "API key not configured"
            }
        
        try:
            async with httpx.AsyncClient() as client:
                response = await client.get(
                    f"{self.base_url}/user",
                    headers={"xi-api-key": self.api_key}
                )
                
                if response.status_code == 200:
                    return {
                        "connected": True,
                        "status": "Connected to ElevenLabs API"
                    }
                else:
                    return {
                        "connected": False,
                        "status": f"API error: {response.status_code}"
                    }
        except Exception as e:
            return {
                "connected": False,
                "status": f"Connection error: {str(e)}"
            }

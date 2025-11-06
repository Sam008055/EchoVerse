"""OpenAI Text-to-Speech Service"""

import os
from typing import Optional, Dict, Any

# httpx is included with supabase so it should be available
try:
    import httpx
    HTTPX_AVAILABLE = True
except ImportError:
    HTTPX_AVAILABLE = False

class OpenAIService:
    """OpenAI TTS service implementation"""
    
    def __init__(self):
        self.api_key = os.getenv("OPENAI_API_KEY")
        self.base_url = "https://api.openai.com/v1"
    
    async def generate(
        self,
        text: str,
        voice: str = "alloy",
        model: str = "tts-1",
        **kwargs
    ) -> bytes:
        """
        Generate speech using OpenAI TTS API
        
        Args:
            text: Text to convert to speech
            voice: Voice to use (alloy, echo, fable, onyx, nova, shimmer)
            model: Model to use (tts-1, tts-1-hd)
        
        Returns:
            Audio data as bytes
        """
        if not HTTPX_AVAILABLE:
            raise Exception("httpx library not available")
        if not self.api_key:
            raise Exception("OpenAI API key not configured")
        
        try:
            async with httpx.AsyncClient() as client:
                response = await client.post(
                    f"{self.base_url}/audio/speech",
                    json={
                        "model": model,
                        "input": text,
                        "voice": voice,
                        "response_format": "mp3"
                    },
                    headers={
                        "Authorization": f"Bearer {self.api_key}",
                        "Content-Type": "application/json"
                    }
                )
                
                if response.status_code == 200:
                    return response.content
                else:
                    raise Exception(f"OpenAI API error: {response.text}")
        
        except Exception as e:
            print(f"OpenAI generation error: {e}")
            raise Exception(f"Failed to generate speech: {str(e)}")
    
    async def check_connection(self) -> Dict[str, Any]:
        """Check OpenAI API connection"""
        if not self.api_key:
            return {
                "connected": False,
                "status": "API key not configured"
            }
        
        try:
            async with httpx.AsyncClient() as client:
                response = await client.get(
                    f"{self.base_url}/models",
                    headers={"Authorization": f"Bearer {self.api_key}"}
                )
                
                if response.status_code == 200:
                    return {
                        "connected": True,
                        "status": "Connected to OpenAI API"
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

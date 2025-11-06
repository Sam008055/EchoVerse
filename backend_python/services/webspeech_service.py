"""Web Speech API Service (Client-side)"""

from typing import Dict, Any

class WebSpeechService:
    """Web Speech API service (client-side implementation)"""
    
    async def generate(self, **kwargs) -> bytes:
        """
        WebSpeech is handled client-side, so this returns empty
        The actual implementation is in the frontend
        """
        # This service doesn't generate audio server-side
        # It returns instructions for client-side generation
        return b""
    
    async def check_connection(self) -> Dict[str, Any]:
        """Check if WebSpeech is available"""
        return {
            "connected": True,
            "status": "WebSpeech is client-side (browser-based)"
        }

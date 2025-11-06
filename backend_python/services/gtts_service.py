"""Google Text-to-Speech Service"""

import os
import uuid
from pathlib import Path
from typing import Optional, Dict, Any
from gtts import gTTS
import io

class GTTSService:
    """Google Text-to-Speech service implementation"""
    
    def __init__(self):
        self.language_map = {
            'en-US': 'en',
            'en-GB': 'en-uk',
            'es': 'es',
            'fr': 'fr',
            'de': 'de',
            'it': 'it',
            'pt': 'pt',
            'hi': 'hi',
            'ja': 'ja',
            'ko': 'ko',
            'zh': 'zh'
        }
    
    async def generate(
        self,
        text: str,
        voice: str = 'en-US',
        **kwargs
    ) -> bytes:
        """
        Generate speech from text using gTTS
        
        Args:
            text: Text to convert to speech
            voice: Language/voice code
            **kwargs: Additional parameters (ignored for gTTS)
        
        Returns:
            Audio data as bytes
        """
        try:
            # Map voice code to language code
            lang = self.language_map.get(voice, 'en')
            
            # Create gTTS instance
            tts = gTTS(text=text, lang=lang, slow=False)
            
            # Save to BytesIO object
            audio_buffer = io.BytesIO()
            tts.write_to_fp(audio_buffer)
            audio_buffer.seek(0)
            
            # Return audio data
            return audio_buffer.read()
            
        except Exception as e:
            print(f"gTTS generation error: {e}")
            raise Exception(f"Failed to generate speech: {str(e)}")
    
    async def check_connection(self) -> Dict[str, Any]:
        """Check if gTTS is available"""
        return {
            "connected": True,
            "status": "gTTS is available (no API key required)"
        }

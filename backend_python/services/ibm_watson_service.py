"""IBM Watson Text-to-Speech Service"""

import os
from typing import Optional, Dict, Any

# Try to import IBM Watson, but make it optional
try:
    from ibm_watson import TextToSpeechV1
    from ibm_cloud_sdk_core.authenticators import IAMAuthenticator
    IBM_WATSON_AVAILABLE = True
except ImportError:
    IBM_WATSON_AVAILABLE = False
    TextToSpeechV1 = None
    IAMAuthenticator = None

class IBMWatsonTTSService:
    """IBM Watson TTS service implementation"""
    
    def __init__(self):
        self.api_key = os.getenv("IBM_TTS_API_KEY")
        self.service_url = os.getenv("IBM_TTS_URL")
        self.tts = None
        
        if self.api_key and self.service_url and IBM_WATSON_AVAILABLE:
            try:
                authenticator = IAMAuthenticator(self.api_key)
                self.tts = TextToSpeechV1(authenticator=authenticator)
                self.tts.set_service_url(self.service_url)
            except Exception as e:
                print(f"Failed to initialize IBM Watson TTS: {e}")
        
        # Voice mappings
        self.voice_map = {
            "Allison": "en-US_AllisonV3Voice",
            "Lisa": "en-US_LisaV3Voice",
            "Michael": "en-US_MichaelV3Voice",
            "Emma": "en-US_EmmaExpressive",
            "Matthew": "en-US_MatthewExpressive",
            "Charlotte": "en-GB_CharlotteV3Voice",
            "James": "en-GB_JamesV3Voice",
            "Kate": "en-GB_KateV3Voice",
            "Oliver": "en-AU_OliverVoice",
            "Olivia": "en-AU_OliviaVoice"
        }
    
    async def generate(
        self,
        text: str,
        voice: str = "Allison",
        model: str = "neural",
        **kwargs
    ) -> bytes:
        """
        Generate speech using IBM Watson TTS
        
        Args:
            text: Text to convert to speech
            voice: Voice name
            model: Model type (neural or expressive)
        
        Returns:
            Audio data as bytes
        """
        if not IBM_WATSON_AVAILABLE:
            raise Exception("IBM Watson library not installed. Run: pip install ibm-watson")
        if not self.tts:
            raise Exception("IBM Watson TTS not configured")
        
        try:
            # Map voice name to IBM voice ID
            voice_id = self.voice_map.get(voice, "en-US_AllisonV3Voice")
            
            # Generate audio
            response = self.tts.synthesize(
                text,
                voice=voice_id,
                accept='audio/mp3'
            ).get_result()
            
            # Return audio content
            return response.content
            
        except Exception as e:
            print(f"IBM Watson TTS generation error: {e}")
            raise Exception(f"Failed to generate speech: {str(e)}")
    
    async def check_connection(self) -> Dict[str, Any]:
        """Check IBM Watson TTS connection"""
        if not IBM_WATSON_AVAILABLE:
            return {
                "connected": False,
                "status": "IBM Watson library not installed"
            }
        
        if not self.api_key or not self.service_url:
            return {
                "connected": False,
                "status": "API key or URL not configured"
            }
        
        if not self.tts:
            return {
                "connected": False,
                "status": "Failed to initialize IBM Watson TTS client"
            }
        
        try:
            # Try to list available voices
            voices = self.tts.list_voices().get_result()
            return {
                "connected": True,
                "status": f"Connected to IBM Watson TTS ({len(voices.get('voices', []))} voices available)"
            }
        except Exception as e:
            return {
                "connected": False,
                "status": f"Connection error: {str(e)}"
            }

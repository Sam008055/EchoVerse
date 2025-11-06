"""IBM WatsonX AI Service for tone adaptation"""

import os
from typing import Dict, Any
import httpx

class WatsonxService:
    """IBM WatsonX service for AI text processing"""
    
    def __init__(self):
        self.api_key = os.getenv("IBM_WATSONX_API_KEY")
        self.project_id = os.getenv("IBM_WATSONX_PROJECT_ID")
        self.url = os.getenv("IBM_WATSONX_URL", "https://us-south.ml.cloud.ibm.com")
        self.access_token = None
    
    async def get_access_token(self) -> str:
        """Get IBM Cloud access token"""
        if not self.api_key:
            raise Exception("IBM WatsonX API key not configured")
        
        try:
            async with httpx.AsyncClient() as client:
                response = await client.post(
                    "https://iam.cloud.ibm.com/identity/token",
                    data={
                        "grant_type": "urn:ibm:params:oauth:grant-type:apikey",
                        "apikey": self.api_key
                    },
                    headers={"Content-Type": "application/x-www-form-urlencoded"}
                )
                
                if response.status_code == 200:
                    return response.json()["access_token"]
                else:
                    raise Exception(f"Failed to get access token: {response.text}")
        except Exception as e:
            raise Exception(f"Authentication error: {str(e)}")
    
    async def rewrite_with_tone(self, text: str, tone: str) -> Dict[str, Any]:
        """
        Rewrite text with specified tone using WatsonX
        
        Args:
            text: Original text
            tone: Target tone (neutral, suspenseful, inspiring)
        
        Returns:
            Dictionary with original and rewritten text
        """
        if not self.api_key or not self.project_id:
            # Fallback to simple transformation if not configured
            return self.fallback_rewrite(text, tone)
        
        try:
            # Get access token
            if not self.access_token:
                self.access_token = await self.get_access_token()
            
            # Prepare prompt
            prompts = {
                "neutral": f"Rewrite the following text in a neutral, clear tone: {text}",
                "suspenseful": f"Rewrite the following text to create suspense and tension: {text}",
                "inspiring": f"Rewrite the following text to be inspiring and motivational: {text}"
            }
            
            prompt = prompts.get(tone, prompts["neutral"])
            
            # Call WatsonX API
            async with httpx.AsyncClient() as client:
                response = await client.post(
                    f"{self.url}/ml/v1-beta/generation/text",
                    json={
                        "model_id": "ibm/granite-13b-instruct-v2",
                        "input": prompt,
                        "parameters": {
                            "max_new_tokens": 500,
                            "temperature": 0.7,
                            "top_p": 0.95
                        },
                        "project_id": self.project_id
                    },
                    headers={
                        "Authorization": f"Bearer {self.access_token}",
                        "Content-Type": "application/json"
                    }
                )
                
                if response.status_code == 200:
                    result = response.json()
                    rewritten_text = result.get("results", [{}])[0].get("generated_text", text)
                    
                    return {
                        "original": text,
                        "rewritten": rewritten_text,
                        "tone": tone,
                        "model": "IBM WatsonX Granite",
                        "provider": "WatsonX"
                    }
                else:
                    print(f"WatsonX API error: {response.text}")
                    return self.fallback_rewrite(text, tone)
        
        except Exception as e:
            print(f"WatsonX rewrite error: {e}")
            return self.fallback_rewrite(text, tone)
    
    def fallback_rewrite(self, text: str, tone: str) -> Dict[str, Any]:
        """Simple fallback rewriting when API is not available"""
        transformations = {
            "neutral": lambda t: t,
            "suspenseful": lambda t: f"In the shadows of uncertainty... {t} The tension builds...",
            "inspiring": lambda t: f"With great determination and hope, {t} The future is bright!"
        }
        
        rewritten = transformations.get(tone, transformations["neutral"])(text)
        
        return {
            "original": text,
            "rewritten": rewritten,
            "tone": tone,
            "model": "Fallback Transformer",
            "provider": "Local"
        }
    
    async def check_connection(self) -> Dict[str, Any]:
        """Check WatsonX connection"""
        if not self.api_key or not self.project_id:
            return {
                "connected": False,
                "status": "API key or project ID not configured"
            }
        
        try:
            # Try to get access token
            await self.get_access_token()
            return {
                "connected": True,
                "status": "Connected to IBM WatsonX"
            }
        except Exception as e:
            return {
                "connected": False,
                "status": f"Connection error: {str(e)}"
            }

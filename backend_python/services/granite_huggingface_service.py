"""IBM Granite via HuggingFace Service for tone adaptation"""

import os
from typing import Dict, Any

# httpx is included with supabase so it should be available
try:
    import httpx
    HTTPX_AVAILABLE = True
except ImportError:
    HTTPX_AVAILABLE = False

class GraniteHuggingFaceService:
    """IBM Granite model via HuggingFace for text rewriting"""
    
    def __init__(self):
        self.api_key = os.getenv("HUGGINGFACE_API_TOKEN", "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")
        self.api_url = "https://api-inference.huggingface.co/models/ibm-granite/granite-13b-chat-v2"
    
    async def rewrite_with_tone(self, text: str, tone: str) -> Dict[str, Any]:
        """
        Rewrite text with specified tone using IBM Granite via HuggingFace
        
        Args:
            text: Original text
            tone: Target tone (neutral, suspenseful, inspiring)
        
        Returns:
            Dictionary with original and rewritten text
        """
        if not HTTPX_AVAILABLE:
            # If httpx is not available, use fallback
            return self.fallback_rewrite(text, tone)
        
        try:
            # Prepare system prompts for different tones
            system_prompts = {
                "neutral": "You are a professional writer. Rewrite the following text in a clear, neutral, and balanced tone while preserving the original meaning. Keep it concise and professional.",
                "suspenseful": "You are a suspense novelist. Rewrite the following text to create tension, mystery, and anticipation. Use dramatic language, build suspense gradually, and keep the reader on edge.",
                "inspiring": "You are a motivational speaker. Rewrite the following text to be uplifting, energizing, and inspiring. Use positive language, emphasize hope and possibility, and motivate the reader to action."
            }
            
            system_prompt = system_prompts.get(tone, system_prompts["neutral"])
            
            # Construct the full prompt
            full_prompt = f"{system_prompt}\n\nOriginal text: {text}\n\nRewritten text:"
            
            # Call HuggingFace API
            async with httpx.AsyncClient(timeout=30.0) as client:
                response = await client.post(
                    self.api_url,
                    json={
                        "inputs": full_prompt,
                        "parameters": {
                            "max_new_tokens": 500,
                            "temperature": 0.8 if tone == "inspiring" else 0.7,
                            "top_p": 0.95,
                            "repetition_penalty": 1.1,
                            "do_sample": True
                        }
                    },
                    headers={
                        "Authorization": f"Bearer {self.api_key}",
                        "Content-Type": "application/json"
                    }
                )
                
                if response.status_code == 200:
                    result = response.json()
                    
                    # Extract the generated text
                    if isinstance(result, list) and len(result) > 0:
                        generated = result[0].get("generated_text", "")
                    else:
                        generated = result.get("generated_text", "")
                    
                    # Extract the rewritten text (after "Rewritten text:")
                    if "Rewritten text:" in generated:
                        rewritten = generated.split("Rewritten text:")[-1].strip()
                    else:
                        # If the format is different, use the whole generated text
                        rewritten = generated.replace(full_prompt, "").strip()
                    
                    # Clean up the rewritten text
                    rewritten = rewritten.strip('"').strip("'").strip()
                    
                    # If we didn't get good results, fall back
                    if not rewritten or len(rewritten) < 10:
                        return self.fallback_rewrite(text, tone)
                    
                    return {
                        "original": text,
                        "rewritten": rewritten,
                        "tone": tone,
                        "model": "IBM Granite (via Hugging Face)",
                        "provider": "HuggingFace"
                    }
                elif response.status_code == 503:
                    # Model is loading, use fallback
                    print("Model is loading, using fallback")
                    return self.fallback_rewrite(text, tone)
                else:
                    print(f"HuggingFace API error: {response.status_code} - {response.text}")
                    return self.fallback_rewrite(text, tone)
        
        except Exception as e:
            print(f"Granite HuggingFace rewrite error: {e}")
            return self.fallback_rewrite(text, tone)
    
    def fallback_rewrite(self, text: str, tone: str) -> Dict[str, Any]:
        """Enhanced fallback rewriting when API is not available"""
        
        if tone == "suspenseful":
            # Add suspenseful elements
            rewritten = f"A chill ran down the spine... {text} What would happen next remained shrouded in mystery."
        elif tone == "inspiring":
            # Add inspiring elements
            rewritten = f"With unwavering determination, {text} Together, we can achieve the extraordinary!"
        else:
            # Neutral - just clean up the text
            rewritten = text
        
        return {
            "original": text,
            "rewritten": rewritten,
            "tone": tone,
            "model": "Enhanced Fallback Transformer",
            "provider": "Local (API Unavailable)"
        }
    
    async def check_connection(self) -> Dict[str, Any]:
        """Check HuggingFace API connection"""
        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                response = await client.post(
                    self.api_url,
                    json={
                        "inputs": "Test",
                        "parameters": {"max_new_tokens": 10}
                    },
                    headers={
                        "Authorization": f"Bearer {self.api_key}",
                        "Content-Type": "application/json"
                    }
                )
                
                if response.status_code in [200, 503]:  # 503 means model is loading
                    status = "Connected to HuggingFace (IBM Granite)"
                    if response.status_code == 503:
                        status += " - Model loading"
                    return {
                        "connected": True,
                        "status": status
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

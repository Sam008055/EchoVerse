import fetch from 'node-fetch';
import dotenv from 'dotenv';

dotenv.config();

class ElevenLabsService {
  constructor() {
    this.apiKey = process.env.ELEVENLABS_API_KEY;
    this.baseUrl = 'https://api.elevenlabs.io/v1';
  }

  async generate({ 
    text, 
    model = 'eleven_multilingual_v2', 
    voice = '21m00Tcm4TlvDq8ikWAM',
    stability = 0.5,
    similarity_boost = 0.75,
    style = 0,
    speaker_boost = true
  }) {
    if (!this.apiKey) {
      throw new Error('ElevenLabs API key not configured');
    }

    try {
      const response = await fetch(`${this.baseUrl}/text-to-speech/${voice}`, {
        method: 'POST',
        headers: {
          'Accept': 'audio/mpeg',
          'Content-Type': 'application/json',
          'xi-api-key': this.apiKey
        },
        body: JSON.stringify({
          text,
          model_id: model,
          voice_settings: {
            stability,
            similarity_boost,
            style,
            use_speaker_boost: speaker_boost
          }
        })
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(`ElevenLabs API error: ${error}`);
      }

      const buffer = await response.buffer();
      return buffer;
    } catch (error) {
      console.error('ElevenLabs generation error:', error);
      throw error;
    }
  }
}

export default ElevenLabsService;

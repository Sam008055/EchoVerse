import OpenAI from 'openai';
import dotenv from 'dotenv';
import fs from 'fs';
import { v4 as uuidv4 } from 'uuid';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

class OpenAIService {
  constructor() {
    this.apiKey = process.env.OPENAI_API_KEY;
    if (this.apiKey) {
      this.client = new OpenAI({
        apiKey: this.apiKey
      });
    }
  }

  async generate({ 
    text, 
    model = 'tts-1', 
    voice = 'alloy'
  }) {
    if (!this.apiKey) {
      throw new Error('OpenAI API key not configured');
    }

    try {
      const mp3 = await this.client.audio.speech.create({
        model: model,
        voice: voice,
        input: text,
      });

      const buffer = Buffer.from(await mp3.arrayBuffer());
      return buffer;
    } catch (error) {
      console.error('OpenAI generation error:', error);
      throw error;
    }
  }
}

export default OpenAIService;

import express from 'express';
import multer from 'multer';
import { v4 as uuidv4 } from 'uuid';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import fs from 'fs/promises';
import path from 'path';

// Import TTS services
import GTTSService from '../services/gtts.js';
import ElevenLabsService from '../services/elevenlabs.js';
import OpenAIService from '../services/openai.js';
import WebSpeechService from '../services/webspeech.js';
import IBMWatsonTTSService from '../services/ibmwatsontts.js';
import WatsonxService from '../services/watsonx.js';
import GraniteHuggingFaceService from '../services/granite-huggingface.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const router = express.Router();
const upload = multer();

// Initialize TTS services
const ttsServices = {
  gTTS: new GTTSService(),
  ElevenLabs: new ElevenLabsService(),
  OpenAI: new OpenAIService(),
  WebSpeech: new WebSpeechService(),
  IBMWatson: new IBMWatsonTTSService()
};

// Initialize tone adaptation services
const watsonxService = new WatsonxService();
const graniteService = new GraniteHuggingFaceService();

// Get available providers
router.get('/providers', (req, res) => {
  const providers = [
    'WebSpeech',    // Free, browser-based
    'gTTS',         // Free, server-based
    'IBMWatson',    // Premium IBM Watson Text-to-Speech
    'ElevenLabs',   // Premium (API key can be added later)
    'OpenAI',       // Premium (API key can be added later)
    'Google Cloud', // Premium (API key can be added later)
    'Azure'         // Premium (API key can be added later)
  ];
  
  res.json({ providers });
});

// Get models for a provider
router.get('/models/:provider', (req, res) => {
  const { provider } = req.params;
  
  const models = {
    gTTS: {
      'Standard': {
        id: 'standard',
        description: 'Google Text-to-Speech standard quality'
      }
    },
    WebSpeech: {
      'Browser TTS': {
        id: 'browser',
        description: 'Browser-based text-to-speech (free)'
      }
    },
    IBMWatson: {
      'Neural': {
        id: 'neural',
        description: 'IBM Watson Neural voices with natural intonation'
      },
      'Expressive': {
        id: 'expressive',
        description: 'IBM Watson Expressive voices with emotion support'
      }
    },
    ElevenLabs: {
      'Eleven Multilingual v2': {
        id: 'eleven_multilingual_v2',
        description: 'Most stable model for all languages'
      },
      'Eleven Turbo v2.5': {
        id: 'eleven_turbo_v2_5',
        description: 'Fastest model with great quality'
      },
      'Eleven Monolingual v1': {
        id: 'eleven_monolingual_v1',
        description: 'English only, highest quality'
      }
    },
    OpenAI: {
      'TTS-1': {
        id: 'tts-1',
        description: 'Standard quality, fast'
      },
      'TTS-1-HD': {
        id: 'tts-1-hd',
        description: 'High definition quality'
      }
    },
    'Google Cloud': {
      'WaveNet': {
        id: 'wavenet',
        description: 'Premium neural voices'
      },
      'Standard': {
        id: 'standard',
        description: 'Basic text-to-speech'
      }
    },
    Azure: {
      'Neural': {
        id: 'neural',
        description: 'Neural TTS voices'
      },
      'Standard': {
        id: 'standard',
        description: 'Standard TTS voices'
      }
    }
  };
  
  res.json({ models: models[provider] || {} });
});

// Get voices for a provider and model
router.get('/voices/:provider/:model', (req, res) => {
  const { provider } = req.params;
  
  const voices = {
    gTTS: {
      'en-US': 'English (US)',
      'en-GB': 'English (UK)',
      'es': 'Spanish',
      'fr': 'French',
      'de': 'German',
      'it': 'Italian',
      'pt': 'Portuguese',
      'hi': 'Hindi',
      'ja': 'Japanese',
      'ko': 'Korean',
      'zh': 'Chinese'
    },
    WebSpeech: {
      'default': 'System Default',
      'female': 'Female Voice',
      'male': 'Male Voice'
    },
    IBMWatson: {
      'Allison': 'Allison (US Female)',
      'Lisa': 'Lisa (US Female)',
      'Michael': 'Michael (US Male)',
      'Emma': 'Emma (US Female, Expressive)',
      'Matthew': 'Matthew (US Male, Expressive)',
      'Charlotte': 'Charlotte (UK Female)',
      'James': 'James (UK Male)',
      'Kate': 'Kate (UK Female)',
      'Oliver': 'Oliver (AU Male)',
      'Olivia': 'Olivia (AU Female)'
    },
    ElevenLabs: {
      'Rachel': '21m00Tcm4TlvDq8ikWAM',
      'Drew': '29vD33N1CtxCmqQRPOHJ',
      'Clyde': '2EiwWnXFnvU5JabPnv8n',
      'Paul': '5Q0t7uMcjvnagumLfvZi',
      'Domi': 'AZnzlk1XvdvUeBnXmlld',
      'Dave': 'CYw3kZ02Hs0563khs1Fj',
      'Bella': 'EXAVITQu4vr4xnSDxMaL',
      'Antoni': 'ErXwobaYiN019PkySvjV',
      'Thomas': 'GBv7mTt0atIp3Br8iCZE'
    },
    OpenAI: {
      'alloy': 'alloy',
      'echo': 'echo',
      'fable': 'fable',
      'onyx': 'onyx',
      'nova': 'nova',
      'shimmer': 'shimmer'
    }
  };
  
  res.json({ voices: voices[provider] || {} });
});

// Generate speech
router.post('/generate', upload.none(), async (req, res) => {
  try {
    const { 
      text, 
      provider = 'gTTS', 
      model = 'standard',
      voice = 'en-US',
      stability,
      similarity_boost,
      style,
      speaker_boost
    } = req.body;

    if (!text) {
      return res.status(400).json({ 
        success: false, 
        error: 'Text is required' 
      });
    }

    // For WebSpeech, return instructions for client-side generation
    if (provider === 'WebSpeech') {
      return res.json({
        success: true,
        type: 'client-side',
        instructions: {
          text,
          voice,
          rate: 1.0,
          pitch: 1.0
        }
      });
    }

    // Check if premium provider needs API key
    const premiumProviders = ['ElevenLabs', 'OpenAI', 'Google Cloud', 'Azure', 'IBMWatson'];
    if (premiumProviders.includes(provider)) {
      const hasApiKey = 
        (provider === 'ElevenLabs' && process.env.ELEVENLABS_API_KEY) ||
        (provider === 'OpenAI' && process.env.OPENAI_API_KEY) ||
        (provider === 'Google Cloud' && process.env.GOOGLE_APPLICATION_CREDENTIALS) ||
        (provider === 'Azure' && process.env.AZURE_SPEECH_KEY) ||
        (provider === 'IBMWatson' && process.env.IBM_TTS_API_KEY);
      
      if (!hasApiKey) {
        return res.status(400).json({ 
          success: false, 
          error: `${provider} requires an API key. Please add it to your .env file.`,
          requiresKey: true,
          provider: provider
        });
      }
    }

    const service = ttsServices[provider];
    if (!service) {
      return res.status(400).json({ 
        success: false, 
        error: `Provider ${provider} not available` 
      });
    }

    // Generate audio
    const audioBuffer = await service.generate({
      text,
      model,
      voice,
      stability,
      similarity_boost,
      style,
      speaker_boost
    });

    if (!audioBuffer) {
      throw new Error('Failed to generate audio');
    }

    // Save audio to cache
    const filename = `${uuidv4()}.mp3`;
    const filepath = join(dirname(__dirname), 'audio_cache', filename);
    await fs.writeFile(filepath, audioBuffer);

    // Send audio file
    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(audioBuffer);

  } catch (error) {
    console.error('TTS Generation error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message || 'Failed to generate speech' 
    });
  }
});

// Get generation history (placeholder)
router.get('/history', (req, res) => {
  res.json({
    history: [],
    message: 'History tracking coming soon'
  });
});

// Get usage stats (placeholder)
router.get('/stats', (req, res) => {
  res.json({
    totalGenerated: 0,
    charactersProcessed: 0,
    message: 'Stats tracking coming soon'
  });
});

// Tone adaptation endpoint
router.post('/adapt-tone', upload.none(), async (req, res) => {
  try {
    const { text, tone = 'neutral' } = req.body;
    
    if (!text) {
      return res.status(400).json({ 
        success: false, 
        error: 'Text is required' 
      });
    }
    
    if (!['neutral', 'suspenseful', 'inspiring'].includes(tone)) {
      return res.status(400).json({ 
        success: false, 
        error: 'Invalid tone. Must be one of: neutral, suspenseful, inspiring' 
      });
    }
    
    // Use IBM Granite via Hugging Face for tone adaptation
    const result = await graniteService.rewriteWithTone(text, tone);
    
    res.json({
      success: true,
      ...result
    });
    
  } catch (error) {
    console.error('Tone adaptation error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message || 'Failed to adapt tone' 
    });
  }
});

// Check IBM service connections
router.get('/check-ibm-services', async (req, res) => {
  try {
    const [watsonxStatus, watsonttsStatus, graniteStatus] = await Promise.all([
      watsonxService.checkConnection(),
      ttsServices.IBMWatson.checkConnection(),
      graniteService.checkConnection()
    ]);
    
    res.json({
      success: true,
      services: {
        watsonx: watsonxStatus,
        watsonTTS: watsonttsStatus,
        granite: graniteStatus
      }
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

export default router;

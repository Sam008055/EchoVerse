import TextToSpeechV1 from 'ibm-watson/text-to-speech/v1.js';
import { IamAuthenticator } from 'ibm-watson/auth/index.js';

class IBMWatsonTTSService {
  constructor() {
    this.tts = null;
    
    if (process.env.IBM_TTS_API_KEY && process.env.IBM_TTS_URL) {
      this.tts = new TextToSpeechV1({
        authenticator: new IamAuthenticator({
          apikey: process.env.IBM_TTS_API_KEY,
        }),
        serviceUrl: process.env.IBM_TTS_URL,
      });
    }
  }

  async generate({ text, voice = 'en-US_AllisonV3Voice', tone = 'neutral' }) {
    if (!this.tts) {
      throw new Error('IBM Watson TTS is not configured. Please add IBM_TTS_API_KEY and IBM_TTS_URL to your .env file');
    }

    // Map voice names to IBM Watson voice IDs
    const voiceMap = {
      'Allison': 'en-US_AllisonV3Voice',
      'Lisa': 'en-US_LisaV3Voice',
      'Michael': 'en-US_MichaelV3Voice',
      'Emma': 'en-US_EmmaExpressive',
      'Matthew': 'en-US_MatthewExpressive',
      'Charlotte': 'en-GB_CharlotteV3Voice',
      'James': 'en-GB_JamesV3Voice',
      'Kate': 'en-GB_KateV3Voice',
      'Oliver': 'en-AU_OliverVoice',
      'Olivia': 'en-AU_OliviaVoice'
    };

    // Use the mapped voice or default to the provided voice ID
    const selectedVoice = voiceMap[voice] || voice;

    // Add SSML tags for tone-based expression if using expressive voices
    let processedText = text;
    const expressiveVoices = ['en-US_EmmaExpressive', 'en-US_MatthewExpressive'];
    
    if (expressiveVoices.includes(selectedVoice) && tone !== 'neutral') {
      const ssmlTones = {
        suspenseful: 'uncertainty',
        inspiring: 'excitement',
        neutral: 'neutral'
      };
      
      processedText = `<speak version="1.0">
        <express-as style="${ssmlTones[tone] || 'neutral'}">
          ${text}
        </express-as>
      </speak>`;
    }

    try {
      const params = {
        text: processedText,
        voice: selectedVoice,
        accept: 'audio/mp3'
      };

      const response = await this.tts.synthesize(params);
      
      // Convert the readable stream to a buffer
      const chunks = [];
      for await (const chunk of response.result) {
        chunks.push(chunk);
      }
      
      return Buffer.concat(chunks);
      
    } catch (error) {
      console.error('IBM Watson TTS error:', error);
      throw new Error(`Failed to generate speech with IBM Watson: ${error.message}`);
    }
  }

  getAvailableVoices() {
    return {
      'US English': [
        { id: 'Allison', name: 'Allison (Natural)', description: 'US English female voice' },
        { id: 'Lisa', name: 'Lisa (Natural)', description: 'US English female voice' },
        { id: 'Michael', name: 'Michael (Natural)', description: 'US English male voice' },
        { id: 'Emma', name: 'Emma (Expressive)', description: 'US English expressive female voice' },
        { id: 'Matthew', name: 'Matthew (Expressive)', description: 'US English expressive male voice' }
      ],
      'British English': [
        { id: 'Charlotte', name: 'Charlotte', description: 'British English female voice' },
        { id: 'James', name: 'James', description: 'British English male voice' },
        { id: 'Kate', name: 'Kate', description: 'British English female voice' }
      ],
      'Australian English': [
        { id: 'Oliver', name: 'Oliver', description: 'Australian English male voice' },
        { id: 'Olivia', name: 'Olivia', description: 'Australian English female voice' }
      ]
    };
  }

  async checkConnection() {
    if (!this.tts) {
      return { connected: false, error: 'IBM Watson TTS not configured' };
    }
    
    try {
      // Try to list voices to test connection
      await this.tts.listVoices();
      return { connected: true };
    } catch (error) {
      return { connected: false, error: error.message };
    }
  }
}

export default IBMWatsonTTSService;

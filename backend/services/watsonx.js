import { WatsonXAI } from '@ibm-cloud/watsonx-ai';

class WatsonxService {
  constructor() {
    this.watsonxAI = null;
    this.projectId = process.env.WATSONX_PROJECT_ID;
    
    if (process.env.WATSONX_API_KEY && process.env.WATSONX_URL) {
      this.watsonxAI = WatsonXAI.newInstance({
        version: '2024-05-31',
        serviceUrl: process.env.WATSONX_URL,
        authenticator: new WatsonXAI.IamAuthenticator({
          apikey: process.env.WATSONX_API_KEY
        })
      });
    }
  }

  async rewriteWithTone(text, tone = 'neutral') {
    if (!this.watsonxAI) {
      throw new Error('Watsonx AI is not configured. Please add WATSONX_API_KEY and WATSONX_URL to your .env file');
    }

    const tonePrompts = {
      neutral: `Rewrite the following text in a clear, balanced, and neutral tone while maintaining the original meaning and information:

Original text: "${text}"

Rewritten text:`,
      
      suspenseful: `Transform the following text into a suspenseful and mysterious tone that creates tension and anticipation, while preserving the core meaning and all key information. Use dramatic language, build tension, and create an atmosphere of intrigue:

Original text: "${text}"

Suspenseful version:`,
      
      inspiring: `Rewrite the following text in an inspiring, uplifting, and motivational tone that energizes and encourages the reader. Make it powerful and emotionally engaging while keeping the original meaning intact:

Original text: "${text}"

Inspiring version:`
    };

    try {
      const params = {
        modelId: 'meta-llama/llama-3-70b-instruct',
        input: tonePrompts[tone],
        projectId: this.projectId,
        parameters: {
          decoding_method: 'greedy',
          max_new_tokens: 500,
          min_new_tokens: 50,
          stop_sequences: ['\\n\\n'],
          temperature: tone === 'neutral' ? 0.3 : 0.7,
          top_k: 50,
          top_p: tone === 'neutral' ? 0.85 : 0.95,
          repetition_penalty: 1.1
        }
      };

      const response = await this.watsonxAI.generateText(params);
      
      if (response && response.result && response.result.results && response.result.results[0]) {
        const rewrittenText = response.result.results[0].generated_text.trim();
        return {
          original: text,
          rewritten: rewrittenText,
          tone: tone,
          model: 'meta-llama/llama-3-70b-instruct'
        };
      }
      
      throw new Error('Invalid response from Watsonx AI');
      
    } catch (error) {
      console.error('Watsonx rewrite error:', error);
      
      // Fallback to simple tone adjustment if API fails
      return this.fallbackToneRewrite(text, tone);
    }
  }

  fallbackToneRewrite(text, tone) {
    let rewritten = text;
    
    switch(tone) {
      case 'suspenseful':
        rewritten = `In the shadows of uncertainty... ${text} The mystery deepens with every word.`;
        break;
      case 'inspiring':
        rewritten = `Here's something remarkable: ${text} This is your moment to shine!`;
        break;
      case 'neutral':
      default:
        rewritten = text;
    }
    
    return {
      original: text,
      rewritten: rewritten,
      tone: tone,
      model: 'fallback',
      note: 'Using fallback transformation. Configure Watsonx for AI-powered rewriting.'
    };
  }

  async checkConnection() {
    if (!this.watsonxAI) {
      return { connected: false, error: 'Watsonx not configured' };
    }
    
    try {
      // Try a simple generation to test connection
      const params = {
        modelId: 'meta-llama/llama-3-70b-instruct',
        input: 'Hello',
        projectId: this.projectId,
        parameters: {
          max_new_tokens: 5
        }
      };
      
      await this.watsonxAI.generateText(params);
      return { connected: true };
    } catch (error) {
      return { connected: false, error: error.message };
    }
  }
}

export default WatsonxService;

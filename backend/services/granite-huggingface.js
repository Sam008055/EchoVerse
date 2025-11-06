import fetch from 'node-fetch';

class GraniteHuggingFaceService {
  constructor() {
    this.apiToken = process.env.HUGGINGFACE_API_TOKEN || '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';
    this.apiUrl = 'https://api-inference.huggingface.co/models/';
    
    // IBM Granite models available on Hugging Face
    this.models = {
      'granite-3b': 'ibm-granite/granite-3b-code-instruct',
      'granite-8b': 'ibm-granite/granite-8b-code-instruct',
      'granite-20b': 'ibm-granite/granite-20b-code-instruct',
      'granite-chat': 'ibm/granite-13b-chat-v2'
    };
    
    // Default to the chat model for text rewriting
    this.defaultModel = 'ibm/granite-13b-chat-v2';
  }

  async rewriteWithTone(text, tone = 'neutral') {
    const tonePrompts = {
      neutral: `Rewrite the following text in a clear, balanced, and neutral tone while maintaining the original meaning and information. Keep it professional and straightforward.

Original text: "${text}"

Rewritten text:`,
      
      suspenseful: `Transform the following text into a suspenseful and mysterious tone that creates tension and anticipation. Use dramatic language, build tension, and create an atmosphere of intrigue while preserving the core meaning.

Original text: "${text}"

Suspenseful version:`,
      
      inspiring: `Rewrite the following text in an inspiring, uplifting, and motivational tone that energizes and encourages the reader. Make it powerful and emotionally engaging while keeping the original meaning intact.

Original text: "${text}"

Inspiring version:`
    };

    try {
      const response = await fetch(`${this.apiUrl}${this.defaultModel}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          inputs: tonePrompts[tone],
          parameters: {
            max_new_tokens: 500,
            temperature: tone === 'neutral' ? 0.3 : 0.7,
            top_p: tone === 'neutral' ? 0.85 : 0.95,
            do_sample: true,
            return_full_text: false
          }
        })
      });

      if (!response.ok) {
        const errorData = await response.text();
        console.error('Hugging Face API error:', errorData);
        
        // If model is loading, wait and retry once
        if (response.status === 503) {
          console.log('Model is loading, waiting 20 seconds...');
          await new Promise(resolve => setTimeout(resolve, 20000));
          
          // Retry the request
          const retryResponse = await fetch(`${this.apiUrl}${this.defaultModel}`, {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${this.apiToken}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              inputs: tonePrompts[tone],
              parameters: {
                max_new_tokens: 500,
                temperature: tone === 'neutral' ? 0.3 : 0.7,
                top_p: tone === 'neutral' ? 0.85 : 0.95,
                do_sample: true,
                return_full_text: false
              }
            })
          });
          
          if (retryResponse.ok) {
            const retryData = await retryResponse.json();
            const rewrittenText = Array.isArray(retryData) 
              ? retryData[0].generated_text 
              : retryData.generated_text || retryData;
              
            return {
              original: text,
              rewritten: rewrittenText.trim(),
              tone: tone,
              model: 'IBM Granite (via Hugging Face)',
              provider: 'HuggingFace'
            };
          }
        }
        
        throw new Error(`API request failed: ${response.statusText}`);
      }

      const data = await response.json();
      
      // Extract the generated text from the response
      let rewrittenText = '';
      if (Array.isArray(data)) {
        rewrittenText = data[0].generated_text;
      } else if (data.generated_text) {
        rewrittenText = data.generated_text;
      } else {
        rewrittenText = data;
      }
      
      // Clean up the response - remove the prompt if it's included
      if (typeof rewrittenText === 'string') {
        // Remove the original prompt if it's in the response
        const promptEnd = rewrittenText.lastIndexOf('Rewritten text:');
        const versionEnd = rewrittenText.lastIndexOf('version:');
        
        if (promptEnd !== -1) {
          rewrittenText = rewrittenText.substring(promptEnd + 'Rewritten text:'.length).trim();
        } else if (versionEnd !== -1) {
          rewrittenText = rewrittenText.substring(versionEnd + 'version:'.length).trim();
        }
      }
      
      return {
        original: text,
        rewritten: rewrittenText.trim(),
        tone: tone,
        model: 'IBM Granite (via Hugging Face)',
        provider: 'HuggingFace'
      };
      
    } catch (error) {
      console.error('Granite rewrite error:', error);
      
      // Fallback to simple tone adjustment if API fails
      return this.fallbackToneRewrite(text, tone);
    }
  }

  fallbackToneRewrite(text, tone) {
    let rewritten = text;
    
    switch(tone) {
      case 'suspenseful':
        const suspensefulPrefixes = [
          "In the shadows of uncertainty...",
          "A mysterious turn of events reveals that",
          "Behind the veil of the ordinary lies",
          "Something extraordinary lurks beneath:"
        ];
        const suspensefulSuffixes = [
          "The mystery deepens with every word.",
          "What happens next will leave you breathless.",
          "The truth remains shrouded in enigma.",
          "But this is only the beginning of the story."
        ];
        const randSusPrefix = suspensefulPrefixes[Math.floor(Math.random() * suspensefulPrefixes.length)];
        const randSusSuffix = suspensefulSuffixes[Math.floor(Math.random() * suspensefulSuffixes.length)];
        rewritten = `${randSusPrefix} ${text} ${randSusSuffix}`;
        break;
        
      case 'inspiring':
        const inspiringPrefixes = [
          "Here's something remarkable:",
          "Witness the power of possibility:",
          "Embrace this moment of transformation:",
          "Let this ignite your passion:"
        ];
        const inspiringSuffixes = [
          "This is your moment to shine!",
          "The journey to greatness begins now.",
          "Believe in the extraordinary within you.",
          "Your potential knows no bounds!"
        ];
        const randInsPrefix = inspiringPrefixes[Math.floor(Math.random() * inspiringPrefixes.length)];
        const randInsSuffix = inspiringSuffixes[Math.floor(Math.random() * inspiringSuffixes.length)];
        rewritten = `${randInsPrefix} ${text} ${randInsSuffix}`;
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
      note: 'Using fallback transformation. Check Hugging Face API token for AI-powered rewriting.'
    };
  }

  async checkConnection() {
    try {
      const response = await fetch(`${this.apiUrl}${this.defaultModel}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          inputs: 'Hello',
          parameters: {
            max_new_tokens: 5
          }
        })
      });
      
      return { 
        connected: response.ok || response.status === 503, // 503 means model is loading
        status: response.status === 503 ? 'Model loading' : 'Ready'
      };
    } catch (error) {
      return { connected: false, error: error.message };
    }
  }
}

export default GraniteHuggingFaceService;

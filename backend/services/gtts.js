import gtts from 'gtts';
import { v4 as uuidv4 } from 'uuid';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import fs from 'fs';
import { promisify } from 'util';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

class GTTSService {
  async generate({ text, voice = 'en' }) {
    return new Promise((resolve, reject) => {
      try {
        // Map voice codes to language codes
        const languageMap = {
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
        };

        const lang = languageMap[voice] || 'en';
        
        // Create gTTS instance
        const tts = new gtts(text, lang);
        
        // Generate temporary file path
        const tempFile = join(dirname(__dirname), 'temp', `${uuidv4()}.mp3`);
        
        // Save to temporary file
        tts.save(tempFile, (err) => {
          if (err) {
            console.error('gTTS error:', err);
            reject(err);
            return;
          }
          
          // Read the file
          fs.readFile(tempFile, (readErr, data) => {
            // Clean up temp file
            fs.unlink(tempFile, () => {});
            
            if (readErr) {
              reject(readErr);
              return;
            }
            
            resolve(data);
          });
        });
      } catch (error) {
        console.error('gTTS generation error:', error);
        reject(error);
      }
    });
  }
}

export default GTTSService;

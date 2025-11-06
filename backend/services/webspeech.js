// Web Speech API Service
// This service returns instructions for client-side generation
// since Web Speech API only works in the browser

class WebSpeechService {
  async generate({ text, voice = 'default' }) {
    // Web Speech API is browser-based, so we return instructions
    // for the client to generate the speech
    return {
      type: 'client-instructions',
      api: 'webspeech',
      text,
      voice,
      instructions: 'Use browser Web Speech API'
    };
  }
}

export default WebSpeechService;

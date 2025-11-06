import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, Download, Play, Pause, Square, Loader2, Zap, Lock, Sparkles, Eye, EyeOff, FileText } from 'lucide-react';
import api from '../services/api';
import GradientButton from './GradientButton';
import WebSpeechService from '../services/webSpeech';
import PDFUploader from './PDFUploader';

const TTSGenerator = () => {
  const [text, setText] = useState('');
  const [tone, setTone] = useState('neutral');
  const [adaptedText, setAdaptedText] = useState('');
  const [showComparison, setShowComparison] = useState(false);
  const [provider, setProvider] = useState('gTTS');
  const [providers, setProviders] = useState([]);
  const [models, setModels] = useState({});
  const [voices, setVoices] = useState({});
  const [selectedModel, setSelectedModel] = useState('');
  const [selectedVoice, setSelectedVoice] = useState('');
  const [loading, setLoading] = useState(false);
  const [adaptingTone, setAdaptingTone] = useState(false);
  const [audioUrl, setAudioUrl] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioElement, setAudioElement] = useState(null);
  const [showPDFUploader, setShowPDFUploader] = useState(false);
  const webSpeechRef = useRef(null);

  // Voice settings for ElevenLabs
  const [voiceSettings, setVoiceSettings] = useState({
    stability: 0.5,
    similarity_boost: 0.75,
    style: 0,
    speaker_boost: true,
  });

  useEffect(() => {
    loadProviders();
    // Initialize Web Speech API
    if (window.speechSynthesis) {
      webSpeechRef.current = new WebSpeechService();
    }
  }, []);

  useEffect(() => {
    if (provider) {
      loadModels(provider);
    }
  }, [provider]);

  useEffect(() => {
    if (provider && selectedModel) {
      loadVoices(provider, selectedModel);
    }
  }, [provider, selectedModel]);

  const loadProviders = async () => {
    try {
      const response = await api.getProviders();
      setProviders(response.providers);
    } catch (error) {
      console.error('Failed to load providers:', error);
      setProviders(['gTTS']); // Fallback
    }
  };

  const loadModels = async (provider) => {
    try {
      const response = await api.getModels(provider);
      setModels(response.models);
      
      // Set first model as default
      const modelKeys = Object.keys(response.models);
      if (modelKeys.length > 0) {
        setSelectedModel(response.models[modelKeys[0]].id);
      }
    } catch (error) {
      console.error('Failed to load models:', error);
    }
  };

  const loadVoices = async (provider, model) => {
    try {
      const response = await api.getVoices(provider, model);
      setVoices(response.voices);
      
      // Set first voice as default
      const voiceKeys = Object.keys(response.voices);
      if (voiceKeys.length > 0) {
        setSelectedVoice(voiceKeys[0]);
      }
    } catch (error) {
      console.error('Failed to load voices:', error);
    }
  };

  const adaptTone = async () => {
    if (!text.trim()) {
      alert('Please enter some text');
      return;
    }

    setAdaptingTone(true);
    try {
      const formData = new FormData();
      formData.append('text', text);
      formData.append('tone', tone);

      const response = await fetch(`${api.baseURL}/api/adapt-tone`, {
        method: 'POST',
        body: formData
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to adapt tone');
      }

      const result = await response.json();
      setAdaptedText(result.rewritten);
      setShowComparison(true);

      // If using fallback, show a note to the user
      if (result.model === 'fallback') {
        console.log('Using fallback tone adaptation. Configure IBM Watsonx for AI-powered rewriting.');
      }
    } catch (error) {
      console.error('Failed to adapt tone:', error);
      // Use simple fallback if API fails
      let fallbackText = text;
      if (tone === 'suspenseful') {
        fallbackText = `In the shadows of uncertainty... ${text} The mystery deepens with every word.`;
      } else if (tone === 'inspiring') {
        fallbackText = `Here's something remarkable: ${text} This is your moment to shine!`;
      }
      setAdaptedText(fallbackText);
      setShowComparison(true);
    } finally {
      setAdaptingTone(false);
    }
  };

  const generateSpeech = async () => {
    const textToGenerate = showComparison && adaptedText ? adaptedText : text;
    
    if (!textToGenerate.trim()) {
      alert('Please enter some text');
      return;
    }

    setLoading(true);
    try {
      // Handle Web Speech API (browser-based, free)
      if (provider === 'WebSpeech') {
        if (!webSpeechRef.current) {
          alert('Web Speech API not supported in your browser');
          return;
        }

        // Use Web Speech API directly in the browser
        setIsPlaying(true);
        await webSpeechRef.current.speak(textToGenerate, {
          voice: selectedVoice,
          rate: 1.0,
          pitch: 1.0,
          volume: 1.0
        });
        setIsPlaying(false);
      } else {
        // Use backend API for other providers
        const formData = new FormData();
        formData.append('text', textToGenerate);
        formData.append('provider', provider);
        formData.append('model', selectedModel || 'default');
        formData.append('voice', selectedVoice || 'default');
        formData.append('tone', tone);
        
        // Add voice settings for ElevenLabs
        if (provider === 'ElevenLabs') {
          Object.entries(voiceSettings).forEach(([key, value]) => {
            formData.append(key, value);
          });
        }

        const response = await fetch(`${api.baseURL}/api/generate`, {
          method: 'POST',
          body: formData
        });

        if (!response.ok) {
          const errorData = await response.json();
          if (errorData.requiresKey) {
            alert(`${errorData.provider} requires an API key. Please add it to your .env file to use this provider.`);
            return;
          }
          throw new Error(errorData.error || 'Failed to generate speech');
        }

        const audioBlob = await response.blob();

        // Create audio URL from blob
        const url = URL.createObjectURL(audioBlob);
        setAudioUrl(url);

        // Create audio element for playback
        const audio = new Audio(url);
        setAudioElement(audio);
        
        audio.onended = () => setIsPlaying(false);
      }
    } catch (error) {
      console.error('Failed to generate speech:', error);
      alert('Failed to generate speech. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const togglePlayback = () => {
    if (!audioElement) return;

    if (isPlaying) {
      audioElement.pause();
      setIsPlaying(false);
    } else {
      // Stop Web Speech API if it's playing
      if (webSpeechRef.current) {
        webSpeechRef.current.stop();
      }
      audioElement.play();
      setIsPlaying(true);
    }
  };

  const stopAllAudio = () => {
    // Stop regular audio
    if (audioElement) {
      audioElement.pause();
      audioElement.currentTime = 0;
    }
    // Stop Web Speech API
    if (webSpeechRef.current) {
      webSpeechRef.current.stop();
    }
    setIsPlaying(false);
  };

  const downloadAudio = () => {
    if (!audioUrl) return;

    const a = document.createElement('a');
    a.href = audioUrl;
    a.download = `echoverse_${Date.now()}.mp3`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <section className="py-20 relative">
      <div className="container mx-auto px-6 max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass rounded-2xl p-8"
        >
          <h2 className="text-3xl font-bold mb-6 text-center gradient-text">
            AI Voice Generator with Tone Adaptation
          </h2>

          {/* Tone Selection */}
          <div className="mb-6">
            <label className="block text-sm font-medium mb-2 text-gray-300">
              Select Tone for Text Adaptation
            </label>
            <div className="grid grid-cols-3 gap-3">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setTone('neutral')}
                className={`p-3 rounded-lg border transition-all ${
                  tone === 'neutral' 
                    ? 'bg-purple-600/20 border-purple-500 text-purple-300' 
                    : 'bg-gray-900/50 border-gray-700 hover:border-gray-600'
                }`}
              >
                <div className="text-lg mb-1">📝</div>
                <div className="font-medium">Neutral</div>
                <div className="text-xs text-gray-400 mt-1">Clear & balanced</div>
              </motion.button>
              
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setTone('suspenseful')}
                className={`p-3 rounded-lg border transition-all ${
                  tone === 'suspenseful' 
                    ? 'bg-purple-600/20 border-purple-500 text-purple-300' 
                    : 'bg-gray-900/50 border-gray-700 hover:border-gray-600'
                }`}
              >
                <div className="text-lg mb-1">🎭</div>
                <div className="font-medium">Suspenseful</div>
                <div className="text-xs text-gray-400 mt-1">Mysterious & tense</div>
              </motion.button>
              
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setTone('inspiring')}
                className={`p-3 rounded-lg border transition-all ${
                  tone === 'inspiring' 
                    ? 'bg-purple-600/20 border-purple-500 text-purple-300' 
                    : 'bg-gray-900/50 border-gray-700 hover:border-gray-600'
                }`}
              >
                <div className="text-lg mb-1">✨</div>
                <div className="font-medium">Inspiring</div>
                <div className="text-xs text-gray-400 mt-1">Uplifting & motivational</div>
              </motion.button>
            </div>
          </div>

          {/* Text Input and Comparison */}
          {!showComparison ? (
            <div className="mb-6">
              <div className="flex justify-between items-center mb-2">
                <label className="text-sm font-medium text-gray-300">
                  Enter your text
                </label>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setShowPDFUploader(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700 transition-all text-sm"
                >
                  <FileText className="w-4 h-4" />
                  Upload PDF
                </motion.button>
              </div>
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Type or paste your text here... or upload a PDF to convert it to audiobook!"
                className="w-full h-40 px-4 py-3 bg-gray-900/50 border border-gray-700 rounded-lg focus:outline-none focus:border-purple-500 transition-colors resize-none"
                maxLength={5000}
              />
              <div className="text-right text-sm text-gray-500 mt-1">
                {text.length} / 5000 characters
              </div>
            </div>
          ) : (
            <div className="mb-6">
              <div className="flex justify-between items-center mb-3">
                <label className="text-sm font-medium text-gray-300">
                  Text Comparison
                </label>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setShowComparison(false)}
                  className="flex items-center gap-2 px-3 py-1 text-sm bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors"
                >
                  <EyeOff className="w-4 h-4" />
                  Hide Comparison
                </motion.button>
              </div>
              
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <div className="text-xs font-medium text-gray-400 mb-2">Original Text</div>
                  <div className="p-4 bg-gray-900/50 border border-gray-700 rounded-lg h-40 overflow-y-auto">
                    <p className="text-sm text-gray-300">{text}</p>
                  </div>
                </div>
                
                <div>
                  <div className="text-xs font-medium text-purple-400 mb-2">
                    {tone.charAt(0).toUpperCase() + tone.slice(1)} Tone
                  </div>
                  <div className="p-4 bg-purple-900/20 border border-purple-700/50 rounded-lg h-40 overflow-y-auto">
                    <p className="text-sm text-purple-100">{adaptedText}</p>
                  </div>
                </div>
              </div>
              
              <div className="mt-3 flex justify-center">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    setText(adaptedText);
                    setAdaptedText('');
                    setShowComparison(false);
                  }}
                  className="text-sm px-4 py-2 bg-purple-600/20 hover:bg-purple-600/30 border border-purple-600 rounded-lg transition-colors"
                >
                  Use Adapted Text as Original
                </motion.button>
              </div>
            </div>
          )}

          {/* Provider Selection */}
          <div className="grid md:grid-cols-3 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium mb-2 text-gray-300">
                Provider
              </label>
              <select
                value={provider}
                onChange={(e) => setProvider(e.target.value)}
                className="w-full px-4 py-2 bg-gray-900/50 border border-gray-700 rounded-lg focus:outline-none focus:border-purple-500"
              >
                {providers.map((p) => {
                  const isPremium = ['ElevenLabs', 'OpenAI', 'Google Cloud', 'Azure', 'IBMWatson'].includes(p);
                  const isFree = ['WebSpeech', 'gTTS'].includes(p);
                  const isIBM = p === 'IBMWatson';
                  return (
                    <option key={p} value={p}>
                      {p === 'IBMWatson' ? 'IBM Watson TTS' : p} 
                      {isFree ? '(Free)' : isIBM ? '(Premium - High Quality)' : isPremium ? '(Premium - API Key Required)' : ''}
                    </option>
                  );
                })}
              </select>
            </div>

            {Object.keys(models).length > 0 && (
              <div>
                <label className="block text-sm font-medium mb-2 text-gray-300">
                  Model
                </label>
                <select
                  value={selectedModel}
                  onChange={(e) => setSelectedModel(e.target.value)}
                  className="w-full px-4 py-2 bg-gray-900/50 border border-gray-700 rounded-lg focus:outline-none focus:border-purple-500"
                >
                  {Object.entries(models).map(([key, model]) => (
                    <option key={key} value={model.id}>{key}</option>
                  ))}
                </select>
              </div>
            )}

            {Object.keys(voices).length > 0 && (
              <div>
                <label className="block text-sm font-medium mb-2 text-gray-300">
                  Voice
                </label>
                <select
                  value={selectedVoice}
                  onChange={(e) => setSelectedVoice(e.target.value)}
                  className="w-full px-4 py-2 bg-gray-900/50 border border-gray-700 rounded-lg focus:outline-none focus:border-purple-500"
                >
                  {Object.keys(voices).map((voice) => (
                    <option key={voice} value={voice}>{voice}</option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* ElevenLabs Voice Settings */}
          {provider === 'ElevenLabs' && (
            <div className="mb-6 p-4 bg-gray-900/30 rounded-lg">
              <h3 className="text-sm font-medium mb-3 text-gray-300">Voice Settings</h3>
              <div className="space-y-3">
                <div>
                  <label className="text-xs text-gray-400">
                    Stability: {voiceSettings.stability}
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={voiceSettings.stability}
                    onChange={(e) => setVoiceSettings({
                      ...voiceSettings,
                      stability: parseFloat(e.target.value)
                    })}
                    className="w-full"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-400">
                    Clarity: {voiceSettings.similarity_boost}
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={voiceSettings.similarity_boost}
                    onChange={(e) => setVoiceSettings({
                      ...voiceSettings,
                      similarity_boost: parseFloat(e.target.value)
                    })}
                    className="w-full"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex justify-center gap-4 mb-6">
            <GradientButton
              onClick={adaptTone}
              disabled={adaptingTone || !text.trim()}
              size="md"
              icon={adaptingTone ? <Loader2 className="animate-spin" /> : <Sparkles />}
            >
              {adaptingTone ? 'Adapting...' : 'Adapt Tone'}
            </GradientButton>
            
            <GradientButton
              onClick={generateSpeech}
              disabled={loading || (!text.trim() && !adaptedText.trim())}
              size="lg"
              icon={loading ? <Loader2 className="animate-spin" /> : <Zap />}
            >
              {loading ? 'Generating...' : 'Generate Voice'}
            </GradientButton>
          </div>

          {/* Audio Player */}
          {audioUrl && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-6 bg-gray-900/50 rounded-lg"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={togglePlayback}
                    className="w-12 h-12 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center text-white"
                  >
                    {isPlaying ? <Pause /> : <Play />}
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={stopAllAudio}
                    className="w-10 h-10 rounded-full bg-gray-700 hover:bg-gray-600 flex items-center justify-center text-white transition-colors"
                  >
                    <Square className="w-4 h-4" />
                  </motion.button>
                  <div>
                    <p className="text-sm text-gray-400">Generated Audio</p>
                    <p className="text-xs text-gray-500">Ready to play</p>
                  </div>
                </div>
                
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={downloadAudio}
                  className="p-3 rounded-lg bg-gray-800 hover:bg-gray-700 transition-colors"
                >
                  <Download className="w-5 h-5" />
                </motion.button>
              </div>

              {/* Audio element */}
              <audio
                src={audioUrl}
                controls
                className="w-full mt-4 rounded-lg"
              />
            </motion.div>
          )}
        </motion.div>
      </div>

      {/* PDF Uploader Modal */}
      <AnimatePresence>
        {showPDFUploader && (
          <PDFUploader
            onTextExtracted={(extractedText) => {
              setText(extractedText);
              setShowPDFUploader(false);
            }}
            onClose={() => setShowPDFUploader(false)}
          />
        )}
      </AnimatePresence>
    </section>
  );
};

export default TTSGenerator;

// API Service for EchoVerse Backend Integration

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

class APIService {
  constructor() {
    this.baseURL = API_BASE_URL;
  }

  // Helper method for API calls
  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    
    try {
      const response = await fetch(url, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error(`API Error: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('API Request failed:', error);
      throw error;
    }
  }

  // Authentication APIs
  async signInWithEmail(email) {
    return this.request('/api/auth/email', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  }

  async verifyOTP(email, otp) {
    return this.request('/api/auth/verify', {
      method: 'POST',
      body: JSON.stringify({ email, otp }),
    });
  }

  async signInWithGoogle() {
    // Redirect to Google OAuth
    window.location.href = `${this.baseURL}/api/auth/google`;
  }

  async signOut() {
    return this.request('/api/auth/signout', {
      method: 'POST',
    });
  }

  async getCurrentUser() {
    return this.request('/api/auth/user');
  }

  // TTS Generation APIs
  async generateSpeech(data) {
    const formData = new FormData();
    formData.append('text', data.text);
    formData.append('provider', data.provider || 'gTTS');
    formData.append('model', data.model || 'default');
    formData.append('voice', data.voice || 'default');
    
    // Additional parameters based on provider
    if (data.provider === 'ElevenLabs') {
      formData.append('stability', data.stability || 0.5);
      formData.append('similarity_boost', data.similarity_boost || 0.75);
      formData.append('style', data.style || 0);
      formData.append('speaker_boost', data.speaker_boost || true);
    }

    const response = await fetch(`${this.baseURL}/api/generate`, {
      method: 'POST',
      body: formData,
      credentials: 'include',
    });

    if (!response.ok) {
      throw new Error('Failed to generate speech');
    }

    // Return audio blob
    return await response.blob();
  }

  // Get available providers and models
  async getProviders() {
    return this.request('/api/providers');
  }

  async getModels(provider) {
    return this.request(`/api/models/${provider}`);
  }

  async getVoices(provider, model) {
    return this.request(`/api/voices/${provider}/${model}`);
  }

  // User history and stats
  async getGenerationHistory() {
    return this.request('/api/history');
  }

  async getUsageStats() {
    return this.request('/api/stats');
  }

  // Projects
  async getProjects() {
    return this.request('/api/projects');
  }

  async createProject(name, description) {
    return this.request('/api/projects', {
      method: 'POST',
      body: JSON.stringify({ name, description }),
    });
  }

  async deleteProject(projectId) {
    return this.request(`/api/projects/${projectId}`, {
      method: 'DELETE',
    });
  }
}

export default new APIService();

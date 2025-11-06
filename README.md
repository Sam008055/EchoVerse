# 🎙️ EchoVerse - AI-Powered Text-to-Speech Platform

[![React](https://img.shields.io/badge/React-18-blue)](https://reactjs.org/)
[![Node.js](https://img.shields.io/badge/Node.js-16%2B-green)](https://nodejs.org/)
[![Supabase](https://img.shields.io/badge/Supabase-Auth-orange)](https://supabase.com/)
[![License](https://img.shields.io/badge/License-MIT-green)](LICENSE)

A stunning, production-ready TTS platform with modern React frontend, secure authentication, and powerful AI-powered text-to-speech capabilities.

## 🌟 Features

### 🔐 Authentication & Security
- **Email/Password Authentication** - Secure user registration with Supabase
- **Google OAuth** - One-click sign-in with Google
- **GitHub OAuth** - Alternative social login option
- **Session Management** - Persistent sessions with automatic token refresh
- **Protected Routes** - Automatic authentication checks

### 🎭 Tone-Adaptive Text Rewriting
- **Multiple Tones**: Neutral, Suspenseful, Inspiring, Calm, Energetic, Educational, Storytelling
- **AI-Powered**: IBM Watson Granite for intelligent text transformation
- **Side-by-Side Comparison**: View original and rewritten text
- **Preserves Meaning**: Maintains core content while adapting style

### 🎙️ High-Quality Text-to-Speech
- **100+ Languages**: Multi-language support
- **Voice Styles**: Customize narration with different voice styles
- **Natural Sound**: Powered by gTTS
- **Audio Customization**: Speed and pitch adjustments
- **Real-time Generation**: Instant audio preview

### 🎨 Modern User Interface
- **React 18** - Modern frontend with hooks
- **Framer Motion** - Smooth animations
- **Tailwind CSS** - Beautiful, responsive design
- **Glassmorphism** - Modern UI effects
- **Particle Background** - Interactive animations

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ and npm
- Python 3.8+ (optional, for Streamlit backend)
- Supabase account (free tier available)

### Frontend Setup (React)

1. **Clone the repository**
```bash
git clone https://github.com/yourusername/echoverse.git
cd echoverse/frontend
```

2. **Install dependencies**
```bash
npm install
```

3. **Configure environment**
Create `frontend/.env`:
```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

4. **Start development server**
```bash
npm run dev
```

Frontend runs at http://localhost:5173

### Backend Setup (Node.js TTS Service)

1. **Navigate to backend**
```bash
cd ../backend
```

2. **Install dependencies**
```bash
npm install
```

3. **Start backend server**
```bash
npm start
```

Backend runs at http://localhost:8000

### 🔐 Supabase Setup

1. **Create Supabase Project**: Go to [supabase.com](https://supabase.com)
2. **Get Credentials**: Project Settings → API → Copy URL and anon key
3. **Configure Authentication**:
   - Enable Email provider
   - (Optional) Enable Google OAuth
   - (Optional) Disable email confirmation for testing
4. **Add to `.env`**: Paste your credentials

## 📚 Usage

### Authentication

1. **Sign Up** (New Users)
   - Click "Sign Up Free" button
   - Choose method:
     - Email: Enter email/password
     - Google: One-click sign-up
   - Confirm email (if enabled)

2. **Sign In** (Existing Users)
   - Click "Sign In" button
   - Enter credentials or use social login
   - Automatically redirected to dashboard

### Text-to-Speech Workflow

1. **Enter Text**
   - Type or paste your text
   - Upload .txt or .md files

2. **Select Options**
   - Choose tone (Suspenseful, Inspiring, etc.)
   - Select language
   - Pick voice style

3. **Generate Audio**
   - Click "Generate Audio" button
   - Preview in browser
   - Download MP3 file

## 🎯 Use Cases

### 📚 Students
- Convert study materials to audio
- Listen to textbooks while commuting
- Create audio notes for revision

### 🎨 Content Creators
- Transform blog posts into podcasts
- Create audiobook versions of articles
- Generate voice-overs for videos

### ♿ Accessibility
- Support for visually impaired users
- Audio versions of documents
- Multi-language accessibility

### 📖 Authors & Writers
- Preview book narrations
- Test different tone styles
- Create audiobook prototypes

## 🛠️ Technology Stack

### Frontend
- **React 18** - Modern UI framework
- **Vite** - Lightning-fast build tool
- **Tailwind CSS** - Utility-first styling
- **Framer Motion** - Animation library
- **Supabase** - Authentication & backend

### Backend
- **Node.js** - TTS API server
- **Express** - Web framework
- **gTTS** - Text-to-Speech engine
- **Supabase Auth** - User management

### Optional
- **Python/Streamlit** - Alternative backend
- **IBM Watson** - AI text rewriting

## 📁 Project Structure

```
echoverse/
├── frontend/              # React application
│   ├── src/
│   │   ├── components/    # UI components
│   │   ├── contexts/      # Auth context
│   │   ├── services/      # Supabase & API
│   │   └── App.jsx        # Main app
│   ├── .env               # Supabase credentials
│   └── package.json       # Dependencies
│
├── backend/               # Node.js TTS server
│   ├── routes/            # API routes
│   ├── server.js          # Express server
│   └── package.json       # Dependencies
│
└── README.md             # This file
```

## ⚙️ Configuration

### Voice Styles
- **Neutral**: Standard narration (1.0x speed, normal pitch)
- **Suspenseful**: Slower, deeper voice (0.85x speed, 0.9x pitch)
- **Inspiring**: Faster, higher pitch (1.1x speed, 1.05x pitch)
- **Calm**: Slightly slower (0.9x speed, 0.95x pitch)
- **Energetic**: Much faster (1.2x speed, 1.1x pitch)

### Supported Languages
- English (en)
- Spanish (es)
- French (fr)
- German (de)
- Italian (it)
- Portuguese (pt)
- Hindi (hi)

## 🔧 Troubleshooting

### Authentication Issues

**Email not confirmed:**
- Check email inbox for confirmation link
- Or disable in Supabase: Authentication → Providers → Email → Turn OFF "Confirm email"

**Google Sign-In not working:**
- Configure Google OAuth in Supabase Dashboard
- Add authorized redirect URLs

**Session persists after logout:**
- Clear browser localStorage
- Run in console: `localStorage.clear(); location.reload();`

### Audio Generation Errors
- Ensure active internet connection (required for gTTS)
- Check text is not empty
- Try different language if issues persist

### Installation Problems
- Update npm: `npm install -g npm@latest`
- Clear cache: `npm cache clean --force`
- Delete `node_modules` and reinstall

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- IBM Watson for Granite AI models
- Google for Text-to-Speech technology
- Streamlit for the amazing web framework
- The open-source community

## 📧 Contact

For questions, suggestions, or issues:
- Open an issue on GitHub
- Email: your.email@example.com
- Twitter: @yourhandle

## 🗺️ Roadmap

### Completed ✅
- [x] Email/password authentication
- [x] Google OAuth integration
- [x] Modern React UI with animations
- [x] TTS generation with multiple languages
- [x] User session management

### In Progress 🛠️
- [ ] User dashboard with history
- [ ] Audio file management
- [ ] Premium voice options (ElevenLabs)

### Planned 💭
- [ ] Batch processing for multiple files
- [ ] Custom voice training
- [ ] Background music integration
- [ ] Chapter markers for long texts
- [ ] EPUB and PDF support
- [ ] Mobile app version

## ⭐ Show Your Support

If you find this project helpful, please give it a star! ⭐

---

**Built with ❤️ using AI and Python**

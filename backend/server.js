import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import fs from 'fs/promises';

// Import routes
import authRoutes from './routes/auth.js';
import ttsRoutes from './routes/tts.js';
import healthRoutes from './routes/health.js';

// Load environment variables
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 8000;

// CORS Configuration
const corsOptions = {
  origin: function (origin, callback) {
    const allowedOrigins = [
      'http://localhost:3000',
      'http://localhost:3001', 
      'http://localhost:5173',
      'http://localhost:5174',
      process.env.FRONTEND_URL
    ].filter(Boolean);
    
    // Allow requests with no origin (mobile apps, postman, etc)
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true
};

// Middleware
app.use(cors(corsOptions));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Create necessary directories
const createDirectories = async () => {
  const dirs = ['temp', 'audio_cache'];
  for (const dir of dirs) {
    const path = join(__dirname, dir);
    try {
      await fs.mkdir(path, { recursive: true });
    } catch (error) {
      console.error(`Error creating directory ${dir}:`, error);
    }
  }
};

// Routes
app.use('/api/health', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api', ttsRoutes);

// Static files for audio
app.use('/audio', express.static(join(__dirname, 'audio_cache')));

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    success: false, 
    error: 'Something went wrong!',
    message: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// Start server
const startServer = async () => {
  await createDirectories();
  
  app.listen(PORT, () => {
    console.log(`
╔═══════════════════════════════════════════════════╗
║                                                   ║
║     🎙️  EchoVerse TTS Backend Server             ║
║                                                   ║
║     Server running on: http://localhost:${PORT}     ║
║                                                   ║
║     Endpoints:                                    ║
║     • Health: GET  /api/health                   ║
║     • Auth:   POST /api/auth/signin              ║
║     • TTS:    POST /api/generate                 ║
║                                                   ║
╚═══════════════════════════════════════════════════╝
    `);
  });
};

startServer().catch(console.error);

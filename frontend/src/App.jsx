import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Features from './components/Features';
import ModelShowcase from './components/ModelShowcase';
import TTSGenerator from './components/TTSGenerator';
import Pricing from './components/Pricing';
import Footer from './components/Footer';
import ParticleBackground from './components/ParticleBackground';
import GlowingOrbs from './components/GlowingOrbs';
import SupabaseAuthModal from './components/SupabaseAuthModal';
import { useAuth } from './contexts/AuthContext';

function App() {
  const { user, isAuthenticated, signOut } = useAuth();
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authModalMode, setAuthModalMode] = useState('signup'); // Default to signup for new visitors
  const [showGenerator, setShowGenerator] = useState(false);
  const [backendStatus, setBackendStatus] = useState('checking');

  useEffect(() => {
    // Check backend status
    checkBackendStatus();
  }, []);

  const checkBackendStatus = async () => {
    try {
      const response = await fetch('http://localhost:8000/api/health');
      const data = await response.json();
      setBackendStatus(data.status === 'healthy' ? 'online' : 'offline');
    } catch (error) {
      setBackendStatus('offline');
      console.error('Backend is not running. Please start the backend server.');
    }
  };

  const handleAuthSuccess = (userData) => {
    setShowAuthModal(false);
    setShowGenerator(true);
  };

  const handleSignOut = async () => {
    await signOut();
    setShowGenerator(false);
  };

  const handleTryGenerator = () => {
    if (user) {
      setShowGenerator(true);
    } else {
      setAuthModalMode('signup');
      setShowAuthModal(true);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white overflow-x-hidden">
      {/* Animated Background Elements */}
      <ParticleBackground />
      <GlowingOrbs />
      
      {/* Backend Status Banner */}
      {backendStatus === 'offline' && (
        <div className="fixed top-0 left-0 right-0 bg-yellow-500/90 text-black p-3 text-center z-50">
          ⚠️ TTS Backend is offline (optional). To enable TTS generation, run: <code className="bg-black/20 px-2 py-1 rounded">cd backend && npm start</code>
        </div>
      )}
      
      {/* Welcome Banner for Logged In Users */}
      {user && !showGenerator && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="fixed top-20 left-1/2 -translate-x-1/2 bg-gradient-to-r from-purple-600 to-pink-600 px-6 py-3 rounded-full shadow-lg z-40"
        >
          <p className="text-white font-semibold flex items-center gap-2">
            🎉 Welcome, {user.email}! You're successfully logged in.
          </p>
        </motion.div>
      )}
      
      {/* Main Content */}
      <Navbar 
        user={user} 
        onSignIn={() => {
          setAuthModalMode('signin');
          setShowAuthModal(true);
        }}
        onSignUp={() => {
          setAuthModalMode('signup');
          setShowAuthModal(true);
        }}
        onSignOut={handleSignOut}
      />
      
      {showGenerator ? (
        <>
          <div className="pt-20">
            <TTSGenerator user={user} />
          </div>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowGenerator(false)}
            className="fixed top-24 left-8 z-40 px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors"
          >
            ← Back to Home
          </motion.button>
        </>
      ) : (
        <>
          <Hero 
            onGetStarted={() => {
              setAuthModalMode('signup');
              setShowAuthModal(true);
            }}
            onSignIn={() => {
              setAuthModalMode('signin');
              setShowAuthModal(true);
            }}
            onTryDemo={handleTryGenerator} 
          />
          <Features />
          <ModelShowcase />
          <Pricing />
        </>
      )}
      
      <Footer />
      
      {/* Auth Modal */}
      <SupabaseAuthModal 
        isOpen={showAuthModal}
        initialMode={authModalMode}
        onClose={() => setShowAuthModal(false)}
        onSuccess={handleAuthSuccess}
      />
      
      {/* Floating Action Button */}
      {!showGenerator && !user && (
        <motion.button
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 1 }}
          whileHover={{ scale: 1.1 }}
          onClick={() => {
            setAuthModalMode('signup');
            setShowAuthModal(true);
          }}
          className="fixed bottom-8 right-8 z-40 px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full font-semibold shadow-lg shadow-purple-500/25 flex items-center gap-2"
        >
          <Sparkles className="w-5 h-5" />
          Sign Up Free
        </motion.button>
      )}
      
      {/* Logged In User Action Button */}
      {!showGenerator && user && (
        <motion.button
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5 }}
          whileHover={{ scale: 1.1 }}
          onClick={() => setShowGenerator(true)}
          className="fixed bottom-8 right-8 z-40 px-6 py-3 bg-gradient-to-r from-green-500 to-blue-500 rounded-full font-semibold shadow-lg shadow-green-500/25 flex items-center gap-2"
        >
          🎤 Open TTS Generator
        </motion.button>
      )}
    </div>
  );
}

export default App;

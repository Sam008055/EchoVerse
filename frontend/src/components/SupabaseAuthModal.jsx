import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Mail, Lock, ArrowRight, CheckCircle, Eye, EyeOff, Github, Loader2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const SupabaseAuthModal = ({ isOpen, initialMode = 'signin', onClose, onSuccess }) => {
  const [mode, setMode] = useState(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  const { signInWithEmail, signUpWithEmail, signInWithGoogle, signInWithGitHub, resetPassword } = useAuth();
  
  // Update mode when initialMode changes
  React.useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
    }
  }, [initialMode, isOpen]);

  // Debug logging
  console.log('Modal State:', { isOpen, mode, initialMode });

  const handleEmailAuth = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Validation
    if (!email) {
      setError('Please enter your email');
      return;
    }

    if (mode === 'signup') {
      if (!password || password.length < 6) {
        setError('Password must be at least 6 characters');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match');
        return;
      }
    } else if (mode === 'signin' && !password) {
      setError('Please enter your password');
      return;
    }

    setLoading(true);

    try {
      let result;
      
      if (mode === 'signin') {
        result = await signInWithEmail(email, password);
        if (result.success) {
          onSuccess(result.user);
          onClose();
        }
      } else if (mode === 'signup') {
        result = await signUpWithEmail(email, password);
        if (result.success) {
          setSuccess('Account created! Please check your email to confirm.');
          // Clear form
          setEmail('');
          setPassword('');
          setConfirmPassword('');
        }
      } else if (mode === 'forgot') {
        result = await resetPassword(email);
        if (result.success) {
          setSuccess('Password reset email sent! Check your inbox.');
          setEmail('');
        }
      }

      if (!result.success) {
        setError(result.error);
      }
    } catch (err) {
      setError('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleSocialLogin = async (provider) => {
    setError('');
    setLoading(true);

    try {
      let result;
      if (provider === 'google') {
        result = await signInWithGoogle();
      } else if (provider === 'github') {
        result = await signInWithGitHub();
      }

      if (!result.success) {
        setError(result.error);
      }
      // Social login will redirect, so we don't need to close the modal
    } catch (err) {
      setError('Failed to connect with ' + provider);
    } finally {
      setLoading(false);
    }
  };

  const resetModal = () => {
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setError('');
    setSuccess('');
    setMode('signin');
    setShowPassword(false);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50"
          />

          {/* Modal */}
          <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="w-full max-w-md"
            >
              <div className="glass rounded-2xl p-8 bg-black">
              {/* Close button */}
              <button
                onClick={() => {
                  resetModal();
                  onClose();
                }}
                className="absolute right-4 top-4 p-2 rounded-lg hover:bg-white/10 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Header */}
              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Mail className="w-8 h-8 text-white" />
                </div>
                <h2 className="text-2xl font-bold mb-2">
                  {mode === 'signin' && 'Sign In to EchoVerse'}
                  {mode === 'signup' && 'Create Your Account'}
                  {mode === 'forgot' && 'Reset Password'}
                </h2>
                <p className="text-gray-400">
                  {mode === 'signin' && 'Welcome back! Please sign in to continue'}
                  {mode === 'signup' && '🚀 Create your free account with email or Google'}
                  {mode === 'forgot' && 'Enter your email to receive a reset link'}
                </p>
              </div>

              {/* Form */}
              <form onSubmit={handleEmailAuth} className="space-y-4">
                <div>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-4 py-3 bg-gray-900/50 border border-gray-700 rounded-lg focus:outline-none focus:border-purple-500 transition-colors"
                    disabled={loading}
                  />
                </div>

                {mode !== 'forgot' && (
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Password"
                      className="w-full px-4 py-3 bg-gray-900/50 border border-gray-700 rounded-lg focus:outline-none focus:border-purple-500 transition-colors pr-12"
                      disabled={loading}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1 hover:bg-gray-700 rounded transition-colors"
                    >
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                )}

                {mode === 'signup' && (
                  <div>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Confirm Password"
                      className="w-full px-4 py-3 bg-gray-900/50 border border-gray-700 rounded-lg focus:outline-none focus:border-purple-500 transition-colors"
                      disabled={loading}
                    />
                  </div>
                )}

                {/* Error and Success Messages */}
                {error && (
                  <motion.p
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-red-400 text-sm"
                  >
                    {error}
                  </motion.p>
                )}
                
                {success && (
                  <motion.p
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-green-400 text-sm"
                  >
                    {success}
                  </motion.p>
                )}

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg font-semibold hover:shadow-lg hover:shadow-purple-500/25 transition-all duration-300 disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      {mode === 'signin' && 'Sign In'}
                      {mode === 'signup' && 'Create Account'}
                      {mode === 'forgot' && 'Send Reset Link'}
                      <ArrowRight className="w-5 h-5" />
                    </>
                  )}
                </button>
              </form>

              {/* Social Login */}
              {mode !== 'forgot' && (
                <>
                  <div className="relative my-6">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-gray-700"></div>
                    </div>
                    <div className="relative flex justify-center text-sm">
                      <span className="px-2 bg-black/90 text-gray-300">
                        {mode === 'signup' ? '🌟 Or sign up instantly with' : 'Or continue with'}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => handleSocialLogin('google')}
                      disabled={loading}
                      className="flex items-center justify-center gap-2 px-4 py-3 bg-white/10 border border-white/20 rounded-lg hover:bg-white/20 transition-all duration-200 disabled:opacity-50 text-white font-medium"
                    >
                      <svg className="w-5 h-5" viewBox="0 0 24 24">
                        <path
                          fill="#4285F4"
                          d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                        />
                        <path
                          fill="#34A853"
                          d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                        />
                        <path
                          fill="#FBBC05"
                          d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                        />
                        <path
                          fill="#EA4335"
                          d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                        />
                      </svg>
                      {mode === 'signup' ? 'Sign up with Google' : 'Google'}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSocialLogin('github')}
                      disabled={loading}
                      className="flex items-center justify-center gap-2 px-4 py-3 bg-white/10 border border-white/20 rounded-lg hover:bg-white/20 transition-all duration-200 disabled:opacity-50 text-white font-medium"
                    >
                      <Github className="w-5 h-5" />
                      {mode === 'signup' ? 'Sign up with GitHub' : 'GitHub'}
                    </button>
                  </div>
                </>
              )}

              {/* Benefits for Sign Up */}
              {mode === 'signup' && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-4 p-3 bg-gradient-to-r from-purple-500/10 to-pink-500/10 rounded-lg border border-purple-500/20"
                >
                  <p className="text-xs text-gray-300 font-medium mb-2">✨ What you get for free:</p>
                  <ul className="text-xs text-gray-400 space-y-1">
                    <li>• 10,000 characters of text-to-speech</li>
                    <li>• Access to 100+ languages</li>
                    <li>• High-quality AI voices</li>
                    <li>• No credit card required</li>
                  </ul>
                </motion.div>
              )}

              {/* Mode Switcher */}
              <div className="mt-6 text-center text-sm">
                {mode === 'signin' && (
                  <>
                    <button
                      type="button"
                      onClick={() => setMode('forgot')}
                      className="text-gray-400 hover:text-white transition-colors"
                    >
                      Forgot password?
                    </button>
                    <div className="mt-2">
                      <span className="text-gray-300">Don't have an account? </span>
                      <button
                        type="button"
                        onClick={() => {
                          setMode('signup');
                          setError('');
                          setSuccess('');
                        }}
                        className="text-purple-400 hover:text-purple-300 font-semibold transition-colors underline"
                      >
                        Sign up
                      </button>
                    </div>
                  </>
                )}
                
                {mode === 'signup' && (
                  <div>
                    <span className="text-gray-300">Already have an account? </span>
                    <button
                      type="button"
                      onClick={() => {
                        setMode('signin');
                        setError('');
                        setSuccess('');
                      }}
                      className="text-purple-400 hover:text-purple-300 font-semibold transition-colors underline"
                    >
                      Sign in
                    </button>
                  </div>
                )}
                
                {mode === 'forgot' && (
                  <button
                    type="button"
                    onClick={() => {
                      setMode('signin');
                      setError('');
                      setSuccess('');
                    }}
                    className="text-purple-400 hover:text-purple-300 transition-colors"
                  >
                    Back to sign in
                  </button>
                )}
              </div>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
};

export default SupabaseAuthModal;

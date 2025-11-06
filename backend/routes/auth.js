import express from 'express';
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const router = express.Router();

// Demo mode flag (when Supabase is not configured)
const isDemoMode = !process.env.SUPABASE_URL || !process.env.SUPABASE_KEY;

// Initialize Supabase client only if credentials are available
let supabase = null;
if (!isDemoMode) {
  supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_KEY
  );
}

// Sign in with email (send OTP)
router.post('/signin', async (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ 
      success: false, 
      error: 'Email is required' 
    });
  }

  // Demo mode - always succeed
  if (isDemoMode) {
    return res.json({
      success: true,
      message: 'Demo mode: Use code 123456',
      demo: true
    });
  }

  try {
    const { data, error } = await supabase.auth.signInWithOtp({
      email: email,
    });

    if (error) {
      return res.status(400).json({ 
        success: false, 
        error: error.message 
      });
    }

    res.json({
      success: true,
      message: 'Verification code sent to your email'
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: 'Failed to send verification code' 
    });
  }
});

// Verify OTP
router.post('/verify', async (req, res) => {
  const { email, code } = req.body;

  if (!email || !code) {
    return res.status(400).json({ 
      success: false, 
      error: 'Email and code are required' 
    });
  }

  // Demo mode - accept code 123456
  if (isDemoMode) {
    if (code === '123456') {
      return res.json({
        success: true,
        session_id: 'demo-session-' + Date.now(),
        user: {
          email: email,
          authenticated: true,
          demo: true
        }
      });
    } else {
      return res.status(400).json({ 
        success: false, 
        error: 'Invalid code. Use 123456 for demo.' 
      });
    }
  }

  try {
    const { data, error } = await supabase.auth.verifyOtp({
      email: email,
      token: code,
      type: 'email'
    });

    if (error) {
      return res.status(400).json({ 
        success: false, 
        error: error.message 
      });
    }

    res.json({
      success: true,
      session_id: data.session?.access_token,
      user: {
        email: data.user?.email,
        authenticated: true
      }
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: 'Failed to verify code' 
    });
  }
});

// Sign out
router.post('/signout', async (req, res) => {
  // In demo mode, just return success
  if (isDemoMode) {
    return res.json({ success: true });
  }

  try {
    const { error } = await supabase.auth.signOut();
    
    if (error) {
      return res.status(400).json({ 
        success: false, 
        error: error.message 
      });
    }

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: 'Failed to sign out' 
    });
  }
});

// Get current user
router.get('/user', async (req, res) => {
  const authHeader = req.headers.authorization;
  
  // Demo mode
  if (isDemoMode) {
    return res.json({
      user: {
        email: 'demo@example.com',
        authenticated: true,
        demo: true
      }
    });
  }

  if (!authHeader) {
    return res.status(401).json({ 
      success: false, 
      error: 'No authorization header' 
    });
  }

  try {
    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error } = await supabase.auth.getUser(token);

    if (error || !user) {
      return res.status(401).json({ 
        success: false, 
        error: 'Invalid session' 
      });
    }

    res.json({
      user: {
        email: user.email,
        authenticated: true
      }
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: 'Failed to get user' 
    });
  }
});

export default router;

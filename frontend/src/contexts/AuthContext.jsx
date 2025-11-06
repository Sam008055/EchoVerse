import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/supabase';

const AuthContext = createContext({});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState(null);

  useEffect(() => {
    checkAuth();
    
    // Listen to auth changes
    const subscription = authService.onAuthStateChange((event, session) => {
      setSession(session);
      setUser(session?.user || null);
    });

    return () => subscription?.data?.subscription?.unsubscribe();
  }, []);

  const checkAuth = async () => {
    try {
      const currentUser = await authService.getCurrentUser();
      const currentSession = await authService.getSession();
      setUser(currentUser);
      setSession(currentSession);
    } catch (error) {
      console.error('Auth check failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const signUpWithEmail = async (email, password) => {
    try {
      const { data, error } = await authService.signUpWithEmail(email, password);
      if (error) throw error;
      return { success: true, data, message: 'Please check your email to confirm your account.' };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const signInWithEmail = async (email, password) => {
    try {
      const { data, error } = await authService.signInWithEmail(email, password);
      if (error) throw error;
      setUser(data.user);
      setSession(data.session);
      return { success: true, user: data.user };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const signInWithOtp = async (email) => {
    try {
      const { data, error } = await authService.signInWithOtp(email);
      if (error) throw error;
      return { success: true, message: 'Check your email for the login link!' };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const verifyOTP = async (email, otp) => {
    try {
      const { data, error } = await authService.verifyOtp(email, otp);
      if (error) throw error;
      setUser(data.user);
      setSession(data.session);
      return { success: true, user: data.user };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const signInWithGoogle = async () => {
    try {
      const { data, error } = await authService.signInWithGoogle();
      if (error) throw error;
      // Google OAuth will redirect, so we don't need to handle the response here
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const signInWithGitHub = async () => {
    try {
      const { data, error } = await authService.signInWithGitHub();
      if (error) throw error;
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const signOut = async () => {
    try {
      // Clear any old localStorage items from previous auth systems
      localStorage.removeItem('session_id');
      localStorage.removeItem('user_email');
      
      const { error } = await authService.signOut();
      if (error) throw error;
      setUser(null);
      setSession(null);
    } catch (error) {
      console.error('Sign out failed:', error);
    }
  };

  const resetPassword = async (email) => {
    try {
      const { data, error } = await authService.resetPassword(email);
      if (error) throw error;
      return { success: true, message: 'Password reset email sent!' };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const value = {
    user,
    session,
    loading,
    signUpWithEmail,
    signInWithEmail,
    signInWithOtp,
    verifyOTP,
    signInWithGoogle,
    signInWithGitHub,
    signOut,
    resetPassword,
    isAuthenticated: !!user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

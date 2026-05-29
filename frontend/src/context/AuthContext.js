'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authService } from '../services/api.js';

const AuthContext = createContext(null);

/**
 * Utility to decode JWT in-browser and extract expiration time (exp)
 */
function getTokenExpiry(token) {
  try {
    const base64Url = token.split('.')[1];
    if (!base64Url) return null;
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      window.atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    const payload = JSON.parse(jsonPayload);
    return payload.exp ? payload.exp * 1000 : null; // returns Unix milliseconds
  } catch (error) {
    console.error('Failed to decode JWT access token expiry:', error);
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [accessToken, setAccessToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  /**
   * Performs silent token refresh and fetches full user profile
   */
  const silentRefresh = useCallback(async () => {
    try {
      const data = await authService.refresh();
      if (data && data.accessToken) {
        setAccessToken(data.accessToken);
        
        // Fetch full profile with the newly retrieved token
        const profileData = await authService.getProfile(data.accessToken);
        if (profileData && profileData.user) {
          setUser(profileData.user);
          setErrorMsg('');
        }
        return data.accessToken;
      }
      return null;
    } catch (err) {
      // Unauthenticated state is completely normal on initial load for guests. Suppress warnings to keep the console clean.
      setUser(null);
      setAccessToken(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Log in user
   */
  const login = async (email, password) => {
    setLoading(true);
    setErrorMsg('');
    try {
      const data = await authService.login(email, password);
      setAccessToken(data.accessToken);
      
      // Load user profile
      const profileData = await authService.getProfile(data.accessToken);
      if (profileData && profileData.user) {
        setUser(profileData.user);
      }
      return profileData.user;
    } catch (err) {
      setErrorMsg(err.message || 'Login failed.');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  /**
   * Register a new user
   */
  const register = async (userData) => {
    setLoading(true);
    setErrorMsg('');
    try {
      const data = await authService.register(userData);
      setAccessToken(data.accessToken);
      
      // Load user profile
      const profileData = await authService.getProfile(data.accessToken);
      if (profileData && profileData.user) {
        setUser(profileData.user);
      }
      return profileData.user;
    } catch (err) {
      setErrorMsg(err.message || 'Registration failed.');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  /**
   * Log out user
   */
  const logout = async () => {
    setLoading(true);
    try {
      await authService.logout();
    } catch (err) {
      console.error('API logout request failed, proceeding to clear client states:', err);
    } finally {
      setUser(null);
      setAccessToken(null);
      setErrorMsg('');
      setLoading(false);
    }
  };

  /**
   * Update user profile details
   */
  const updateProfile = async (profileData) => {
    setErrorMsg('');
    try {
      const data = await authService.updateProfile(accessToken, profileData);
      if (data && data.user) {
        setUser(data.user);
      }
      return data.user;
    } catch (err) {
      setErrorMsg(err.message || 'Profile update failed.');
      throw err;
    }
  };

  // 1. Run silent refresh once on browser load
  useEffect(() => {
    silentRefresh();
  }, [silentRefresh]);

  // 2. Schedule proactive automatic token refresh before the active access token expires
  useEffect(() => {
    if (!accessToken) return;

    const expiryTime = getTokenExpiry(accessToken);
    if (!expiryTime) return;

    // Buffer: refresh token 1 minute before expiration
    const refreshBuffer = 60 * 1000;
    const timeUntilExpiry = expiryTime - Date.now();
    const delay = timeUntilExpiry - refreshBuffer;

    if (delay > 0) {
      console.log(`[AuthContext] Proactive refresh scheduled in ${Math.round(delay / 1000)} seconds.`);
      const timerId = setTimeout(() => {
        console.log('[AuthContext] Executing proactive background silent refresh...');
        silentRefresh();
      }, delay);

      return () => clearTimeout(timerId);
    } else {
      // Access token is already extremely close to expiring (or expired); refresh instantly
      console.log('[AuthContext] Access token close to expiry, refreshing instantly.');
      silentRefresh();
    }
  }, [accessToken, silentRefresh]);

  const value = {
    user,
    accessToken,
    loading,
    errorMsg,
    setErrorMsg,
    login,
    register,
    logout,
    silentRefresh,
    updateProfile
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be consumed within an AuthProvider');
  }
  return context;
}

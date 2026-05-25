import React, { createContext, useState, useEffect, useContext } from 'react';
import API from '../api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Auto-validate session on refresh
  useEffect(() => {
    const fetchCurrentUser = async () => {
      try {
        const res = await API.get('/auth/me');
        if (res.data) {
          setUser(res.data);
        }
      } catch (err) {
        console.log('[AUTH CONTEXT] No active session found.');
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    fetchCurrentUser();
  }, []);

  // Demo Sign In Bypass
  const loginDemo = async () => {
    setLoading(true);
    try {
      const res = await API.post('/auth/demo');
      if (res.data && res.data.user) {
        setUser(res.data.user);
        return { success: true };
      }
    } catch (err) {
      console.error('[AUTH CONTEXT] Demo login failed:', err);
      return { success: false, error: err.response?.data?.error || 'Failed to enter Demo Mode' };
    } finally {
      setLoading(false);
    }
  };

  // Google OAuth callback token injection (Optional, in case direct REST is chosen)
  const loginGoogleExchange = async (profileData) => {
    setLoading(true);
    try {
      const res = await API.post('/auth/google', profileData);
      if (res.data && res.data.user) {
        setUser(res.data.user);
        return { success: true };
      }
    } catch (err) {
      console.error('[AUTH CONTEXT] Google OAuth exchange failed:', err);
      return { success: false, error: err.response?.data?.error || 'Google login failed' };
    } finally {
      setLoading(false);
    }
  };

  // Log out
  const logout = async () => {
    try {
      await API.post('/auth/logout');
    } catch (err) {
      console.error('[AUTH CONTEXT] Error during logout API request:', err);
    } finally {
      setUser(null);
      window.location.href = '/login';
    }
  };

  return (
    <AuthContext.Provider value={{ user, setUser, loading, loginDemo, loginGoogleExchange, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return context;
};

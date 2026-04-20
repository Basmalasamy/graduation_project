import { createContext, useContext, useState, useEffect } from 'react';
import authService from '../services/authService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Check if user is logged in on mount (cookies are automatic)
  useEffect(() => {
    const storedUser = authService.getCurrentUser();
    if (storedUser) {
      setUser(storedUser);
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    try {
      setError(null);
      const data = await authService.login(email, password);
      // Flask sets HttpOnly cookies automatically
      // No token to store - just save user data for UI state
      if (data.user) {
        setUser(data.user);
        // Store minimal user info for session recovery (not token)
        localStorage.setItem('user', JSON.stringify(data.user));
      }
      return data;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const logout = async () => {
    try {
      await authService.logout();
    } finally {
      setUser(null);
      localStorage.removeItem('user');
      // No token to remove from headers
    }
  };

  const registerPatient = async (data) => {
    try {
      setError(null);
      const result = await authService.registerPatient(data);
      // Store pending user for verification step
      localStorage.setItem('pendingUser', JSON.stringify({ role: 'patient' }));
      return result;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const registerDoctor = async (data) => {
    try {
      setError(null);
      const result = await authService.registerDoctor(data);
      localStorage.setItem('pendingUser', JSON.stringify({ role: 'doctor' }));
      return result;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const refreshUser = async () => {
    // TODO: call GET /api/users/profile when that endpoint exists
    // For now, use stored user
    const stored = authService.getCurrentUser();
    if (stored) setUser(stored);
  };

  const value = {
    user,
    loading,
    error,
    isAuthenticated: !!user,
    login,
    logout,
    registerPatient,
    registerDoctor,
    refreshUser,
    clearError: () => setError(null),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;

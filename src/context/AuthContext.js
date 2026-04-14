import React, { createContext, useContext, useState, useEffect } from 'react';
import authService from '../services/authService';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isVerified, setIsVerified] = useState(true);
  const [isApproved, setIsApproved] = useState(true);

  useEffect(() => {
    // Check for existing user in localStorage (tokens are in HTTP-only cookies)
    const savedUser = localStorage.getItem('user');
    
    if (savedUser) {
      try {
        const parsedUser = JSON.parse(savedUser);
        setUser(parsedUser);
        setIsLoggedIn(true);
        setIsVerified(parsedUser.isVerified !== false);
        // For patients, they're auto-approved. For doctors, check status
        setIsApproved(parsedUser.role === 'patient' || parsedUser.role === 'admin' || parsedUser.status === 'verified');
      } catch (e) {
        localStorage.removeItem('user');
      }
    }
    setLoading(false);
  }, []);

  const login = (userData) => {
    // Store user data (tokens are in HTTP-only cookies from the API)
    localStorage.setItem('user', JSON.stringify(userData));
    
    setUser(userData);
    setIsLoggedIn(true);
    setIsVerified(userData.isVerified !== false);
    setIsApproved(userData.role === 'patient' || userData.role === 'admin' || userData.status === 'verified');
  };

  const logout = async () => {
    // Call the logout API to clear cookies
    try {
      await authService.logout();
    } catch (error) {
      console.error('Logout error:', error);
    }
    
    localStorage.removeItem('authToken');
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('pendingUser');
    setUser(null);
    setIsLoggedIn(false);
    setIsVerified(true);
    setIsApproved(true);
  };

  const updateUser = (userData) => {
    // Update user data while keeping the session
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
  };

  const checkApprovalStatus = async () => {
    // Call the backend to check if doctor is approved
    // Note: This would need a backend endpoint. For now, check local user data
    const currentUser = authService.getCurrentUser();
    if (currentUser) {
      const approved = currentUser.role === 'patient' || currentUser.role === 'admin' || currentUser.status === 'verified';
      setIsApproved(approved);
      return approved;
    }
    return false;
  };

  const value = {
    user,
    isLoggedIn,
    loading,
    isVerified,
    isApproved,
    login,
    logout,
    updateUser,
    checkApprovalStatus,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

import React, { createContext, useContext, useState, useEffect } from 'react';
import authService, { USER_STATUS } from '../services/authService';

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
  const [userStatus, setUserStatus] = useState(USER_STATUS.PENDING_VERIFICATION);

  const getIsVerified = (status) => {
    return status === USER_STATUS.ACTIVE || status === USER_STATUS.PENDING_ADMIN_APPROVAL;
  };

  const getIsApproved = (status, role) => {
    if (role === 'patient' || role === 'admin') return true;
    return status === USER_STATUS.ACTIVE;
  };

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    
    if (savedUser) {
      try {
        const parsedUser = JSON.parse(savedUser);
        setUser(parsedUser);
        setIsLoggedIn(true);
        setUserStatus(parsedUser.status || USER_STATUS.PENDING_VERIFICATION);
      } catch (e) {
        localStorage.removeItem('user');
      }
    }
    setLoading(false);
  }, []);

  const login = (userData) => {
    localStorage.setItem('user', JSON.stringify(userData));
    
    setUser(userData);
    setIsLoggedIn(true);
    setUserStatus(userData.status || USER_STATUS.PENDING_VERIFICATION);
  };

  const logout = async () => {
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
    setUserStatus(USER_STATUS.PENDING_VERIFICATION);
  };

  const updateUser = (userData) => {
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
    setUserStatus(userData.status || USER_STATUS.PENDING_VERIFICATION);
  };

  const checkVerificationStatus = async () => {
    try {
      const updatedUser = await authService.checkVerificationStatus();
      if (updatedUser) {
        updateUser(updatedUser);
        return updatedUser;
      }
      return null;
    } catch (error) {
      console.error('Verification check error:', error);
      return null;
    }
  };

  const checkApprovalStatus = async () => {
    try {
      const updatedUser = await authService.checkApprovalStatus();
      if (updatedUser) {
        updateUser(updatedUser);
        return updatedUser;
      }
      return null;
    } catch (error) {
      console.error('Approval check error:', error);
      return null;
    }
  };

  const value = {
    user,
    isLoggedIn,
    loading,
    userStatus,
    isVerified: getIsVerified(userStatus),
    isApproved: getIsApproved(userStatus, user?.role),
    login,
    logout,
    updateUser,
    checkVerificationStatus,
    checkApprovalStatus,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

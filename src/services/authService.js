// This file handles all login/register functions
import api from './api';

// Demo credentials for testing without backend
const DEMO_USERS = [
  { email: 'admin@demo.com', password: 'demo123', role: 'admin', name: 'Admin User', isVerified: true, status: 'verified' },
  { email: 'doctor@demo.com', password: 'demo123', role: 'doctor', name: 'Dr. John Smith', isVerified: true, status: 'verified' },
  { email: 'patient@demo.com', password: 'demo123', role: 'patient', name: 'Jane Patient', isVerified: true, status: 'verified' },
];

const authService = {
  // Login function - sends email and password to backend
  // Backend returns tokens in HTTP-only cookies, not in response body
  login: async (email, password) => {
    // Check for demo credentials first
    const demoUser = DEMO_USERS.find(u => u.email === email && u.password === password);
    if (demoUser) {
      const { password: _, ...userWithoutPassword } = demoUser;
      localStorage.setItem('user', JSON.stringify(userWithoutPassword));
      return {
        success: true,
        user: userWithoutPassword
      };
    }
    
    try {
      const response = await api.post('/auth/login', {
        email,
        password
      });
      
      // If login successful, save user data from response
      // Tokens are stored in HTTP-only cookies by the backend
      if (response.data.success) {
        localStorage.setItem('user', JSON.stringify(response.data.user));
      }
      
      return response.data;
    } catch (error) {
      throw error.response?.data?.message || 'Login failed. Please try again.';
    }
  },

  // Patient Registration
  registerPatient: async (userData) => {
    try {
      const response = await api.post('/auth/patient/signup', userData);
      return response.data;
    } catch (error) {
      throw error.response?.data?.message || 'Registration failed. Please try again.';
    }
  },

  // Doctor Registration
  registerDoctor: async (userData) => {
    try {
      const response = await api.post('/auth/doctor/signup', userData);
      return response.data;
    } catch (error) {
      throw error.response?.data?.message || 'Registration failed. Please try again.';
    }
  },

  // Verify patient email with verification code
  verifyPatientEmail: async (code) => {
    try {
      const response = await api.post('/auth/patient/verify-email', {
        code
      });
      
      // After verification, tokens are in cookies, just save user
      if (response.data.success && response.data.user) {
        localStorage.setItem('user', JSON.stringify(response.data.user));
      }
      
      return response.data;
    } catch (error) {
      throw error.response?.data?.message || 'Email verification failed. Please try again.';
    }
  },

  // Verify doctor email with verification code
  verifyDoctorEmail: async (code) => {
    try {
      const response = await api.post('/auth/doctor/verify-email', {
        code
      });
      
      // After verification, tokens are in cookies, just save user
      if (response.data.success && response.data.user) {
        localStorage.setItem('user', JSON.stringify(response.data.user));
      }
      
      return response.data;
    } catch (error) {
      throw error.response?.data?.message || 'Email verification failed. Please try again.';
    }
  },

  // Resend verification code for patient
  resendPatientVerificationCode: async () => {
    try {
      const response = await api.post('/auth/patient/resend-code');
      return response.data;
    } catch (error) {
      throw error.response?.data?.message || 'Failed to resend verification code.';
    }
  },

  // Resend verification code for doctor
  resendDoctorVerificationCode: async () => {
    try {
      const response = await api.post('/auth/doctor/resend-code');
      return response.data;
    } catch (error) {
      throw error.response?.data?.message || 'Failed to resend verification code.';
    }
  },

  // Forgot password - send reset email
  forgotPassword: async (email) => {
    try {
      const response = await api.post('/account/forgot-password', {
        email
      });
      return response.data;
    } catch (error) {
      throw error.response?.data?.message || 'Failed to send reset email. Please try again.';
    }
  },

  // Reset password with code
  resetPassword: async (code, newPassword) => {
    try {
      const response = await api.post('/account/reset-password', {
        code,
        password: newPassword
      });
      
      return response.data;
    } catch (error) {
      throw error.response?.data?.message || 'Failed to reset password. Please try again.';
    }
  },

  // Resend reset code
  resendResetCode: async () => {
    try {
      const response = await api.post('/account/resend-reset-code');
      return response.data;
    } catch (error) {
      throw error.response?.data?.message || 'Failed to resend reset code.';
    }
  },

  // Logout function
  logout: async () => {
    try {
      await api.post('/auth/logout');
    } catch (error) {
      // Continue with logout even if API call fails
      console.error('Logout API error:', error);
    } finally {
      localStorage.removeItem('authToken');
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      localStorage.removeItem('pendingUser');
    }
  },

  // Check if user is logged in
  isLoggedIn: () => {
    // Check for user in localStorage (tokens are in cookies)
    return !!localStorage.getItem('user');
  },

  // Get current user
  getCurrentUser: () => {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  },

  // Get user role (patient, doctor, or admin)
  getUserRole: () => {
    const user = authService.getCurrentUser();
    return user?.role || null;
  },

  // Check if user is verified
  isVerified: () => {
    const user = authService.getCurrentUser();
    return user?.isVerified !== false;
  },

  // Check if user is approved (for doctors)
  isApproved: () => {
    const user = authService.getCurrentUser();
    // Patients are automatically approved
    if (user?.role === 'patient') return true;
    // Admins don't need approval
    if (user?.role === 'admin') return true;
    return user?.status === 'verified';
  }
};

export default authService;

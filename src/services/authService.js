import api from './api';

export const USER_STATUS = {
  PENDING_VERIFICATION: 'PENDING_VERIFICATION',
  PENDING_ADMIN_APPROVAL: 'PENDING_ADMIN_APPROVAL',
  ACTIVE: 'ACTIVE',
  REJECTED: 'REJECTED',
};

const DEVELOPMENT_MODE = true;

const devAuthSimulate = (data, delay = 800) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(data);
    }, delay);
  });
};

const authService = {
  login: async (email, password) => {
    if (DEVELOPMENT_MODE) {
      if (email && password) {
        return devAuthSimulate({ success: false, message: 'Invalid email or password' });
      }
    }
    try {
      const response = await api.post('/auth/login', {
        email,
        password
      });
      
      if (response.data.success) {
        localStorage.setItem('user', JSON.stringify(response.data.user));
      }
      
      return response.data;
    } catch (error) {
      throw error.response?.data?.message || 'Login failed. Please try again.';
    }
  },

  registerPatient: async (userData) => {
    if (DEVELOPMENT_MODE) {
      const pendingUser = {
        email: userData.email,
        role: 'patient',
        status: USER_STATUS.PENDING_VERIFICATION,
      };
      localStorage.setItem('pendingUser', JSON.stringify(pendingUser));
      return devAuthSimulate({ success: true, message: 'Verification code sent' });
    }
    try {
      const response = await api.post('/auth/patient/signup', userData);
      return response.data;
    } catch (error) {
      throw error.response?.data?.message || 'Registration failed. Please try again.';
    }
  },

  registerDoctor: async (userData) => {
    if (DEVELOPMENT_MODE) {
      const pendingUser = {
        email: userData.email,
        role: 'doctor',
        status: USER_STATUS.PENDING_VERIFICATION,
      };
      localStorage.setItem('pendingUser', JSON.stringify(pendingUser));
      return devAuthSimulate({ success: true, message: 'Verification code sent' });
    }
    try {
      const response = await api.post('/auth/doctor/signup', userData);
      return response.data;
    } catch (error) {
      throw error.response?.data?.message || 'Registration failed. Please try again.';
    }
  },

  verifyPatientEmail: async (code) => {
    if (DEVELOPMENT_MODE) {
      const pendingUserData = localStorage.getItem('pendingUser');
      const pendingUser = pendingUserData ? JSON.parse(pendingUserData) : {};
      
      if (code.length === 6) {
        const verifiedUser = {
          ...pendingUser,
          isVerified: true,
          status: USER_STATUS.ACTIVE,
          fullName: pendingUser.fullName || 'Patient User',
        };
        return devAuthSimulate({ success: true, user: verifiedUser });
      }
      return { success: false, message: 'Invalid verification code' };
    }
    try {
      const response = await api.post('/auth/patient/verify-email', {
        code
      });
      
      if (response.data.success && response.data.user) {
        localStorage.setItem('user', JSON.stringify(response.data.user));
      }
      
      return response.data;
    } catch (error) {
      throw error.response?.data?.message || 'Email verification failed. Please try again.';
    }
  },

  verifyDoctorEmail: async (code) => {
    if (DEVELOPMENT_MODE) {
      const pendingUserData = localStorage.getItem('pendingUser');
      const pendingUser = pendingUserData ? JSON.parse(pendingUserData) : {};
      
      if (code.length === 6) {
        const verifiedUser = {
          ...pendingUser,
          isVerified: true,
          status: USER_STATUS.PENDING_ADMIN_APPROVAL,
          fullName: pendingUser.fullName || 'Doctor User',
        };
        return devAuthSimulate({ success: true, user: verifiedUser });
      }
      return { success: false, message: 'Invalid verification code' };
    }
    try {
      const response = await api.post('/auth/doctor/verify-email', {
        code
      });
      
      if (response.data.success && response.data.user) {
        localStorage.setItem('user', JSON.stringify(response.data.user));
      }
      
      return response.data;
    } catch (error) {
      throw error.response?.data?.message || 'Email verification failed. Please try again.';
    }
  },

  resendPatientVerificationCode: async () => {
    if (DEVELOPMENT_MODE) {
      return devAuthSimulate({ success: true, message: 'Verification code resent' });
    }
    try {
      const response = await api.post('/auth/patient/resend-code');
      return response.data;
    } catch (error) {
      throw error.response?.data?.message || 'Failed to resend verification code.';
    }
  },

  resendDoctorVerificationCode: async () => {
    if (DEVELOPMENT_MODE) {
      return devAuthSimulate({ success: true, message: 'Verification code resent' });
    }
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

  getUserStatus: () => {
    const user = authService.getCurrentUser();
    return user?.status || USER_STATUS.PENDING_VERIFICATION;
  },

  checkVerificationStatus: async () => {
    try {
      const response = await api.get('/auth/verification-status');
      if (response.data.success) {
        const user = response.data.user;
        localStorage.setItem('user', JSON.stringify(user));
        return user;
      }
      return null;
    } catch (error) {
      throw error.response?.data?.message || 'Failed to check verification status.';
    }
  },

  checkApprovalStatus: async () => {
    try {
      const response = await api.get('/auth/approval-status');
      if (response.data.success) {
        const user = response.data.user;
        localStorage.setItem('user', JSON.stringify(user));
        return user;
      }
      return null;
    } catch (error) {
      throw error.response?.data?.message || 'Failed to check approval status.';
    }
  }
};

export default authService;

import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import logo from '../../assets/images/RSlogo2.png';

const ResetPassword = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [formData, setFormData] = useState({
    email: '',
    code: '',
    password: '',
    confirmPassword: '',
  });

  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const validateForm = () => {
    const newErrors = {};

    if (!formData.email) {
      newErrors.email = 'Email is required';
    }

    if (!formData.code) {
      newErrors.code = 'Code is required';
    } else if (formData.code.length !== 6) {
      newErrors.code = 'Code must be 6 digits';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters';
    } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(formData.password)) {
      newErrors.password =
        'Password must contain uppercase, lowercase, and number';
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setIsLoading(true);
    setErrors({});

    try {
      const { default: authService } = await import(
        '../../services/authService'
      );

      const response = await authService.resetPassword({
        email: formData.email,
        code: formData.code,
        new_password: formData.password,
      });

      // لو الباك بيرجع user + token
      if (response.user && response.token) {
        login(response.user, response.token);

        if (response.user.role === 'doctor') {
          navigate('/doctor/dashboard');
        } else if (response.user.role === 'admin') {
          navigate('/admin/dashboard');
        } else {
          navigate('/patient/dashboard');
        }
      } else {
        setIsSuccess(true);
      }
    } catch (error) {
      setErrors({
        general:
          error.response?.data?.error ||
          error.message ||
          'Failed to reset password',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const containerStyle = {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FCE7F3',
    padding: '20px',
  };

  const cardContainerStyle = {
    backgroundColor: '#ffffff',
    padding: '48px',
    borderRadius: '16px',
    boxShadow: '0 10px 40px rgba(219, 39, 119, 0.15)',
    width: '100%',
    maxWidth: '420px',
    textAlign: 'center',
  };

  const iconStyle = {
    width: '80px',
    height: '80px',
    borderRadius: '50%',
    backgroundColor: '#FCE7F3',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    margin: '0 auto 24px',
    fontSize: '36px',
  };

  const titleStyle = {
    fontSize: '24px',
    fontWeight: '700',
    color: '#831843',
    marginBottom: '12px',
  };

  const descriptionStyle = {
    fontSize: '14px',
    color: '#9D174D',
    marginBottom: '32px',
  };

  if (isSuccess) {
    return (
      <div style={containerStyle}>
        <div style={cardContainerStyle}>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>✅</div>
          <h2 style={titleStyle}>Password Reset</h2>
          <p style={descriptionStyle}>
            Your password has been successfully reset.
          </p>

          <Button
            onClick={() => navigate('/login')}
            variant="primary"
            style={{ width: '100%' }}
          >
            Go to Login
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div style={containerStyle}>
      <div style={cardContainerStyle}>
        <div style={iconStyle}>🔒</div>

        <h2 style={titleStyle}>Reset Password</h2>
        <p style={descriptionStyle}>
          Enter the code sent to your email
        </p>

        {errors.general && (
          <div style={{ color: 'red', marginBottom: '10px' }}>
            {errors.general}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <Input
            label="Email"
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            error={errors.email}
            required
          />

          <Input
            label="Code"
            type="text"
            name="code"
            value={formData.code}
            onChange={handleChange}
            error={errors.code}
            required
          />

          <Input
            label="New Password"
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            error={errors.password}
            required
          />

          <Input
            label="Confirm Password"
            type="password"
            name="confirmPassword"
            value={formData.confirmPassword}
            onChange={handleChange}
            error={errors.confirmPassword}
            required
          />

          <Button
            type="submit"
            disabled={isLoading}
            style={{ width: '100%', marginTop: '10px' }}
          >
            {isLoading ? 'Resetting...' : 'Reset Password'}
          </Button>
        </form>

        <div style={{ marginTop: '20px' }}>
          <Link to="/login">Back to Login</Link>
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;


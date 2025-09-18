import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import ThreeDBackground from '../components/ThreeDBackground';
import FloatingAboutUs from '../components/FloatingAboutUs';
import axios from 'axios';

const Login = () => {
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [validationErrors, setValidationErrors] = useState({
    username: false,
    password: false
  });
  
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    // Clear messages when user starts typing
    if (error) setError('');
    if (success) setSuccess('');
    // Clear validation errors when user starts typing
    if (validationErrors[e.target.name]) {
      setValidationErrors({
        ...validationErrors,
        [e.target.name]: false
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    // Validation: Check for empty fields
    if (!formData.username.trim() || !formData.password.trim()) {
      setError('Please enter both username and password.');
      setValidationErrors({
        username: !formData.username.trim(),
        password: !formData.password.trim()
      });
      setLoading(false);
      return;
    }

    // Clear validation errors if all fields are filled
    setValidationErrors({
      username: false,
      password: false
    });

    try {
      console.log('Login: Attempting to login with:', formData.username);
      const result = await login(formData);
      
      console.log('Login: Result received:', result);
      
      if (result.success) {
        console.log('Login: Success! Navigating to dashboard...');
        const userRole = result.user?.role || 'user';
        const roleText = userRole.charAt(0).toUpperCase() + userRole.slice(1);
        setSuccess(`Login successful! Welcome ${roleText}. Redirecting to your dashboard...`);
        // Add a small delay to show success message before navigation
        setTimeout(() => {
          navigate('/dashboard');
        }, 2000);
      } else {
        console.error('Login: Failed with message:', result.message);
        // Handle different types of error messages
        if (result.message && (result.message.toLowerCase().includes('invalid credentials') || 
                               result.message.toLowerCase().includes('invalid username') ||
                               result.message.toLowerCase().includes('invalid password') ||
                               result.message.toLowerCase().includes('unauthorized'))) {
          setError('Invalid username or password. Please try again.');
        } else if (result.message && result.message.toLowerCase().includes('inactive')) {
          setError('Your account has been deactivated. Please contact the administrator.');
        } else {
          setError('Invalid username or password. Please try again.');
        }
      }
    } catch (error) {
      console.error('Login: Exception caught:', error);
      console.error('Login: Error details:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
        statusText: error.response?.statusText
      });
      
      if (error.message && error.message.includes('Network Error')) {
        setError('Unable to connect to server. Please ensure the backend server is running on port 3001.');
      } else if (error.code === 'ECONNREFUSED' || error.message.includes('ECONNREFUSED')) {
        setError('Connection refused. Backend server is not running. Please start the server and try again.');
      } else if (error.response?.status === 404) {
        setError('Login endpoint not found. Please check if the backend server is configured correctly.');
      } else if (error.response?.status === 500) {
        setError('Server error occurred. Please check the backend server logs.');
      } else {
        setError('Invalid username or password. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };
  return (
    <>
      <ThreeDBackground />
      <FloatingAboutUs />
      <div className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center" style={{zIndex: 1}}>
        <div className="card p-4 shadow" style={{maxWidth: 400, width: '100%'}}>
         
          
          <div className="text-center mb-2">
            <div className="zra-logo" style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              padding: '10px'
            }}>
              {/* ZRA Logo Image */}
              <img 
                src="/images/zralogo.png" 
                alt="ZRA Logo" 
                style={{
                  maxWidth: '150px',
                  height: 'auto',
                  marginBottom: '1px'
                }}
              />
            </div>
          </div>
          
           {/* Title at the top */}
          <h3 className="text-center fw-bold mb-3" style={{color: '#0d6efd', fontSize: '1.4rem',marginTop: '-20px'}}>
            Online Help Desk Management System
          </h3>
          <h2 className="mb-4 text-center fw-bold">LOGIN</h2>

          {success && (
            <div className="alert alert-success alert-dismissible fade show" role="alert" style={{
              border: '1px solid #d4edda',
              borderRadius: '8px',
              backgroundColor: '#d1e7dd',
              color: '#0f5132'
            }}>
              <i className="bi bi-check-circle-fill me-2" style={{color: '#198754'}}></i>
              <strong>Success!</strong> {success}
              <button type="button" className="btn-close" onClick={() => setSuccess('')}></button>
            </div>
          )}
          
          {error && (
            <div className="alert alert-danger alert-dismissible fade show" role="alert" style={{
              border: '1px solid #f5c2c7',
              borderRadius: '8px',
              backgroundColor: '#f8d7da',
              color: '#842029'
            }}>
              <i className="bi bi-exclamation-triangle-fill me-2" style={{color: '#dc3545'}}></i>
              <strong>Error!</strong> {error}
              <button type="button" className="btn-close" onClick={() => setError('')}></button>
            </div>
          )}
          
          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label htmlFor="username" className="form-label">Username</label>
              <div className="position-relative">
                <i className="bi bi-person position-absolute" style={{color: '#007bff', fontSize: '18px', left: '12px', top: '50%', transform: 'translateY(-50%)', zIndex: 1, pointerEvents: 'none'}}></i>
                <input 
                  type="text" 
                  className={`form-control ${validationErrors.username ? 'is-invalid' : ''}`}
                  id="username"
                  name="username"
                  value={formData.username}
                  onChange={handleChange}
                  placeholder="Enter username" 
                  style={{paddingLeft: '38px', position: 'relative', zIndex: 2}}
                  required 
                  minLength="1"
                  autoComplete="username"
                />
              </div>
            </div>
            <div className="mb-3">
              <label htmlFor="password" className="form-label">Password</label>
              <div className="position-relative">
                <i className="bi bi-lock position-absolute" style={{color: '#007bff', fontSize: '18px', left: '12px', top: '50%', transform: 'translateY(-50%)', zIndex: 1, pointerEvents: 'none'}}></i>
                <input 
                  type={showPassword ? "text" : "password"} 
                  className={`form-control ${validationErrors.password ? 'is-invalid' : ''}`}
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Password" 
                  style={{paddingLeft: '38px', paddingRight: '38px', position: 'relative', zIndex: 2}}
                  required 
                  minLength="1"
                  autoComplete="current-password"
                />
                <i 
                  className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'} position-absolute`} 
                  style={{
                    color: '#6c757d', 
                    right: '12px', 
                    top: '50%', 
                    transform: 'translateY(-50%)', 
                    cursor: 'pointer',
                    zIndex: 3
                  }}
                  onClick={() => setShowPassword(!showPassword)}
                  title={showPassword ? 'Hide password' : 'Show password'}
                ></i>
              </div>
            </div>
            <button 
              type="submit" 
              className="btn btn-primary w-100"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                  Logging in...
                </>
              ) : (
                'Login'
              )}
            </button>
          </form>
          {/* Registration link removed: Only Admin can add users */}
        </div>
      </div>
    </>
  );
};

export default Login;

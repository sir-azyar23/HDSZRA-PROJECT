import React, { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is logged in on app start
    const storedToken = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');
    
    console.log('AuthContext: Checking stored credentials...', { 
      hasToken: !!storedToken, 
      hasUser: !!storedUser 
    });
    
    if (storedToken && storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        
        // Validate that the user object has required fields
        if (parsedUser && parsedUser.id && parsedUser.username) {
          console.log('AuthContext: Restoring user session:', parsedUser);
          setToken(storedToken);
          setUser(parsedUser);
        } else {
          console.warn('AuthContext: Invalid user data found, clearing localStorage');
          localStorage.removeItem('token');
          localStorage.removeItem('user');
        }
      } catch (error) {
        console.error('AuthContext: Error parsing stored user data:', error);
        // Clear any corrupted or invalid auth data
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      }
    } else if (storedToken || storedUser) {
      // If only one exists, clear both to prevent JWT signature mismatch issues
      console.warn('AuthContext: Incomplete auth data found, clearing localStorage to prevent JWT errors');
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
    setLoading(false);
  }, []);

  const login = async (credentials) => {
    try {
      // Clear any existing stale tokens before login attempt
      console.log('AuthContext: Clearing any existing tokens before login...');
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      setUser(null);
      setToken(null);
      
      console.log('AuthContext: Attempting login...', credentials.username);
      const response = await authAPI.login(credentials);
      
      console.log('AuthContext: Login response:', response);
      
      if (response.success) {
        const { user: userData, token: userToken } = response;
        
        console.log('AuthContext: Setting user data:', userData);
        setUser(userData);
        setToken(userToken);
        
        localStorage.setItem('token', userToken);
        localStorage.setItem('user', JSON.stringify(userData));
        
        return { success: true };
      } else {
        console.error('AuthContext: Login failed:', response.message || response.error);
        return { success: false, message: response.message || response.error || 'Login failed' };
      }
    } catch (error) {
      console.error('Login error:', error);
      
      // Handle different error response formats
      let errorMessage = 'Login failed. Please try again.';
      
      if (error.response?.data?.error) {
        errorMessage = error.response.data.error;
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      return { 
        success: false, 
        message: errorMessage
      };
    }
  };



  const logout = () => {
    console.log('AuthContext: Logging out...');
    authAPI.logout();
    setUser(null);
    setToken(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  };

  const updateUser = (updatedUserData) => {
    console.log('AuthContext: Updating user data...', updatedUserData);
    const newUserData = { ...user, ...updatedUserData };
    setUser(newUserData);
    localStorage.setItem('user', JSON.stringify(newUserData));
  };

  const isAuthenticated = () => {
    const result = !!(user && token);
    console.log('AuthContext: isAuthenticated check:', { user: !!user, token: !!token, result });
    return result;
  };

  const value = {
    user,
    token,
    login,
    logout,
    updateUser,
    isAuthenticated,
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

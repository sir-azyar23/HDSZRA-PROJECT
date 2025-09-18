import axios from 'axios';

// Create axios instance with base configuration
const API_BASE_URL = 'http://localhost:8080/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add request interceptor to include auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: async (credentials) => {
    const response = await api.post('/auth/login', credentials);
    return response.data;
  },
  

  
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }
};

// Users API
export const usersAPI = {
  getAllUsers: async () => {
    const response = await api.get('/users');
    return response.data;
  },
  
  getUserById: async (id) => {
    const response = await api.get(`/users/${id}`);
    return response.data;
  },
  
  updateUserStatus: async (id, isActive) => {
    const response = await api.patch(`/users/${id}/status`, { isActive });
    return response.data;
  },
  
  updateUser: async (id, userData) => {
    const response = await api.put(`/users/${id}`, userData);
    return response.data;
  },
  
  deleteUser: async (id) => {
    const response = await api.delete(`/users/${id}`);
    return response.data;
  },

  // Admin: create new user (staff/support)
  createUser: async (userData) => {
    // Only admin should call this
    const response = await api.post('/users', userData);
    return response.data;
  },

  // Update current user's profile
  updateProfile: async (profileData) => {
    const response = await api.put('/users/profile', profileData);
    return response.data;
  },

  // Change current user's password
  changePassword: async (passwordData) => {
    const response = await api.put('/users/change-password', passwordData);
    return response.data;
  }
};

// Issues API
export const issuesAPI = {
  getAllIssues: async () => {
    const response = await api.get('/issues');
    return response.data;
  },
  
  getIssueById: async (id) => {
    const response = await api.get(`/issues/${id}`);
    return response.data;
  },
  
  getIssuesByUserId: async (userId) => {
    const response = await api.get(`/issues/user/${userId}`);
    return response.data;
  },
  
  createIssue: async (issueData) => {
    const response = await api.post('/issues', issueData);
    return response.data;
  },
  
  updateIssue: async (id, issueData) => {
    const response = await api.patch(`/issues/${id}/status`, issueData);
    return response.data;
  },
  
  deleteIssue: async (id) => {
    await api.delete(`/issues/${id}`);
  }
};

export default api;

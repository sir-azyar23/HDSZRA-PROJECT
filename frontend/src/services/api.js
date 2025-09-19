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
    if (error.response?.status === 401 || error.response?.status === 403) {
      // Token expired, invalid, or JWT signature mismatch
      console.warn('API: Authentication error detected, clearing tokens');
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      
      // Only redirect if not already on login page
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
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
    console.log('API: Creating issue with data:', issueData);
    
    try {
      // If a File is provided in issueData.incidentImage, send as FormData
      if (issueData && issueData.incidentImage instanceof File) {
        console.log('API: Sending as FormData with image:', issueData.incidentImage.name);
        
        const form = new FormData();
        form.append('title', issueData.title || '');
        form.append('department', issueData.department || '');
        form.append('priority', issueData.priority || '');
        form.append('description', issueData.description || '');
        if (issueData.roomNumber) form.append('roomNumber', issueData.roomNumber);
        form.append('incidentImage', issueData.incidentImage);

        // Create a separate axios request for FormData - browser sets Content-Type automatically
        const response = await axios.post(`${API_BASE_URL}/issues`, form, {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
            // Don't set Content-Type - let browser set it with multipart boundary
          }
        });
        
        console.log('API: FormData response:', response.data);
        return response.data;
      }

      // Send as JSON if no image
      console.log('API: Sending as JSON (no image)');
      const response = await api.post('/issues', issueData);
      
      console.log('API: JSON response:', response.data);
      return response.data;
      
    } catch (error) {
      console.error('API: Error creating issue:', error);
      
      // Enhanced error handling
      if (error.response) {
        console.error('API: Response error:', {
          status: error.response.status,
          data: error.response.data,
          headers: error.response.headers
        });
        throw new Error(`Request failed: ${error.response.status} - ${error.response.data?.message || error.response.statusText}`);
      } else if (error.request) {
        console.error('API: Network error:', error.request);
        throw new Error('Network error: Could not connect to server. Please check your connection and try again.');
      } else {
        console.error('API: Setup error:', error.message);
        throw new Error(`Error: ${error.message}`);
      }
    }
  },
  
  updateIssue: async (id, issueData) => {
    const response = await api.patch(`/issues/${id}/status`, issueData);
    return response.data;
  },
  
  deleteIssue: async (id) => {
    await api.delete(`/issues/${id}`);
  },
  
  // Get issue image details
  getIssueImage: async (issueId) => {
    try {
      const response = await api.get(`/issues/${issueId}/image`);
      return response.data;
    } catch (error) {
      console.error('API: Error getting issue image:', error);
      if (error.response?.status === 404) {
        throw new Error('Issue not found');
      } else if (error.response?.status === 403) {
        throw new Error('Unauthorized to view this issue image');
      } else {
        throw new Error('Failed to retrieve image information');
      }
    }
  }
};

export default api;

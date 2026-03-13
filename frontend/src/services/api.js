import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    console.log(`Making ${config.method.toUpperCase()} request to: ${config.url}`);
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    return response.data;
  },
  (error) => {
    if (error.response) {
      console.error('API Error:', error.response.data);
      throw new Error(error.response.data.error || 'API request failed');
    } else if (error.request) {
      console.error('No response from server');
      throw new Error('Cannot connect to server. Please check if backend is running.');
    } else {
      console.error('Request setup error:', error.message);
      throw new Error('Request failed. Please try again.');
    }
  }
);

// API functions
export const getRootNodes = () => {
  return api.get('/nodes/root');
};

export const getChildren = (parentId) => {
  return api.get(`/nodes/${parentId}`);
};

export const createNode = (nodeData) => {
  return api.post('/nodes', nodeData);
};

export const deleteNode = (id) => {
  return api.delete(`/nodes/${id}`);
};

export const updateNode = (id, updateData) => {
  return api.patch(`/nodes/${id}`, updateData);
};

export default api;
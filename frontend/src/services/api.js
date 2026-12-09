import axios from 'axios';

export const API_BASE_URL = 'http://localhost:5000/api';
export const SERVER_URL = 'http://localhost:5000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to attach JWT token
api.interceptors.request.use(
  (config) => {
    const userToken = localStorage.getItem('token');
    const adminToken = localStorage.getItem('adminToken');
    
    // Check if request is originating from admin section or targeting an admin endpoint
    const isAdminContext =
      (typeof window !== 'undefined' && window.location.pathname.startsWith('/admin')) ||
      (config.url && config.url.includes('/admin'));

    const token = isAdminContext ? (adminToken || userToken) : (userToken || adminToken);

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for standard error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message ||
      error.message ||
      'An unexpected error occurred. Please try again.';
    return Promise.reject(new Error(message));
  }
);

// Helper function to resolve image URL
export const getImageUrl = (imagePath, fallback = '/assets/placeholder-car.jpg') => {
  if (!imagePath) return fallback;
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
    return imagePath;
  }
  return `${SERVER_URL}${imagePath}`;
};

export default api;

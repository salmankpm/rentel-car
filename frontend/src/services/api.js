import axios from 'axios';

const PROD_SERVER_URL = 'https://rentel-backend.vercel.app';
const DEV_SERVER_URL = 'http://localhost:5000';

const isBrowserNonLocal =
  typeof window !== 'undefined' &&
  !['localhost', '127.0.0.1'].includes(window.location.hostname);
const isLocalUrl = (url) => /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/i.test(url || '');

const defaultServerUrl = import.meta.env.PROD || isBrowserNonLocal ? PROD_SERVER_URL : DEV_SERVER_URL;
const envServerUrl = import.meta.env.VITE_SERVER_URL;
const rawServerUrl =
  envServerUrl && !(isBrowserNonLocal && isLocalUrl(envServerUrl))
    ? envServerUrl
    : defaultServerUrl;

export const SERVER_URL = rawServerUrl.replace(/\/+$/, '');

const envApiUrl = import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL;
export const API_BASE_URL = (
  envApiUrl && !(isBrowserNonLocal && isLocalUrl(envApiUrl))
    ? envApiUrl
    : `${SERVER_URL}/api`
).replace(/\/+$/, '');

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

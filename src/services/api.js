import axios from 'axios';

// Create a centralized API instance with correct configuration
const API = axios.create({
  baseURL: '/api', // This will proxy to Flask backend at localhost:5000 via setupProxy.js
  withCredentials: true, // CRITICAL: Send HttpOnly cookies with every request
  headers: {
    'Content-Type': 'application/json',
  },
});

// Optional: Request interceptor for debugging
API.interceptors.request.use(
  (config) => {
    console.log(`[API Request] ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => Promise.reject(error)
);

// Optional: Response interceptor for error handling
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      console.error(
        `[API Error ${error.response.status}]`,
        error.response.data
      );
    }
    return Promise.reject(error);
  }
);

export default API;

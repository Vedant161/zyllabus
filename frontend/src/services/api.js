import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || '/api';

// Create instance
const api = axios.create({
  baseURL: API_URL.startsWith('http') ? API_URL : (window.location.origin + (API_URL.startsWith('/') ? '' : '/') + API_URL),
});

// Optionally add interceptors for Auth headers
api.interceptors.request.use((config) => {
  const user = JSON.parse(localStorage.getItem('user'));
  if (user && user.token) {
    config.headers.Authorization = `Bearer ${user.token}`;
  }
  return config;
});

export default api;

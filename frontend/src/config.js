const API_BASE_URL = import.meta.env.VITE_API_URL || (window.location.origin + '/api');
const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

export { API_BASE_URL, SOCKET_URL };

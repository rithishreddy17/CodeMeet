// API Configuration - Centralized API URLs and endpoints
export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
export const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';
export const COLLAB_WS_URL = import.meta.env.VITE_COLLAB_WS_URL || 'ws://localhost:5000/sharedb';

// API Endpoints
export const API_ENDPOINTS = {
  // Auth endpoints
  LOGIN: `${API_URL}/api/auth/login`,
  REGISTER: `${API_URL}/api/auth/register`,
  ADMIN_LOGIN: `${API_URL}/api/auth/admin-login`,
  
  // Room endpoints
  ROOMS: `${API_URL}/api/rooms`,
  
  // Problem endpoints
  PROBLEMS: `${API_URL}/api/problems`,
  ADMIN_PROBLEMS: `${API_URL}/api/admin-problems`,
  
  // Code execution endpoints
  CODE_EXECUTE: `${API_URL}/api/code/practice/execute`,
  CODE_SUBMIT: `${API_URL}/api/code/practice/submit`,
  CODE_SOLVED: `${API_URL}/api/code/practice/solved`,
  
  // Stats endpoints
  STATS_USER: `${API_URL}/api/stats/user`,
  STATS_ADMIN: `${API_URL}/api/stats/admin/dashboard`,
};

import axios from 'axios';

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || '';

const api = axios.create({
  baseURL: BACKEND_URL ? `${BACKEND_URL}/api` : '/api',
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const getImageUrl = (url) => {
  if (!url) return '';
  const cleaned = String(url).trim();
  if (!cleaned) return '';
  // Normalize legacy localhost / IP storage URLs so HTTPS production domains never block mixed content
  const normalized = cleaned.replace(/^https?:\/\/(localhost|127\.0\.0\.1|[\d.]+)(:\d+)?(\/storage\/)/i, '$3');
  if (
    normalized.startsWith('http://') ||
    normalized.startsWith('https://') ||
    normalized.startsWith('blob:') ||
    normalized.startsWith('data:')
  ) {
    return normalized;
  }
  if (!BACKEND_URL) {
    return normalized.startsWith('/') ? normalized : `/${normalized}`;
  }
  return `${BACKEND_URL}${normalized.startsWith('/') ? '' : '/'}${normalized}`;
};

export default api;

import axios from 'axios';

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || '';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || (BACKEND_URL ? `${BACKEND_URL}/api` : '/api'),
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

export const getImageUrl = (url) => {
  if (!url) return '';
  const cleaned = String(url).trim();
  if (!cleaned) return '';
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

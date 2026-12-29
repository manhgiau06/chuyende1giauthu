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

const PUBLIC_AUTH_PATHS = [
  '/auth/login',
  '/auth/register',
  '/auth/google',
  '/auth/forgot-password',
  '/auth/reset-password',
];

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (typeof window !== 'undefined') {
      const status = error?.response?.status;
      const data = error?.response?.data || {};
      const reqUrl = String(error?.config?.url || '');
      const isPublicAuthCall = PUBLIC_AUTH_PATHS.some((p) => reqUrl.includes(p));
      const hadToken = Boolean(localStorage.getItem('token'));

      if (!isPublicAuthCall && hadToken) {
        const isAccountLocked = status === 403 && data?.code === 'ACCOUNT_LOCKED';
        const isRevokedSession = status === 401;
        if (isAccountLocked || isRevokedSession) {
          localStorage.removeItem('token');
          window.dispatchEvent(
            new CustomEvent('auth-session-revoked', {
              detail: {
                locked: isAccountLocked,
                message:
                  data?.message ||
                  (isAccountLocked
                    ? 'Tài khoản của bạn đã bị khóa bởi Quản trị viên!'
                    : 'Phiên đăng nhập đã hết hạn hoặc bị thu hồi. Vui lòng đăng nhập lại.'),
              },
            })
          );
        }
      }
    }
    return Promise.reject(error);
  }
);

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

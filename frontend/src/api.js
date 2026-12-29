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
    const status = error?.response?.status;
    const data = error?.response?.data || {};
    const reqUrl = String(error?.config?.url || '');
    const isPublicAuthCall = PUBLIC_AUTH_PATHS.some((p) => reqUrl.includes(p));
    const hadToken = Boolean(typeof window !== 'undefined' && localStorage.getItem('token'));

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
    return Promise.reject(error);
  }
);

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

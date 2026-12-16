import crypto from 'crypto';

const GOOGLE_JWKS_URL = 'https://www.googleapis.com/oauth2/v3/certs';
const VALID_ISSUERS = new Set(['https://accounts.google.com', 'accounts.google.com']);

let jwksCache = {
  keys: [],
  expiresAt: 0,
};

function base64UrlToBuffer(str) {
  const normalized = String(str || '')
    .replace(/-/g, '+')
    .replace(/_/g, '/');
  const pad = normalized.length % 4 === 0 ? '' : '='.repeat(4 - (normalized.length % 4));
  return Buffer.from(normalized + pad, 'base64');
}

function parseJsonSegment(segment, label) {
  try {
    return JSON.parse(base64UrlToBuffer(segment).toString('utf8'));
  } catch {
    throw new Error(`Invalid Google ID token ${label}.`);
  }
}

async function fetchGoogleJwks(forceRefresh = false) {
  const now = Date.now();
  if (!forceRefresh && jwksCache.keys.length > 0 && now < jwksCache.expiresAt) {
    return jwksCache.keys;
  }

  const res = await fetch(GOOGLE_JWKS_URL, {
    headers: { Accept: 'application/json' },
    cache: 'no-store',
  });
  if (!res.ok) {
    throw new Error(`Không thể tải khóa xác thực từ Google (HTTP ${res.status}).`);
  }

  const body = await res.json();
  const keys = Array.isArray(body?.keys) ? body.keys : [];
  if (keys.length === 0) {
    throw new Error('Danh sách khóa công khai Google trống.');
  }

  const cc = res.headers.get('cache-control') || '';
  const maxAgeMatch = cc.match(/max-age=(\d+)/i);
  const ttlMs = maxAgeMatch ? Math.max(60, Number(maxAgeMatch[1])) * 1000 : 3600 * 1000;

  jwksCache = {
    keys,
    expiresAt: now + ttlMs,
  };
  return keys;
}

export async function verifyGoogleIdToken(idToken, expectedClientId) {
  if (!expectedClientId) {
    throw new Error('Máy chủ chưa cấu hình GOOGLE_CLIENT_ID.');
  }
  if (!idToken || typeof idToken !== 'string') {
    throw new Error('Thiếu mã xác thực Google (credential).');
  }

  const parts = idToken.trim().split('.');
  if (parts.length !== 3) {
    throw new Error('Định dạng Google ID token không hợp lệ.');
  }

  const [encodedHeader, encodedPayload, encodedSignature] = parts;
  const header = parseJsonSegment(encodedHeader, 'header');
  const payload = parseJsonSegment(encodedPayload, 'payload');

  if (header.alg !== 'RS256' || !header.kid) {
    throw new Error('Thuật toán ký Google ID token không được hỗ trợ.');
  }

  // Locate matching JWK (refresh once if Google rotated keys)
  let keys = await fetchGoogleJwks(false);
  let jwk = keys.find((k) => k.kid === header.kid);
  if (!jwk) {
    keys = await fetchGoogleJwks(true);
    jwk = keys.find((k) => k.kid === header.kid);
  }
  if (!jwk) {
    throw new Error('Không tìm thấy khóa công khai Google khớp với token.');
  }

  // Verify RS256 cryptographic signature
  const publicKey = crypto.createPublicKey({ key: jwk, format: 'jwk' });
  const signingInput = Buffer.from(`${encodedHeader}.${encodedPayload}`, 'utf8');
  const signature = base64UrlToBuffer(encodedSignature);
  const isValidSignature = crypto.verify('RSA-SHA256', signingInput, publicKey, signature);

  if (!isValidSignature) {
    throw new Error('Chữ ký Google ID token không hợp lệ.');
  }

  // Validate standard OIDC claims
  if (!VALID_ISSUERS.has(payload.iss)) {
    throw new Error('Nhà phát hành Google ID token không hợp lệ.');
  }

  const audMatch = Array.isArray(payload.aud)
    ? payload.aud.includes(expectedClientId)
    : payload.aud === expectedClientId;
  if (!audMatch) {
    throw new Error('Google ID token không khớp Client ID của hệ thống.');
  }

  const nowSec = Math.floor(Date.now() / 1000);
  if (typeof payload.exp !== 'number' || payload.exp <= nowSec - 60) {
    throw new Error('Phiên đăng nhập Google đã hết hạn, vui lòng thử lại.');
  }

  if (!payload.sub || !payload.email) {
    throw new Error('Không lấy được thông tin email từ tài khoản Google.');
  }

  if (payload.email_verified !== true) {
    throw new Error('Email Google chưa được xác minh.');
  }

  return {
    sub: String(payload.sub),
    email: String(payload.email).trim().toLowerCase(),
    name: String(payload.name || payload.email.split('@')[0] || 'Độc giả Google').trim(),
    picture: typeof payload.picture === 'string' && payload.picture.startsWith('http') ? payload.picture : null,
    emailVerified: true,
  };
}

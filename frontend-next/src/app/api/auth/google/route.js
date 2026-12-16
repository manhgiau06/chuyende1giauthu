import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { query, queryOne } from '@/lib/db';
import { hashPassword, createAuthToken, formatUser } from '@/lib/auth';
import { parseRequestData } from '@/lib/helpers';
import { verifyGoogleIdToken } from '@/lib/googleAuth';

let googleSchemaReady = false;

async function ensureGoogleUserColumns() {
  if (googleSchemaReady) return;
  try {
    const cols = await query(
      `SELECT COLUMN_NAME, CHARACTER_MAXIMUM_LENGTH FROM INFORMATION_SCHEMA.COLUMNS
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'users'
         AND COLUMN_NAME IN ('google_id', 'auth_provider', 'avatar_url')`
    );
    const colMap = Object.fromEntries(cols.map((c) => [c.COLUMN_NAME, c]));
    if (!colMap.google_id) {
      await query(`ALTER TABLE users ADD COLUMN google_id VARCHAR(191) NULL UNIQUE AFTER email`);
    }
    if (!colMap.auth_provider) {
      await query(`ALTER TABLE users ADD COLUMN auth_provider VARCHAR(32) NOT NULL DEFAULT 'local' AFTER google_id`);
    }
    if (colMap.avatar_url && Number(colMap.avatar_url.CHARACTER_MAXIMUM_LENGTH || 0) < 500) {
      await query(`ALTER TABLE users MODIFY COLUMN avatar_url VARCHAR(500) NULL`);
    }
    googleSchemaReady = true;
  } catch (err) {
    console.warn('ensureGoogleUserColumns skipped:', err.message);
    googleSchemaReady = true;
  }
}

export async function POST(request) {
  try {
    const clientId = (process.env.GOOGLE_CLIENT_ID || '').trim();
    if (!clientId) {
      return NextResponse.json(
        { message: 'Chức năng đăng nhập Google chưa được cấu hình trên máy chủ.' },
        { status: 503 }
      );
    }

    const { data } = await parseRequestData(request);
    const credential = data?.credential || data?.id_token || '';
    if (!credential) {
      return NextResponse.json(
        { message: 'Thiếu mã xác thực từ Google.' },
        { status: 422 }
      );
    }

    let googleProfile;
    try {
      googleProfile = await verifyGoogleIdToken(credential, clientId);
    } catch (verifyErr) {
      return NextResponse.json(
        { message: verifyErr.message || 'Xác thực Google thất bại.' },
        { status: 401 }
      );
    }

    await ensureGoogleUserColumns();

    const now = new Date();
    let user = await queryOne(
      'SELECT * FROM users WHERE google_id = ? OR email = ? LIMIT 1',
      [googleProfile.sub, googleProfile.email]
    );

    let isNewUser = false;

    if (user) {
      if (!user.is_active) {
        return NextResponse.json(
          { message: 'Tài khoản của bạn đã bị khóa bởi quản trị viên.' },
          { status: 403 }
        );
      }

      const nextProvider =
        user.auth_provider === 'google'
          ? 'google'
          : user.auth_provider === 'both'
          ? 'both'
          : 'both';
      const nextAvatar = user.avatar_url || googleProfile.picture || null;
      const nextVerifiedAt = user.email_verified_at || now;

      await query(
        `UPDATE users
         SET google_id = ?, auth_provider = ?, avatar_url = ?, email_verified_at = ?, updated_at = ?
         WHERE id = ?`,
        [googleProfile.sub, nextProvider, nextAvatar, nextVerifiedAt, now, user.id]
      );

      user = await queryOne('SELECT * FROM users WHERE id = ? LIMIT 1', [user.id]);
    } else {
      isNewUser = true;
      const randomPassword = hashPassword(crypto.randomBytes(32).toString('hex'));
      const insertRes = await query(
        `INSERT INTO users (name, email, google_id, auth_provider, email_verified_at, password, role, is_active, avatar_url, exp, level, spirit_stones, streak_days, created_at, updated_at)
         VALUES (?, ?, ?, 'google', ?, ?, 'reader', 1, ?, 0, 1, 50, 0, ?, ?)`,
        [
          googleProfile.name,
          googleProfile.email,
          googleProfile.sub,
          now,
          randomPassword,
          googleProfile.picture,
          now,
          now,
        ]
      );

      user = await queryOne('SELECT * FROM users WHERE id = ? LIMIT 1', [insertRes.insertId]);
    }

    const token = await createAuthToken(user.id);

    return NextResponse.json({
      message: isNewUser
        ? 'Đăng ký & đăng nhập Google thành công! Tặng bạn 50 💎 Linh Thạch chào mừng.'
        : 'Đăng nhập bằng Google thành công!',
      access_token: token,
      token_type: 'Bearer',
      is_new_user: isNewUser,
      user: formatUser(user),
    });
  } catch (err) {
    console.error('Google Auth error:', err);
    return NextResponse.json(
      { message: 'Lỗi máy chủ khi đăng nhập bằng Google.' },
      { status: 500 }
    );
  }
}

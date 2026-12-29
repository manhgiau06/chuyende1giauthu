import { NextResponse } from 'next/server';
import { query, queryOne } from '@/lib/db';
import { hashPassword } from '@/lib/auth';
import { parseRequestData } from '@/lib/helpers';

export async function POST(request) {
  try {
    const { data } = await parseRequestData(request);
    const email = String(data.email || '').trim().toLowerCase();
    const otpCode = String(data.otp_code || '').trim();
    const newPassword = String(data.new_password || '');
    const confirmPassword = String(data.confirm_password || newPassword);

    if (!email || !otpCode || !newPassword) {
      return NextResponse.json(
        { message: 'Vui lòng nhập đầy đủ Email, mã OTP 6 số và mật khẩu mới.' },
        { status: 422 }
      );
    }

    if (newPassword.length < 6) {
      return NextResponse.json(
        { message: 'Mật khẩu mới phải có tối thiểu 6 ký tự.' },
        { status: 422 }
      );
    }

    if (newPassword !== confirmPassword) {
      return NextResponse.json(
        { message: 'Xác nhận mật khẩu mới không khớp!' },
        { status: 422 }
      );
    }

    const otpRow = await queryOne(
      `SELECT * FROM password_otps
       WHERE LOWER(email) = ? AND otp_code = ? AND used_at IS NULL
       ORDER BY id DESC LIMIT 1`,
      [email, otpCode]
    );

    if (!otpRow) {
      return NextResponse.json(
        { message: 'Mã OTP không chính xác hoặc đã được sử dụng!' },
        { status: 422 }
      );
    }

    const expiresMs =
      otpRow.expires_at instanceof Date
        ? otpRow.expires_at.getTime()
        : new Date(
            String(otpRow.expires_at).replace(' ', 'T') +
              (String(otpRow.expires_at).endsWith('Z') ? '' : 'Z')
          ).getTime();
    if (isNaN(expiresMs) || expiresMs < Date.now()) {
      return NextResponse.json(
        { message: 'Mã OTP đã hết hạn (quá 10 phút). Vui lòng yêu cầu gửi mã mới!' },
        { status: 422 }
      );
    }

    const userRow = await queryOne('SELECT id, is_active FROM users WHERE id = ? LIMIT 1', [otpRow.user_id]);
    if (!userRow || !userRow.is_active) {
      return NextResponse.json(
        { code: 'ACCOUNT_LOCKED', message: 'Tài khoản này đang bị khóa. Không thể đặt lại mật khẩu.' },
        { status: 403 }
      );
    }

    const now = new Date();
    const hashed = hashPassword(newPassword);

    await query('UPDATE users SET password = ?, updated_at = ? WHERE id = ?', [
      hashed,
      now,
      otpRow.user_id,
    ]);

    await query('UPDATE password_otps SET used_at = ? WHERE id = ?', [now, otpRow.id]);

    // Revoke existing sessions for security
    await query('DELETE FROM personal_access_tokens WHERE tokenable_id = ?', [otpRow.user_id]).catch(() => {});

    return NextResponse.json({
      success: true,
      message: 'Đặt lại mật khẩu thành công! Bạn có thể đăng nhập bằng mật khẩu mới ngay bây giờ.',
    });
  } catch (err) {
    console.error('Reset password error:', err);
    return NextResponse.json({ message: 'Lỗi khi đặt lại mật khẩu.' }, { status: 500 });
  }
}

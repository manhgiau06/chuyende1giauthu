import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { query, queryOne } from '@/lib/db';
import { parseRequestData } from '@/lib/helpers';
import { sendOtpEmail } from '@/lib/email';

export async function POST(request) {
  try {
    const { data } = await parseRequestData(request);
    const email = String(data.email || '').trim().toLowerCase();

    if (!email || !email.includes('@')) {
      return NextResponse.json({ message: 'Vui lòng nhập địa chỉ email hợp lệ.' }, { status: 422 });
    }

    const user = await queryOne(
      'SELECT id, name, email, is_active FROM users WHERE LOWER(email) = ? LIMIT 1',
      [email]
    );

    if (!user) {
      return NextResponse.json(
        { message: 'Không tìm thấy tài khoản nào đăng ký với email này.' },
        { status: 404 }
      );
    }

    if (!user.is_active) {
      return NextResponse.json(
        { message: 'Tài khoản này đang bị tạm khóa. Vui lòng liên hệ Quản trị viên.' },
        { status: 403 }
      );
    }

    const otpCode = String(crypto.randomInt(100000, 1000000));
    const now = new Date();
    const expiresAt = new Date(now.getTime() + 10 * 60 * 1000); // 10 minutes

    // Invalidate previous unused OTPs for this user
    await query('DELETE FROM password_otps WHERE user_id = ? AND used_at IS NULL', [user.id]);

    await query(
      `INSERT INTO password_otps (user_id, email, otp_code, expires_at, created_at)
       VALUES (?, ?, ?, ?, ?)`,
      [user.id, user.email, otpCode, expiresAt, now]
    );

    // Save to internal email_logs so user can also inspect it inside "Hộp Thư"
    try {
      await query(
        `INSERT INTO email_logs (reader_id, type, subject, content, created_at, updated_at)
         VALUES (?, 'password_otp', ?, ?, ?, ?)`,
        [
          user.id,
          `[Bảo Mật] Mã OTP Khôi Phục Mật Khẩu: ${otpCode}`,
          `Xin chào ${user.name},\n\nMã OTP 6 số đặt lại mật khẩu tài khoản của bạn là: ${otpCode}\nMã có hiệu lực trong 10 phút (đến ${expiresAt.toLocaleTimeString('vi-VN')}).\n\nNếu bạn không thực hiện yêu cầu này, vui lòng bỏ qua thông báo.`,
          now,
          now,
        ]
      );
    } catch (logErr) {
      console.warn('OTP email_logs insert warning:', logErr.message);
    }

    // Attempt real Gmail SMTP delivery if configured
    const mailResult = await sendOtpEmail({
      to: user.email,
      recipientName: user.name,
      otpCode,
    });

    if (mailResult.sentViaGmail) {
      return NextResponse.json({
        success: true,
        sent_via: 'gmail',
        expires_in_minutes: 10,
        message: `Đã gửi mã OTP 6 số tới hộp thư Gmail (${user.email})! Mã có hiệu lực trong 10 phút.`,
      });
    }

    return NextResponse.json({
      success: true,
      sent_via: 'system_demo',
      demo_otp: otpCode,
      expires_in_minutes: 10,
      message: `Mã OTP 6 số đã được tạo trong Hộp Thư hệ thống (chế độ Demo do chưa gắn Gmail App Password). Mã có hiệu lực trong 10 phút.`,
    });
  } catch (err) {
    console.error('Forgot password error:', err);
    return NextResponse.json({ message: 'Lỗi tạo mã OTP khôi phục mật khẩu.' }, { status: 500 });
  }
}

import { NextResponse } from 'next/server';
import { query, queryOne } from '@/lib/db';
import { requireAuth, verifyPassword, hashPassword } from '@/lib/auth';
import { parseRequestData } from '@/lib/helpers';

export async function POST(request) {
  try {
    const { user, errorResponse } = await requireAuth(request);
    if (errorResponse) return errorResponse;

    const { data } = await parseRequestData(request);
    const currentPassword = String(data.current_password || '');
    const newPassword = String(data.new_password || '');
    const confirmPassword = String(data.confirm_password || newPassword);

    if (!currentPassword || !newPassword) {
      return NextResponse.json(
        { message: 'Vui lòng nhập đầy đủ mật khẩu hiện tại và mật khẩu mới.' },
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

    if (newPassword === currentPassword) {
      return NextResponse.json(
        { message: 'Mật khẩu mới phải khác mật khẩu hiện tại.' },
        { status: 422 }
      );
    }

    const dbUser = await queryOne('SELECT id, password FROM users WHERE id = ? LIMIT 1', [user.id]);
    if (!dbUser) {
      return NextResponse.json({ message: 'Không tìm thấy tài khoản.' }, { status: 404 });
    }

    if (!verifyPassword(currentPassword, dbUser.password)) {
      return NextResponse.json(
        { message: 'Mật khẩu hiện tại không chính xác!' },
        { status: 422 }
      );
    }

    const hashed = hashPassword(newPassword);
    await query('UPDATE users SET password = ?, updated_at = ? WHERE id = ?', [
      hashed,
      new Date(),
      user.id,
    ]);

    return NextResponse.json({
      success: true,
      message: 'Đổi mật khẩu thành công! Mật khẩu mới đã được áp dụng ngay.',
    });
  } catch (err) {
    console.error('Change password error:', err);
    return NextResponse.json({ message: 'Lỗi khi đổi mật khẩu.' }, { status: 500 });
  }
}

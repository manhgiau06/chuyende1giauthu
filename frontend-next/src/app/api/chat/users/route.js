import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { requireRole } from '@/lib/auth';
import { formatAssetUrl } from '@/lib/chat';

export async function GET(request) {
  try {
    const { errorResponse } = await requireRole(request, ['admin', 'librarian']);
    if (errorResponse) return errorResponse;

    const rows = await query(
      `SELECT id, name, email, role, avatar_url, avatar_frame_url
       FROM users
       WHERE is_active = 1
       ORDER BY FIELD(role, 'admin', 'librarian', 'reader'), name ASC`
    );

    return NextResponse.json({
      users: rows.map((u) => ({
        id: Number(u.id),
        name: u.name,
        email: u.email,
        role: u.role,
        avatar_url: formatAssetUrl(u.avatar_url),
        avatar_frame_url: formatAssetUrl(u.avatar_frame_url),
      })),
    });
  } catch (err) {
    console.error('Chat users GET error:', err);
    return NextResponse.json({ message: 'Lỗi tải danh sách tài khoản: ' + err.message }, { status: 500 });
  }
}

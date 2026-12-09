import { NextResponse } from 'next/server';
import { query, queryOne } from '@/lib/db';
import { requireAuth, formatUser } from '@/lib/auth';
import { parseRequestData } from '@/lib/helpers';

export async function POST(request) {
  try {
    const { user, errorResponse } = await requireAuth(request);
    if (errorResponse) return errorResponse;

    const { data } = await parseRequestData(request);
    const frameId = data.frame_id ? Number(data.frame_id) : null;

    let frameUrl = null;
    if (frameId) {
      const frame = await queryOne('SELECT * FROM avatar_frames WHERE id = ? AND is_active = 1 LIMIT 1', [frameId]);
      if (!frame) {
        return NextResponse.json({ message: 'Khung viền không tồn tại hoặc đã bị khóa.' }, { status: 404 });
      }

      // Check ownership (free frames price_stones = 0, or owned in user_unlocked_items, or staff admin/librarian)
      const isFree = Number(frame.price_stones) === 0;
      const isStaff = ['admin', 'librarian'].includes(user.role);
      const isOwned = isStaff
        ? true
        : await queryOne(
            "SELECT id FROM user_unlocked_items WHERE user_id = ? AND item_type = 'frame' AND item_id = ? LIMIT 1",
            [user.id, frameId]
          );

      if (!isFree && !isOwned) {
        return NextResponse.json({ message: 'Bạn chưa mở khóa khung viền này! Hãy vào Shop Linh Thạch để sở hữu nhé.' }, { status: 403 });
      }

      frameUrl = frame.image_url;
    }

    await query(
      `UPDATE users SET avatar_frame_id = ?, avatar_frame_url = ?, updated_at = ? WHERE id = ?`,
      [frameId, frameUrl, new Date(), user.id]
    );

    const updated = await queryOne('SELECT * FROM users WHERE id = ? LIMIT 1', [user.id]);

    return NextResponse.json({
      message: frameId ? 'Đã đeo khung viền avatar thành công!' : 'Đã tháo khung viền avatar!',
      user: formatUser(updated),
    });
  } catch (err) {
    console.error('Error changing avatar frame:', err);
    return NextResponse.json({ message: 'Lỗi khi đổi khung viền.' }, { status: 500 });
  }
}

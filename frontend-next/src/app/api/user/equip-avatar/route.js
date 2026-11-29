import { NextResponse } from 'next/server';
import { query, queryOne } from '@/lib/db';
import { requireAuth, formatUser } from '@/lib/auth';
import { parseRequestData } from '@/lib/helpers';

export async function POST(request) {
  try {
    const { user, errorResponse } = await requireAuth(request);
    if (errorResponse) return errorResponse;

    const { data } = await parseRequestData(request);
    const avatar_id = Number(data?.avatar_id);

    if (!avatar_id) {
      return NextResponse.json({ message: 'Thiếu avatar_id' }, { status: 400 });
    }

    const avatar = await queryOne('SELECT id, name, image_url, price_stones, is_active FROM avatars WHERE id = ? LIMIT 1', [avatar_id]);
    if (!avatar || avatar.is_active === 0) {
      return NextResponse.json({ message: 'Avatar không tồn tại hoặc đã ngừng sử dụng' }, { status: 404 });
    }

    // Check ownership (free price_stones = 0, or in user_unlocked_items, or admin)
    const isFree = Number(avatar.price_stones) === 0;
    const isOwned = await queryOne(
      "SELECT id FROM user_unlocked_items WHERE user_id = ? AND item_type = 'avatar' AND item_id = ?",
      [user.id, avatar_id]
    );

    if (!isFree && !isOwned && user.role !== 'admin') {
      return NextResponse.json({ message: 'Bạn chưa mở khóa Avatar này! Hãy mua trong Shop Linh Thạch trước nhé.' }, { status: 403 });
    }

    const now = new Date();
    await query('UPDATE users SET avatar_url = ?, updated_at = ? WHERE id = ?', [avatar.image_url, now, user.id]);

    const updatedUser = await queryOne('SELECT * FROM users WHERE id = ? LIMIT 1', [user.id]);

    return NextResponse.json({
      success: true,
      message: `Đã trang bị avatar [${avatar.name}] thành công!`,
      user: formatUser(updatedUser)
    });

  } catch (error) {
    console.error('Error equipping avatar:', error);
    return NextResponse.json({ message: 'Lỗi máy chủ: ' + error.message }, { status: 500 });
  }
}

import { NextResponse } from 'next/server';
import { query, queryOne } from '@/lib/db';
import { requireAuth, formatUser } from '@/lib/auth';
import { parseRequestData } from '@/lib/helpers';

export async function POST(request) {
  try {
    const { user, errorResponse } = await requireAuth(request);
    if (errorResponse) return errorResponse;

    const { data } = await parseRequestData(request);
    const titleId = data?.title_id ? Number(data.title_id) : null;
    const now = new Date().toISOString();

    if (!titleId) {
      await query(
        `UPDATE users SET active_title_id = NULL, active_title_name = NULL, active_title_icon = NULL, active_title_color = NULL, updated_at = ? WHERE id = ?`,
        [now, user.id]
      );
      const updated = await queryOne('SELECT * FROM users WHERE id = ? LIMIT 1', [user.id]);
      return NextResponse.json({
        success: true,
        message: 'Đã tháo danh hiệu hiện tại!',
        user: formatUser(updated),
      });
    }

    const titleObj = await queryOne('SELECT * FROM title_badges WHERE id = ? AND is_active = 1 LIMIT 1', [titleId]);
    if (!titleObj) {
      return NextResponse.json({ message: 'Danh hiệu không tồn tại.' }, { status: 404 });
    }

    const isFree = Number(titleObj.price_stones || 0) === 0;
    const isStaff = ['admin', 'librarian'].includes(user.role);
    const isOwned = isStaff
      ? true
      : await queryOne(
          "SELECT id FROM user_unlocked_items WHERE user_id = ? AND item_type = 'title' AND item_id = ? LIMIT 1",
          [user.id, titleId]
        );

    if (!isFree && !isOwned) {
      return NextResponse.json({ message: 'Bạn chưa sở hữu Danh Hiệu này! Hãy đổi bằng Linh Thạch trước nhé.' }, { status: 403 });
    }

    await query(
      `UPDATE users SET active_title_id = ?, active_title_name = ?, active_title_icon = ?, active_title_color = ?, updated_at = ? WHERE id = ?`,
      [titleObj.id, titleObj.name, titleObj.icon, titleObj.color_class, now, user.id]
    );

    const updated = await queryOne('SELECT * FROM users WHERE id = ? LIMIT 1', [user.id]);
    return NextResponse.json({
      success: true,
      message: `✨ Đã đeo danh hiệu [${titleObj.icon} ${titleObj.name}] thành công!`,
      user: formatUser(updated),
    });
  } catch (err) {
    console.error('Error equipping title:', err);
    return NextResponse.json({ message: 'Lỗi trang bị Danh Hiệu: ' + err.message }, { status: 500 });
  }
}

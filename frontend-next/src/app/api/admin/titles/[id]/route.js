import { NextResponse } from 'next/server';
import { query, queryOne } from '@/lib/db';
import { requireRole } from '@/lib/auth';
import { parseRequestData } from '@/lib/helpers';

export async function PUT(request, { params }) {
  try {
    const { errorResponse } = await requireRole(request, ['admin']);
    if (errorResponse) return errorResponse;

    const { id } = await params;
    const titleId = Number(id);
    const existing = await queryOne('SELECT * FROM title_badges WHERE id = ? LIMIT 1', [titleId]);
    if (!existing) {
      return NextResponse.json({ message: 'Không tìm thấy Danh Hiệu.' }, { status: 404 });
    }

    const { data } = await parseRequestData(request);
    const name = data.name !== undefined ? String(data.name).trim() : existing.name;
    const icon = data.icon !== undefined ? String(data.icon).trim() : existing.icon;
    const colorClass = data.color_class !== undefined ? String(data.color_class).trim() : existing.color_class;
    const priceStones =
      data.price_stones !== undefined ? Math.max(0, parseInt(data.price_stones, 10) || 0) : Number(existing.price_stones || 0);
    const rarity = data.rarity !== undefined ? String(data.rarity).trim() : existing.rarity;
    const description = data.description !== undefined ? String(data.description).trim() : existing.description;
    const isActive =
      data.is_active !== undefined
        ? data.is_active === false || data.is_active === 0 || data.is_active === '0'
          ? 0
          : 1
        : existing.is_active;
    const now = new Date();

    await query(
      `UPDATE title_badges
       SET name = ?, icon = ?, color_class = ?, price_stones = ?, rarity = ?, description = ?, is_active = ?, updated_at = ?
       WHERE id = ?`,
      [name, icon, colorClass, priceStones, rarity, description, isActive, now, titleId]
    );

    // Sync active users who currently equip this title
    await query(
      `UPDATE users SET active_title_name = ?, active_title_icon = ?, active_title_color = ? WHERE active_title_id = ?`,
      [name, icon, colorClass, titleId]
    ).catch(() => {});

    const updated = await queryOne('SELECT * FROM title_badges WHERE id = ? LIMIT 1', [titleId]);
    return NextResponse.json({
      message: `Đã cập nhật Danh Hiệu [${icon} ${name}]!`,
      title: { ...updated, is_active: Boolean(updated.is_active), price_stones: Number(updated.price_stones || 0) },
    });
  } catch (err) {
    console.error('Admin titles PUT error:', err);
    return NextResponse.json({ message: 'Lỗi cập nhật Danh Hiệu: ' + err.message }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const { errorResponse } = await requireRole(request, ['admin']);
    if (errorResponse) return errorResponse;

    const { id } = await params;
    const titleId = Number(id);
    const existing = await queryOne('SELECT * FROM title_badges WHERE id = ? LIMIT 1', [titleId]);
    if (!existing) {
      return NextResponse.json({ message: 'Không tìm thấy Danh Hiệu.' }, { status: 404 });
    }

    await query(
      `UPDATE users SET active_title_id = NULL, active_title_name = NULL, active_title_icon = NULL, active_title_color = NULL WHERE active_title_id = ?`,
      [titleId]
    ).catch(() => {});
    await query(`DELETE FROM user_unlocked_items WHERE item_type = 'title' AND item_id = ?`, [titleId]).catch(() => {});
    await query('DELETE FROM title_badges WHERE id = ?', [titleId]);

    return NextResponse.json({
      success: true,
      message: `Đã xóa Danh Hiệu [${existing.name}] khỏi cửa hàng!`,
    });
  } catch (err) {
    console.error('Admin titles DELETE error:', err);
    return NextResponse.json({ message: 'Lỗi xóa Danh Hiệu: ' + err.message }, { status: 500 });
  }
}

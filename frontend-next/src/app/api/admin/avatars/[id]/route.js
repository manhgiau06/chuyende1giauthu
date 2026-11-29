import { NextResponse } from 'next/server';
import { query, queryOne } from '@/lib/db';
import { requireRole } from '@/lib/auth';
import { parseRequestData, saveUploadedFile } from '@/lib/helpers';

export async function PUT(request, context) {
  try {
    const { user, errorResponse } = await requireRole(request, ['admin']);
    if (errorResponse) return errorResponse;

    const { id } = await context.params;
    const avatarId = Number(id);

    const existing = await queryOne('SELECT * FROM avatars WHERE id = ? LIMIT 1', [avatarId]);
    if (!existing) {
      return NextResponse.json({ message: 'Không tìm thấy Avatar này.' }, { status: 404 });
    }

    const { data, formData } = await parseRequestData(request);

    const name = data.name !== undefined ? (data.name || '').trim() : existing.name;
    const description = data.description !== undefined ? (data.description || '').trim() : existing.description;
    const rarity = data.rarity || existing.rarity;
    
    // Admin update price_stones (sửa giá bán)
    const priceStones = (data.price_stones !== undefined || data.price !== undefined)
      ? Math.max(0, parseInt(data.price_stones ?? data.price, 10) || 0)
      : (existing.price_stones || 0);

    // Toggle active / selling state
    const isActive = data.is_active !== undefined
      ? (data.is_active === false || data.is_active === '0' || data.is_active === 0 ? 0 : 1)
      : existing.is_active;

    let imageUrl = existing.image_url;
    if (data.image_url && typeof data.image_url === 'string' && data.image_url.trim()) {
      imageUrl = data.image_url.trim();
    }

    const file = formData ? (formData.get('avatar_image') || formData.get('image')) : null;
    if (file && typeof file !== 'string') {
      const saved = await saveUploadedFile(file, 'avatars');
      if (saved) imageUrl = saved;
    }

    const now = new Date().toISOString();
    await query(
      `UPDATE avatars 
       SET name = ?, image_url = ?, price_stones = ?, rarity = ?, description = ?, is_active = ?, updated_at = ?
       WHERE id = ?`,
      [name, imageUrl, priceStones, rarity, description, isActive, now, avatarId]
    );

    const updated = await queryOne('SELECT * FROM avatars WHERE id = ? LIMIT 1', [avatarId]);

    return NextResponse.json({
      message: `Cập nhật Avatar [${name}] thành công! Giá hiện tại: ${priceStones} 💎`,
      avatar: {
        ...updated,
        is_active: Boolean(updated.is_active),
        price_stones: Number(updated.price_stones || 0),
      }
    });

  } catch (err) {
    console.error('Error updating avatar:', err);
    return NextResponse.json({ message: 'Lỗi khi cập nhật Avatar: ' + err.message }, { status: 500 });
  }
}

export async function DELETE(request, context) {
  try {
    const { user, errorResponse } = await requireRole(request, ['admin']);
    if (errorResponse) return errorResponse;

    const { id } = await context.params;
    const avatarId = Number(id);

    const existing = await queryOne('SELECT * FROM avatars WHERE id = ? LIMIT 1', [avatarId]);
    if (!existing) {
      return NextResponse.json({ message: 'Không tìm thấy Avatar này.' }, { status: 404 });
    }

    // Do not allow deleting system default starter avatars (id 1, 2, 3)
    if (avatarId <= 3) {
      return NextResponse.json({ message: 'Không thể xóa các Avatar khởi đầu mặc định của hệ thống! Bạn có thể chỉnh sửa tên hoặc tạm ngưng bán.' }, { status: 400 });
    }

    // Remove user unlocked records for this avatar
    await query("DELETE FROM user_unlocked_items WHERE item_type = 'avatar' AND item_id = ?", [avatarId]);

    // Delete avatar
    await query('DELETE FROM avatars WHERE id = ?', [avatarId]);

    return NextResponse.json({ message: `Đã xóa Avatar [${existing.name}] khỏi hệ thống thành công!` });

  } catch (err) {
    console.error('Error deleting avatar:', err);
    return NextResponse.json({ message: 'Lỗi khi xóa Avatar: ' + err.message }, { status: 500 });
  }
}

import { NextResponse } from 'next/server';
import { query, queryOne } from '@/lib/db';
import { requireRole } from '@/lib/auth';
import { parseRequestData, saveUploadedFile } from '@/lib/helpers';

export async function PUT(request, context) {
  try {
    const { errorResponse } = await requireRole(request, ['admin']);
    if (errorResponse) return errorResponse;

    const { id } = await context.params;
    const frameId = Number(id);

    const existing = await queryOne('SELECT * FROM avatar_frames WHERE id = ? LIMIT 1', [frameId]);
    if (!existing) {
      return NextResponse.json({ message: 'Không tìm thấy khung viền này.' }, { status: 404 });
    }

    const { data, formData } = await parseRequestData(request);
    const name = data.name !== undefined ? (data.name || '').trim() : existing.name;
    const description = data.description !== undefined ? (data.description || '').trim() : existing.description;
    const rarity = data.rarity || existing.rarity;
    const priceStones = data.price_stones !== undefined || data.price !== undefined
      ? Math.max(0, parseInt(data.price_stones ?? data.price, 10) || 0)
      : (existing.price_stones || 0);
    const isActive = data.is_active !== undefined
      ? (data.is_active === false || data.is_active === '0' || data.is_active === 0 ? 0 : 1)
      : existing.is_active;

    let imageUrl = existing.image_url;
    if (data.image_url && typeof data.image_url === 'string') {
      imageUrl = data.image_url.trim();
    }

    const file = formData ? (formData.get('frame_image') || formData.get('image')) : null;
    if (file && typeof file !== 'string') {
      const saved = await saveUploadedFile(file, 'frames');
      if (saved) imageUrl = saved;
    }

    const now = new Date();
    await query(
      `UPDATE avatar_frames SET name = ?, image_url = ?, description = ?, rarity = ?, price_stones = ?, is_active = ?, updated_at = ? WHERE id = ?`,
      [name, imageUrl, description, rarity, priceStones, isActive, now, frameId]
    );

    // If frame image changed, also update users wearing this frame
    if (imageUrl !== existing.image_url) {
      await query('UPDATE users SET avatar_frame_url = ? WHERE avatar_frame_id = ?', [imageUrl, frameId]);
    }

    const updated = await queryOne('SELECT * FROM avatar_frames WHERE id = ? LIMIT 1', [frameId]);

    return NextResponse.json({
      message: 'Cập nhật khung viền thành công!',
      frame: {
        ...updated,
        is_active: Boolean(updated.is_active),
      }
    });
  } catch (err) {
    console.error('Error updating avatar frame:', err);
    return NextResponse.json({ message: err.message || 'Lỗi cập nhật khung viền.' }, { status: 500 });
  }
}

export async function DELETE(request, context) {
  try {
    const { errorResponse } = await requireRole(request, ['admin']);
    if (errorResponse) return errorResponse;

    const { id } = await context.params;
    const frameId = Number(id);

    const existing = await queryOne('SELECT * FROM avatar_frames WHERE id = ? LIMIT 1', [frameId]);
    if (!existing) {
      return NextResponse.json({ message: 'Không tìm thấy khung viền này.' }, { status: 404 });
    }

    // Reset users wearing this frame
    await query('UPDATE users SET avatar_frame_id = NULL, avatar_frame_url = NULL WHERE avatar_frame_id = ?', [frameId]);

    // Delete frame
    await query('DELETE FROM avatar_frames WHERE id = ?', [frameId]);

    return NextResponse.json({ message: 'Đã xóa khung viền thành công!' });
  } catch (err) {
    console.error('Error deleting avatar frame:', err);
    return NextResponse.json({ message: 'Lỗi khi xóa khung viền.' }, { status: 500 });
  }
}

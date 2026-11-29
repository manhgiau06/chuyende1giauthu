import { NextResponse } from 'next/server';
import { query, queryOne } from '@/lib/db';
import { getAuthUser, formatUser } from '@/lib/auth';
import { parseRequestData, saveUploadedFile } from '@/lib/helpers';

export async function POST(request) {
  try {
    const user = await getAuthUser(request);
    if (!user) {
      return NextResponse.json({ message: 'Unauthenticated.' }, { status: 401 });
    }

    const { data, formData } = await parseRequestData(request);
    const name = data.name ?? user.name;
    const phone = data.phone ?? user.phone;
    const address = data.address ?? user.address;

    let avatarUrl = user.avatar_url;
    // Không cho phép tự ý tải file avatar từ máy tính lên
    if (data.avatar_id) {
      const targetAvt = await queryOne('SELECT * FROM avatars WHERE id = ? AND is_active = 1 LIMIT 1', [Number(data.avatar_id)]);
      if (targetAvt) {
        // Kiểm tra sở hữu nếu là avatar tính phí
        if (targetAvt.price_stones > 0) {
          const owned = await queryOne(
            'SELECT 1 FROM user_unlocked_items WHERE user_id = ? AND item_type = "avatar" AND item_id = ? LIMIT 1',
            [user.id, targetAvt.id]
          );
          if (owned || user.role === 'admin') {
            avatarUrl = targetAvt.image_url;
          }
        } else {
          avatarUrl = targetAvt.image_url;
        }
      }
    }

    let avatarFrameId = user.avatar_frame_id;
    let avatarFrameUrl = user.avatar_frame_url;

    if (data.avatar_frame_id !== undefined) {
      if (data.avatar_frame_id === null || data.avatar_frame_id === '' || Number(data.avatar_frame_id) === 0) {
        avatarFrameId = null;
        avatarFrameUrl = null;
      } else {
        const frame = await queryOne('SELECT * FROM avatar_frames WHERE id = ? LIMIT 1', [Number(data.avatar_frame_id)]);
        if (frame) {
          avatarFrameId = frame.id;
          avatarFrameUrl = frame.image_url;
        }
      }
    }

    await query(
      `UPDATE users SET name = ?, phone = ?, address = ?, avatar_url = ?, avatar_frame_id = ?, avatar_frame_url = ?, updated_at = ? WHERE id = ?`,
      [name, phone || null, address || null, avatarUrl || null, avatarFrameId || null, avatarFrameUrl || null, new Date(), user.id]
    );

    const updated = await queryOne('SELECT * FROM users WHERE id = ? LIMIT 1', [user.id]);

    return NextResponse.json({
      message: 'Cập nhật hồ sơ thành công!',
      user: formatUser(updated),
    });
  } catch (err) {
    console.error('Profile update error:', err);
    return NextResponse.json({ message: 'Lỗi cập nhật hồ sơ.' }, { status: 500 });
  }
}

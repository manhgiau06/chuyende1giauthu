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

    // 1. Cho phép người dùng tự tải ảnh đại diện mới từ máy tính (multipart/form-data)
    const uploadedFile = formData
      ? formData.get('avatar') || formData.get('avatar_file') || formData.get('image')
      : null;

    if (uploadedFile && typeof uploadedFile !== 'string' && uploadedFile.size > 0) {
      try {
        const savedPath = await saveUploadedFile(uploadedFile, 'avatars');
        if (savedPath) avatarUrl = savedPath;
      } catch (uploadErr) {
        return NextResponse.json(
          { message: uploadErr.message || 'Ảnh đại diện không hợp lệ (chỉ hỗ trợ JPG/PNG/WEBP/GIF tối đa 5MB).' },
          { status: 422 }
        );
      }
    } else if (data.remove_avatar === true || data.remove_avatar === 'true' || data.remove_avatar === '1') {
      avatarUrl = null;
    } else if (typeof data.avatar_url === 'string' && data.avatar_url.trim()) {
      const candidateUrl = data.avatar_url.trim();
      if (candidateUrl.startsWith('http://') || candidateUrl.startsWith('https://') || candidateUrl.startsWith('/')) {
        avatarUrl = candidateUrl;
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
      message: 'Cập nhật hồ sơ và ảnh đại diện thành công!',
      user: formatUser(updated),
    });
  } catch (err) {
    console.error('Profile update error:', err);
    return NextResponse.json({ message: 'Lỗi cập nhật hồ sơ.' }, { status: 500 });
  }
}

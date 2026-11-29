import { NextResponse } from 'next/server';
import { query, queryOne } from '@/lib/db';
import { requireRole } from '@/lib/auth';
import { parseRequestData, saveUploadedFile } from '@/lib/helpers';

export async function GET(request) {
  try {
    const { user, errorResponse } = await requireRole(request, ['admin']);
    if (errorResponse) return errorResponse;

    const avatars = await query('SELECT * FROM avatars ORDER BY id DESC');

    return NextResponse.json({
      avatars: avatars.map(a => ({
        ...a,
        is_active: Boolean(a.is_active),
        price_stones: Number(a.price_stones || 0),
      }))
    });
  } catch (err) {
    console.error('Error fetching admin avatars:', err);
    return NextResponse.json({ message: 'Lỗi khi tải danh sách Avatar: ' + err.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const { user, errorResponse } = await requireRole(request, ['admin']);
    if (errorResponse) return errorResponse;

    const { data, formData } = await parseRequestData(request);
    const name = (data.name || '').trim();
    if (!name) {
      return NextResponse.json({ message: 'Vui lòng nhập tên Avatar nhân vật.' }, { status: 422 });
    }

    const priceStones = Math.max(0, parseInt(data.price_stones ?? data.price ?? 0, 10) || 0);
    const rarity = data.rarity || 'epic';
    const description = (data.description || '').trim();
    const isActive = data.is_active === false || data.is_active === '0' || data.is_active === 0 ? 0 : 1;

    let imageUrl = (data.image_url || '').trim();

    // Check file upload (formData)
    const file = formData ? (formData.get('avatar_image') || formData.get('image')) : null;
    if (file && typeof file !== 'string') {
      const saved = await saveUploadedFile(file, 'avatars');
      if (saved) imageUrl = saved;
    }

    if (!imageUrl) {
      return NextResponse.json({ message: 'Vui lòng tải lên ảnh đại diện hoặc dán link ảnh hợp lệ.' }, { status: 422 });
    }

    const now = new Date().toISOString();
    const result = await query(
      `INSERT INTO avatars (name, image_url, price_stones, rarity, description, is_active, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [name, imageUrl, priceStones, rarity, description, isActive, now, now]
    );

    const newAvatar = await queryOne('SELECT * FROM avatars WHERE id = ? LIMIT 1', [result.insertId]);

    return NextResponse.json({
      message: `Treo bán Avatar [${name}] thành công với giá ${priceStones} 💎!`,
      avatar: {
        ...newAvatar,
        is_active: Boolean(newAvatar.is_active),
        price_stones: Number(newAvatar.price_stones || 0)
      }
    }, { status: 201 });

  } catch (err) {
    console.error('Error creating avatar:', err);
    return NextResponse.json({ message: 'Lỗi khi tạo Avatar mới: ' + err.message }, { status: 500 });
  }
}

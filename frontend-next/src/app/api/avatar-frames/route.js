import { NextResponse } from 'next/server';
import { query, queryOne } from '@/lib/db';
import { getAuthUser, requireRole } from '@/lib/auth';
import { parseRequestData, saveUploadedFile } from '@/lib/helpers';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const showAll = searchParams.get('all') === 'true';

    let user = null;
    if (showAll) {
      user = await getAuthUser(request);
    }

    let frames = [];
    if (showAll && user && user.role === 'admin') {
      frames = await query('SELECT * FROM avatar_frames ORDER BY id DESC');
    } else {
      frames = await query('SELECT * FROM avatar_frames WHERE is_active = 1 ORDER BY id ASC');
    }

    return NextResponse.json({
      frames: frames.map(f => ({
        ...f,
        is_active: Boolean(f.is_active),
      }))
    });
  } catch (err) {
    console.error('Error fetching avatar frames:', err);
    return NextResponse.json({ message: 'Lỗi tải danh sách khung viền.' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const { user, errorResponse } = await requireRole(request, ['admin']);
    if (errorResponse) return errorResponse;

    const { data, formData } = await parseRequestData(request);
    const name = (data.name || '').trim();
    if (!name) {
      return NextResponse.json({ message: 'Vui lòng nhập tên khung viền.' }, { status: 422 });
    }

    const description = (data.description || '').trim();
    const rarity = data.rarity || 'common';
    const priceStones = Math.max(0, parseInt(data.price_stones ?? data.price ?? 0, 10) || 0);
    const isActive = data.is_active === false || data.is_active === '0' || data.is_active === 0 ? 0 : 1;

    let imageUrl = (data.image_url || '').trim();

    const file = formData ? (formData.get('frame_image') || formData.get('image')) : null;
    if (file && typeof file !== 'string') {
      const saved = await saveUploadedFile(file, 'frames');
      if (saved) imageUrl = saved;
    }

    if (!imageUrl) {
      return NextResponse.json({ message: 'Vui lòng tải lên ảnh khung viền (.png / .webp) hoặc nhập URL ảnh.' }, { status: 422 });
    }

    const now = new Date();
    const res = await query(
      `INSERT INTO avatar_frames (name, image_url, description, rarity, price_stones, is_active, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [name, imageUrl, description, rarity, priceStones, isActive, now, now]
    );

    const newFrame = await queryOne('SELECT * FROM avatar_frames WHERE id = ? LIMIT 1', [res.insertId]);

    return NextResponse.json({
      message: 'Thêm khung viền mới thành công!',
      frame: {
        ...newFrame,
        is_active: Boolean(newFrame.is_active),
      }
    }, { status: 201 });
  } catch (err) {
    console.error('Error creating avatar frame:', err);
    return NextResponse.json({ message: err.message || 'Lỗi khi tạo khung viền mới.' }, { status: 500 });
  }
}

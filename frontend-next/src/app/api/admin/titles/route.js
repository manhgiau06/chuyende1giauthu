import { NextResponse } from 'next/server';
import { query, queryOne } from '@/lib/db';
import { requireRole } from '@/lib/auth';
import { parseRequestData } from '@/lib/helpers';

export async function GET(request) {
  try {
    const { errorResponse } = await requireRole(request, ['admin']);
    if (errorResponse) return errorResponse;

    const rows = await query('SELECT * FROM title_badges ORDER BY price_stones ASC, id DESC');
    return NextResponse.json({
      titles: rows.map((t) => ({
        ...t,
        is_active: Boolean(t.is_active),
        price_stones: Number(t.price_stones || 0),
      })),
    });
  } catch (err) {
    console.error('Admin titles GET error:', err);
    return NextResponse.json({ message: 'Lỗi tải danh sách Danh Hiệu: ' + err.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const { errorResponse } = await requireRole(request, ['admin']);
    if (errorResponse) return errorResponse;

    const { data } = await parseRequestData(request);
    const name = String(data.name || '').trim();
    if (!name) {
      return NextResponse.json({ message: 'Vui lòng nhập tên Danh Hiệu.' }, { status: 422 });
    }

    const icon = String(data.icon || '✨').trim() || '✨';
    const colorClass = String(
      data.color_class || 'bg-gradient-to-r from-amber-300 via-yellow-300 to-amber-500 text-transparent bg-clip-text font-black'
    ).trim();
    const priceStones = Math.max(0, parseInt(data.price_stones ?? 150, 10) || 0);
    const rarity = String(data.rarity || 'epic').trim();
    const description = String(data.description || '').trim();
    const isActive = data.is_active === false || data.is_active === 0 || data.is_active === '0' ? 0 : 1;
    const now = new Date();

    const res = await query(
      `INSERT INTO title_badges (name, icon, color_class, price_stones, rarity, description, is_active, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [name, icon, colorClass, priceStones, rarity, description, isActive, now, now]
    );

    const created = await queryOne('SELECT * FROM title_badges WHERE id = ? LIMIT 1', [res.insertId]);
    return NextResponse.json(
      {
        message: `Đã thêm Danh Hiệu [${icon} ${name}] (${priceStones} 💎) thành công!`,
        title: { ...created, is_active: Boolean(created.is_active), price_stones: Number(created.price_stones || 0) },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error('Admin titles POST error:', err);
    return NextResponse.json({ message: 'Lỗi tạo Danh Hiệu mới: ' + err.message }, { status: 500 });
  }
}

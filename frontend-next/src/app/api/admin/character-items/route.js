import { NextResponse } from 'next/server';
import { query, queryOne } from '@/lib/db';
import { requireRole } from '@/lib/auth';
import { parseRequestData, saveUploadedFile } from '@/lib/helpers';
import {
  CHARACTER_SLOTS,
  VALID_RARITIES,
  ensureVirtualCharacterSchema,
  formatCharacterItem,
} from '@/lib/characterDefaults';

export async function GET(request) {
  try {
    const { errorResponse } = await requireRole(request, ['admin']);
    if (errorResponse) return errorResponse;

    await ensureVirtualCharacterSchema();
    const rows = await query('SELECT * FROM virtual_character_items ORDER BY slot ASC, price_stones ASC, id DESC');
    return NextResponse.json({ items: rows.map(formatCharacterItem) });
  } catch (err) {
    console.error('Admin character items GET error:', err);
    return NextResponse.json({ message: 'Lỗi tải danh sách đồ nhân vật ảo' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const { errorResponse } = await requireRole(request, ['admin']);
    if (errorResponse) return errorResponse;

    await ensureVirtualCharacterSchema();
    const { data } = await parseRequestData(request);

    const name = String(data.name || '').trim();
    const slot = String(data.slot || '').trim();
    const rarity = VALID_RARITIES.has(data.rarity) ? data.rarity : 'rare';
    const price_stones = Math.max(0, Number(data.price_stones || 0));
    const asset_key = String(data.asset_key || `custom_${slot}_${Date.now()}`).trim().slice(0, 100);
    const color_primary = String(data.color_primary || '#6366F1').trim().slice(0, 32);
    const color_secondary = String(data.color_secondary || '#C084FC').trim().slice(0, 32);
    const description = String(data.description || '').trim().slice(0, 300);
    const is_active = data.is_active === 'false' || data.is_active === false || data.is_active === 0 ? 0 : 1;

    if (!name || !CHARACTER_SLOTS.includes(slot)) {
      return NextResponse.json({ message: 'Vui lòng nhập tên vật phẩm và chọn bộ phận (slot) hợp lệ!' }, { status: 400 });
    }

    let image_url = typeof data.image_url === 'string' && data.image_url.trim() ? data.image_url.trim() : null;
    if (data.image_file && typeof data.image_file !== 'string') {
      image_url = await saveUploadedFile(data.image_file, 'character-items');
    }

    const now = new Date();
    const res = await query(
      `INSERT INTO virtual_character_items
        (name, slot, rarity, price_stones, asset_key, image_url, color_primary, color_secondary, description, is_active, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [name, slot, rarity, price_stones, asset_key, image_url, color_primary, color_secondary, description, is_active, now, now]
    );

    const created = await queryOne('SELECT * FROM virtual_character_items WHERE id = ? LIMIT 1', [res.insertId]);

    return NextResponse.json(
      {
        message: `Đã thêm đồ nhân vật [${name}] thành công!`,
        item: formatCharacterItem(created),
      },
      { status: 201 }
    );
  } catch (err) {
    console.error('Admin character items POST error:', err);
    return NextResponse.json({ message: 'Lỗi thêm đồ nhân vật ảo: ' + err.message }, { status: 500 });
  }
}

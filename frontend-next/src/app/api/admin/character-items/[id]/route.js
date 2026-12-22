import { NextResponse } from 'next/server';
import { query, queryOne } from '@/lib/db';
import { requireRole } from '@/lib/auth';
import { parseRequestData, saveUploadedFile } from '@/lib/helpers';
import {
  CHARACTER_SLOTS,
  SLOT_TO_COLUMN,
  VALID_RARITIES,
  ensureVirtualCharacterSchema,
  formatCharacterItem,
} from '@/lib/characterDefaults';

export async function PUT(request, context) {
  try {
    const { errorResponse } = await requireRole(request, ['admin']);
    if (errorResponse) return errorResponse;

    await ensureVirtualCharacterSchema();
    const params = await context.params;
    const id = Number(params.id);
    const existing = await queryOne('SELECT * FROM virtual_character_items WHERE id = ? LIMIT 1', [id]);
    if (!existing) {
      return NextResponse.json({ message: 'Không tìm thấy vật phẩm nhân vật!' }, { status: 404 });
    }

    const { data } = await parseRequestData(request);
    const name = data.name !== undefined ? String(data.name).trim() || existing.name : existing.name;
    const slot = data.slot && CHARACTER_SLOTS.includes(data.slot) ? data.slot : existing.slot;
    const rarity = data.rarity && VALID_RARITIES.has(data.rarity) ? data.rarity : existing.rarity;
    const price_stones = data.price_stones !== undefined ? Math.max(0, Number(data.price_stones) || 0) : existing.price_stones;
    const asset_key = data.asset_key ? String(data.asset_key).trim().slice(0, 100) : existing.asset_key;
    const color_primary = data.color_primary ? String(data.color_primary).trim().slice(0, 32) : existing.color_primary;
    const color_secondary = data.color_secondary ? String(data.color_secondary).trim().slice(0, 32) : existing.color_secondary;
    const description = data.description !== undefined ? String(data.description).trim().slice(0, 300) : existing.description;
    const is_active =
      data.is_active !== undefined
        ? data.is_active === false || data.is_active === 'false' || data.is_active === 0 || data.is_active === '0'
          ? 0
          : 1
        : existing.is_active;

    let image_url = data.image_url !== undefined ? (String(data.image_url).trim() || null) : existing.image_url;
    if (data.image_file && typeof data.image_file !== 'string') {
      image_url = await saveUploadedFile(data.image_file, 'character-items');
    }

    const now = new Date();
    await query(
      `UPDATE virtual_character_items
       SET name = ?, slot = ?, rarity = ?, price_stones = ?, asset_key = ?,
           image_url = ?, color_primary = ?, color_secondary = ?, description = ?,
           is_active = ?, updated_at = ?
       WHERE id = ?`,
      [name, slot, rarity, price_stones, asset_key, image_url, color_primary, color_secondary, description, is_active, now, id]
    );

    const updated = await queryOne('SELECT * FROM virtual_character_items WHERE id = ? LIMIT 1', [id]);
    return NextResponse.json({
      message: `Đã cập nhật vật phẩm [${name}]!`,
      item: formatCharacterItem(updated),
    });
  } catch (err) {
    console.error('Admin character item PUT error:', err);
    return NextResponse.json({ message: 'Lỗi cập nhật vật phẩm: ' + err.message }, { status: 500 });
  }
}

export async function DELETE(request, context) {
  try {
    const { errorResponse } = await requireRole(request, ['admin']);
    if (errorResponse) return errorResponse;

    await ensureVirtualCharacterSchema();
    const params = await context.params;
    const id = Number(params.id);
    const existing = await queryOne('SELECT * FROM virtual_character_items WHERE id = ? LIMIT 1', [id]);
    if (!existing) {
      return NextResponse.json({ message: 'Không tìm thấy vật phẩm nhân vật!' }, { status: 404 });
    }

    // Unequip from any user wearing this item before deleting
    const col = SLOT_TO_COLUMN[existing.slot];
    if (col) {
      await query(`UPDATE user_virtual_characters SET ${col} = NULL WHERE ${col} = ?`, [id]);
    }
    await query("DELETE FROM user_unlocked_items WHERE item_type = 'char_item' AND item_id = ?", [id]);
    await query('DELETE FROM virtual_character_items WHERE id = ?', [id]);

    return NextResponse.json({ message: `Đã xóa vật phẩm [${existing.name}] khỏi Tiệm Nhân Vật!` });
  } catch (err) {
    console.error('Admin character item DELETE error:', err);
    return NextResponse.json({ message: 'Lỗi xóa vật phẩm: ' + err.message }, { status: 500 });
  }
}

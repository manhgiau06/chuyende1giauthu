import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getAuthUser } from '@/lib/auth';
import {
  CHARACTER_SLOTS,
  VALID_RARITIES,
  ensureVirtualCharacterSchema,
  formatCharacterItem,
} from '@/lib/characterDefaults';

export async function GET(request) {
  try {
    await ensureVirtualCharacterSchema();
    const user = await getAuthUser(request);

    const { searchParams } = new URL(request.url);
    const slot = searchParams.get('slot');
    const rarity = searchParams.get('rarity');

    const conditions = ['is_active = 1'];
    const params = [];

    if (slot && CHARACTER_SLOTS.includes(slot)) {
      conditions.push('slot = ?');
      params.push(slot);
    }
    if (rarity && VALID_RARITIES.has(rarity)) {
      conditions.push('rarity = ?');
      params.push(rarity);
    }

    const rows = await query(
      `SELECT * FROM virtual_character_items WHERE ${conditions.join(' AND ')} ORDER BY price_stones ASC, id ASC`,
      params
    );
    const items = rows.map(formatCharacterItem);

    let unlockedIds = [];
    const isStaff = Boolean(user && ['admin', 'librarian'].includes(user.role));

    if (user) {
      if (isStaff) {
        const allActive = await query('SELECT id FROM virtual_character_items WHERE is_active = 1');
        unlockedIds = allActive.map((r) => Number(r.id));
      } else {
        const owned = await query(
          "SELECT item_id FROM user_unlocked_items WHERE user_id = ? AND item_type = 'char_item'",
          [user.id]
        );
        const set = new Set(owned.map((r) => Number(r.item_id)));
        const freeRows = await query('SELECT id FROM virtual_character_items WHERE is_active = 1 AND price_stones = 0');
        for (const f of freeRows) set.add(Number(f.id));
        unlockedIds = [...set];
      }
    }

    return NextResponse.json({
      items,
      unlocked_item_ids: unlockedIds,
      is_staff_unlocked_all: isStaff,
      user_spirit_stones: user && user.role === 'reader' ? Number(user.spirit_stones || 0) : 0,
    });
  } catch (err) {
    console.error('Character items GET error:', err);
    return NextResponse.json({ message: 'Lỗi tải danh sách đồ nhân vật ảo: ' + err.message }, { status: 500 });
  }
}

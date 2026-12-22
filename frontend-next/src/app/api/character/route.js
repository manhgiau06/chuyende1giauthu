import { NextResponse } from 'next/server';
import { query, queryOne } from '@/lib/db';
import { requireAuth } from '@/lib/auth';
import { parseRequestData } from '@/lib/helpers';
import {
  CHARACTER_SLOTS,
  SLOT_TO_COLUMN,
  VALID_BASE_MODELS,
  ensureVirtualCharacterSchema,
  formatCharacterItem,
  getOrCreateUserCharacter,
  hydrateCharactersForUsers,
} from '@/lib/characterDefaults';

const VALID_SKIN_TONES = new Set(['#FFF1E6', '#FDE2C8', '#F4C6A0', '#D99B6C', '#9E6844']);

async function getUnlockedItemIds(user, activeItems) {
  if (['admin', 'librarian'].includes(user.role)) {
    return activeItems.map((i) => i.id);
  }
  const rows = await query(
    "SELECT item_id FROM user_unlocked_items WHERE user_id = ? AND item_type = 'char_item'",
    [user.id]
  );
  const owned = new Set(rows.map((r) => Number(r.item_id)));
  for (const item of activeItems) {
    if (Number(item.price_stones || 0) === 0) owned.add(item.id);
  }
  return [...owned];
}

export async function GET(request) {
  try {
    const { user, errorResponse } = await requireAuth(request);
    if (errorResponse) return errorResponse;

    await ensureVirtualCharacterSchema();
    await getOrCreateUserCharacter(user);

    const [activeRows, hydratedMap, freshUser] = await Promise.all([
      query('SELECT * FROM virtual_character_items WHERE is_active = 1 ORDER BY price_stones ASC, id ASC'),
      hydrateCharactersForUsers([user]),
      queryOne('SELECT id, spirit_stones, role FROM users WHERE id = ? LIMIT 1', [user.id]),
    ]);

    const items = activeRows.map(formatCharacterItem);
    const unlockedIds = await getUnlockedItemIds(user, items);
    const isStaff = ['admin', 'librarian'].includes(user.role);

    return NextResponse.json({
      character: hydratedMap[Number(user.id)],
      items,
      unlocked_item_ids: unlockedIds,
      is_staff_unlocked_all: isStaff,
      user_spirit_stones: isStaff ? 0 : Number(freshUser?.spirit_stones ?? user.spirit_stones ?? 0),
    });
  } catch (err) {
    console.error('Character GET error:', err);
    return NextResponse.json({ message: 'Lỗi tải nhân vật ảo: ' + err.message }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    const { user, errorResponse } = await requireAuth(request);
    if (errorResponse) return errorResponse;

    await ensureVirtualCharacterSchema();
    const current = await getOrCreateUserCharacter(user);
    const { data } = await parseRequestData(request);

    const activeRows = await query('SELECT * FROM virtual_character_items WHERE is_active = 1');
    const items = activeRows.map(formatCharacterItem);
    const itemById = Object.fromEntries(items.map((i) => [i.id, i]));
    const unlockedSet = new Set(await getUnlockedItemIds(user, items));
    const isStaff = ['admin', 'librarian'].includes(user.role);

    const nickname =
      typeof data.nickname === 'string' && data.nickname.trim()
        ? data.nickname.trim().slice(0, 60)
        : current.nickname;

    const base_model = VALID_BASE_MODELS.has(data.base_model) ? data.base_model : current.base_model;
    const skin_tone = VALID_SKIN_TONES.has(data.skin_tone) ? data.skin_tone : current.skin_tone;

    const equippedUpdates = {};
    const incomingEquipped = data.equipped && typeof data.equipped === 'object' ? data.equipped : {};

    for (const slot of CHARACTER_SLOTS) {
      const col = SLOT_TO_COLUMN[slot];
      const hasDirect = Object.prototype.hasOwnProperty.call(data, col);
      const hasNested = Object.prototype.hasOwnProperty.call(incomingEquipped, slot);
      if (!hasDirect && !hasNested) {
        equippedUpdates[col] = current[col] ?? null;
        continue;
      }

      const rawVal = hasNested ? incomingEquipped[slot] : data[col];
      if (rawVal === null || rawVal === '' || rawVal === 0 || rawVal === '0') {
        equippedUpdates[col] = null;
        continue;
      }

      const itemId = Number(rawVal);
      const targetItem = itemById[itemId];
      if (!targetItem || targetItem.slot !== slot) {
        return NextResponse.json({ message: `Vật phẩm không hợp lệ cho vị trí [${slot}]!` }, { status: 400 });
      }
      if (!isStaff && !unlockedSet.has(itemId)) {
        return NextResponse.json(
          { message: `Bạn chưa sở hữu [${targetItem.name}]! Hãy mua bằng Linh Thạch trước khi trang bị.` },
          { status: 403 }
        );
      }
      equippedUpdates[col] = itemId;
    }

    const now = new Date();
    await query(
      `UPDATE user_virtual_characters
       SET nickname = ?, base_model = ?, skin_tone = ?,
           equipped_background_id = ?, equipped_aura_id = ?, equipped_hair_id = ?,
           equipped_outfit_id = ?, equipped_accessory_id = ?, equipped_weapon_id = ?, equipped_pet_id = ?,
           updated_at = ?
       WHERE user_id = ?`,
      [
        nickname,
        base_model,
        skin_tone,
        equippedUpdates.equipped_background_id,
        equippedUpdates.equipped_aura_id,
        equippedUpdates.equipped_hair_id,
        equippedUpdates.equipped_outfit_id,
        equippedUpdates.equipped_accessory_id,
        equippedUpdates.equipped_weapon_id,
        equippedUpdates.equipped_pet_id,
        now,
        user.id,
      ]
    );

    const hydratedMap = await hydrateCharactersForUsers([user]);

    return NextResponse.json({
      success: true,
      message: 'Đã lưu ngoại hình Nhân Vật Ảo thành công!',
      character: hydratedMap[Number(user.id)],
    });
  } catch (err) {
    console.error('Character PUT error:', err);
    return NextResponse.json({ message: 'Lỗi cập nhật nhân vật ảo: ' + err.message }, { status: 500 });
  }
}

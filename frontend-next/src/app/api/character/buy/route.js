import { NextResponse } from 'next/server';
import { query, queryOne } from '@/lib/db';
import { requireAuth } from '@/lib/auth';
import { parseRequestData } from '@/lib/helpers';
import {
  SLOT_TO_COLUMN,
  ensureVirtualCharacterSchema,
  formatCharacterItem,
  getOrCreateUserCharacter,
  hydrateCharactersForUsers,
} from '@/lib/characterDefaults';

export async function POST(request) {
  try {
    const { user, errorResponse } = await requireAuth(request);
    if (errorResponse) return errorResponse;

    if (user.role !== 'reader') {
      return NextResponse.json(
        { message: 'Thủ thư và Quản trị viên đã được mở khóa 100% Đồ Nhân Vật Ảo miễn phí, không cần mua bằng Linh Thạch!' },
        { status: 403 }
      );
    }

    await ensureVirtualCharacterSchema();
    const { data } = await parseRequestData(request);
    const itemId = Number(data?.item_id);
    const autoEquip = data?.auto_equip !== false;

    if (!itemId) {
      return NextResponse.json({ message: 'Thiếu mã vật phẩm (item_id)!' }, { status: 400 });
    }

    const rawItem = await queryOne(
      'SELECT * FROM virtual_character_items WHERE id = ? AND is_active = 1 LIMIT 1',
      [itemId]
    );
    if (!rawItem) {
      return NextResponse.json({ message: 'Vật phẩm không tồn tại hoặc đã ngừng bán!' }, { status: 404 });
    }

    const item = formatCharacterItem(rawItem);

    // Check duplicate ownership
    const alreadyOwned = await queryOne(
      "SELECT id FROM user_unlocked_items WHERE user_id = ? AND item_type = 'char_item' AND item_id = ? LIMIT 1",
      [user.id, item.id]
    );
    if (alreadyOwned || item.price_stones === 0) {
      return NextResponse.json({ message: 'Bạn đã sở hữu vật phẩm này rồi!' }, { status: 400 });
    }

    // Fresh balance check
    const freshUser = await queryOne('SELECT id, spirit_stones FROM users WHERE id = ? LIMIT 1', [user.id]);
    const currentStones = Number(freshUser?.spirit_stones || 0);
    if (currentStones < item.price_stones) {
      return NextResponse.json(
        {
          message: `Linh Thạch không đủ! Cần ${item.price_stones} 💎, bạn hiện có ${currentStones} 💎. Hãy đọc truyện hoặc điểm danh mỗi ngày để nhận thêm nhé!`,
          required_stones: item.price_stones,
          current_stones: currentStones,
        },
        { status: 400 }
      );
    }

    const newStones = currentStones - item.price_stones;
    const now = new Date();

    await query('UPDATE users SET spirit_stones = ?, updated_at = ? WHERE id = ?', [newStones, now, user.id]);
    await query(
      "INSERT INTO user_unlocked_items (user_id, item_type, item_id, price_paid, created_at) VALUES (?, 'char_item', ?, ?, ?)",
      [user.id, item.id, item.price_stones, now]
    );

    let updatedCharacter = null;
    if (autoEquip && SLOT_TO_COLUMN[item.slot]) {
      await getOrCreateUserCharacter(user);
      const col = SLOT_TO_COLUMN[item.slot];
      await query(
        `UPDATE user_virtual_characters SET ${col} = ?, updated_at = ? WHERE user_id = ?`,
        [item.id, now, user.id]
      );
      const hydrated = await hydrateCharactersForUsers([user]);
      updatedCharacter = hydrated[Number(user.id)] || null;
    }

    return NextResponse.json({
      success: true,
      message: autoEquip
        ? `Chúc mừng bạn đã mua và trang bị ngay [${item.name}]!`
        : `Chúc mừng bạn đã sở hữu thành công [${item.name}]!`,
      spirit_stones: newStones,
      item,
      character: updatedCharacter,
    });
  } catch (err) {
    console.error('Character buy POST error:', err);
    return NextResponse.json({ message: 'Lỗi giao dịch Linh Thạch: ' + err.message }, { status: 500 });
  }
}

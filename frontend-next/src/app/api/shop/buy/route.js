import { NextResponse } from 'next/server';
import { query, queryOne } from '@/lib/db';
import { requireAuth } from '@/lib/auth';
import { parseRequestData } from '@/lib/helpers';

export async function POST(request) {
  try {
    const { user, errorResponse } = await requireAuth(request);
    if (errorResponse) return errorResponse;
    if (user.role !== 'reader') {
      return NextResponse.json(
        { message: 'Thủ thư và Quản trị viên đã được mở khóa toàn bộ Khung Viền & Danh Hiệu miễn phí, không cần mua bằng Linh Thạch!' },
        { status: 403 }
      );
    }

    const { data } = await parseRequestData(request);
    const item_type = data?.item_type;
    const item_id = Number(data?.item_id);

    if (!item_type || !['frame', 'title'].includes(item_type) || !item_id) {
      return NextResponse.json({ message: 'Dữ liệu không hợp lệ (item_type phải là frame hoặc title)' }, { status: 400 });
    }

    // Get fresh user record with spirit stones
    const currentUser = await queryOne('SELECT id, spirit_stones FROM users WHERE id = ? LIMIT 1', [user.id]);
    if (!currentUser) {
      return NextResponse.json({ message: 'Người dùng không tồn tại' }, { status: 404 });
    }

    const currentStones = Number(currentUser.spirit_stones) || 0;

    // Check if already unlocked
    const alreadyUnlocked = await queryOne(
      'SELECT id FROM user_unlocked_items WHERE user_id = ? AND item_type = ? AND item_id = ? LIMIT 1',
      [user.id, item_type, item_id]
    );

    if (alreadyUnlocked) {
      return NextResponse.json({ message: 'Bạn đã sở hữu vật phẩm này rồi!' }, { status: 400 });
    }

    // Get item price
    let itemPrice = 0;
    let itemName = '';

    if (item_type === 'frame') {
      const frame = await queryOne('SELECT id, name, price_stones, is_active FROM avatar_frames WHERE id = ? LIMIT 1', [item_id]);
      if (!frame || frame.is_active === 0) {
        return NextResponse.json({ message: 'Khung viền không tồn tại hoặc đã ngừng mở bán' }, { status: 404 });
      }
      itemPrice = Number(frame.price_stones) || 0;
      itemName = frame.name;
    } else if (item_type === 'title') {
      const titleObj = await queryOne('SELECT id, name, price_stones, is_active FROM title_badges WHERE id = ? LIMIT 1', [item_id]);
      if (!titleObj || titleObj.is_active === 0) {
        return NextResponse.json({ message: 'Danh hiệu không tồn tại hoặc đã ngừng mở bán' }, { status: 404 });
      }
      itemPrice = Number(titleObj.price_stones) || 0;
      itemName = titleObj.name;
    } else {
      const avatar = await queryOne('SELECT id, name, price_stones, is_active FROM avatars WHERE id = ? LIMIT 1', [item_id]);
      if (!avatar || avatar.is_active === 0) {
        return NextResponse.json({ message: 'Avatar không tồn tại hoặc đã ngừng mở bán' }, { status: 404 });
      }
      itemPrice = Number(avatar.price_stones) || 0;
      itemName = avatar.name;
    }

    // Check balance
    if (currentStones < itemPrice) {
      return NextResponse.json({
        message: `Linh Thạch không đủ! Cần ${itemPrice} 💎, bạn hiện có ${currentStones} 💎. Hãy điểm danh mỗi ngày để nhận thêm nhé.`,
        required_stones: itemPrice,
        current_stones: currentStones
      }, { status: 400 });
    }

    // Deduct stones and save unlock
    const newStones = currentStones - itemPrice;
    const now = new Date();

    await query('UPDATE users SET spirit_stones = ?, updated_at = ? WHERE id = ?', [newStones, now, user.id]);

    await query(
      'INSERT INTO user_unlocked_items (user_id, item_type, item_id, price_paid, created_at) VALUES (?, ?, ?, ?, ?)',
      [user.id, item_type, item_id, itemPrice, now]
    );

    return NextResponse.json({
      success: true,
      message: `Chúc mừng bạn đã sở hữu thành công [${itemName}]!`,
      spirit_stones: newStones,
      item: {
        item_type,
        item_id,
        name: itemName,
        price_paid: itemPrice
      }
    });

  } catch (error) {
    console.error('Error buying shop item:', error);
    return NextResponse.json({ message: 'Lỗi khi giao dịch Linh Thạch: ' + error.message }, { status: 500 });
  }
}

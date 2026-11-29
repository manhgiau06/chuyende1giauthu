import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getAuthUser } from '@/lib/auth';

export async function GET(request) {
  try {
    const user = await getAuthUser(request);

    const [frames, avatars, titles, shopVouchers] = await Promise.all([
      query('SELECT * FROM avatar_frames WHERE is_active = 1 ORDER BY price_stones ASC'),
      query('SELECT * FROM avatars WHERE is_active = 1 ORDER BY price_stones ASC, id ASC'),
      query('SELECT * FROM title_badges WHERE is_active = 1 ORDER BY price_stones ASC, id ASC'),
      query('SELECT * FROM shop_vouchers WHERE is_active = 1 ORDER BY price_stones ASC, id ASC'),
    ]);

    let unlockedFrames = [];
    let unlockedAvatars = [];
    let unlockedTitles = [];
    let myVouchers = [];

    if (user) {
      const [unlocked, vouchersRows] = await Promise.all([
        query('SELECT item_type, item_id FROM user_unlocked_items WHERE user_id = ?', [user.id]),
        query('SELECT * FROM user_vouchers WHERE user_id = ? ORDER BY is_used ASC, id DESC', [user.id]),
      ]);

      unlockedFrames = unlocked.filter((u) => u.item_type === 'frame').map((u) => u.item_id);
      unlockedAvatars = unlocked.filter((u) => u.item_type === 'avatar').map((u) => u.item_id);
      unlockedTitles = unlocked.filter((u) => u.item_type === 'title').map((u) => u.item_id);
      myVouchers = vouchersRows.map((uv) => ({ ...uv, is_used: Boolean(uv.is_used) }));

      avatars.forEach((a) => {
        if (Number(a.price_stones) === 0 && !unlockedAvatars.includes(a.id)) unlockedAvatars.push(a.id);
      });
      frames.forEach((f) => {
        if (Number(f.price_stones) === 0 && !unlockedFrames.includes(f.id)) unlockedFrames.push(f.id);
      });
      titles.forEach((t) => {
        if (Number(t.price_stones) === 0 && !unlockedTitles.includes(t.id)) unlockedTitles.push(t.id);
      });

      if (user.role === 'admin') {
        unlockedFrames = frames.map((f) => f.id);
        unlockedAvatars = avatars.map((a) => a.id);
        unlockedTitles = titles.map((t) => t.id);
      }
    }

    return NextResponse.json({
      frames: frames.map((f) => ({
        ...f,
        is_active: Boolean(f.is_active),
        price_stones: Number(f.price_stones || 0),
      })),
      avatars: avatars.map((a) => ({
        ...a,
        is_active: Boolean(a.is_active),
        price_stones: Number(a.price_stones || 0),
      })),
      titles: titles.map((t) => ({
        ...t,
        is_active: Boolean(t.is_active),
        price_stones: Number(t.price_stones || 0),
      })),
      shop_vouchers: shopVouchers.map((v) => ({
        ...v,
        price_stones: Number(v.price_stones || 0),
        discount_value: Number(v.discount_value || 0),
        min_order_amount: Number(v.min_order_amount || 0),
      })),
      my_vouchers: myVouchers,
      unlocked_frame_ids: unlockedFrames,
      unlocked_avatar_ids: unlockedAvatars,
      unlocked_title_ids: unlockedTitles,
      user_spirit_stones: user ? Number(user.spirit_stones || 0) : 0,
    });
  } catch (err) {
    console.error('Error fetching shop items:', err);
    return NextResponse.json({ message: 'Lỗi tải vật phẩm Tiệm Linh Thạch' }, { status: 500 });
  }
}

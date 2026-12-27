import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getAuthUser } from '@/lib/auth';

export async function GET(request) {
  try {
    const user = await getAuthUser(request);

    const [frames, titles] = await Promise.all([
      query('SELECT * FROM avatar_frames WHERE is_active = 1 ORDER BY price_stones ASC'),
      query('SELECT * FROM title_badges WHERE is_active = 1 ORDER BY price_stones ASC, id ASC'),
    ]);

    let unlockedFrames = [];
    let unlockedTitles = [];

    if (user) {
      const unlocked = await query(
        'SELECT item_type, item_id FROM user_unlocked_items WHERE user_id = ?',
        [user.id]
      );

      unlockedFrames = unlocked.filter((u) => u.item_type === 'frame').map((u) => u.item_id);
      unlockedTitles = unlocked.filter((u) => u.item_type === 'title').map((u) => u.item_id);

      frames.forEach((f) => {
        if (Number(f.price_stones) === 0 && !unlockedFrames.includes(f.id)) unlockedFrames.push(f.id);
      });
      titles.forEach((t) => {
        if (Number(t.price_stones) === 0 && !unlockedTitles.includes(t.id)) unlockedTitles.push(t.id);
      });

      if (['admin', 'librarian'].includes(user.role)) {
        unlockedFrames = frames.map((f) => f.id);
        unlockedTitles = titles.map((t) => t.id);
      }
    }

    return NextResponse.json({
      frames: frames.map((f) => ({
        ...f,
        is_active: Boolean(f.is_active),
        price_stones: Number(f.price_stones || 0),
      })),
      titles: titles.map((t) => ({
        ...t,
        is_active: Boolean(t.is_active),
        price_stones: Number(t.price_stones || 0),
      })),
      unlocked_frame_ids: unlockedFrames,
      unlocked_title_ids: unlockedTitles,
      is_staff_unlocked_all: Boolean(user && ['admin', 'librarian'].includes(user.role)),
      user_spirit_stones: user && user.role === 'reader' ? Number(user.spirit_stones || 0) : 0,
    });
  } catch (err) {
    console.error('Error fetching shop items:', err);
    return NextResponse.json({ message: 'Lỗi tải vật phẩm Tiệm Linh Thạch' }, { status: 500 });
  }
}

import { NextResponse } from 'next/server';
import { query, queryOne } from '@/lib/db';
import { requireAuth, formatUser } from '@/lib/auth';
import { parseRequestData } from '@/lib/helpers';

const QUEST_DEFINITIONS = [
  {
    key: 'daily_checkin',
    title: 'Báo Danh Tu Luyện Hôm Nay',
    desc: 'Thực hiện điểm danh hàng ngày để kích hoạt linh khí',
    icon: '🔥',
    reward_stones: 15,
    reward_exp: 25,
  },
  {
    key: 'read_chapter',
    title: 'Đọc Thử 1 Chương Manga',
    desc: 'Mở đọc bất kỳ chương truyện nào trong kho Manga hôm nay',
    icon: '📖',
    reward_stones: 20,
    reward_exp: 30,
  },
  {
    key: 'write_review',
    title: 'Bình Luận Đánh Giá Tác Phẩm',
    desc: 'Để lại ít nhất 1 đánh giá cảm nhận dưới bộ truyện bất kỳ',
    icon: '💬',
    reward_stones: 25,
    reward_exp: 40,
  },
  {
    key: 'add_wishlist',
    title: 'Sưu Tầm Truyện Yêu Thích',
    desc: 'Có ít nhất 1 bộ Manga trong danh sách Yêu thích của bạn',
    icon: '❤️',
    reward_stones: 10,
    reward_exp: 20,
  },
  {
    key: 'own_treasure',
    title: 'Tích Lũy Bảo Vật Cá Nhân',
    desc: 'Sở hữu từ 2 vật phẩm (Khung viền / Danh hiệu) trở lên',
    icon: '💎',
    reward_stones: 20,
    reward_exp: 35,
  },
];

async function evaluateQuestsForUser(userId, todayStr) {
  const [dbUser, readToday, reviewCountRow, wishlistCountRow, treasureCountRow, claimsToday] = await Promise.all([
    queryOne('SELECT * FROM users WHERE id = ? LIMIT 1', [userId]),
    queryOne(
      `SELECT COUNT(*) AS cnt FROM user_reading_progress WHERE user_id = ? AND DATE_FORMAT(updated_at, '%Y-%m-%d') = ?`,
      [userId, todayStr]
    ),
    queryOne(`SELECT COUNT(*) AS cnt FROM book_reviews WHERE reader_id = ?`, [userId]),
    queryOne(`SELECT COUNT(*) AS cnt FROM wishlists WHERE reader_id = ?`, [userId]),
    queryOne(`SELECT COUNT(*) AS cnt FROM user_unlocked_items WHERE user_id = ?`, [userId]),
    query(`SELECT quest_key FROM daily_quest_claims WHERE user_id = ? AND claim_date = ?`, [userId, todayStr]),
  ]);

  const claimedKeys = new Set(claimsToday.map((c) => c.quest_key));
  const lastCheckinDate = dbUser?.last_checkin_at
    ? new Date(dbUser.last_checkin_at).toISOString().slice(0, 10)
    : null;

  const completionMap = {
    daily_checkin: lastCheckinDate === todayStr,
    read_chapter: Number(readToday?.cnt || 0) >= 1,
    write_review: Number(reviewCountRow?.cnt || 0) >= 1,
    add_wishlist: Number(wishlistCountRow?.cnt || 0) >= 1,
    own_treasure: Number(treasureCountRow?.cnt || 0) >= 2,
  };

  return QUEST_DEFINITIONS.map((q) => ({
    ...q,
    completed: Boolean(completionMap[q.key]),
    claimed: claimedKeys.has(q.key),
  }));
}

export async function GET(request) {
  try {
    const { user, errorResponse } = await requireAuth(request);
    if (errorResponse) return errorResponse;

    if (user.role !== 'reader') {
      return NextResponse.json(
        { message: 'Nhiệm vụ tích lũy Linh Thạch chỉ áp dụng cho tài khoản Độc giả.' },
        { status: 403 }
      );
    }

    const todayStr = new Date().toISOString().slice(0, 10);
    const quests = await evaluateQuestsForUser(user.id, todayStr);

    return NextResponse.json({
      date: todayStr,
      quests,
    });
  } catch (err) {
    console.error('Quests GET error:', err);
    return NextResponse.json({ message: 'Lỗi tải nhiệm vụ hàng ngày: ' + err.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const { user, errorResponse } = await requireAuth(request);
    if (errorResponse) return errorResponse;

    if (user.role !== 'reader') {
      return NextResponse.json(
        { message: 'Nhiệm vụ tích lũy Linh Thạch chỉ áp dụng cho tài khoản Độc giả.' },
        { status: 403 }
      );
    }

    const { data } = await parseRequestData(request);
    const questKey = data?.quest_key;
    const todayStr = new Date().toISOString().slice(0, 10);

    const quests = await evaluateQuestsForUser(user.id, todayStr);
    const targetQuest = quests.find((q) => q.key === questKey);

    if (!targetQuest) {
      return NextResponse.json({ message: 'Nhiệm vụ không hợp lệ.' }, { status: 400 });
    }
    if (!targetQuest.completed) {
      return NextResponse.json({ message: 'Bạn chưa hoàn thành điều kiện của nhiệm vụ này!' }, { status: 400 });
    }
    if (targetQuest.claimed) {
      return NextResponse.json({ message: 'Bạn đã nhận thưởng nhiệm vụ này trong hôm nay rồi!' }, { status: 400 });
    }

    const dbUser = await queryOne('SELECT * FROM users WHERE id = ? LIMIT 1', [user.id]);
    const newExp = Number(dbUser.exp || 0) + targetQuest.reward_exp;
    const currentLevel = Number(dbUser.level || 1);
    const newLevel = Math.max(currentLevel, Math.floor(newExp / 100) + 1);
    const newStones = Number(dbUser.spirit_stones || 0) + targetQuest.reward_stones;
    const now = new Date().toISOString();

    await query(
      `INSERT INTO daily_quest_claims (user_id, quest_key, claim_date, reward_stones, reward_exp, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [user.id, questKey, todayStr, targetQuest.reward_stones, targetQuest.reward_exp, now]
    );

    await query(
      `UPDATE users SET exp = ?, level = ?, spirit_stones = ?, updated_at = ? WHERE id = ?`,
      [newExp, newLevel, newStones, now, user.id]
    );

    const updatedUser = await queryOne('SELECT * FROM users WHERE id = ? LIMIT 1', [user.id]);
    const updatedQuests = await evaluateQuestsForUser(user.id, todayStr);

    return NextResponse.json({
      success: true,
      message: `🎉 Nhận thưởng [${targetQuest.title}]: +${targetQuest.reward_stones} 💎, +${targetQuest.reward_exp} EXP!`,
      user: formatUser(updatedUser),
      quests: updatedQuests,
    });
  } catch (err) {
    console.error('Quests POST error:', err);
    return NextResponse.json({ message: 'Lỗi nhận thưởng nhiệm vụ: ' + err.message }, { status: 500 });
  }
}

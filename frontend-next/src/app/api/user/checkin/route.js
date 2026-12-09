import { NextResponse } from 'next/server';
import { query, queryOne } from '@/lib/db';
import { requireAuth, formatUser } from '@/lib/auth';

export async function POST(request) {
  try {
    const { user, errorResponse } = await requireAuth(request);
    if (errorResponse) return errorResponse;
    if (user.role !== 'reader') {
      return NextResponse.json(
        { message: 'Tính năng điểm danh nhận Linh Thạch chỉ dành cho tài khoản Độc giả.' },
        { status: 403 }
      );
    }

    const dbUser = await queryOne('SELECT * FROM users WHERE id = ? LIMIT 1', [user.id]);
    if (!dbUser) {
      return NextResponse.json({ message: 'Người dùng không tồn tại.' }, { status: 404 });
    }

    const todayStr = new Date().toISOString().slice(0, 10); // YYYY-MM-DD
    const lastCheckinStr = dbUser.last_checkin_at
      ? new Date(dbUser.last_checkin_at).toISOString().slice(0, 10)
      : null;

    if (lastCheckinStr === todayStr) {
      return NextResponse.json({
        already_checked: true,
        message: 'Hôm nay bạn đã điểm danh rồi! Hãy quay lại vào ngày mai để duy trì chuỗi nhé.',
        user: formatUser(dbUser),
      });
    }

    // Check streak
    let newStreak = 1;
    if (lastCheckinStr) {
      const lastDate = new Date(lastCheckinStr);
      const currDate = new Date(todayStr);
      const diffDays = Math.round((currDate - lastDate) / (1000 * 60 * 60 * 24));
      if (diffDays === 1) {
        newStreak = (Number(dbUser.streak_days) || 0) + 1;
      }
    }

    const expGain = 50 + newStreak * 15;
    const spiritGain = 20 + newStreak * 5;
    const currentExp = Number(dbUser.exp || 0);
    const newExp = currentExp + expGain;
    const currentLevel = Number(dbUser.level || 1);
    const newLevel = Math.max(currentLevel, Math.floor(newExp / 100) + 1);
    const leveledUp = newLevel > currentLevel;
    const newSpiritStones = Number(dbUser.spirit_stones || 0) + spiritGain;
    const now = new Date();

    await query(
      `UPDATE users 
       SET exp = ?, level = ?, spirit_stones = ?, streak_days = ?, last_checkin_at = ?, updated_at = ?
       WHERE id = ?`,
      [newExp, newLevel, newSpiritStones, newStreak, now, now, user.id]
    );

    const updated = await queryOne('SELECT * FROM users WHERE id = ? LIMIT 1', [user.id]);

    let rewardMessage = `Điểm danh thành công! Nhận +${expGain} Tu Vi Exp, +${spiritGain} Linh Thạch. Chuỗi: ${newStreak} ngày liên tiếp!`;
    if (leveledUp) {
      rewardMessage += ` 🎉 CHÚC MỪNG: Bạn đã đột phá lên Cấp ${newLevel}!`;
    }

    return NextResponse.json({
      success: true,
      already_checked: false,
      exp_gain: expGain,
      spirit_gain: spiritGain,
      streak_days: newStreak,
      leveled_up: leveledUp,
      message: rewardMessage,
      user: formatUser(updated),
    });
  } catch (err) {
    console.error('Checkin error:', err);
    return NextResponse.json({ message: 'Lỗi khi điểm danh.' }, { status: 500 });
  }
}

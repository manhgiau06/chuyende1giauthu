import { NextResponse } from 'next/server';
import { queryOne, withTransaction, HttpError } from '@/lib/db';
import { requireAuth, formatUser } from '@/lib/auth';
import { parseRequestData } from '@/lib/helpers';
import { ACHIEVEMENT_CATALOG, computeUserAchievementsAndStats, ensureP1Schema } from '@/lib/p1Features';

export async function GET(request) {
  try {
    const { user, errorResponse } = await requireAuth(request);
    if (errorResponse) return errorResponse;

    const result = await computeUserAchievementsAndStats(user.id, true);
    return NextResponse.json({
      is_reader: user.role === 'reader',
      ...result,
    });
  } catch (err) {
    console.error('Achievements GET error:', err);
    return NextResponse.json({ message: 'Lỗi tải hồ sơ thành tựu: ' + err.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const { user, errorResponse } = await requireAuth(request);
    if (errorResponse) return errorResponse;
    await ensureP1Schema();

    if (user.role !== 'reader') {
      return NextResponse.json(
        { message: 'Tài khoản Quản trị & Thủ thư đã mở khóa miễn phí 100% vật phẩm, không cần nhận thưởng Linh Thạch.' },
        { status: 403 }
      );
    }

    const { data } = await parseRequestData(request);
    const achKey = String(data?.achievement_key || '').trim();
    const def = ACHIEVEMENT_CATALOG.find((a) => a.key === achKey);
    if (!def) {
      return NextResponse.json({ message: 'Huy hiệu thành tựu không tồn tại.' }, { status: 404 });
    }

    // Recompute live to ensure unlocked
    const computed = await computeUserAchievementsAndStats(user.id, true);
    const targetAch = computed.achievements.find((a) => a.key === achKey);
    if (!targetAch || !targetAch.unlocked) {
      return NextResponse.json(
        { message: `Bạn chưa đạt đủ điều kiện mở khóa thành tựu "${def.title}" (${targetAch?.current || 0}/${def.target}).` },
        { status: 400 }
      );
    }

    let leveledUp = false;
    await withTransaction(async (tx) => {
      const achRow = await tx.queryOne(
        'SELECT * FROM user_achievements WHERE user_id = ? AND achievement_key = ? LIMIT 1 FOR UPDATE',
        [user.id, achKey]
      );
      if (achRow && achRow.reward_claimed) {
        throw new HttpError('Bạn đã nhận thưởng thành tựu này rồi!', 400);
      }

      const dbUser = await tx.queryOne('SELECT * FROM users WHERE id = ? LIMIT 1 FOR UPDATE', [user.id]);
      if (!dbUser) throw new HttpError('Không tìm thấy tài khoản.', 404);

      const now = new Date();
      if (achRow) {
        await tx.query('UPDATE user_achievements SET reward_claimed = 1, claimed_at = ? WHERE id = ?', [
          now,
          achRow.id,
        ]);
      } else {
        await tx.query(
          `INSERT INTO user_achievements (user_id, achievement_key, unlocked_at, reward_claimed, claimed_at)
           VALUES (?, ?, ?, 1, ?)`,
          [user.id, achKey, now, now]
        );
      }

      const nextExp = Number(dbUser.exp || 0) + def.reward_exp;
      const nextStones = Number(dbUser.spirit_stones || 0) + def.reward_stones;
      const currentLevel = Number(dbUser.level || 1);
      const nextLevel = Math.max(currentLevel, Math.floor(nextExp / 100) + 1);
      leveledUp = nextLevel > currentLevel;

      await tx.query('UPDATE users SET exp = ?, level = ?, spirit_stones = ?, updated_at = ? WHERE id = ?', [
        nextExp,
        nextLevel,
        nextStones,
        now,
        user.id,
      ]);
    });

    const [freshUser, updatedStats] = await Promise.all([
      queryOne('SELECT * FROM users WHERE id = ? LIMIT 1', [user.id]),
      computeUserAchievementsAndStats(user.id, false),
    ]);

    return NextResponse.json({
      success: true,
      message: `Nhận thưởng thành tựu [${def.title}]: +${def.reward_stones} Linh Thạch & +${def.reward_exp} EXP${leveledUp ? ` • Đột phá Cấp ${freshUser.level}!` : '!'}`,
      user: formatUser(freshUser),
      ...updatedStats,
    });
  } catch (err) {
    if (err instanceof HttpError) {
      return NextResponse.json({ message: err.message }, { status: err.status });
    }
    console.error('Achievements POST error:', err);
    return NextResponse.json({ message: 'Lỗi nhận thưởng thành tựu: ' + err.message }, { status: 500 });
  }
}

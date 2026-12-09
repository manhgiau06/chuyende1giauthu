import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { query, queryOne, withTransaction, HttpError } from '@/lib/db';
import { requireAuth, formatUser } from '@/lib/auth';

export const WHEEL_SEGMENTS = [
  {
    key: 'stones_15',
    label: '+15 💎 Linh Thạch',
    shortLabel: '+15 💎',
    icon: '💎',
    type: 'stones',
    amount: 15,
    weight: 25,
    color: '#0284c7',
    accent: '#38bdf8',
  },
  {
    key: 'exp_80',
    label: '+80 Tu Vi EXP',
    shortLabel: '+80 EXP',
    icon: '⚡',
    type: 'exp',
    amount: 80,
    weight: 20,
    color: '#4f46e5',
    accent: '#818cf8',
  },
  {
    key: 'stones_50',
    label: '+50 💎 Linh Thạch',
    shortLabel: '+50 💎',
    icon: '💠',
    type: 'stones',
    amount: 50,
    weight: 14,
    color: '#0d9488',
    accent: '#2dd4bf',
  },
  {
    key: 'extend_7d',
    label: 'Lệnh Bài Gia Hạn +7 Ngày',
    shortLabel: 'Gia Hạn +7N',
    icon: '📜',
    type: 'extend_voucher',
    amount: 7,
    weight: 11,
    color: '#d97706',
    accent: '#fbbf24',
  },
  {
    key: 'stones_25',
    label: '+25 💎 Linh Thạch',
    shortLabel: '+25 💎',
    icon: '✨',
    type: 'stones',
    amount: 25,
    weight: 12,
    color: '#7c3aed',
    accent: '#a78bfa',
  },
  {
    key: 'voucher_15k',
    label: 'Voucher Giảm 15.000đ',
    shortLabel: 'Voucher 15K',
    icon: '🎫',
    type: 'discount_voucher',
    amount: 15000,
    weight: 9,
    color: '#db2777',
    accent: '#f472b6',
  },
  {
    key: 'exp_150',
    label: '+150 Tu Vi EXP',
    shortLabel: '+150 EXP',
    icon: '🔥',
    type: 'exp',
    amount: 150,
    weight: 6,
    color: '#059669',
    accent: '#34d399',
  },
  {
    key: 'jackpot_200',
    label: 'GIẢI ĐẶC BIỆT +200 💎',
    shortLabel: '👑 +200 💎',
    icon: '👑',
    type: 'stones',
    amount: 200,
    weight: 3,
    color: '#b45309',
    accent: '#fde047',
  },
];

const PAID_SPIN_COST = 30;

function getVnTodayStr() {
  // UTC+7 date string YYYY-MM-DD
  const vnTime = new Date(Date.now() + 7 * 60 * 60 * 1000);
  return vnTime.toISOString().slice(0, 10);
}

function pickWeightedIndex() {
  const totalWeight = WHEEL_SEGMENTS.reduce((acc, s) => acc + s.weight, 0);
  let roll = crypto.randomInt(0, totalWeight);
  for (let i = 0; i < WHEEL_SEGMENTS.length; i++) {
    roll -= WHEEL_SEGMENTS[i].weight;
    if (roll < 0) return i;
  }
  return 0;
}

export async function GET(request) {
  try {
    const { user, errorResponse } = await requireAuth(request);
    if (errorResponse) return errorResponse;
    if (user.role !== 'reader') {
      return NextResponse.json(
        { message: 'Vòng Quay Bảo Khố Linh Thạch chỉ dành cho Độc giả. Thủ thư & Admin đã được mở khóa toàn bộ vật phẩm miễn phí!' },
        { status: 403 }
      );
    }

    const today = getVnTodayStr();
    const [freeRow, recentSpins, dbUser] = await Promise.all([
      queryOne(
        'SELECT COUNT(*) AS cnt FROM lucky_wheel_spins WHERE user_id = ? AND spin_date = ? AND is_free = 1',
        [user.id, today]
      ),
      query(
        'SELECT * FROM lucky_wheel_spins WHERE user_id = ? ORDER BY id DESC LIMIT 10',
        [user.id]
      ),
      queryOne('SELECT spirit_stones, exp, level FROM users WHERE id = ? LIMIT 1', [user.id]),
    ]);

    const freeSpinsLeft = Number(freeRow?.cnt || 0) > 0 ? 0 : 1;

    return NextResponse.json({
      segments: WHEEL_SEGMENTS,
      free_spins_left: freeSpinsLeft,
      paid_spin_cost: PAID_SPIN_COST,
      user_spirit_stones: Number(dbUser?.spirit_stones || 0),
      recent_spins: recentSpins,
    });
  } catch (err) {
    console.error('Lucky wheel GET error:', err);
    return NextResponse.json({ message: 'Lỗi tải Vòng Quay Bảo Khố: ' + err.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const { user, errorResponse } = await requireAuth(request);
    if (errorResponse) return errorResponse;
    if (user.role !== 'reader') {
      return NextResponse.json(
        { message: 'Vòng Quay Bảo Khố Linh Thạch chỉ dành cho Độc giả. Thủ thư & Admin đã được mở khóa toàn bộ vật phẩm miễn phí!' },
        { status: 403 }
      );
    }

    const today = getVnTodayStr();
    const prizeIndex = pickWeightedIndex();
    const prize = WHEEL_SEGMENTS[prizeIndex];
    let isFree = false;
    let costStones = 0;
    let generatedVoucherCode = null;
    let leveledUp = false;

    await withTransaction(async (tx) => {
      const dbUser = await tx.queryOne('SELECT * FROM users WHERE id = ? LIMIT 1 FOR UPDATE', [user.id]);
      if (!dbUser) {
        throw new HttpError('Không tìm thấy người dùng.', 404);
      }

      const freeRow = await tx.queryOne(
        'SELECT COUNT(*) AS cnt FROM lucky_wheel_spins WHERE user_id = ? AND spin_date = ? AND is_free = 1',
        [user.id, today]
      );
      isFree = Number(freeRow?.cnt || 0) === 0;
      costStones = isFree ? 0 : PAID_SPIN_COST;

      let nextStones = Number(dbUser.spirit_stones || 0);
      if (!isFree && nextStones < PAID_SPIN_COST) {
        throw new HttpError(
          `Linh Thạch không đủ! Cần ${PAID_SPIN_COST} 💎 cho lượt quay thêm (bạn hiện có ${nextStones} 💎).`,
          400
        );
      }
      nextStones -= costStones;

      let nextExp = Number(dbUser.exp || 0);
      const currentLevel = Number(dbUser.level || 1);
      const now = new Date();

      if (prize.type === 'stones') {
        nextStones += prize.amount;
      } else if (prize.type === 'exp') {
        nextExp += prize.amount;
      } else if (prize.type === 'extend_voucher') {
        const rand = crypto.randomBytes(2).toString('hex').toUpperCase();
        generatedVoucherCode = `WHEEL-EXT-${rand}`;
        await tx.query(
          `INSERT INTO user_vouchers (user_id, voucher_id, code, name, voucher_type, discount_value, max_discount, min_order_amount, is_used, created_at)
           VALUES (?, 0, ?, ?, 'extend_borrow', ?, 0, 0, 0, ?)`,
          [user.id, generatedVoucherCode, 'Lệnh Bài Gia Hạn +7 Ngày (Vòng Quay)', prize.amount, now]
        );
      } else if (prize.type === 'discount_voucher') {
        const rand = crypto.randomBytes(2).toString('hex').toUpperCase();
        generatedVoucherCode = `WHEEL15K-${rand}`;
        await tx.query(
          `INSERT INTO user_vouchers (user_id, voucher_id, code, name, voucher_type, discount_value, max_discount, min_order_amount, is_used, created_at)
           VALUES (?, 0, ?, ?, 'discount_fixed', ?, 0, 80000, 0, ?)`,
          [user.id, generatedVoucherCode, 'Voucher Giảm 15.000đ (Vòng Quay Bảo Khố)', prize.amount, now]
        );
      }

      const nextLevel = Math.max(currentLevel, Math.floor(nextExp / 100) + 1);
      leveledUp = nextLevel > currentLevel;

      await tx.query(
        'UPDATE users SET exp = ?, level = ?, spirit_stones = ?, updated_at = ? WHERE id = ?',
        [nextExp, nextLevel, nextStones, now, user.id]
      );

      await tx.query(
        `INSERT INTO lucky_wheel_spins (user_id, spin_date, is_free, cost_stones, prize_key, prize_label, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [user.id, today, isFree ? 1 : 0, costStones, prize.key, prize.label, now]
      );
    });

    const [freshUser, recentSpins] = await Promise.all([
      queryOne('SELECT * FROM users WHERE id = ? LIMIT 1', [user.id]),
      query('SELECT * FROM lucky_wheel_spins WHERE user_id = ? ORDER BY id DESC LIMIT 10', [user.id]),
    ]);

    let message = `🎉 Chúc mừng! Bạn đã quay trúng [${prize.label}]!`;
    if (generatedVoucherCode) {
      message += ` (Mã đã lưu vào kho Voucher: ${generatedVoucherCode})`;
    }
    if (leveledUp) {
      message += ` ⚡ Đột phá lên Cấp ${freshUser.level}!`;
    }

    return NextResponse.json({
      success: true,
      prize_index: prizeIndex,
      prize,
      is_free: isFree,
      cost_stones: costStones,
      voucher_code: generatedVoucherCode,
      leveled_up: leveledUp,
      free_spins_left: 0,
      message,
      user: formatUser(freshUser),
      recent_spins: recentSpins,
    });
  } catch (err) {
    if (err instanceof HttpError) {
      return NextResponse.json({ message: err.message }, { status: err.status });
    }
    console.error('Lucky wheel POST error:', err);
    return NextResponse.json({ message: 'Lỗi khi quay Vòng Quay Bảo Khố: ' + err.message }, { status: 500 });
  }
}

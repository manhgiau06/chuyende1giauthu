import { NextResponse } from 'next/server';
import { queryOne, withTransaction, HttpError } from '@/lib/db';
import { requireAuth, formatUser } from '@/lib/auth';
import { parseRequestData } from '@/lib/helpers';
import { ensureP1Schema, getVnTodayDate } from '@/lib/p1Features';

const ALLOWED_AMOUNTS = [10, 25, 50];
const MAX_DAILY_GIFTS = 3;
const MAX_DAILY_STONES = 100;

export async function POST(request) {
  try {
    const { user, errorResponse } = await requireAuth(request);
    if (errorResponse) return errorResponse;
    await ensureP1Schema();

    if (user.role !== 'reader') {
      return NextResponse.json(
        { message: 'Tính năng tặng Linh Thạch chỉ áp dụng giữa các tài khoản Độc giả.' },
        { status: 403 }
      );
    }

    const { data } = await parseRequestData(request);
    const recipientId = Number(data?.recipient_id || 0);
    const amount = Number(data?.amount || 0);
    const giftMsg = String(data?.message || '').trim().slice(0, 200);

    if (!Number.isInteger(recipientId) || recipientId <= 0 || recipientId === Number(user.id)) {
      return NextResponse.json({ message: 'Người nhận không hợp lệ.' }, { status: 422 });
    }
    if (!ALLOWED_AMOUNTS.includes(amount)) {
      return NextResponse.json(
        { message: `Mức tặng hợp lệ là ${ALLOWED_AMOUNTS.join(', ')} Linh Thạch.` },
        { status: 422 }
      );
    }

    const today = getVnTodayDate();
    let recipientName = '';

    await withTransaction(async (tx) => {
      const sender = await tx.queryOne('SELECT * FROM users WHERE id = ? LIMIT 1 FOR UPDATE', [user.id]);
      const recipient = await tx.queryOne('SELECT * FROM users WHERE id = ? LIMIT 1 FOR UPDATE', [recipientId]);

      if (!sender || !recipient || !recipient.is_active) {
        throw new HttpError('Không tìm thấy tài khoản người nhận.', 404);
      }
      if (recipient.role !== 'reader') {
        throw new HttpError('Chỉ có thể tặng Linh Thạch cho tài khoản Độc giả khác.', 422);
      }
      recipientName = recipient.name;

      const dailyRow = await tx.queryOne(
        'SELECT COUNT(*) AS cnt, COALESCE(SUM(amount), 0) AS total FROM stone_gifts WHERE sender_id = ? AND gift_date = ?',
        [user.id, today]
      );
      if (Number(dailyRow?.cnt || 0) >= MAX_DAILY_GIFTS) {
        throw new HttpError(`Bạn đã đạt giới hạn tối đa ${MAX_DAILY_GIFTS} lượt tặng Linh Thạch trong hôm nay.`, 429);
      }
      if (Number(dailyRow?.total || 0) + amount > MAX_DAILY_STONES) {
        throw new HttpError(
          `Tổng Linh Thạch tặng trong ngày tối đa ${MAX_DAILY_STONES} LT (hôm nay bạn đã tặng ${Number(dailyRow?.total || 0)} LT).`,
          429
        );
      }

      const senderBalance = Number(sender.spirit_stones || 0);
      if (senderBalance < amount) {
        throw new HttpError(`Số dư Linh Thạch không đủ! Bạn hiện có ${senderBalance} LT.`, 400);
      }

      const now = new Date();
      await tx.query('UPDATE users SET spirit_stones = spirit_stones - ?, updated_at = ? WHERE id = ?', [
        amount,
        now,
        sender.id,
      ]);
      await tx.query('UPDATE users SET spirit_stones = spirit_stones + ?, updated_at = ? WHERE id = ?', [
        amount,
        now,
        recipient.id,
      ]);
      await tx.query(
        `INSERT INTO stone_gifts (sender_id, recipient_id, amount, message, gift_date, created_at)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [sender.id, recipient.id, amount, giftMsg || null, today, now]
      );
    });

    const freshSender = await queryOne('SELECT * FROM users WHERE id = ? LIMIT 1', [user.id]);
    return NextResponse.json({
      success: true,
      message: `Đã gửi tặng ${amount} Linh Thạch cho ${recipientName}!`,
      user: formatUser(freshSender),
    });
  } catch (err) {
    if (err instanceof HttpError) {
      return NextResponse.json({ message: err.message }, { status: err.status });
    }
    console.error('Gift stones POST error:', err);
    return NextResponse.json({ message: 'Lỗi gửi tặng Linh Thạch: ' + err.message }, { status: 500 });
  }
}

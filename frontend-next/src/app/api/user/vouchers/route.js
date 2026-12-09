import { NextResponse } from 'next/server';
import { query, queryOne } from '@/lib/db';
import { getAuthUser, requireAuth, formatUser } from '@/lib/auth';
import { parseRequestData } from '@/lib/helpers';

export async function GET(request) {
  try {
    const user = await getAuthUser(request);
    const shopVouchers = await query('SELECT * FROM shop_vouchers WHERE is_active = 1 ORDER BY price_stones ASC');

    let myVouchers = [];
    if (user) {
      myVouchers = await query(
        'SELECT * FROM user_vouchers WHERE user_id = ? ORDER BY is_used ASC, id DESC',
        [user.id]
      );
    }

    return NextResponse.json({
      shop_vouchers: shopVouchers.map((v) => ({
        ...v,
        price_stones: Number(v.price_stones || 0),
        discount_value: Number(v.discount_value || 0),
        max_discount: Number(v.max_discount || 0),
        min_order_amount: Number(v.min_order_amount || 0),
      })),
      my_vouchers: myVouchers.map((uv) => ({
        ...uv,
        is_used: Boolean(uv.is_used),
        discount_value: Number(uv.discount_value || 0),
        max_discount: Number(uv.max_discount || 0),
        min_order_amount: Number(uv.min_order_amount || 0),
      })),
    });
  } catch (err) {
    console.error('Vouchers GET error:', err);
    return NextResponse.json({ message: 'Lỗi tải danh sách Voucher: ' + err.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const { user, errorResponse } = await requireAuth(request);
    if (errorResponse) return errorResponse;
    if (user.role !== 'reader') {
      return NextResponse.json(
        { message: 'Tính năng đổi Voucher bằng Linh Thạch chỉ dành cho tài khoản Độc giả.' },
        { status: 403 }
      );
    }

    const { data } = await parseRequestData(request);
    const action = data?.action || 'redeem';

    if (action === 'redeem') {
      const voucherId = Number(data?.voucher_id);
      const sv = await queryOne('SELECT * FROM shop_vouchers WHERE id = ? AND is_active = 1 LIMIT 1', [voucherId]);
      if (!sv) {
        return NextResponse.json({ message: 'Voucher không tồn tại hoặc đã ngừng đổi.' }, { status: 404 });
      }

      const dbUser = await queryOne('SELECT * FROM users WHERE id = ? LIMIT 1', [user.id]);
      const currentStones = Number(dbUser?.spirit_stones || 0);
      const price = Number(sv.price_stones || 0);

      if (currentStones < price) {
        return NextResponse.json(
          { message: `Linh Thạch không đủ! Cần ${price} 💎, bạn hiện có ${currentStones} 💎.` },
          { status: 400 }
        );
      }

      const newStones = currentStones - price;
      const randSuffix = Math.random().toString(36).substring(2, 6).toUpperCase();
      const uniqueCode = `${sv.code_prefix}-${randSuffix}`;
      const now = new Date().toISOString();

      await query('UPDATE users SET spirit_stones = ?, updated_at = ? WHERE id = ?', [newStones, now, user.id]);
      await query(
        `INSERT INTO user_vouchers (user_id, voucher_id, code, name, voucher_type, discount_value, max_discount, min_order_amount, is_used, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, ?)`,
        [user.id, sv.id, uniqueCode, sv.name, sv.voucher_type, sv.discount_value, sv.max_discount || 0, sv.min_order_amount || 0, now]
      );

      const updatedUser = await queryOne('SELECT * FROM users WHERE id = ? LIMIT 1', [user.id]);
      const myVouchers = await query('SELECT * FROM user_vouchers WHERE user_id = ? ORDER BY is_used ASC, id DESC', [user.id]);

      return NextResponse.json({
        success: true,
        message: `🎫 Đổi thành công [${sv.name}]! Mã của bạn: ${uniqueCode}`,
        spirit_stones: newStones,
        user: formatUser(updatedUser),
        my_vouchers: myVouchers.map((uv) => ({ ...uv, is_used: Boolean(uv.is_used) })),
      });
    }

    if (action === 'extend_borrow') {
      const userVoucherId = Number(data?.user_voucher_id);
      const ticketId = Number(data?.ticket_id);

      const uv = await queryOne(
        `SELECT * FROM user_vouchers WHERE id = ? AND user_id = ? AND is_used = 0 AND voucher_type = 'extend_borrow' LIMIT 1`,
        [userVoucherId, user.id]
      );
      if (!uv) {
        return NextResponse.json({ message: 'Lệnh bài gia hạn không hợp lệ hoặc đã sử dụng.' }, { status: 400 });
      }

      const ticket = await queryOne(
        `SELECT * FROM borrow_tickets WHERE id = ? AND reader_id = ? AND status IN ('borrowed', 'pending') LIMIT 1`,
        [ticketId, user.id]
      );
      if (!ticket) {
        return NextResponse.json({ message: 'Chỉ áp dụng cho phiếu mượn đang mượn hoặc chờ duyệt của bạn.' }, { status: 400 });
      }

      const baseDue = ticket.due_date ? new Date(ticket.due_date) : new Date();
      baseDue.setDate(baseDue.getDate() + Number(uv.discount_value || 7));
      const now = new Date().toISOString();

      await query('UPDATE borrow_tickets SET due_date = ?, updated_at = ? WHERE id = ?', [baseDue, now, ticketId]);
      await query('UPDATE user_vouchers SET is_used = 1, used_at = ? WHERE id = ?', [now, uv.id]);

      return NextResponse.json({
        success: true,
        message: `✨ Đã dùng Lệnh Bài cộng thêm +${uv.discount_value || 7} ngày hạn trả cho phiếu #${ticket.ticket_code || ticketId}!`,
      });
    }

    return NextResponse.json({ message: 'Hành động không hợp lệ.' }, { status: 400 });
  } catch (err) {
    console.error('Vouchers POST error:', err);
    return NextResponse.json({ message: 'Lỗi xử lý Voucher: ' + err.message }, { status: 500 });
  }
}

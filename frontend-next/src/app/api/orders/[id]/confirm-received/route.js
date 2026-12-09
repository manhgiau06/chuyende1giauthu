import { NextResponse } from 'next/server';
import { queryOne, withTransaction, HttpError } from '@/lib/db';
import { requireAuth, formatUser } from '@/lib/auth';
import { hydrateOrders } from '@/lib/helpers';

export async function POST(request, { params }) {
  try {
    const { user, errorResponse } = await requireAuth(request);
    if (errorResponse) return errorResponse;
    if (user.role !== 'reader') {
      return NextResponse.json(
        {
          message:
            'Chỉ Độc giả đặt mua sách mới xác nhận nhận hàng! Thủ thư/Admin vui lòng cập nhật trạng thái tại mục Quản lý Đơn hàng.',
        },
        { status: 403 }
      );
    }

    const { id } = await params;
    const orderId = Number(id);
    if (!orderId) {
      return NextResponse.json({ message: 'Mã đơn hàng không hợp lệ.' }, { status: 400 });
    }

    const EXP_REWARD = 25;
    const STONE_REWARD = 15;

    await withTransaction(async (tx) => {
      const order = await tx.queryOne('SELECT * FROM orders WHERE id = ? LIMIT 1 FOR UPDATE', [orderId]);
      if (!order) {
        throw new HttpError('Không tìm thấy đơn hàng.', 404);
      }

      if (user.role === 'reader' && Number(order.reader_id) !== Number(user.id)) {
        throw new HttpError('Bạn không có quyền xác nhận đơn hàng của người khác!', 403);
      }

      if (order.order_status === 'completed') {
        throw new HttpError('Đơn hàng này đã được xác nhận nhận hàng trước đó rồi.', 422);
      }
      if (order.order_status === 'cancelled') {
        throw new HttpError('Không thể xác nhận đơn hàng đã bị hủy.', 422);
      }
      if (order.order_status === 'pending' && order.payment_status !== 'paid') {
        throw new HttpError('Vui lòng thanh toán đơn hàng hoặc đợi shop xuất kho trước khi xác nhận đã nhận hàng.', 422);
      }

      const now = new Date();
      const items = await tx.query('SELECT * FROM order_items WHERE order_id = ?', [orderId]);

      // Deduct stock if order wasn't moved to shipping yet
      if (order.order_status !== 'shipping') {
        for (const item of items) {
          const inv = await tx.queryOne(
            'SELECT * FROM book_inventories WHERE book_id = ? LIMIT 1 FOR UPDATE',
            [item.book_id]
          );
          if (inv) {
            const nextReserved = Math.max(0, Number(inv.reserved_quantity || 0) - Number(item.quantity || 0));
            const nextStock = Math.max(0, Number(inv.stock_quantity || 0) - Number(item.quantity || 0));
            await tx.query(
              'UPDATE book_inventories SET reserved_quantity = ?, stock_quantity = ?, updated_at = ? WHERE book_id = ?',
              [nextReserved, nextStock, now, item.book_id]
            );
          }
        }
      }

      await tx.query(
        `UPDATE orders SET order_status = 'completed', payment_status = 'paid', updated_at = ? WHERE id = ?`,
        [now, orderId]
      );

      const delivery = await tx.queryOne('SELECT * FROM deliveries WHERE order_id = ? LIMIT 1', [orderId]);
      if (delivery) {
        await tx.query(
          `UPDATE deliveries SET status = 'delivered', delivered_at = ?, updated_at = ? WHERE id = ?`,
          [now, now, delivery.id]
        );
        await tx.query(
          `INSERT INTO delivery_histories (delivery_id, status, note, location, created_at, updated_at)
           VALUES (?, 'Giao hàng thành công', 'Độc giả đã xác nhận nhận đủ sách nguyên vẹn', ?, ?, ?)`,
          [delivery.id, order.shipping_address || 'Địa chỉ người nhận', now, now]
        );
      }

      // Award +25 EXP & +15 Spirit Stones to the order owner
      const owner = await tx.queryOne('SELECT * FROM users WHERE id = ? LIMIT 1 FOR UPDATE', [order.reader_id]);
      if (owner) {
        const nextExp = Number(owner.exp || 0) + EXP_REWARD;
        const nextLevel = Math.max(Number(owner.level || 1), Math.floor(nextExp / 100) + 1);
        const nextStones = Number(owner.spirit_stones || 0) + STONE_REWARD;
        await tx.query(
          'UPDATE users SET exp = ?, level = ?, spirit_stones = ?, updated_at = ? WHERE id = ?',
          [nextExp, nextLevel, nextStones, now, owner.id]
        );
      }
    });

    const [updatedRaw, freshUser] = await Promise.all([
      queryOne('SELECT * FROM orders WHERE id = ? LIMIT 1', [orderId]),
      queryOne('SELECT * FROM users WHERE id = ? LIMIT 1', [user.id]),
    ]);
    const [hydrated] = await hydrateOrders([updatedRaw]);

    return NextResponse.json({
      message: `Xác nhận nhận hàng thành công! Bạn được thưởng +${EXP_REWARD} EXP & +${STONE_REWARD} 💎 Linh Thạch.`,
      reward: { exp: EXP_REWARD, spirit_stones: STONE_REWARD },
      order: hydrated,
      user: formatUser(freshUser),
    });
  } catch (err) {
    if (err instanceof HttpError) {
      return NextResponse.json({ message: err.message }, { status: err.status });
    }
    console.error('Order confirm-received error:', err);
    return NextResponse.json({ message: 'Lỗi khi xác nhận nhận hàng.' }, { status: 500 });
  }
}

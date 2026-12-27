import { NextResponse } from 'next/server';
import { queryOne, withTransaction, HttpError } from '@/lib/db';
import { requireAuth } from '@/lib/auth';
import { hydrateOrders } from '@/lib/helpers';

export async function POST(request, { params }) {
  try {
    const { user, errorResponse } = await requireAuth(request);
    if (errorResponse) return errorResponse;

    const { id } = await params;
    const orderId = Number(id);
    if (!orderId) {
      return NextResponse.json({ message: 'Mã đơn hàng không hợp lệ.' }, { status: 400 });
    }

    await withTransaction(async (tx) => {
      const order = await tx.queryOne('SELECT * FROM orders WHERE id = ? LIMIT 1 FOR UPDATE', [orderId]);
      if (!order) {
        throw new HttpError('Không tìm thấy đơn hàng.', 404);
      }

      if (user.role === 'reader' && Number(order.reader_id) !== Number(user.id)) {
        throw new HttpError('Bạn không có quyền hủy đơn hàng của người khác!', 403);
      }

      if (!['pending', 'processing'].includes(order.order_status)) {
        throw new HttpError(
          order.order_status === 'cancelled'
            ? 'Đơn hàng này đã được hủy trước đó.'
            : 'Chỉ có thể hủy đơn hàng khi đang chờ xử lý hoặc chưa giao cho đơn vị vận chuyển.',
          422
        );
      }

      const now = new Date();
      const items = await tx.query('SELECT * FROM order_items WHERE order_id = ?', [orderId]);

      // Release reserved stock back to available inventory
      for (const item of items) {
        const inv = await tx.queryOne(
          'SELECT * FROM book_inventories WHERE book_id = ? LIMIT 1 FOR UPDATE',
          [item.book_id]
        );
        if (inv) {
          const nextReserved = Math.max(0, Number(inv.reserved_quantity || 0) - Number(item.quantity || 0));
          await tx.query(
            'UPDATE book_inventories SET reserved_quantity = ?, updated_at = ? WHERE book_id = ?',
            [nextReserved, now, item.book_id]
          );
        }
      }

      await tx.query(
        `UPDATE orders SET order_status = 'cancelled', updated_at = ? WHERE id = ?`,
        [now, orderId]
      );

      const delivery = await tx.queryOne('SELECT * FROM deliveries WHERE order_id = ? LIMIT 1', [orderId]);
      if (delivery) {
        await tx.query(`UPDATE deliveries SET status = 'failed', updated_at = ? WHERE id = ?`, [
          now,
          delivery.id,
        ]);
        await tx.query(
          `INSERT INTO delivery_histories (delivery_id, status, note, location, created_at, updated_at)
           VALUES (?, 'Đơn hàng đã hủy', 'Khách hàng đã chủ động hủy đơn trước khi xuất kho', 'Kho trung tâm', ?, ?)`,
          [delivery.id, now, now]
        );
      }
    });

    const updatedRaw = await queryOne('SELECT * FROM orders WHERE id = ? LIMIT 1', [orderId]);
    const [hydrated] = await hydrateOrders([updatedRaw]);

    return NextResponse.json({
      message: 'Đã hủy đơn hàng và hoàn trả tồn kho thành công!',
      order: hydrated,
    });
  } catch (err) {
    if (err instanceof HttpError) {
      return NextResponse.json({ message: err.message }, { status: err.status });
    }
    console.error('Order cancel error:', err);
    return NextResponse.json({ message: 'Lỗi khi hủy đơn hàng.' }, { status: 500 });
  }
}

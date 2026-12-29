import { NextResponse } from 'next/server';
import { queryOne, withTransaction, HttpError } from '@/lib/db';
import { requireRole } from '@/lib/auth';
import { hydrateOrders, parseRequestData } from '@/lib/helpers';

export async function POST(request, { params }) {
  try {
    const { errorResponse } = await requireRole(request, ['admin', 'librarian']);
    if (errorResponse) return errorResponse;

    const { id } = await params;
    const orderId = Number(id);
    const { data } = await parseRequestData(request);
    const nextOrderStatus = String(data.order_status || data.status || '').trim();
    const nextDeliveryStatus = String(data.delivery_status || '').trim();
    const location = String(data.location || '').trim().slice(0, 191);
    const description = String(data.description || data.note || '').trim().slice(0, 191);

    const VALID_ORDER_STATUSES = ['pending', 'processing', 'shipping', 'completed', 'cancelled'];
    if (!VALID_ORDER_STATUSES.includes(nextOrderStatus)) {
      return NextResponse.json(
        { message: `Trạng thái đơn hàng không hợp lệ (${nextOrderStatus || 'trống'}).` },
        { status: 422 }
      );
    }

    // Strict forward-only order fulfillment state machine
    const ALLOWED_TRANSITIONS = {
      pending: ['processing', 'cancelled'],
      processing: ['shipping', 'cancelled'],
      shipping: ['completed'],
      completed: [],
      cancelled: [],
    };
    const STATUS_VN = {
      pending: 'Chờ xử lý',
      processing: 'Đang lấy hàng',
      shipping: 'Đang giao hàng',
      completed: 'Đã giao',
      cancelled: 'Đã hủy',
    };

    await withTransaction(async (tx) => {
      const order = await tx.queryOne(
        'SELECT * FROM orders WHERE id = ? LIMIT 1 FOR UPDATE',
        [orderId]
      );
      if (!order) {
        throw new HttpError('Không tìm thấy đơn hàng', 404);
      }

      const currentStatus = order.order_status || 'pending';
      if (currentStatus === nextOrderStatus) {
        throw new HttpError(
          `Đơn hàng đã ở trạng thái "${STATUS_VN[currentStatus] || currentStatus}".`,
          422
        );
      }

      const allowedNext = ALLOWED_TRANSITIONS[currentStatus] || [];
      if (!allowedNext.includes(nextOrderStatus)) {
        const nextHint =
          allowedNext.length > 0
            ? ` Bước hợp lệ tiếp theo: ${allowedNext.map((s) => STATUS_VN[s]).join(' hoặc ')}.`
            : ' Đơn hàng đã hoàn tất quy trình và không thể thay đổi ngược lại.';
        throw new HttpError(
          `Không thể chuyển đơn từ "${STATUS_VN[currentStatus] || currentStatus}" sang "${STATUS_VN[nextOrderStatus] || nextOrderStatus}".${nextHint}`,
          422
        );
      }

      const now = new Date();
      const delivery = await tx.queryOne(
        'SELECT * FROM deliveries WHERE order_id = ? LIMIT 1 FOR UPDATE',
        [orderId]
      );
      const items = await tx.query('SELECT * FROM order_items WHERE order_id = ?', [orderId]);

      if (nextOrderStatus === 'processing') {
        await tx.query(`UPDATE orders SET order_status = 'processing', updated_at = ? WHERE id = ?`, [
          now,
          orderId,
        ]);
        if (delivery) {
          const delStatus = ['pending', 'picking', 'shipping', 'delivered', 'failed'].includes(nextDeliveryStatus)
            ? nextDeliveryStatus
            : 'picking';
          await tx.query(
            `UPDATE deliveries SET status = ?, updated_at = ? WHERE id = ?`,
            [delStatus, now, delivery.id]
          );
          await tx.query(
            `INSERT INTO delivery_histories (delivery_id, status, note, location, created_at, updated_at)
             VALUES (?, 'Đang lấy hàng & đóng gói', ?, ?, ?, ?)`,
            [
              delivery.id,
              description || 'Thủ thư đang soạn sách & đóng gói đơn hàng',
              location || 'Kho Thư Viện',
              now,
              now,
            ]
          );
        }
      } else if (nextOrderStatus === 'shipping') {
        await tx.query(`UPDATE orders SET order_status = 'shipping', updated_at = ? WHERE id = ?`, [
          now,
          orderId,
        ]);
        if (delivery) {
          await tx.query(
            `UPDATE deliveries SET status = 'shipping', shipped_at = COALESCE(shipped_at, ?), updated_at = ? WHERE id = ?`,
            [now, now, delivery.id]
          );
          await tx.query(
            `INSERT INTO delivery_histories (delivery_id, status, note, location, created_at, updated_at)
             VALUES (?, 'Đang vận chuyển', ?, ?, ?, ?)`,
            [
              delivery.id,
              description || 'Đơn vị vận chuyển đã lấy hàng và đang giao',
              location || 'Trạm trung chuyển',
              now,
              now,
            ]
          );
        }
        if (!['shipping', 'completed', 'cancelled'].includes(order.order_status)) {
          for (const item of items) {
            await tx.query(
              `UPDATE book_inventories
               SET reserved_quantity = GREATEST(0, reserved_quantity - ?),
                   stock_quantity = GREATEST(0, stock_quantity - ?),
                   updated_at = ?
               WHERE book_id = ?`,
              [item.quantity, item.quantity, now, item.book_id]
            );
          }
        }
      } else if (nextOrderStatus === 'completed') {
        await tx.query(
          `UPDATE orders SET order_status = 'completed', payment_status = 'paid', updated_at = ? WHERE id = ?`,
          [now, orderId]
        );
        if (!['shipping', 'completed', 'cancelled'].includes(order.order_status)) {
          for (const item of items) {
            await tx.query(
              `UPDATE book_inventories
               SET reserved_quantity = GREATEST(0, reserved_quantity - ?),
                   stock_quantity = GREATEST(0, stock_quantity - ?),
                   updated_at = ?
               WHERE book_id = ?`,
              [item.quantity, item.quantity, now, item.book_id]
            );
          }
        }
        await tx.query(
          `UPDATE payments SET status = 'success', paid_at = COALESCE(paid_at, ?), updated_at = ?
           WHERE payable_type = 'App\\\\Models\\\\Order' AND payable_id = ? AND status = 'pending'`,
          [now, now, orderId]
        );
        if (delivery) {
          await tx.query(
            `UPDATE deliveries SET status = 'delivered', shipped_at = COALESCE(shipped_at, ?), delivered_at = COALESCE(delivered_at, ?), updated_at = ? WHERE id = ?`,
            [now, now, now, delivery.id]
          );
          await tx.query(
            `INSERT INTO delivery_histories (delivery_id, status, note, location, created_at, updated_at)
             VALUES (?, 'Giao hàng thành công', ?, ?, ?, ?)`,
            [
              delivery.id,
              description || 'Khách hàng đã nhận sách thành công',
              String(order.shipping_address || location || 'Địa chỉ khách hàng').slice(0, 191),
              now,
              now,
            ]
          );
        }
      } else if (nextOrderStatus === 'cancelled') {
        await tx.query(
          `UPDATE orders SET order_status = 'cancelled', updated_at = ? WHERE id = ?`,
          [now, orderId]
        );
        if (delivery) {
          await tx.query(`UPDATE deliveries SET status = 'failed', updated_at = ? WHERE id = ?`, [
            now,
            delivery.id,
          ]);
        }
        if (['pending', 'processing'].includes(order.order_status)) {
          for (const item of items) {
            await tx.query(
              `UPDATE book_inventories SET reserved_quantity = GREATEST(0, reserved_quantity - ?), updated_at = ? WHERE book_id = ?`,
              [item.quantity, now, item.book_id]
            );
          }
        }
      } else {
        await tx.query(`UPDATE orders SET order_status = ?, updated_at = ? WHERE id = ?`, [
          nextOrderStatus,
          now,
          orderId,
        ]);
      }
    });

    const updatedRaw = await queryOne('SELECT * FROM orders WHERE id = ? LIMIT 1', [orderId]);
    const [hydrated] = await hydrateOrders([updatedRaw]);

    return NextResponse.json({
      message: 'Cập nhật trạng thái đơn hàng thành công',
      order: hydrated,
    });
  } catch (err) {
    if (err instanceof HttpError) {
      return NextResponse.json({ message: err.message }, { status: err.status });
    }
    console.error('Order status update error:', err);
    return NextResponse.json({ message: 'Lỗi cập nhật trạng thái đơn hàng' }, { status: 500 });
  }
}

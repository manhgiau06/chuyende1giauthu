import { NextResponse } from 'next/server';
import { query, queryOne, getSystemConfig } from '@/lib/db';
import { getAuthUser } from '@/lib/auth';
import { parseRequestData } from '@/lib/helpers';

export async function POST(request) {
  try {
    const user = await getAuthUser(request);
    if (!user) {
      return NextResponse.json({ message: 'Unauthenticated.' }, { status: 401 });
    }

    const { data } = await parseRequestData(request);
    const payable_type = data.payable_type || data.type;
    const payable_id = data.payable_id || data.id;
    const payment_method = data.payment_method;

    const bankName = (await getSystemConfig('bank_name', 'MBBank')) || 'MBBank';
    const bankId = (await getSystemConfig('bank_id', '970422')) || '970422';
    const accountNumber =
      (await getSystemConfig('bank_account_number', null)) ||
      (await getSystemConfig('bank_account_no', '0123456789')) ||
      '0123456789';
    const accountHolder =
      (await getSystemConfig('bank_account_holder', 'THU VIEN SO CHUYEN DE 1')) ||
      'THU VIEN SO CHUYEN DE 1';

    // Deferred cart checkout preview: validates stock & generates VietQR WITHOUT creating order/payment yet!
    if (payable_type === 'cart_checkout') {
      if (user.role !== 'reader') {
        return NextResponse.json(
          {
            message:
              'Chỉ tài khoản Độc giả mới có quyền đặt mua sách! Thủ thư và Quản trị viên chỉ quản lý đơn hàng.',
          },
          { status: 403 }
        );
      }

      const items = Array.isArray(data.items) ? data.items : [];
      const recipientName = String(data.recipient_name || user.name || '').trim();
      const recipientPhone = String(data.recipient_phone || '').trim();
      const shippingAddress = String(data.shipping_address || '').trim();
      const notes = data.notes ? String(data.notes).trim() : null;
      const wrapPlastic = Boolean(data.wrap_plastic);
      const giftBox = Boolean(data.gift_box);

      if (!recipientName || !recipientPhone || !shippingAddress || items.length === 0) {
        return NextResponse.json(
          { message: 'Vui lòng điền đầy đủ họ tên, số điện thoại, địa chỉ giao hàng và sản phẩm.' },
          { status: 422 }
        );
      }

      const bookIds = [...new Set(items.map((i) => Number(i.book_id)).filter(Boolean))];
      if (bookIds.length === 0) {
        return NextResponse.json({ message: 'Danh sách sản phẩm không hợp lệ.' }, { status: 422 });
      }

      const placeholders = bookIds.map(() => '?').join(',');
      const [rawBooks, inventories] = await Promise.all([
        query(`SELECT * FROM books WHERE id IN (${placeholders})`, bookIds),
        query(`SELECT * FROM book_inventories WHERE book_id IN (${placeholders})`, bookIds),
      ]);

      const bookMap = Object.fromEntries(rawBooks.map((b) => [b.id, b]));
      const invMap = Object.fromEntries(inventories.map((inv) => [inv.book_id, inv]));

      let subtotalAmount = 0;
      let totalBookCount = 0;
      for (const item of items) {
        const bookId = Number(item.book_id);
        const book = bookMap[bookId];
        const inv = invMap[bookId];
        const qty = Math.max(1, Number(item.quantity || 1));
        const availableStock = inv
          ? Math.max(0, Number(inv.stock_quantity || 0) - Number(inv.reserved_quantity || 0))
          : 0;

        if (!book || !book.is_salable || availableStock < qty) {
          return NextResponse.json(
            {
              message: `Sách "${book?.title || bookId}" không đủ số lượng tồn kho (còn ${availableStock} cuốn).`,
            },
            { status: 422 }
          );
        }
        subtotalAmount += Number(book.sale_price || 0) * qty;
        totalBookCount += qty;
      }

      const defaultShipFee = Number((await getSystemConfig('shipping_fee', 30000)) || 30000);
      const plasticFee = wrapPlastic ? totalBookCount * 5000 : 0;
      const giftFee = giftBox ? 15000 : 0;
      const shippingFee = subtotalAmount >= 200000 ? 0 : defaultShipFee;
      const draftAmount = Math.max(0, subtotalAmount + plasticFee + giftFee + shippingFee);

      const txnCode = `PAY-${Math.random().toString(36).substring(2, 10).toUpperCase()}`;
      const qrUrl = `https://img.vietqr.io/image/${bankId}-${accountNumber}-compact2.png?amount=${draftAmount}&addInfo=${encodeURIComponent(txnCode)}&accountName=${encodeURIComponent(accountHolder)}`;

      return NextResponse.json({
        message: 'Đã tạo mã VietQR thanh toán. Đơn hàng chỉ được ghi nhận sau khi bạn xác nhận đã chuyển khoản.',
        is_draft_order: true,
        draft_order_payload: {
          items: items.map((i) => ({ book_id: Number(i.book_id), quantity: Math.max(1, Number(i.quantity || 1)) })),
          shipping_address: shippingAddress,
          recipient_name: recipientName,
          recipient_phone: recipientPhone,
          notes,
          wrap_plastic: wrapPlastic,
          gift_box: giftBox,
          transaction_code: txnCode,
        },
        payment: {
          id: null,
          amount: draftAmount,
          transaction_code: txnCode,
          qr_code_url: qrUrl,
          transfer_confirmed_at: null,
        },
        qr_code_url: qrUrl,
        bank_info: {
          bank_name: bankName,
          bank_id: bankId,
          account_number: accountNumber,
          account_holder: accountHolder,
          amount: draftAmount,
          transfer_content: txnCode,
          qr_code_url: qrUrl,
        },
        transaction_code: txnCode,
      });
    }

    let amount = 0;
    let modelClass = '';

    if (payable_type === 'order') {
      if (user.role !== 'reader') {
        return NextResponse.json(
          {
            message:
              'Chỉ tài khoản Độc giả mới có quyền thanh toán đơn mua sách! Thủ thư và Quản trị viên chỉ quản lý duyệt thanh toán.',
          },
          { status: 403 }
        );
      }
      const order = await queryOne('SELECT * FROM orders WHERE id = ? LIMIT 1', [
        Number(payable_id),
      ]);
      if (!order) {
        return NextResponse.json({ message: 'Không tìm thấy đơn hàng' }, { status: 404 });
      }
      if (user.role === 'reader' && Number(order.reader_id) !== Number(user.id)) {
        return NextResponse.json(
          { message: 'Bạn không có quyền tạo thanh toán cho đơn hàng của người khác!' },
          { status: 403 }
        );
      }
      amount = Number(order.total_amount || 0);
      modelClass = 'App\\Models\\Order';
    } else if (payable_type === 'borrow_ticket') {
      const ticket = await queryOne('SELECT * FROM borrow_tickets WHERE id = ? LIMIT 1', [
        Number(payable_id),
      ]);
      if (!ticket) {
        return NextResponse.json({ message: 'Không tìm thấy phiếu mượn' }, { status: 404 });
      }
      if (user.role === 'reader' && Number(ticket.reader_id) !== Number(user.id)) {
        return NextResponse.json(
          { message: 'Bạn không có quyền tạo thanh toán cho phiếu mượn của người khác!' },
          { status: 403 }
        );
      }
      amount = Number(ticket.total_late_fee || 0);
      modelClass = 'App\\Models\\BorrowTicket';
    } else {
      return NextResponse.json({ message: 'Loại giao dịch không hợp lệ' }, { status: 422 });
    }

    if (amount <= 0) {
      return NextResponse.json(
        { message: 'Số tiền cần thanh toán bằng 0.' },
        { status: 400 }
      );
    }

    // Reuse existing pending payment for this order/ticket so reader can continue transferring with the EXACT same code!
    const existingPending = await queryOne(
      `SELECT * FROM payments
       WHERE payable_type = ? AND payable_id = ? AND status = 'pending'
       ORDER BY id DESC LIMIT 1`,
      [modelClass, Number(payable_id)]
    );

    let payment = existingPending;
    let txnCode = existingPending?.transaction_code || '';

    if (!payment) {
      txnCode = `PAY-${Math.random().toString(36).substring(2, 10).toUpperCase()}`;
      const now = new Date();
      const normalizedMethod = payment_method === 'momo' ? 'momo' : 'bank_transfer';
      const res = await query(
        `INSERT INTO payments (payable_type, payable_id, reader_id, payment_method, transaction_code, amount, status, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, 'pending', ?, ?)`,
        [
          modelClass,
          Number(payable_id),
          user.id,
          normalizedMethod,
          txnCode,
          amount,
          now,
          now,
        ]
      );
      payment = await queryOne('SELECT * FROM payments WHERE id = ? LIMIT 1', [
        res.insertId,
      ]);
    }

    const payAmount = Number(payment.amount || amount);
    const qrUrl = `https://img.vietqr.io/image/${bankId}-${accountNumber}-compact2.png?amount=${payAmount}&addInfo=${encodeURIComponent(txnCode)}&accountName=${encodeURIComponent(accountHolder)}`;

    return NextResponse.json({
      message: existingPending
        ? 'Đã mở lại mã VietQR thanh toán của đơn hàng.'
        : 'Tạo mã thanh toán QR thành công',
      reused_existing: Boolean(existingPending),
      payment: { ...payment, amount: payAmount, qr_code_url: qrUrl },
      qr_code_url: qrUrl,
      bank_info: {
        bank_name: bankName,
        bank_id: bankId,
        account_number: accountNumber,
        account_holder: accountHolder,
        amount: payAmount,
        transfer_content: txnCode,
        qr_code_url: qrUrl,
      },
      transaction_code: txnCode,
    });
  } catch (err) {
    console.error('Create payment error:', err);
    return NextResponse.json({ message: 'Lỗi tạo mã thanh toán' }, { status: 500 });
  }
}

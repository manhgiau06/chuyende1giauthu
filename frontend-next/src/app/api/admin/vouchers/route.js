import { NextResponse } from 'next/server';
import { query, queryOne } from '@/lib/db';
import { requireRole } from '@/lib/auth';
import { parseRequestData } from '@/lib/helpers';

export async function GET(request) {
  try {
    const { errorResponse } = await requireRole(request, ['admin']);
    if (errorResponse) return errorResponse;

    const rows = await query('SELECT * FROM shop_vouchers ORDER BY price_stones ASC, id DESC');
    return NextResponse.json({
      vouchers: rows.map((v) => ({
        ...v,
        is_active: Boolean(v.is_active),
        price_stones: Number(v.price_stones || 0),
        discount_value: Number(v.discount_value || 0),
        max_discount: Number(v.max_discount || 0),
        min_order_amount: Number(v.min_order_amount || 0),
      })),
    });
  } catch (err) {
    console.error('Admin vouchers GET error:', err);
    return NextResponse.json({ message: 'Lỗi tải danh sách Voucher: ' + err.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const { errorResponse } = await requireRole(request, ['admin']);
    if (errorResponse) return errorResponse;

    const { data } = await parseRequestData(request);
    const name = String(data.name || '').trim();
    const codePrefix = String(data.code_prefix || 'MANGA').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
    const voucherType = ['discount_fixed', 'discount_percent', 'extend_borrow'].includes(data.voucher_type)
      ? data.voucher_type
      : 'discount_fixed';

    if (!name || !codePrefix) {
      return NextResponse.json({ message: 'Vui lòng nhập Tên Voucher và Tiền tố mã (Code Prefix).' }, { status: 422 });
    }

    const discountValue = Math.max(1, parseInt(data.discount_value ?? 10000, 10) || 1);
    const maxDiscount = Math.max(0, parseInt(data.max_discount ?? 0, 10) || 0);
    const minOrderAmount = Math.max(0, parseInt(data.min_order_amount ?? 0, 10) || 0);
    const priceStones = Math.max(0, parseInt(data.price_stones ?? 50, 10) || 0);
    const description = String(data.description || '').trim();
    const isActive = data.is_active === false || data.is_active === 0 || data.is_active === '0' ? 0 : 1;
    const now = new Date();

    const res = await query(
      `INSERT INTO shop_vouchers (code_prefix, name, voucher_type, discount_value, max_discount, min_order_amount, price_stones, description, is_active, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [codePrefix, name, voucherType, discountValue, maxDiscount, minOrderAmount, priceStones, description, isActive, now]
    );

    const created = await queryOne('SELECT * FROM shop_vouchers WHERE id = ? LIMIT 1', [res.insertId]);
    return NextResponse.json(
      {
        message: `Đã thêm Voucher [${name}] (${priceStones} 💎) thành công!`,
        voucher: {
          ...created,
          is_active: Boolean(created.is_active),
          price_stones: Number(created.price_stones || 0),
          discount_value: Number(created.discount_value || 0),
          max_discount: Number(created.max_discount || 0),
          min_order_amount: Number(created.min_order_amount || 0),
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error('Admin vouchers POST error:', err);
    return NextResponse.json({ message: 'Lỗi tạo Voucher mới: ' + err.message }, { status: 500 });
  }
}

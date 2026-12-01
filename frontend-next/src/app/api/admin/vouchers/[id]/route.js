import { NextResponse } from 'next/server';
import { query, queryOne } from '@/lib/db';
import { requireRole } from '@/lib/auth';
import { parseRequestData } from '@/lib/helpers';

export async function PUT(request, { params }) {
  try {
    const { errorResponse } = await requireRole(request, ['admin']);
    if (errorResponse) return errorResponse;

    const { id } = await params;
    const voucherId = Number(id);
    const existing = await queryOne('SELECT * FROM shop_vouchers WHERE id = ? LIMIT 1', [voucherId]);
    if (!existing) {
      return NextResponse.json({ message: 'Không tìm thấy Voucher.' }, { status: 404 });
    }

    const { data } = await parseRequestData(request);
    const name = data.name !== undefined ? String(data.name).trim() : existing.name;
    const codePrefix =
      data.code_prefix !== undefined
        ? String(data.code_prefix).trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '')
        : existing.code_prefix;
    const voucherType =
      data.voucher_type && ['discount_fixed', 'discount_percent', 'extend_borrow'].includes(data.voucher_type)
        ? data.voucher_type
        : existing.voucher_type;
    const discountValue =
      data.discount_value !== undefined
        ? Math.max(1, parseInt(data.discount_value, 10) || 1)
        : Number(existing.discount_value || 0);
    const maxDiscount =
      data.max_discount !== undefined
        ? Math.max(0, parseInt(data.max_discount, 10) || 0)
        : Number(existing.max_discount || 0);
    const minOrderAmount =
      data.min_order_amount !== undefined
        ? Math.max(0, parseInt(data.min_order_amount, 10) || 0)
        : Number(existing.min_order_amount || 0);
    const priceStones =
      data.price_stones !== undefined
        ? Math.max(0, parseInt(data.price_stones, 10) || 0)
        : Number(existing.price_stones || 0);
    const description = data.description !== undefined ? String(data.description).trim() : existing.description;
    const isActive =
      data.is_active !== undefined
        ? data.is_active === false || data.is_active === 0 || data.is_active === '0'
          ? 0
          : 1
        : existing.is_active;

    await query(
      `UPDATE shop_vouchers
       SET code_prefix = ?, name = ?, voucher_type = ?, discount_value = ?, max_discount = ?, min_order_amount = ?, price_stones = ?, description = ?, is_active = ?
       WHERE id = ?`,
      [codePrefix, name, voucherType, discountValue, maxDiscount, minOrderAmount, priceStones, description, isActive, voucherId]
    );

    const updated = await queryOne('SELECT * FROM shop_vouchers WHERE id = ? LIMIT 1', [voucherId]);
    return NextResponse.json({
      message: `Đã cập nhật Voucher [${name}]!`,
      voucher: {
        ...updated,
        is_active: Boolean(updated.is_active),
        price_stones: Number(updated.price_stones || 0),
        discount_value: Number(updated.discount_value || 0),
        max_discount: Number(updated.max_discount || 0),
        min_order_amount: Number(updated.min_order_amount || 0),
      },
    });
  } catch (err) {
    console.error('Admin vouchers PUT error:', err);
    return NextResponse.json({ message: 'Lỗi cập nhật Voucher: ' + err.message }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const { errorResponse } = await requireRole(request, ['admin']);
    if (errorResponse) return errorResponse;

    const { id } = await params;
    const voucherId = Number(id);
    const existing = await queryOne('SELECT * FROM shop_vouchers WHERE id = ? LIMIT 1', [voucherId]);
    if (!existing) {
      return NextResponse.json({ message: 'Không tìm thấy Voucher.' }, { status: 404 });
    }

    await query('DELETE FROM shop_vouchers WHERE id = ?', [voucherId]);
    return NextResponse.json({
      success: true,
      message: `Đã xóa Voucher [${existing.name}] khỏi cửa hàng!`,
    });
  } catch (err) {
    console.error('Admin vouchers DELETE error:', err);
    return NextResponse.json({ message: 'Lỗi xóa Voucher: ' + err.message }, { status: 500 });
  }
}

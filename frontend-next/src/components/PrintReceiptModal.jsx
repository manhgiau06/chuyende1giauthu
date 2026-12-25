'use client';
import React from 'react';
import { X, Printer, BookOpenText, QrCode, Truck, MapPin, Ticket } from '@phosphor-icons/react';
import { QRCodeSVG } from 'qrcode.react';

const formatVnd = (v) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(Number(v || 0));

export default function PrintReceiptModal({ isOpen, onClose, data, type }) {
  if (!isOpen || !data) return null;

  const handlePrint = () => {
    window.print();
  };

  const isOrder = type === 'order';
  const docCode = isOrder ? (data.order_number || `ORD-#${data.id}`) : (data.ticket_code || `TICKET-#${data.id}`);
  const trackingCode = isOrder ? data.delivery?.tracking_number || null : null;

  const subtotalBooks = isOrder
    ? (data.items || []).reduce((sum, it) => sum + Number(it.subtotal || 0), 0) ||
      Math.max(0, Number(data.total_amount || 0) - Number(data.shipping_fee || 0) + Number(data.discount_amount || 0))
    : 0;

  const qrPayload = JSON.stringify(
    isOrder
      ? {
          type: 'ORDER_RECEIPT',
          order_number: docCode,
          tracking_number: trackingCode,
          total_amount: Number(data.total_amount || 0),
          recipient: data.recipient_name,
        }
      : {
          type: 'BORROW_TICKET',
          ticket_id: data.id,
          ticket_code: docCode,
          due_date: data.due_date,
          reader: data.reader?.name || 'Độc giả',
        }
  );

  return (
    <div role="dialog" aria-modal="true" onClick={(e) => { if (e.target === e.currentTarget) onClose?.(); }} className="modal-overlay">
      <div className="glass-panel w-full max-w-xl p-6 relative max-h-[90vh] overflow-y-auto">
        <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-white print:hidden cursor-pointer" aria-label="Đóng">
          <X className="w-6 h-6" />
        </button>

        {/* Printable Area (Luôn giữ nền giấy trắng chuẩn in ấn) */}
        <div data-keep-light="true" className="p-6 bg-white text-slate-900 rounded-2xl shadow-2xl space-y-5 text-xs" id="printable-receipt">
          {/* Header with Live Verification QR */}
          <div className="flex items-start justify-between gap-4 border-b pb-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-indigo-600 text-white rounded-lg text-[10px] font-extrabold uppercase">
                <BookOpenText className="w-3.5 h-3.5" /> Tri Thức Số Manga 4.0
              </div>
              <h2 className="text-lg font-black tracking-tight text-indigo-950 uppercase pt-1">
                {isOrder ? 'HÓA ĐƠN BÁN LẺ & VẬN ĐƠN' : 'PHIẾU MƯỢN SÁCH THƯ VIỆN'}
              </h2>
              <p className="text-[11px] text-slate-500">
                Mã chứng từ: <strong className="font-mono text-indigo-700">{docCode}</strong>
              </p>
              {trackingCode && (
                <p className="text-[11px] text-amber-700 font-semibold flex items-center gap-1">
                  <Truck className="w-3.5 h-3.5" /> Mã vận đơn: <span className="font-mono font-bold">{trackingCode}</span>
                </p>
              )}
            </div>

            {/* Real Scannable QR Code */}
            <div className="p-2 bg-slate-50 rounded-xl border border-slate-200 text-center shrink-0">
              <QRCodeSVG value={qrPayload} size={78} level="M" bgColor="#f8fafc" fgColor="#0f172a" />
              <div className="text-[8px] font-mono font-bold text-slate-500 mt-1 flex items-center justify-center gap-0.5">
                <QrCode className="w-2.5 h-2.5" /> {trackingCode || docCode}
              </div>
            </div>
          </div>

          {/* Customer / Reader Info */}
          <div className="grid grid-cols-2 gap-4 bg-slate-50 p-3.5 rounded-xl border border-slate-200">
            <div className="space-y-0.5">
              <div className="font-bold text-slate-500 uppercase text-[10px]">Thông tin độc giả / Người nhận:</div>
              <div className="font-bold text-slate-900 text-sm">{isOrder ? data.recipient_name : (data.reader?.name || 'Độc giả')}</div>
              <div>Email: {data.reader?.email || 'N/A'}</div>
              <div>SĐT: {isOrder ? data.recipient_phone : (data.reader?.phone || 'N/A')}</div>
              {isOrder && data.shipping_address && (
                <div className="text-[11px] text-slate-600 flex items-start gap-1 pt-0.5">
                  <MapPin className="w-3 h-3 shrink-0 mt-0.5 text-indigo-600" />
                  <span>{data.shipping_address}</span>
                </div>
              )}
            </div>
            <div className="text-right space-y-0.5">
              <div className="font-bold text-slate-500 uppercase text-[10px]">Thời gian chứng từ:</div>
              <div className="font-semibold text-slate-800">{new Date(data.created_at).toLocaleString('vi-VN')}</div>
              {isOrder ? (
                <>
                  <div>
                    Thanh toán:{' '}
                    <span className={`font-bold uppercase ${data.payment_status === 'paid' ? 'text-emerald-600' : 'text-amber-600'}`}>
                      {data.payment_status === 'paid' ? 'ĐÃ THANH TOÁN' : 'CHỜ THANH TOÁN'}
                    </span>
                  </div>
                  <div>
                    Đơn vị giao: <span className="font-bold text-indigo-700">{data.delivery?.carrier || 'VNPost Express'}</span>
                  </div>
                </>
              ) : (
                <div>
                  Hạn trả: <span className="font-bold text-amber-600">{data.due_date}</span>
                </div>
              )}
            </div>
          </div>

          {/* Items Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b-2 border-slate-300 text-slate-600 font-bold uppercase text-[10px]">
                  <th className="py-2">Sản phẩm / Sách</th>
                  {isOrder ? (
                    <>
                      <th className="py-2 text-center">SL</th>
                      <th className="py-2 text-right">Đơn giá</th>
                      <th className="py-2 text-right">Thành tiền</th>
                    </>
                  ) : (
                    <th className="py-2 text-right">Mã vạch Barcode</th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {isOrder ? (
                  data.items?.map((item) => (
                    <tr key={item.id}>
                      <td className="py-2.5 font-bold text-slate-900">{item.book?.title || 'Sách'}</td>
                      <td className="py-2.5 text-center font-semibold">{item.quantity}</td>
                      <td className="py-2.5 text-right">{formatVnd(item.unit_price)}</td>
                      <td className="py-2.5 text-right font-bold">{formatVnd(item.subtotal)}</td>
                    </tr>
                  ))
                ) : (
                  data.items?.map((item) => (
                    <tr key={item.id}>
                      <td className="py-2.5 font-bold text-slate-900">{item.book_copy?.book?.title || 'Sách'}</td>
                      <td className="py-2.5 text-right font-mono font-bold text-indigo-700">{item.book_copy?.barcode}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Total Summary */}
          {isOrder && (
            <div className="border-t-2 border-slate-300 pt-3 space-y-1 text-right">
              <div className="flex justify-between text-slate-600">
                <span>Tạm tính sách:</span>
                <span>{formatVnd(subtotalBooks)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Phí vận chuyển:</span>
                <span>{Number(data.shipping_fee || 0) === 0 ? 'Miễn phí (0đ)' : formatVnd(data.shipping_fee)}</span>
              </div>
              {Number(data.discount_amount || 0) > 0 && (
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span className="flex items-center gap-1">
                    <Ticket className="w-3.5 h-3.5" /> Giảm giá Voucher ({data.voucher_code}):
                  </span>
                  <span>-{formatVnd(data.discount_amount)}</span>
                </div>
              )}
              <div className="flex justify-between text-base font-extrabold text-indigo-950 pt-2 border-t">
                <span>TỔNG CỘNG THANH TOÁN:</span>
                <span className="text-pink-600">{formatVnd(data.total_amount)}</span>
              </div>
            </div>
          )}

          {/* Footer Signatures */}
          <div className="grid grid-cols-2 gap-4 pt-5 text-center text-[11px] text-slate-500 border-t">
            <div>
              <p className="font-bold text-slate-800">ĐỘC GIẢ / NGƯỜI NHẬN</p>
              <p className="text-[10px] text-slate-400 mt-7">(Ký và ghi rõ họ tên)</p>
            </div>
            <div>
              <p className="font-bold text-slate-800">XÁC NHẬN THỦ THƯ</p>
              <p className="text-[10px] text-slate-400 mt-7">(Đã xác thực điện tử bằng mã QR)</p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 mt-4 print:hidden">
          <button onClick={handlePrint} className="btn-primary flex-1 justify-center py-2.5 cursor-pointer">
            <Printer className="w-4 h-4" /> In Chứng Từ / Hóa Đơn QR
          </button>
          <button onClick={onClose} className="btn-secondary py-2.5 px-5 cursor-pointer">
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
}

'use client';
import React, { useState, useEffect } from 'react';
import { X, ShoppingBag, Trash, MapPin, User, Phone, CreditCard, ArrowRight, Gift, ShieldCheck, Check, Plus, Minus, Truck, Ticket } from '@phosphor-icons/react';
import api from '../api';

const FREESHIP_THRESHOLD = 200000; // 200.000 VND for Free Shipping

export default function CartModal({ 
  isOpen, 
  onClose, 
  cart, 
  onUpdateQuantity,
  onRemoveFromCart, 
  onClearCart, 
  onOpenPayment, 
  onOpenShop,
  user 
}) {
  const [shippingAddress, setShippingAddress] = useState(user?.address || '');
  const [recipientName, setRecipientName] = useState(user?.name || '');
  const [recipientPhone, setRecipientPhone] = useState(user?.phone || '');
  const [paymentMethod, setPaymentMethod] = useState('bank_transfer');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Voucher states
  const [myVouchers, setMyVouchers] = useState([]);
  const [selectedVoucherCode, setSelectedVoucherCode] = useState('');

  // 5. Tùy chọn dịch vụ đi kèm ngành sách
  const [wrapPlastic, setWrapPlastic] = useState(false); // +5.000đ / cuốn
  const [giftBox, setGiftBox] = useState(false); // +15.000đ / đơn kèm thiệp viết tay
  const [giftNote, setGiftNote] = useState('Chúc bạn có những giờ phút đọc sách thật an nhiên và nhiều cảm hứng!');

  useEffect(() => {
    if (isOpen) {
      setRecipientName(user?.name || '');
      setRecipientPhone(user?.phone || '');
      setShippingAddress(user?.address || '');
      setError('');
    }
    if (isOpen && user) {
      api.get('/user/vouchers')
        .then((res) => {
          const available = (res.data.my_vouchers || []).filter(
            (v) => !v.is_used && ['discount_fixed', 'discount_percent'].includes(v.voucher_type)
          );
          setMyVouchers(available);
        })
        .catch(() => {});
    }
  }, [isOpen, user?.id, user?.name, user?.phone, user?.address]);

  if (!isOpen) return null;

  const totalBookCount = cart.reduce((sum, item) => sum + (item.quantity || 1), 0);
  const subtotal = cart.reduce((sum, item) => sum + (Number(item.sale_price || 0) * (item.quantity || 1)), 0);

  // Add-on service calculations
  const plasticFee = wrapPlastic ? totalBookCount * 5000 : 0;
  const giftFee = giftBox ? 15000 : 0;

  // Free shipping calculation
  const isFreeShip = subtotal >= FREESHIP_THRESHOLD;
  const shippingFee = cart.length === 0 ? 0 : (isFreeShip ? 0 : 30000);
  const remainingForFreeShip = Math.max(0, FREESHIP_THRESHOLD - subtotal);
  const freeShipPercent = Math.min(100, Math.round((subtotal / FREESHIP_THRESHOLD) * 100));

  // Calculate active voucher discount
  const selectedVoucher = myVouchers.find((v) => v.code === selectedVoucherCode);
  let voucherDiscount = 0;
  if (selectedVoucher && subtotal >= Number(selectedVoucher.min_order_amount || 0)) {
    if (selectedVoucher.voucher_type === 'discount_fixed') {
      voucherDiscount = Number(selectedVoucher.discount_value || 0);
    } else if (selectedVoucher.voucher_type === 'discount_percent') {
      const raw = Math.round((subtotal * Number(selectedVoucher.discount_value || 0)) / 100);
      voucherDiscount = selectedVoucher.max_discount > 0 ? Math.min(selectedVoucher.max_discount, raw) : raw;
    }
  }

  const total = Math.max(0, subtotal + plasticFee + giftFee + shippingFee - voucherDiscount);

  const isStaff = Boolean(user && user.role !== 'reader');

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (cart.length === 0) return;
    if (isStaff) {
      setError('Chỉ tài khoản Độc giả mới được đặt mua sách! Thủ thư và Quản trị viên chỉ có quyền quản lý đơn hàng.');
      return;
    }
    if (!recipientName.trim() || !recipientPhone.trim() || !shippingAddress.trim()) {
      setError('Vui lòng nhập đầy đủ họ tên người nhận, số điện thoại và địa chỉ giao hàng!');
      return;
    }
    setLoading(true);
    setError('');

    try {
      const itemsPayload = cart.map(item => ({
        book_id: item.id,
        quantity: item.quantity || 1,
      }));

      const noteDetails = [
        wrapPlastic ? `[Dịch vụ: Bọc plastic ${totalBookCount} cuốn]` : '',
        giftBox ? `[Dịch vụ: Gói quà nghệ thuật & thiệp - Lời chúc: "${giftNote}"]` : ''
      ].filter(Boolean).join(' | ');

      const res = await api.post('/orders', {
        items: itemsPayload,
        shipping_address: shippingAddress + (noteDetails ? ` — ${noteDetails}` : ''),
        recipient_name: recipientName,
        recipient_phone: recipientPhone,
        voucher_code: voucherDiscount > 0 ? selectedVoucherCode : null,
      });

      const orderId = res.data.order.id;
      onClearCart();
      onClose();
      onOpenPayment('order', orderId);
    } catch (err) {
      setError(err.response?.data?.message || 'Có lỗi khi đặt hàng, vui lòng thử lại!');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm transition-opacity" 
        onClick={onClose} 
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10 pointer-events-auto">
        <div className="w-screen max-w-md bg-[#131B2E] shadow-2xl flex flex-col mini-cart-drawer border-l border-slate-700/80 text-slate-100">
          
          {/* Header */}
          <div className="p-4 sm:p-5 bg-[#161F30] border-b border-slate-700/80 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-emerald-950/70 text-emerald-300 rounded-xl border border-emerald-700/60">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-serif-book font-bold text-lg text-slate-100">Giỏ Hàng Mua Sách</h2>
                <p className="text-xs text-slate-400">{totalBookCount} cuốn sách được chọn</p>
              </div>
            </div>
            <button 
              onClick={onClose} 
              className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
             aria-label="Đóng">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* 5. Free Shipping Progress Bar */}
          <div className="px-5 py-3 bg-[#161F30]/90 border-b border-slate-700">
            <div className="flex items-center justify-between text-xs font-bold mb-1.5">
              <span className="flex items-center gap-1.5 text-slate-200">
                <Truck className="w-4 h-4 text-emerald-400" />
                {isFreeShip ? (
                  <span className="text-emerald-400 font-extrabold">Đã đạt điều kiện FREESHIP toàn quốc!</span>
                ) : (
                  <span>
                    Mua thêm <strong className="text-rose-400">{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(remainingForFreeShip)}</strong> để được Freeship
                  </span>
                )}
              </span>
              <span className="text-[11px] text-slate-400 font-medium">{freeShipPercent}%</span>
            </div>
            <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-amber-500 to-emerald-500 freeship-progress-fill rounded-full"
                style={{ width: `${freeShipPercent}%` }}
              />
            </div>
          </div>

          {/* Cart Content */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
            {error && (
              <div className="p-3 bg-rose-950/60 border border-rose-800 text-rose-300 text-xs rounded-xl font-medium">
                {error}
              </div>
            )}

            {isStaff ? (
              <div className="text-center py-14 space-y-3 bg-amber-950/30 border border-amber-500/30 rounded-2xl p-5">
                <div className="w-14 h-14 mx-auto bg-amber-500/20 rounded-full flex items-center justify-center text-amber-400">
                  <ShieldCheck className="w-7 h-7" />
                </div>
                <p className="font-serif-book font-bold text-amber-200 text-base">
                  Chế Độ Quản Lý ({user?.role === 'admin' ? 'Quản trị viên' : 'Thủ thư'})
                </p>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Chức năng giỏ hàng và đặt mua sách chỉ dành riêng cho tài khoản <strong>Độc giả</strong>. Vui lòng sử dụng phân hệ Quản lý để duyệt đơn hàng và cập nhật vận chuyển.
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  className="mt-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold cursor-pointer"
                >
                  Đóng cửa sổ
                </button>
              </div>
            ) : cart.length === 0 ? (
              <div className="text-center py-16 space-y-3">
                <div className="w-16 h-16 mx-auto bg-[#161F30] rounded-full flex items-center justify-center text-slate-500">
                  <ShoppingBag className="w-8 h-8" />
                </div>
                <p className="font-serif-book font-bold text-slate-200">Giỏ hàng của bạn đang trống</p>
                <p className="text-xs text-slate-400 max-w-xs mx-auto">
                  Hãy dạo quanh kho sách và chọn cho mình những cuốn sách hay để nuôi dưỡng tâm hồn nhé.
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  className="mt-2 px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-bold hover:bg-blue-700 transition-colors cursor-pointer"
                >
                  Khám phá kho sách ngay
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {/* List items */}
                {cart.map((item) => (
                  <div 
                    key={item.id} 
                    className="p-3 bg-[#161F30] rounded-xl border border-slate-700 shadow-xs flex items-center gap-3 relative group"
                  >
                    <div className="w-14 h-20 bg-[#131B2E] rounded-lg overflow-hidden shrink-0 border border-slate-700 p-0.5">
                      <img 
                        src={item.cover_image} 
                        alt={item.title} 
                        className="w-full h-full object-contain"
                        onError={(e) => {
                          e.target.src = 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&w=600&q=80';
                        }}
                      />
                    </div>

                    <div className="flex-1 min-w-0">
                      <h4 className="font-serif-book font-bold text-xs text-slate-100 line-clamp-1">{item.title}</h4>
                      <p className="text-[11px] text-slate-400 mb-2">{item.author}</p>
                      
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-xs text-rose-400">
                          {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(item.sale_price)}
                        </span>

                        {/* Quantity Controls */}
                        <div className="flex items-center border border-slate-700 rounded-lg bg-[#131B2E] overflow-hidden">
                          <button
                            type="button"
                            onClick={() => {
                              if (item.quantity > 1) {
                                if (onUpdateQuantity) onUpdateQuantity(item.id, item.quantity - 1);
                              } else {
                                onRemoveFromCart(item.id);
                              }
                            }}
                            className="p-1 hover:bg-[#1E293B] text-slate-300 transition-colors cursor-pointer"
                            title="Giảm số lượng"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="px-2 text-xs font-bold text-slate-200">{item.quantity || 1}</span>
                          <button
                            type="button"
                            onClick={() => {
                              if (onUpdateQuantity) onUpdateQuantity(item.id, (item.quantity || 1) + 1);
                            }}
                            className="p-1 hover:bg-[#1E293B] text-slate-300 transition-colors cursor-pointer"
                            title="Tăng số lượng"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onRemoveFromCart(item.id)}
                      className="p-1 text-slate-400 hover:text-rose-400 transition-colors self-start cursor-pointer"
                      title="Xóa sách"
                    >
                      <Trash className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}

                {/* 5. Tùy chọn dịch vụ đi kèm ngành sách */}
                <div className="p-3.5 bg-[#161F30] rounded-xl border border-slate-700 space-y-2.5">
                  <div className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                     Dịch vụ chăm sóc sách đặc biệt
                  </div>

                  {/* Bọc sách plastic */}
                  <label className="flex items-start gap-2.5 cursor-pointer text-xs">
                    <input
                      type="checkbox"
                      checked={wrapPlastic}
                      onChange={(e) => setWrapPlastic(e.target.checked)}
                      className="mt-0.5 rounded text-blue-500 focus:ring-blue-500 bg-[#131B2E] border-slate-600"
                    />
                    <div className="flex-1">
                      <div className="font-semibold text-slate-200">
                        Bọc sách plastic màng bóng cao cấp
                        <span className="text-amber-400 font-bold ml-1">(+5.000đ/cuốn)</span>
                      </div>
                      <div className="text-[11px] text-slate-400">
                        Chống bụi, chống ẩm nước và bảo vệ mép bìa sách khi vận chuyển ({new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(totalBookCount * 5000)})
                      </div>
                    </div>
                  </label>

                  {/* Gói quà nghệ thuật */}
                  <label className="flex items-start gap-2.5 cursor-pointer text-xs pt-2 border-t border-slate-800">
                    <input
                      type="checkbox"
                      checked={giftBox}
                      onChange={(e) => setGiftBox(e.target.checked)}
                      className="mt-0.5 rounded text-blue-500 focus:ring-blue-500 bg-[#131B2E] border-slate-600"
                    />
                    <div className="flex-1">
                      <div className="font-semibold text-slate-200">
                        Gói quà tặng kèm thiệp viết tay
                        <span className="text-amber-400 font-bold ml-1">(+15.000đ/đơn)</span>
                      </div>
                      <div className="text-[11px] text-slate-400">
                        Hộp kraft thắt nơ ruy băng tinh tế và thiệp gửi gắm thông điệp
                      </div>
                    </div>
                  </label>

                  {giftBox && (
                    <div className="mt-2 pl-6">
                      <input
                        type="text"
                        value={giftNote}
                        onChange={(e) => setGiftNote(e.target.value)}
                        placeholder="Nội dung lời chúc trên thiệp..."
                        className="w-full text-xs p-2 rounded-lg border border-slate-700 bg-[#131B2E] text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500"
                      />
                    </div>
                  )}
                </div>

                {/* Delivery Information */}
                <div className="p-3.5 bg-[#161F30] rounded-xl border border-slate-700 space-y-2 text-xs">
                  <div className="font-bold text-slate-200 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-blue-400" /> Thông tin giao nhận
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      autoComplete="off"
                      placeholder="Tên người nhận"
                      value={recipientName}
                      onChange={(e) => setRecipientName(e.target.value)}
                      className="p-2 text-xs border border-slate-700 rounded-lg bg-[#131B2E] text-slate-100 placeholder-slate-400"
                      required
                    />
                    <input
                      type="text"
                      autoComplete="off"
                      placeholder="Nhập số điện thoại..."
                      value={recipientPhone}
                      onChange={(e) => setRecipientPhone(e.target.value)}
                      className="p-2 text-xs border border-slate-700 rounded-lg bg-[#131B2E] text-slate-100 placeholder-slate-400"
                      required
                    />
                  </div>
                  <input
                    type="text"
                    autoComplete="off"
                    placeholder="Nhập địa chỉ giao hàng..."
                    value={shippingAddress}
                    onChange={(e) => setShippingAddress(e.target.value)}
                    className="w-full p-2 text-xs border border-slate-700 rounded-lg bg-[#131B2E] text-slate-100 placeholder-slate-400"
                    required
                  />
                </div>
              </div>
            )}
          </div>

          {/* Footer Summary & Checkout */}
          {!isStaff && cart.length > 0 && (
            <div className="p-4 sm:p-5 bg-[#161F30] border-t border-slate-700/80 space-y-3">
              {/* Voucher Selector from Spirit Stones */}
              <div className="p-2.5 rounded-xl bg-[#0F172A] border border-amber-500/30 space-y-1.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-bold text-amber-300 flex items-center gap-1">
                    <Ticket className="w-3.5 h-3.5 text-amber-400" /> Voucher Đổi Từ Linh Thạch
                  </span>
                  {onOpenShop && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenShop();
                      }}
                      className="text-[10px] text-cyan-400 hover:underline font-semibold cursor-pointer"
                    >
                      Đổi thêm bằng LT →
                    </button>
                  )}
                </div>
                {myVouchers.length > 0 ? (
                  <select
                    value={selectedVoucherCode}
                    onChange={(e) => setSelectedVoucherCode(e.target.value)}
                    className="w-full text-xs px-2.5 py-1.5 rounded-lg bg-[#161F30] border border-slate-700 text-slate-100"
                  >
                    <option value="">-- Chọn Voucher giảm giá ({myVouchers.length} khả dụng) --</option>
                    {myVouchers.map((v) => {
                      const eligible = subtotal >= Number(v.min_order_amount || 0);
                      return (
                        <option key={v.id} value={v.code} disabled={!eligible}>
                          {v.name} [{v.code}] {!eligible ? `(Đơn tối thiểu ${Number(v.min_order_amount).toLocaleString('vi-VN')}đ)` : ''}
                        </option>
                      );
                    })}
                  </select>
                ) : (
                  <div className="text-[11px] text-slate-400">
                    Chưa có Voucher khả dụng. Vào Tiệm Linh Thạch để đổi mã giảm giá!
                  </div>
                )}
              </div>

              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between text-slate-400">
                  <span>Tiền sách ({totalBookCount} cuốn):</span>
                  <span>{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(subtotal)}</span>
                </div>
                {wrapPlastic && (
                  <div className="flex justify-between text-slate-400">
                    <span>Bọc plastic ({totalBookCount} cuốn):</span>
                    <span>+{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(plasticFee)}</span>
                  </div>
                )}
                {giftBox && (
                  <div className="flex justify-between text-slate-400">
                    <span>Gói quà & thiệp chúc mừng:</span>
                    <span>+{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(giftFee)}</span>
                  </div>
                )}
                <div className="flex justify-between text-slate-400">
                  <span>Phí vận chuyển:</span>
                  <span>
                    {shippingFee === 0 ? (
                      <span className="text-emerald-400 font-bold">Miễn phí</span>
                    ) : (
                      `${new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(shippingFee)}`
                    )}
                  </span>
                </div>
                {voucherDiscount > 0 && (
                  <div className="flex justify-between text-emerald-400 font-bold">
                    <span>Ưu đãi Voucher ({selectedVoucherCode}):</span>
                    <span>-{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(voucherDiscount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-base font-extrabold text-slate-100 pt-2 border-t border-slate-700">
                  <span>Tổng thanh toán:</span>
                  <span className="text-rose-400">
                    {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(total)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCheckout}
                disabled={loading || isStaff}
                className="w-full py-3 px-4 bg-[#0D9488] hover:bg-[#0F766E] text-white rounded-xl font-bold text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98 disabled:opacity-50"
              >
                {loading ? 'Đang tạo đơn hàng...' : 'Tiến Hành Đặt Hàng & Thanh Toán'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}

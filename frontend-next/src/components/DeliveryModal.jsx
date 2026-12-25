'use client';
import React, { useState, useEffect, useCallback } from 'react';
import { X, Truck, MagnifyingGlass, CheckCircle, Clock, MapPin, Package, Prohibit } from '@phosphor-icons/react';
import api from '../api';

const DELIVERY_STATUS_LABELS = {
  pending: { text: 'Chờ lấy hàng', color: 'text-amber-400' },
  picking: { text: 'Đang lấy hàng', color: 'text-sky-400' },
  shipping: { text: 'Đang vận chuyển', color: 'text-indigo-400' },
  delivered: { text: 'Giao thành công', color: 'text-emerald-400' },
  failed: { text: 'Đơn đã hủy', color: 'text-rose-400' },
  cancelled: { text: 'Đơn đã hủy', color: 'text-rose-400' },
};

export default function DeliveryModal({ isOpen, onClose, initialTrackingNumber = '', user }) {
  const [trackingNumber, setTrackingNumber] = useState('');
  const [delivery, setDelivery] = useState(null);
  const [myShipments, setMyShipments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingList, setLoadingList] = useState(false);
  const [error, setError] = useState('');

  const lookupTracking = useCallback(async (code) => {
    const clean = (code || '').trim();
    if (!clean) return;
    setTrackingNumber(clean);
    setLoading(true);
    setError('');
    setDelivery(null);

    try {
      const res = await api.get(`/deliveries/track/${encodeURIComponent(clean)}`);
      setDelivery(res.data.delivery);
    } catch (err) {
      setError(err.response?.data?.message || 'Không tìm thấy mã vận đơn!');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    setError('');

    // Fetch current user's orders for 1-tap tracking
    if (user) {
      setLoadingList(true);
      api
        .get('/orders', { params: { mine: 1, per_page: 20 } })
        .then((res) => {
          const list = (res.data?.data || []).filter((o) => o.delivery?.tracking_number);
          setMyShipments(list);
          // Auto-select initialTrackingNumber or the latest shipment if none selected yet
          if (initialTrackingNumber) {
            lookupTracking(initialTrackingNumber);
          } else if (list.length > 0) {
            lookupTracking(list[0].delivery.tracking_number);
          } else {
            setDelivery(null);
            setTrackingNumber('');
          }
        })
        .catch(() => {
          setMyShipments([]);
          if (initialTrackingNumber) lookupTracking(initialTrackingNumber);
        })
        .finally(() => setLoadingList(false));
    } else if (initialTrackingNumber) {
      lookupTracking(initialTrackingNumber);
    }
  }, [isOpen, initialTrackingNumber, user, lookupTracking]);

  if (!isOpen) return null;

  const handleSearch = (e) => {
    e.preventDefault();
    lookupTracking(trackingNumber);
  };

  const getStepActive = (status) => {
    switch (status) {
      case 'pending': return 1;
      case 'picking': return 2;
      case 'shipping': return 3;
      case 'delivered': return 4;
      default: return 0;
    }
  };

  const statusMeta = DELIVERY_STATUS_LABELS[delivery?.status] || {
    text: delivery?.status || '',
    color: 'text-amber-400',
  };

  return (
    <div role="dialog" aria-modal="true" onClick={(e) => { if (e.target === e.currentTarget) onClose?.(); }} className="modal-overlay">
      <div className="glass-panel w-full max-w-2xl p-6 relative max-h-[88vh] overflow-y-auto">
        <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-white cursor-pointer" aria-label="Đóng">
          <X className="w-6 h-6" />
        </button>

        <div className="flex items-center gap-3 mb-5">
          <div className="p-3 bg-amber-500/20 text-amber-400 rounded-xl">
            <Truck className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white">Theo Dõi Vận Chuyển 1 Chạm</h2>
            <p className="text-xs text-slate-400">Chọn nhanh đơn hàng của bạn hoặc nhập mã vận đơn (VD: VNP-... / VNPOST-...)</p>
          </div>
        </div>

        {/* 1-Tap My Shipments List */}
        {user && (
          <div className="mb-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                <Package className="w-3.5 h-3.5 text-amber-400" />
                Kiện hàng của bạn ({myShipments.length}) — Bấm 1 chạm để tra cứu:
              </span>
            </div>
            {loadingList ? (
              <div className="text-xs text-slate-400 py-2">Đang tải danh sách vận đơn của bạn...</div>
            ) : myShipments.length === 0 ? (
              <div className="text-xs text-slate-500 bg-slate-900/40 px-3 py-2.5 rounded-xl border border-white/5">
                Bạn chưa có kiện hàng vận chuyển nào.
              </div>
            ) : (
              <div className="flex gap-2 overflow-x-auto pb-1.5">
                {myShipments.map((o) => {
                  const code = o.delivery.tracking_number;
                  const isSelected = delivery?.tracking_number === code;
                  const firstTitle = o.items?.[0]?.book?.title || 'Đơn sách';
                  const moreCount = Math.max(0, (o.items?.length || 1) - 1);
                  const st = DELIVERY_STATUS_LABELS[o.delivery.status] || { text: o.delivery.status, color: 'text-slate-300' };

                  return (
                    <button
                      key={o.id}
                      type="button"
                      onClick={() => lookupTracking(code)}
                      className={`shrink-0 text-left px-3 py-2 rounded-xl border transition-all cursor-pointer max-w-[230px] ${
                        isSelected
                          ? 'bg-amber-500/20 border-amber-400/60 shadow-lg shadow-amber-500/10'
                          : 'bg-slate-900/70 border-white/10 hover:border-amber-500/40'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-mono font-extrabold text-amber-300">{code}</span>
                        <span className={`text-[10px] font-bold ${st.color}`}>{st.text}</span>
                      </div>
                      <div className="text-xs font-semibold text-white truncate mt-0.5">
                        {firstTitle}
                        {moreCount > 0 ? ` (+${moreCount})` : ''}
                      </div>
                      <div className="text-[10px] text-slate-400 mt-0.5">{o.order_number}</div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        <form onSubmit={handleSearch} className="flex gap-2 mb-6">
          <div className="relative flex-1">
            <MagnifyingGlass className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
            <input
              type="text"
              placeholder="Hoặc nhập thủ công mã vận đơn (VD: VNP-... / VNPOST-...)"
              value={trackingNumber}
              onChange={(e) => setTrackingNumber(e.target.value)}
              className="input-control pl-10 text-xs py-2.5"
            />
          </div>
          <button type="submit" disabled={loading} className="btn-primary py-2.5 px-5 cursor-pointer">
            {loading ? 'Đang tìm...' : 'Tra Cứu'}
          </button>
        </form>

        {error && (
          <div className="mb-4 p-3 bg-red-500/20 border border-red-500/30 text-red-300 text-sm rounded-xl">
            {error}
          </div>
        )}

        {delivery && (
          <div className="space-y-5">
            {/* Header info */}
            <div className="p-4 bg-slate-900/70 rounded-xl border border-white/10 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <div className="text-xs text-slate-400">Mã vận đơn:</div>
                <div className="font-bold text-white text-base font-mono">{delivery.tracking_number}</div>
                {delivery.order?.order_number && (
                  <div className="text-[11px] text-slate-400">Đơn hàng: {delivery.order.order_number}</div>
                )}
              </div>
              <div>
                <div className="text-xs text-slate-400">Đơn vị vận chuyển:</div>
                <div className="font-semibold text-teal-300 text-sm">{delivery.carrier}</div>
                {delivery.order?.recipient_name && (
                  <div className="text-[11px] text-slate-400">Người nhận: {delivery.order.recipient_name}</div>
                )}
              </div>
              <div>
                <div className="text-xs text-slate-400">Trạng thái hiện tại:</div>
                <div className={`font-extrabold text-sm uppercase ${statusMeta.color}`}>{statusMeta.text}</div>
                {delivery.order?.shipping_address && (
                  <div className="text-[11px] text-slate-400 truncate" title={delivery.order.shipping_address}>
                     {delivery.order.shipping_address}
                  </div>
                )}
              </div>
            </div>

            {/* Progress Bar */}
            {['cancelled', 'failed'].includes(delivery.status) ? (
              <div className="p-3.5 bg-rose-500/15 border border-rose-500/30 rounded-xl text-rose-300 text-xs font-bold flex items-center gap-2">
                <Prohibit className="w-4 h-4 shrink-0" />
                Vận đơn này đã bị hủy trước khi bàn giao cho đơn vị vận chuyển.
              </div>
            ) : (
              <div className="px-4 py-2">
                <div className="relative flex items-center justify-between">
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-slate-800 -z-10" />
                  {['Chờ lấy', 'Đang lấy hàng', 'Đang giao', 'Đã giao'].map((stepName, idx) => {
                    const stepNum = idx + 1;
                    const active = getStepActive(delivery.status) >= stepNum;
                    return (
                      <div key={idx} className="flex flex-col items-center gap-2 bg-[#0F172A] px-2 rounded-lg">
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                            active ? 'bg-teal-500 text-white shadow-lg shadow-teal-500/30' : 'bg-slate-800 text-slate-500'
                          }`}
                        >
                          {active ? <CheckCircle className="w-4 h-4" /> : stepNum}
                        </div>
                        <span className={`text-[11px] font-semibold ${active ? 'text-teal-300' : 'text-slate-500'}`}>
                          {stepName}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Order Items Summary */}
            {delivery.order?.items?.length > 0 && (
              <div className="p-3.5 bg-slate-900/50 rounded-xl border border-white/5 space-y-2">
                <div className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                   Sách trong kiện hàng ({delivery.order.items.length} tựa):
                </div>
                <div className="space-y-1.5">
                  {delivery.order.items.map((item) => (
                    <div key={item.id} className="flex items-center justify-between text-xs text-slate-200">
                      <span className="truncate pr-2">
                        • {item.book?.title || `Sách #${item.book_id}`} <span className="text-slate-400">×{item.quantity}</span>
                      </span>
                      <span className="font-semibold text-pink-300 shrink-0">
                        {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(item.subtotal || 0)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* History timeline */}
            <div>
              <h4 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
                <Clock className="w-4 h-4 text-indigo-400" /> Lịch sử vận chuyển chi tiết
              </h4>

              <div className="space-y-3 pl-4 border-l-2 border-slate-800">
                {delivery.histories?.map((h) => (
                  <div key={h.id} className="relative pl-4">
                    <div className="absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full bg-indigo-500 ring-4 ring-slate-900" />
                    <div className="text-xs text-slate-400">{h.created_at ? new Date(h.created_at).toLocaleString('vi-VN') : ''}</div>
                    <div className="text-sm font-bold text-white mt-0.5">{h.note || h.status}</div>
                    {h.location && (
                      <div className="text-xs text-teal-300 flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3 h-3" /> Địa điểm: {h.location}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

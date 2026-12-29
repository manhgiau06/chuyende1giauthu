'use client';
import React, { useState, useEffect } from 'react';
import { X, BookmarkSimple, Books, BookOpenText, ClockCounterClockwise, CalendarBlank, Clock, ArrowsClockwise, CreditCard, Warning, EnvelopeSimple, Bell, Printer, Trash, ShoppingBag, Truck, CheckCircle, Prohibit, MapPin } from '@phosphor-icons/react';
import api, { getImageUrl } from '../api';
import PrintReceiptModal from './PrintReceiptModal';

const SHELF_META = {
  reading: { label: 'Đang đọc', badgeCls: 'bg-sky-500/20 text-sky-300 border border-sky-500/30' },
  plan_to_read: { label: 'Muốn đọc', badgeCls: 'bg-amber-500/20 text-amber-300 border border-amber-500/30' },
  completed: { label: 'Đã đọc xong', badgeCls: 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' },
  favorite_collect: { label: 'Sưu tầm VIP', badgeCls: 'bg-purple-500/20 text-purple-300 border border-purple-500/30' },
};

const formatVnd = (v) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(Number(v || 0));

const ORDER_STATUS_META = {
  pending: { label: 'Chờ xử lý', cls: 'bg-amber-500/20 text-amber-300 border border-amber-500/30' },
  processing: { label: 'Đang chuẩn bị', cls: 'bg-sky-500/20 text-sky-300 border border-sky-500/30' },
  shipping: { label: 'Đang giao hàng', cls: 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30' },
  completed: { label: 'Hoàn thành', cls: 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' },
  cancelled: { label: 'Đã hủy', cls: 'bg-rose-500/20 text-rose-300 border border-rose-500/30' },
};

export default function MyBorrowsModal({
  isOpen,
  onClose,
  onOpenPayment,
  onTrackDelivery,
  onUpdateUser,
  onOpenFlipbook,
  onSelectBook,
  user = null,
  initialTab = 'tickets',
}) {
  const isReader = !user || user.role === 'reader';
  const [activeTab, setActiveTab] = useState(initialTab); // 'tickets', 'bookshelf', 'orders', 'reservations', 'emails'
  const [tickets, setTickets] = useState([]);
  const [orders, setOrders] = useState([]);
  const [emails, setEmails] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [shelfItems, setShelfItems] = useState([]);
  const [readingHistory, setReadingHistory] = useState([]);
  const [shelfCounts, setShelfCounts] = useState({ all: 0, reading: 0, plan_to_read: 0, completed: 0, favorite_collect: 0 });
  const [shelfFilter, setShelfFilter] = useState('all');
  const [orderFilter, setOrderFilter] = useState('all'); // 'all' | 'awaiting_approval' | 'unpaid' | 'active' | 'done'
  const [loading, setLoading] = useState(false);
  const [actionLoadingId, setActionLoadingId] = useState(null);
  const [msg, setMsg] = useState('');
  const [msgType, setMsgType] = useState('info');

  // Print receipt state: { data, type: 'ticket' | 'order' }
  const [printTarget, setPrintTarget] = useState(null);

  const showNotice = (text, type = 'info') => {
    setMsg(text);
    setMsgType(type);
  };

  const fetchMyBorrows = async () => {
    setLoading(true);
    try {
      const [resT, resO, resE, resR, resShelf] = await Promise.all([
        api.get('/borrow-tickets'),
        api.get('/orders', { params: { mine: 1, per_page: 30 } }).catch(() => ({ data: { data: [] } })),
        api.get('/notifications/my-emails'),
        api.get('/reservations'),
        api.get('/user/bookshelf').catch(() => ({ data: { shelf_items: [], reading_history: [], counts: { all: 0, reading: 0, plan_to_read: 0, completed: 0, favorite_collect: 0 } } })),
      ]);
      setTickets(resT.data.data || []);
      setOrders(resO.data.data || []);
      setEmails(resE.data.emails || []);
      setReservations(resR.data.reservations || []);
      setShelfItems(resShelf.data.shelf_items || []);
      setReadingHistory(resShelf.data.reading_history || []);
      setShelfCounts(
        resShelf.data.counts || { all: 0, reading: 0, plan_to_read: 0, completed: 0, favorite_collect: 0 }
      );
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleChangeShelfStatus = async (bookId, nextStatus) => {
    setActionLoadingId(`shelf-${bookId}`);
    try {
      const res = await api.post('/user/bookshelf', { book_id: bookId, status: nextStatus });
      showNotice(res.data.message || 'Đã cập nhật kệ truyện!', 'success');
      fetchMyBorrows();
    } catch (err) {
      showNotice(err.response?.data?.message || 'Không thể cập nhật kệ truyện!', 'error');
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleDeleteReadingHistory = async (bookId) => {
    setActionLoadingId(`hist-${bookId}`);
    try {
      await api.delete('/user/bookshelf', { params: { history_book_id: bookId } });
      showNotice('Đã xóa mục khỏi lịch sử đọc đồng bộ.', 'success');
      fetchMyBorrows();
    } catch (err) {
      showNotice(err.response?.data?.message || 'Không thể xóa lịch sử đọc!', 'error');
    } finally {
      setActionLoadingId(null);
    }
  };

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab || 'tickets');
      setMsg('');
      fetchMyBorrows();
    }
  }, [isOpen, initialTab]);

  const handleRenew = async (ticketId) => {
    try {
      const res = await api.post(`/borrow-tickets/${ticketId}/renew`);
      showNotice(res.data.message, 'success');
      fetchMyBorrows();
    } catch (err) {
      showNotice(err.response?.data?.message || 'Không thể gia hạn sách!', 'error');
    }
  };

  const handleCancelReservation = async (resId) => {
    if (!window.confirm('Bạn có chắc chắn muốn huỷ lượt đặt trước này không?')) return;
    try {
      const res = await api.delete(`/reservations/${resId}`);
      showNotice(res.data.message, 'success');
      fetchMyBorrows();
    } catch (err) {
      showNotice(err.response?.data?.message || 'Không thể huỷ lượt đặt trước!', 'error');
    }
  };

  const handleCancelOrder = async (order) => {
    if (
      !window.confirm(
        `Bạn có chắc muốn hủy đơn hàng ${order.order_number}?\n(Hệ thống sẽ tự động hoàn lại số lượng tồn kho)`
      )
    ) {
      return;
    }
    setActionLoadingId(`cancel-${order.id}`);
    try {
      const res = await api.post(`/orders/${order.id}/cancel`);
      showNotice(res.data.message, 'success');
      fetchMyBorrows();
    } catch (err) {
      showNotice(err.response?.data?.message || 'Không thể hủy đơn hàng!', 'error');
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleConfirmReceived = async (order) => {
    if (
      !window.confirm(
        `Xác nhận bạn đã nhận đủ sách của đơn hàng ${order.order_number}?\nBạn sẽ được thưởng ngay +25 EXP & +15 Linh Thạch!`
      )
    ) {
      return;
    }
    setActionLoadingId(`confirm-${order.id}`);
    try {
      const res = await api.post(`/orders/${order.id}/confirm-received`);
      showNotice(res.data.message, 'success');
      if (res.data.user && onUpdateUser) {
        onUpdateUser(res.data.user);
      }
      fetchMyBorrows();
    } catch (err) {
      showNotice(err.response?.data?.message || 'Không thể xác nhận đã nhận hàng!', 'error');
    } finally {
      setActionLoadingId(null);
    }
  };

  if (!isOpen) return null;

  return (
    <div role="dialog" aria-modal="true" onClick={(e) => { if (e.target === e.currentTarget) onClose?.(); }} className="modal-overlay">
      <div className="glass-panel w-full max-w-4xl p-6 relative max-h-[88vh] overflow-y-auto">
        <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-white cursor-pointer" aria-label="Đóng">
          <X className="w-6 h-6" />
        </button>

        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3 mb-6 pr-8">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-teal-500/20 text-teal-400 rounded-xl">
              <BookmarkSimple className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">Tủ Sách, Đơn Mua & Hộp Thư</h2>
              <p className="text-xs text-slate-400">Quản lý phiếu mượn, đơn mua sách, vận đơn 1 chạm & thông báo</p>
            </div>
          </div>

          <div className="flex gap-1.5 bg-slate-900/60 p-1 rounded-xl border border-white/10 flex-wrap">
            <button
              onClick={() => setActiveTab('tickets')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'tickets' ? 'bg-teal-600 text-white shadow' : 'text-slate-400 hover:text-white'
              }`}
            >
              Phiếu Mượn ({tickets.length})
            </button>
            <button
              data-testid="tab-bookshelf"
              onClick={() => setActiveTab('bookshelf')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 cursor-pointer ${
                activeTab === 'bookshelf' ? 'bg-sky-600 text-white shadow' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Books className="w-3.5 h-3.5" /> Kệ & Lịch Sử ({shelfItems.length})
            </button>
            {isReader && (
              <button
                data-testid="tab-orders"
                onClick={() => setActiveTab('orders')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 cursor-pointer ${
                  activeTab === 'orders' ? 'bg-pink-600 text-white shadow' : 'text-slate-400 hover:text-white'
                }`}
              >
                <ShoppingBag className="w-3.5 h-3.5" /> Đơn Mua ({orders.length})
                {orders.filter(
                  (o) =>
                    o.payment_status !== 'paid' &&
                    o.order_status !== 'cancelled' &&
                    o.latest_payment?.status === 'pending' &&
                    Boolean(o.latest_payment?.transfer_confirmed_at)
                ).length > 0 && (
                  <span className="px-1.5 py-0.2 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black">
                    {
                      orders.filter(
                        (o) =>
                          o.payment_status !== 'paid' &&
                          o.order_status !== 'cancelled' &&
                          o.latest_payment?.status === 'pending' &&
                          Boolean(o.latest_payment?.transfer_confirmed_at)
                      ).length
                    }{' '}
                    chờ duyệt
                  </span>
                )}
              </button>
            )}
            <button
              onClick={() => setActiveTab('reservations')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 cursor-pointer ${
                activeTab === 'reservations' ? 'bg-amber-600 text-white shadow' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Clock className="w-3.5 h-3.5" /> Đặt Trước ({reservations.length})
            </button>
            <button
              onClick={() => setActiveTab('emails')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 cursor-pointer ${
                activeTab === 'emails' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Bell className="w-3.5 h-3.5" /> Hộp Thư ({emails.length})
            </button>
          </div>
        </div>

        {msg && (
          <div
            className={`mb-4 p-3 rounded-xl text-sm border ${
              msgType === 'error'
                ? 'bg-rose-500/20 border-rose-500/30 text-rose-200'
                : msgType === 'success'
                ? 'bg-emerald-500/20 border-emerald-500/30 text-emerald-200'
                : 'bg-indigo-500/20 border-indigo-500/30 text-indigo-200'
            }`}
          >
            {msg}
          </div>
        )}

        {loading ? (
          <div className="text-center py-8 text-slate-400">Đang tải dữ liệu...</div>
        ) : activeTab === 'bookshelf' ? (
          /* PERSONAL BOOKSHELF & CLOUD READING HISTORY TAB (A1) */
          <div data-testid="bookshelf-tab-panel" className="space-y-6">
            {/* Section 1: Categorized Bookshelf */}
            <div className="space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Books className="w-4 h-4 text-sky-400" /> Kệ Truyện Cá Nhân ({shelfItems.length})
                </h3>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {[
                    { key: 'all', label: `Tất cả (${shelfCounts.all || 0})` },
                    { key: 'reading', label: `Đang đọc (${shelfCounts.reading || 0})` },
                    { key: 'plan_to_read', label: `Muốn đọc (${shelfCounts.plan_to_read || 0})` },
                    { key: 'completed', label: `Đã xong (${shelfCounts.completed || 0})` },
                    { key: 'favorite_collect', label: `Sưu tầm VIP (${shelfCounts.favorite_collect || 0})` },
                  ].map((f) => (
                    <button
                      key={f.key}
                      type="button"
                      onClick={() => setShelfFilter(f.key)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer border ${
                        shelfFilter === f.key
                          ? 'bg-sky-600 text-white border-sky-400'
                          : 'bg-slate-900/60 text-slate-400 border-white/10 hover:text-white'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              {shelfItems.filter((item) => shelfFilter === 'all' || item.status === shelfFilter).length === 0 ? (
                <div className="text-center py-8 px-4 text-slate-400 bg-slate-900/40 rounded-2xl border border-white/5 text-xs">
                  Chưa có đầu truyện nào trong ngăn kệ này. Mở chi tiết bất kỳ bộ truyện nào và bấm chọn ngăn kệ để lưu lại!
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {shelfItems
                    .filter((item) => shelfFilter === 'all' || item.status === shelfFilter)
                    .map((item) => {
                      const meta = SHELF_META[item.status] || SHELF_META.reading;
                      return (
                        <div
                          key={item.book_id}
                          className="p-3 bg-slate-900/60 rounded-xl border border-white/10 flex gap-3 items-start"
                        >
                          <img
                            src={getImageUrl(item.cover_image)}
                            alt={item.title}
                            className="w-14 h-20 object-cover rounded-lg border border-white/10 shrink-0 cursor-pointer"
                            onClick={() =>
                              onSelectBook?.({
                                id: item.book_id,
                                title: item.title,
                                author: item.author,
                                cover_image: item.cover_image,
                                sale_price: item.sale_price,
                                category: { name: item.category_name },
                              })
                            }
                          />
                          <div className="flex-1 min-w-0 space-y-1.5">
                            <div className="flex items-start justify-between gap-2">
                              <h4
                                className="text-sm font-bold text-white truncate cursor-pointer hover:text-sky-300"
                                title={item.title}
                                onClick={() =>
                                  onSelectBook?.({
                                    id: item.book_id,
                                    title: item.title,
                                    author: item.author,
                                    cover_image: item.cover_image,
                                    sale_price: item.sale_price,
                                    category: { name: item.category_name },
                                  })
                                }
                              >
                                {item.title}
                              </h4>
                              <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold shrink-0 ${meta.badgeCls}`}>
                                {meta.label}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-400 truncate">
                              {item.author} • {item.category_name}
                            </p>
                            {item.page_index !== null && (
                              <div className="space-y-1">
                                <div className="flex justify-between text-[10px] text-slate-400">
                                  <span>Tiến độ: Ch.{item.chapter_number} · Tr.{item.page_index + 1}/20</span>
                                  <span className="text-sky-400 font-bold">{item.progress_percent}%</span>
                                </div>
                                <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                                  <div
                                    className="h-full bg-gradient-to-r from-sky-500 to-indigo-400 rounded-full"
                                    style={{ width: `${item.progress_percent}%` }}
                                  />
                                </div>
                              </div>
                            )}
                            <div className="flex items-center gap-1.5 pt-1 flex-wrap">
                              <select
                                value={item.status}
                                disabled={actionLoadingId === `shelf-${item.book_id}`}
                                onChange={(e) => handleChangeShelfStatus(item.book_id, e.target.value)}
                                className="px-2 py-1 rounded-lg text-[11px] font-semibold bg-slate-800 text-slate-200 border border-slate-700 cursor-pointer"
                              >
                                <option value="reading">Đang đọc</option>
                                <option value="plan_to_read">Muốn đọc</option>
                                <option value="completed">Đã đọc xong</option>
                                <option value="favorite_collect">Sưu tầm VIP</option>
                              </select>
                              {onOpenFlipbook && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    onOpenFlipbook({
                                      id: item.book_id,
                                      title: item.title,
                                      author: item.author,
                                      cover_image: item.cover_image,
                                      resumeChapter: item.chapter_number || 1,
                                      resumePage: item.page_index ?? 0,
                                    })
                                  }
                                  className="px-2.5 py-1 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                                >
                                  <BookOpenText className="w-3.5 h-3.5" /> Đọc tiếp
                                </button>
                              )}
                              <button
                                type="button"
                                disabled={actionLoadingId === `shelf-${item.book_id}`}
                                onClick={() => handleChangeShelfStatus(item.book_id, 'none')}
                                className="px-2 py-1 rounded-lg text-[11px] font-bold text-rose-400 hover:bg-rose-500/15 border border-rose-500/20 cursor-pointer"
                                title="Gỡ khỏi kệ"
                              >
                                <Trash className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                </div>
              )}
            </div>

            {/* Section 2: Multi-book Cloud Reading History */}
            <div className="space-y-3 pt-4 border-t border-white/10">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <ClockCounterClockwise className="w-4 h-4 text-emerald-400" /> Lịch Sử Đọc Đồng Bộ Cloud ({readingHistory.length})
                </h3>
                <span className="text-[11px] text-slate-400">Tự động lưu vị trí trang trên mọi thiết bị</span>
              </div>

              {readingHistory.length === 0 ? (
                <div className="text-center py-8 px-4 text-slate-400 bg-slate-900/40 rounded-2xl border border-white/5 text-xs">
                  Chưa có lịch sử đọc được đồng bộ. Mở đọc thử truyện bất kỳ và lật trang để hệ thống tự động ghi nhớ!
                </div>
              ) : (
                <div className="space-y-2.5">
                  {readingHistory.map((h) => (
                    <div
                      key={h.book_id}
                      className="p-3 bg-slate-900/60 rounded-xl border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <img
                          src={getImageUrl(h.cover_image)}
                          alt={h.title}
                          className="w-11 h-16 object-cover rounded-lg border border-white/10 shrink-0"
                        />
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h4 className="text-sm font-bold text-white truncate">{h.title}</h4>
                            {h.shelf_status && SHELF_META[h.shelf_status] && (
                              <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${SHELF_META[h.shelf_status].badgeCls}`}>
                                {SHELF_META[h.shelf_status].label}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center justify-between text-[11px] text-slate-400 gap-2">
                            <span>
                              Ch.{h.chapter_number} · Trang <strong className="text-emerald-400">{h.page_index + 1}</strong>/{h.total_pages}
                            </span>
                            <span className="text-[10px]">
                              {h.updated_at ? new Date(h.updated_at).toLocaleString('vi-VN') : ''}
                            </span>
                          </div>
                          <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full"
                              style={{ width: `${h.progress_percent}%` }}
                            />
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0 justify-end">
                        {onOpenFlipbook && (
                          <button
                            type="button"
                            onClick={() =>
                              onOpenFlipbook({
                                id: h.book_id,
                                title: h.title,
                                author: h.author,
                                cover_image: h.cover_image,
                                resumeChapter: h.chapter_number,
                                resumePage: h.page_index,
                              })
                            }
                            className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                          >
                            <BookOpenText className="w-3.5 h-3.5" /> Đọc tiếp Tr.{h.page_index + 1}
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={actionLoadingId === `hist-${h.book_id}`}
                          onClick={() => handleDeleteReadingHistory(h.book_id)}
                          className="p-1.5 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 border border-white/10 cursor-pointer"
                          title="Xóa khỏi lịch sử đọc"
                        >
                          <Trash className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : activeTab === 'tickets' ? (
          /* TICKETS TAB */
          tickets.length === 0 ? (
            <div className="text-center py-12 text-slate-400 bg-slate-900/40 rounded-2xl border border-white/5">
              Bạn chưa mượn cuốn sách nào. Hãy chọn sách từ danh mục để đăng ký mượn!
            </div>
          ) : (
            <div className="space-y-4">
              {tickets.map((t) => (
                <div key={t.id} className="p-4 bg-slate-900/60 rounded-xl border border-white/10 flex flex-col md:flex-row justify-between gap-4">
                  <div className="space-y-2 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-white">Phiếu mượn #{t.id}</span>
                      <span
                        className={`badge ${
                          t.status === 'borrowed' ? 'badge-borrow' : t.status === 'overdue' ? 'badge-warning' : 'badge-success'
                        }`}
                      >
                        {t.status === 'borrowed' ? 'Đang mượn' : t.status === 'overdue' ? 'Quá hạn' : t.status === 'pending' ? 'Chờ duyệt' : 'Đã trả'}
                      </span>
                    </div>

                    <div className="text-xs text-slate-300 space-y-1">
                      <div className="flex items-center gap-2">
                        <CalendarBlank className="w-3.5 h-3.5 text-slate-400" /> Ngày mượn: {t.borrow_date || 'N/A'} | Hạn trả:{' '}
                        <span className="font-bold text-amber-400">{t.due_date}</span>
                      </div>
                      <div>
                        Số lần gia hạn: <span className="text-teal-300 font-semibold">{t.renewed_count} / 1 lần</span>
                      </div>
                    </div>

                    {/* Borrowed items list */}
                    <div className="pt-2">
                      <div className="text-xs font-semibold text-slate-400 mb-1">Các cuốn sách mượn:</div>
                      <div className="space-y-1">
                        {t.items?.map((item) => (
                          <div
                            key={item.id}
                            className="text-xs text-slate-200 bg-slate-800/80 px-2.5 py-1 rounded-lg border border-white/5 flex items-center justify-between"
                          >
                            <span>• {item.book_copy?.book?.title || 'Sách'}</span>
                            <span className="text-slate-400 text-[10px]">Mã barcode: {item.book_copy?.barcode}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {t.total_late_fee > 0 && (
                      <div className="p-2.5 bg-red-500/20 border border-red-500/30 rounded-lg text-xs text-red-300 flex items-center justify-between">
                        <div className="flex items-center gap-1.5 font-bold">
                          <Warning className="w-4 h-4 text-red-400" />
                          Phí phạt quá hạn: {formatVnd(t.total_late_fee)}
                        </div>
                        <button
                          onClick={() => onOpenPayment('borrow_ticket', t.id)}
                          className="btn-accent text-xs py-1 px-2.5 flex items-center gap-1 shadow-sm"
                        >
                          <CreditCard className="w-3.5 h-3.5" /> Thanh Toán Ngân Hàng
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex md:flex-col items-end justify-center gap-2 border-t md:border-t-0 md:border-l border-white/10 pt-3 md:pt-0 md:pl-4 md:w-52 shrink-0">
                    <button
                      onClick={() => setPrintTarget({ data: t, type: 'ticket' })}
                      className="btn-secondary text-xs w-full justify-center"
                    >
                      <Printer className="w-3.5 h-3.5 text-indigo-400" /> In Phiếu Mượn
                    </button>

                    {t.status === 'borrowed' && (
                      <button
                        onClick={() => handleRenew(t.id)}
                        disabled={t.renewed_count >= 1}
                        className={`btn-secondary text-xs w-full justify-center ${
                          t.renewed_count >= 1 ? 'opacity-50 cursor-not-allowed' : ''
                        }`}
                      >
                        <ArrowsClockwise className="w-3.5 h-3.5 text-teal-400" /> Gia Hạn (+7 Ngày)
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )
        ) : activeTab === 'orders' ? (
          /* MY ORDERS TAB */
          orders.length === 0 ? (
            <div className="text-center py-12 text-slate-400 bg-slate-900/40 rounded-2xl border border-white/5">
              Bạn chưa có đơn mua sách nào. Thêm Manga vào giỏ hàng để đặt mua bản in sưu tầm nhé!
            </div>
          ) : (() => {
            const classifyOrder = (o) => {
              const latestPay = o.latest_payment || null;
              const isPaid = o.payment_status === 'paid';
              const isAwaitingApproval =
                !isPaid &&
                o.order_status !== 'cancelled' &&
                latestPay?.status === 'pending' &&
                Boolean(latestPay?.transfer_confirmed_at);
              const isPaymentRejected =
                !isPaid && o.order_status !== 'cancelled' && latestPay?.status === 'failed';
              const isUnpaidNotSent = !isPaid && o.order_status !== 'cancelled' && !isAwaitingApproval;
              const isActiveShipping =
                ['processing', 'shipping'].includes(o.order_status) ||
                (o.order_status === 'pending' && isPaid);
              const isDoneOrCancelled = ['completed', 'cancelled'].includes(o.order_status);
              return { latestPay, isPaid, isAwaitingApproval, isPaymentRejected, isUnpaidNotSent, isActiveShipping, isDoneOrCancelled };
            };

            const counts = {
              all: orders.length,
              awaiting_approval: orders.filter((o) => classifyOrder(o).isAwaitingApproval).length,
              unpaid: orders.filter((o) => classifyOrder(o).isUnpaidNotSent).length,
              active: orders.filter((o) => classifyOrder(o).isActiveShipping).length,
              done: orders.filter((o) => classifyOrder(o).isDoneOrCancelled).length,
            };

            const filteredOrders = orders.filter((o) => {
              const c = classifyOrder(o);
              if (orderFilter === 'awaiting_approval') return c.isAwaitingApproval;
              if (orderFilter === 'unpaid') return c.isUnpaidNotSent;
              if (orderFilter === 'active') return c.isActiveShipping;
              if (orderFilter === 'done') return c.isDoneOrCancelled;
              return true;
            });

            return (
            <div className="space-y-4">
              {/* Filter Bar for Order Payment & Approval Status */}
              <div data-testid="orders-status-filters" className="flex items-center gap-1.5 flex-wrap">
                {[
                  { key: 'all', label: `Tất cả (${counts.all})` },
                  { key: 'awaiting_approval', label: `Chờ Thủ thư duyệt (${counts.awaiting_approval})` },
                  { key: 'unpaid', label: `Chưa chuyển khoản (${counts.unpaid})` },
                  { key: 'active', label: `Đang xử lý / Giao (${counts.active})` },
                  { key: 'done', label: `Hoàn thành / Hủy (${counts.done})` },
                ].map((f) => (
                  <button
                    key={f.key}
                    type="button"
                    data-testid={`order-filter-${f.key}`}
                    onClick={() => setOrderFilter(f.key)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer border ${
                      orderFilter === f.key
                        ? f.key === 'awaiting_approval'
                          ? 'bg-amber-500 text-slate-950 border-amber-400 shadow'
                          : 'bg-pink-600 text-white border-pink-400 shadow'
                        : 'bg-slate-900/60 text-slate-400 border-white/10 hover:text-white'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              {filteredOrders.length === 0 ? (
                <div className="text-center py-10 text-slate-400 bg-slate-900/40 rounded-2xl border border-white/5 text-xs">
                  Không có đơn hàng nào trong mục lọc này.
                </div>
              ) : (
              filteredOrders.map((o) => {
                const statusMeta = ORDER_STATUS_META[o.order_status] || ORDER_STATUS_META.pending;
                const { latestPay, isPaid, isAwaitingApproval, isPaymentRejected } = classifyOrder(o);
                const canPay = !isPaid && o.order_status !== 'cancelled';
                const canCancel = ['pending', 'processing'].includes(o.order_status);
                const canConfirm =
                  ['shipping', 'processing'].includes(o.order_status) ||
                  (o.order_status === 'pending' && isPaid);
                const trackingCode = o.delivery?.tracking_number;

                return (
                  <div
                    key={o.id}
                    className={`p-4 bg-slate-900/70 rounded-2xl border transition-all flex flex-col lg:flex-row justify-between gap-4 ${
                      isAwaitingApproval ? 'border-amber-500/45' : 'border-white/10 hover:border-pink-500/30'
                    }`}
                  >
                    <div className="space-y-3 flex-1 min-w-0">
                      {/* Header row */}
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-extrabold text-white font-mono">
                          {o.order_number || `ORD-#${o.id}`}
                        </span>
                        <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${statusMeta.cls}`}>
                          {statusMeta.label}
                        </span>
                        <span
                          data-testid={isAwaitingApproval ? 'order-awaiting-approval-badge' : undefined}
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold inline-flex items-center gap-1 ${
                            isPaid
                              ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                              : isAwaitingApproval
                              ? 'bg-amber-500/20 text-amber-300 border border-amber-400/40'
                              : isPaymentRejected
                              ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                              : 'bg-orange-500/15 text-orange-300 border border-orange-500/30'
                          }`}
                        >
                          {isAwaitingApproval && <Clock className="w-3 h-3" />}
                          {isPaid
                            ? 'Đã thanh toán'
                            : isAwaitingApproval
                            ? 'Chờ Thủ thư duyệt thanh toán'
                            : isPaymentRejected
                            ? 'Thanh toán bị từ chối — Chuyển lại'
                            : 'Chưa chuyển khoản'}
                        </span>
                        <span className="text-[11px] text-slate-400 ml-auto">
                          {o.created_at ? new Date(o.created_at).toLocaleString('vi-VN') : ''}
                        </span>
                      </div>

                      {/* Awaiting Approval Info Box + Continue Transfer Guide */}
                      {isAwaitingApproval && (
                        <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-[11px] text-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div className="space-y-0.5">
                            <div className="font-bold flex items-center gap-1.5 flex-wrap">
                              <Clock className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                              <span>Đang chờ Thủ thư đối soát chuyển khoản</span>
                              {latestPay?.transaction_code && (
                                <span className="font-mono px-1.5 py-0.5 rounded bg-slate-900/70 text-amber-300 border border-amber-500/30">
                                  {latestPay.transaction_code}
                                </span>
                              )}
                            </div>
                            <div className="text-slate-300">
                              Chưa kịp chuyển tiền trước khi bấm xác nhận? Bấm <strong>Tiếp Tục Chuyển / Xem QR</strong> để quét lại đúng mã VietQR này.
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Order items */}
                      <div className="space-y-1.5">
                        {(o.items || []).map((item) => (
                          <div
                            key={item.id}
                            className="flex items-center gap-3 bg-slate-800/70 px-3 py-2 rounded-xl border border-white/5"
                          >
                            {item.book?.cover_image && (
                              <img
                                src={item.book.cover_image}
                                alt={item.book.title}
                                className="w-9 h-12 object-cover rounded-md border border-white/10 shrink-0"
                              />
                            )}
                            <div className="flex-1 min-w-0">
                              <div className="text-xs font-bold text-slate-100 truncate">
                                {item.book?.title || `Sách #${item.book_id}`}
                              </div>
                              <div className="text-[11px] text-slate-400">
                                SL: <strong className="text-slate-200">{item.quantity}</strong> × {formatVnd(item.unit_price)}
                              </div>
                            </div>
                            <div className="text-xs font-extrabold text-pink-300 shrink-0">
                              {formatVnd(item.subtotal)}
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Shipping & Pricing footer */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs bg-slate-950/60 p-3 rounded-xl border border-white/5">
                        <div className="space-y-1">
                          <div className="text-slate-400 flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                            <span className="font-semibold text-slate-200">{o.recipient_name}</span>
                            <span>· {o.recipient_phone}</span>
                          </div>
                          <div className="text-[11px] text-slate-400 pl-5 line-clamp-2">{o.shipping_address}</div>
                          {trackingCode && (
                            <div className="pl-5 pt-1 flex items-center gap-2 flex-wrap">
                              <span className="text-[11px] font-mono bg-amber-500/15 text-amber-300 px-2 py-0.5 rounded-md border border-amber-500/30">
                                Mã vận đơn: <strong>{trackingCode}</strong>
                              </span>
                            </div>
                          )}
                        </div>

                        <div className="space-y-1 sm:text-right">
                          <div className="text-slate-400">
                            Phí ship:{' '}
                            <span className="font-semibold text-slate-200">
                              {Number(o.shipping_fee || 0) === 0 ? 'Miễn phí ' : formatVnd(o.shipping_fee)}
                            </span>
                          </div>
                          {Number(o.discount_amount || 0) > 0 && (
                            <div className="text-emerald-400 flex sm:justify-end items-center gap-1">
                              Giảm giá ưu đãi: <strong>-{formatVnd(o.discount_amount)}</strong>
                            </div>
                          )}
                          <div className="text-sm font-black text-white pt-0.5">
                            Tổng cộng: <span className="text-pink-400">{formatVnd(o.total_amount)}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Order Actions Column */}
                    <div className="flex lg:flex-col justify-center gap-2 border-t lg:border-t-0 lg:border-l border-white/10 pt-3 lg:pt-0 lg:pl-4 lg:w-52 shrink-0 flex-wrap">
                      {trackingCode && onTrackDelivery && (
                        <button
                          onClick={() => onTrackDelivery(trackingCode)}
                          className="px-3 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer flex-1 lg:flex-none"
                        >
                          <Truck className="w-3.5 h-3.5" /> Theo Dõi 1 Chạm
                        </button>
                      )}

                      {canPay && (
                        <button
                          data-testid={isAwaitingApproval ? 'continue-transfer-btn' : 'pay-order-now-btn'}
                          onClick={() => onOpenPayment('order', o.id)}
                          className={`px-3 py-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer shadow flex-1 lg:flex-none ${
                            isAwaitingApproval
                              ? 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950'
                              : 'bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-500 hover:to-rose-500 text-white'
                          }`}
                        >
                          <CreditCard className="w-3.5 h-3.5" />
                          {isAwaitingApproval ? 'Tiếp Tục Chuyển / Xem QR' : 'Thanh Toán Ngay'}
                        </button>
                      )}

                      {canConfirm && (
                        <button
                          onClick={() => handleConfirmReceived(o)}
                          disabled={actionLoadingId === `confirm-${o.id}`}
                          className="px-3 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer shadow disabled:opacity-60 flex-1 lg:flex-none"
                        >
                          <CheckCircle className="w-3.5 h-3.5" />
                          {actionLoadingId === `confirm-${o.id}` ? 'Đang xử lý...' : 'Đã Nhận Hàng (+15 LT)'}
                        </button>
                      )}

                      <button
                        onClick={() => setPrintTarget({ data: o, type: 'order' })}
                        className="btn-secondary text-xs justify-center flex-1 lg:flex-none"
                      >
                        <Printer className="w-3.5 h-3.5 text-indigo-400" /> In Hóa Đơn QR
                      </button>

                      {canCancel && (
                        <button
                          onClick={() => handleCancelOrder(o)}
                          disabled={actionLoadingId === `cancel-${o.id}`}
                          className="px-3 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-300 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60 flex-1 lg:flex-none"
                        >
                          <Prohibit className="w-3.5 h-3.5" />
                          {actionLoadingId === `cancel-${o.id}` ? 'Đang hủy...' : 'Hủy Đơn'}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
              )}
            </div>
            );
          })()
        ) : activeTab === 'reservations' ? (
          /* RESERVATIONS TAB */
          reservations.length === 0 ? (
            <div className="text-center py-12 text-slate-400 bg-slate-900/40 rounded-2xl border border-white/5">
              Bạn hiện không có cuốn sách nào trong danh sách đặt trước. Khi một cuốn sách hết bản mượn, bạn có thể bấm "Đặt Trước Sách" tại chi tiết sách để vào hàng đợi tự động.
            </div>
          ) : (
            <div className="space-y-4">
              {reservations.map((r) => (
                <div
                  key={r.id}
                  className="p-4 bg-slate-900/60 rounded-xl border border-white/10 flex flex-col md:flex-row justify-between gap-4"
                >
                  <div className="space-y-2 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-bold text-white">Mã đặt #{r.id}</span>
                      <span
                        className={`badge ${
                          r.status === 'notified'
                            ? 'badge-warning'
                            : r.status === 'pending'
                            ? 'badge-borrow'
                            : r.status === 'fulfilled'
                            ? 'badge-success'
                            : 'badge-secondary'
                        }`}
                      >
                        {r.status === 'notified'
                          ? 'SÁCH ĐÃ VỀ - ĐANG GIỮ 48H'
                          : r.status === 'pending'
                          ? 'ĐANG XẾP HÀNG CHỜ'
                          : r.status === 'fulfilled'
                          ? 'ĐÃ NHẬN SÁCH'
                          : 'ĐÃ HUỶ'}
                      </span>
                      {r.status === 'pending' && (
                        <span className="px-2 py-0.5 bg-amber-500/20 text-amber-300 text-xs font-bold rounded-lg border border-amber-500/30">
                          Vị trí hàng đợi: #{r.priority_number}
                        </span>
                      )}
                    </div>

                    <div className="flex items-start gap-3 pt-1">
                      {r.book?.cover_image && (
                        <img
                          src={r.book.cover_image}
                          alt={r.book.title}
                          className="w-12 h-16 object-cover rounded-lg border border-white/10 shrink-0"
                        />
                      )}
                      <div>
                        <h4 className="text-sm font-bold text-teal-300">{r.book?.title}</h4>
                        <p className="text-xs text-slate-400">Tác giả: {r.book?.author}</p>
                        <p className="text-xs text-slate-400">Thể loại: {r.book?.category?.name || 'N/A'}</p>
                      </div>
                    </div>

                    {r.status === 'notified' && (
                      <div className="p-2.5 bg-amber-500/20 border border-amber-500/30 rounded-lg text-xs text-amber-200">
                        <strong>Lưu ý:</strong> Sách đã có sẵn tại thư viện và được giữ cho bạn đến{' '}
                        <span className="font-bold text-white">
                          {r.expires_at ? new Date(r.expires_at).toLocaleString('vi-VN') : 'trong 48 giờ'}
                        </span>
                        . Vui lòng đến quầy hoàn tất thủ tục mượn sách!
                      </div>
                    )}
                  </div>

                  <div className="flex md:flex-col justify-end items-end gap-2 shrink-0">
                    <div className="text-[11px] text-slate-400">
                      Ngày đặt: {new Date(r.created_at).toLocaleDateString('vi-VN')}
                    </div>
                    {['pending', 'notified'].includes(r.status) && (
                      <button
                        onClick={() => handleCancelReservation(r.id)}
                        className="btn-secondary py-1.5 px-3 text-xs text-red-400 hover:text-red-300 border-red-500/20 hover:bg-red-500/10 flex items-center gap-1"
                      >
                        <Trash className="w-3.5 h-3.5" /> Huỷ Đặt Trước
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )
        ) : (
          /* WEB NOTIFICATIONS / INBOX TAB */
          emails.length === 0 ? (
            <div className="text-center py-12 text-slate-400 bg-slate-900/40 rounded-2xl border border-white/5">
              Chưa có thông báo nào từ thư viện. Các thông báo sách mới, nhắc hạn trả và trạng thái đơn sẽ hiển thị tại đây.
            </div>
          ) : (
            <div className="space-y-3">
              {emails.map((e) => (
                <div key={e.id} className="p-4 bg-slate-900/60 rounded-xl border border-white/10 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-white text-sm flex items-center gap-2">
                      <Bell className="w-4 h-4 text-indigo-400 shrink-0" /> {e.subject}
                    </span>
                    <span className="text-[10px] text-slate-400 shrink-0">{new Date(e.created_at).toLocaleString('vi-VN')}</span>
                  </div>
                  {e.content && e.content.trim().startsWith('<') ? (
                    <div
                      className="rounded-xl bg-white p-2.5 overflow-x-auto max-h-[380px] overflow-y-auto border border-white/10"
                      dangerouslySetInnerHTML={{ __html: e.content }}
                    />
                  ) : (
                    <pre className="text-xs text-slate-300 font-sans whitespace-pre-wrap bg-slate-950/60 p-3 rounded-lg border border-white/5">
                      {e.content}
                    </pre>
                  )}
                </div>
              ))}
            </div>
          )
        )}

        {/* Printable Receipt Modal */}
        <PrintReceiptModal
          isOpen={!!printTarget}
          onClose={() => setPrintTarget(null)}
          data={printTarget?.data}
          type={printTarget?.type || 'ticket'}
        />
      </div>
    </div>
  );
}

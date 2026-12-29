'use client';
import React, { useState, useEffect } from 'react';
import {
  X,
  Bell,
  PaperPlaneTilt,
  BookOpenText,
  Check,
  Eye,
  WarningCircle,
  CheckCircle,
  SpinnerGap,
  ArrowsClockwise,
  Users,
  User,
  MagnifyingGlass,
} from '@phosphor-icons/react';
import api from '../api';

export default function BookBroadcastEmailModal({
  isOpen,
  onClose,
  preselectedBookId = null,
  onBroadcastSuccess,
}) {
  const [activeTab, setActiveTab] = useState('compose'); // 'compose' | 'preview'

  // Data states
  const [allBooks, setAllBooks] = useState([]);
  const [selectedBookIds, setSelectedBookIds] = useState([]);
  const [bookSearch, setBookSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [categories, setCategories] = useState([]);

  // Readers
  const [readers, setReaders] = useState([]);
  const [targetType, setTargetType] = useState('all_readers'); // 'all_readers' | 'active_borrowers' | 'single_reader'
  const [selectedReaderId, setSelectedReaderId] = useState('');

  // Web Notification form
  const [subject, setSubject] = useState(
    '[Sách Mới] Khám Phá Những Tựa Truyện Mới Nhất Vừa Cập Bến Thư Viện!'
  );
  const [greetingMessage, setGreetingMessage] = useState(
    'Ban Quản Trị & Thủ Thư xin giới thiệu đến bạn những tựa sách mới chọn lọc vừa cập bến kho truyện tuần này. Bấm vào từng sách để đọc thử 20 trang đầu hoặc mượn ngay trên web!'
  );

  // Preview state
  const [previewHtml, setPreviewHtml] = useState('');
  const [loadingPreview, setLoadingPreview] = useState(false);

  // Sending state
  const [sending, setSending] = useState(false);
  const [statusMsg, setStatusMsg] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);

  useEffect(() => {
    if (isOpen) {
      setActiveTab('compose');
      fetchBooksAndData();
      setStatusMsg(null);
      setErrorMsg(null);
    }
  }, [isOpen]);

  // Handle preselected book ID if opened from AddBookModal or a book row
  useEffect(() => {
    if (preselectedBookId && allBooks.length > 0) {
      if (!selectedBookIds.includes(preselectedBookId)) {
        setSelectedBookIds([preselectedBookId]);
      }
    }
  }, [preselectedBookId, allBooks]);

  const fetchBooksAndData = async () => {
    try {
      const [resB, resC, resU] = await Promise.all([
        api.get('/books?per_page=100'),
        api.get('/categories'),
        api.get('/admin/users?role=reader'),
      ]);

      const booksData = resB.data?.data || resB.data || [];
      setAllBooks(Array.isArray(booksData) ? booksData : []);

      const catsData = resC.data?.categories || [];
      setCategories(Array.isArray(catsData) ? catsData : Object.values(catsData));

      setReaders(resU.data?.users || []);

      if (!preselectedBookId && booksData.length > 0) {
        setSelectedBookIds(booksData.slice(0, 4).map((b) => b.id));
      }
    } catch (err) {
      console.error('Fetch broadcast data error:', err);
    }
  };

  const handleToggleSelectBook = (bookId) => {
    if (selectedBookIds.includes(bookId)) {
      setSelectedBookIds(selectedBookIds.filter((id) => id !== bookId));
    } else {
      setSelectedBookIds([...selectedBookIds, bookId]);
    }
  };

  const handleSelectNewest4 = () => {
    setSelectedBookIds(allBooks.slice(0, 4).map((b) => b.id));
  };

  const handleFetchPreview = async () => {
    setLoadingPreview(true);
    setActiveTab('preview');
    try {
      const res = await api.get('/admin/books/broadcast-email', {
        params: {
          book_ids: selectedBookIds.join(','),
          greeting: greetingMessage,
        },
      });
      setPreviewHtml(res.data?.html || '');
    } catch (err) {
      console.error(err);
      setPreviewHtml('<p style="color:red;padding:20px;">Không thể tải bản xem trước thông báo.</p>');
    } finally {
      setLoadingPreview(false);
    }
  };

  const handleSendBroadcast = async () => {
    if (selectedBookIds.length === 0) {
      setErrorMsg('Vui lòng chọn ít nhất 1 cuốn sách để giới thiệu!');
      return;
    }

    if (targetType === 'single_reader' && !selectedReaderId) {
      setErrorMsg('Vui lòng chọn độc giả nhận thông báo!');
      return;
    }

    setSending(true);
    setErrorMsg(null);
    setStatusMsg(null);

    try {
      const res = await api.post('/admin/books/broadcast-email', {
        book_ids: selectedBookIds,
        target_type: targetType,
        reader_id: targetType === 'single_reader' ? selectedReaderId : null,
        subject,
        greeting_message: greetingMessage,
        app_url: typeof window !== 'undefined' ? window.location.origin : '/',
      });

      setStatusMsg(res.data.message || 'Đã gửi thông báo giới thiệu sách trên web thành công!');
      if (onBroadcastSuccess) {
        onBroadcastSuccess(res.data);
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Có lỗi xảy ra khi gửi thông báo!');
    } finally {
      setSending(false);
    }
  };

  if (!isOpen) return null;

  const filteredBooks = allBooks.filter((b) => {
    if (selectedCategory !== 'all' && b.category_id !== Number(selectedCategory)) {
      return false;
    }
    if (bookSearch.trim()) {
      const q = bookSearch.toLowerCase();
      const matchTitle = (b.title || '').toLowerCase().includes(q);
      const matchAuthor = (b.author || '').toLowerCase().includes(q);
      const matchCategory = (b.category?.name || '').toLowerCase().includes(q);
      return matchTitle || matchAuthor || matchCategory;
    }
    return true;
  });

  return (
    <div
      role="dialog"
      aria-modal="true"
      data-testid="book-broadcast-modal"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
      className="modal-overlay p-3 sm:p-5 z-50 overflow-y-auto"
    >
      <div className="glass-panel w-full max-w-4xl p-5 sm:p-7 relative max-h-[92vh] flex flex-col my-auto bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl border border-stone-200">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 p-2 rounded-full hover:bg-stone-100 transition-colors z-10 cursor-pointer"
          title="Đóng cửa sổ"
          aria-label="Đóng cửa sổ"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3.5 mb-5 pb-4 border-b border-stone-100">
          <div className="p-3 bg-gradient-to-tr from-blue-600 via-indigo-600 to-violet-600 text-white rounded-2xl shadow-md">
            <Bell weight="fill" className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                Gửi Thông Báo Giới Thiệu Sách
              </h2>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-100 text-amber-800 border border-amber-200">
                Thủ thư & Quản trị
              </span>
            </div>
            <p className="text-xs text-slate-500 font-medium mt-0.5">
              Phát thông báo sách mới trực tiếp tới biểu tượng Chuông Thông Báo của độc giả ngay trên web
            </p>
          </div>
        </div>

        {/* Status Alerts */}
        {statusMsg && (
          <div className="mb-4 p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold rounded-2xl flex items-center justify-between animate-in fade-in">
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{statusMsg}</span>
            </div>
            <button
              onClick={() => setStatusMsg(null)}
              className="text-emerald-700 hover:text-emerald-900 text-xs underline cursor-pointer"
            >
              Đóng
            </button>
          </div>
        )}

        {errorMsg && (
          <div className="mb-4 p-3.5 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold rounded-2xl flex items-center justify-between animate-in fade-in">
            <div className="flex items-center gap-2">
              <WarningCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{errorMsg}</span>
            </div>
            <button
              onClick={() => setErrorMsg(null)}
              className="text-rose-700 hover:text-rose-900 text-xs underline cursor-pointer"
            >
              Đóng
            </button>
          </div>
        )}

        {/* Tab Navigation */}
        <div className="flex items-center justify-between gap-2 flex-wrap border-b border-stone-200 mb-4 pb-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('compose')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'compose'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-stone-100'
              }`}
            >
              <BookOpenText className="w-3.5 h-3.5" /> Soạn Thông Báo & Chọn Sách
            </button>

            <button
              type="button"
              onClick={handleFetchPreview}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'preview'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-stone-100'
              }`}
            >
              <Eye className="w-3.5 h-3.5" /> Xem Trước ({selectedBookIds.length} sách)
            </button>
          </div>

          <div className="hidden sm:flex items-center gap-1.5 text-[11px] font-semibold">
            <span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full flex items-center gap-1">
              <Bell weight="fill" className="w-3 h-3 text-emerald-600" />
              Gửi tức thì qua <strong className="font-bold">Thông báo trên Web</strong>
            </span>
          </div>
        </div>

        {/* Tab 1: Compose & Select Books */}
        {activeTab === 'compose' && (
          <div className="flex-1 overflow-y-auto pr-1 space-y-5 text-xs">
            {/* Step 1: Book Selection Showcase */}
            <div className="space-y-2.5 bg-stone-50/70 p-4 rounded-2xl border border-stone-200">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center text-[10px]">
                    1
                  </span>
                  <label className="font-bold text-slate-800 text-sm">
                    Chọn Các Đầu Sách Giới Thiệu ({selectedBookIds.length} đã chọn):
                  </label>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleSelectNewest4}
                    className="px-2.5 py-1 bg-white hover:bg-blue-50 text-blue-700 border border-blue-200 rounded-lg font-bold text-[11px] transition-colors cursor-pointer shadow-2xs"
                  >
                    Chọn 4 sách mới nhất
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedBookIds(allBooks.map((b) => b.id))}
                    className="px-2.5 py-1 bg-white hover:bg-stone-100 text-slate-700 border border-stone-200 rounded-lg font-bold text-[11px] transition-colors cursor-pointer"
                  >
                    Chọn tất cả
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedBookIds([])}
                    className="px-2.5 py-1 bg-white hover:bg-rose-50 text-rose-600 border border-stone-200 rounded-lg font-bold text-[11px] transition-colors cursor-pointer"
                  >
                    Bỏ chọn
                  </button>
                </div>
              </div>

              {/* Filters for books list */}
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative flex-1 min-w-[200px]">
                  <MagnifyingGlass className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Tìm nhanh sách theo tên, tác giả..."
                    value={bookSearch}
                    onChange={(e) => setBookSearch(e.target.value)}
                    className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-stone-200 bg-white text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="px-3 py-1.5 rounded-xl border border-stone-200 bg-white text-xs font-semibold text-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 cursor-pointer"
                >
                  <option value="all">Tất cả thể loại ({allBooks.length})</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Book Selection Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 max-h-56 overflow-y-auto p-1">
                {filteredBooks.map((b) => {
                  const isChecked = selectedBookIds.includes(b.id);
                  return (
                    <div
                      key={b.id}
                      onClick={() => handleToggleSelectBook(b.id)}
                      className={`p-2 rounded-xl border transition-all cursor-pointer flex gap-2 items-center relative group ${
                        isChecked
                          ? 'bg-blue-50/90 border-blue-500 ring-2 ring-blue-500/20 shadow-xs'
                          : 'bg-white border-stone-200 hover:border-blue-300 hover:bg-stone-50'
                      }`}
                    >
                      <div className="w-10 h-14 bg-stone-100 rounded-md overflow-hidden shrink-0 border border-stone-200">
                        <img
                          src={b.cover_image}
                          alt={b.title}
                          className="w-full h-full object-contain"
                          onError={(e) => {
                            e.target.src =
                              'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&w=600&q=80';
                          }}
                        />
                      </div>
                      <div className="flex-1 min-w-0 pr-4">
                        <h4 className="font-bold text-[11px] text-slate-900 truncate" title={b.title}>
                          {b.title}
                        </h4>
                        <p className="text-[10px] text-slate-500 truncate">{b.author || 'Tác giả'}</p>
                        <div className="text-[10px] font-extrabold text-rose-600">
                          {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(
                            b.sale_price || 0
                          )}
                        </div>
                      </div>

                      {/* Check indicator */}
                      <div
                        className={`absolute top-2 right-2 w-4 h-4 rounded-full flex items-center justify-center border transition-all ${
                          isChecked ? 'bg-blue-600 border-blue-600 text-white' : 'border-stone-300 bg-white'
                        }`}
                      >
                        {isChecked && <Check className="w-2.5 h-2.5" />}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Target Audience */}
            <div className="space-y-2.5 bg-stone-50/70 p-4 rounded-2xl border border-stone-200">
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center text-[10px]">
                  2
                </span>
                <label className="font-bold text-slate-800 text-sm">
                  Đối Tượng Nhận Thông Báo Trên Web:
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {[
                  { id: 'all_readers', label: 'Tất Cả Độc Giả', desc: `${readers.length} tài khoản trên web`, icon: Users },
                  { id: 'active_borrowers', label: 'Đang Mượn Sách', desc: 'Độc giả đang có phiếu mượn', icon: BookOpenText },
                  { id: 'single_reader', label: '1 Độc Giả Cụ Thể', desc: 'Chọn tài khoản cụ thể', icon: User },
                ].map((tgt) => {
                  const IconC = tgt.icon;
                  const isSel = targetType === tgt.id;
                  return (
                    <button
                      key={tgt.id}
                      type="button"
                      onClick={() => setTargetType(tgt.id)}
                      className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                        isSel
                          ? 'bg-blue-50 border-blue-600 ring-2 ring-blue-500/20'
                          : 'bg-white border-stone-200 hover:bg-stone-50'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <IconC className={`w-3.5 h-3.5 ${isSel ? 'text-blue-600' : 'text-slate-500'}`} />
                        {isSel && <Check className="w-3 h-3 text-blue-600" />}
                      </div>
                      <div className={`font-bold text-xs ${isSel ? 'text-blue-900' : 'text-slate-800'}`}>
                        {tgt.label}
                      </div>
                      <div className="text-[10px] text-slate-400 mt-0.5">{tgt.desc}</div>
                    </button>
                  );
                })}
              </div>

              {/* Specific reader dropdown */}
              {targetType === 'single_reader' && (
                <div className="pt-2">
                  <select
                    value={selectedReaderId}
                    onChange={(e) => setSelectedReaderId(e.target.value)}
                    className="w-full p-2 rounded-xl border border-stone-300 bg-white text-xs font-medium text-slate-800"
                  >
                    <option value="">-- Chọn độc giả nhận thông báo ({readers.length}) --</option>
                    {readers.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name} ({r.email})
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {/* Step 3: Notification Subject & Message */}
            <div className="space-y-3 bg-stone-50/70 p-4 rounded-2xl border border-stone-200">
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center text-[10px]">
                  3
                </span>
                <label className="font-bold text-slate-800 text-sm">
                  Tiêu Đề & Lời Nhắn Giới Thiệu Sách:
                </label>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Tiêu đề thông báo <span className="text-rose-500">*</span>:
                </label>
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Ví dụ: [Sách Mới] Những bộ truyện hot nhất vừa cập bến tuần này..."
                  className="w-full p-2.5 rounded-xl border border-stone-300 bg-white text-xs font-semibold text-slate-800"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Lời nhắn từ Thủ thư / Ban quản trị:
                </label>
                <textarea
                  rows="3"
                  value={greetingMessage}
                  onChange={(e) => setGreetingMessage(e.target.value)}
                  placeholder="Nhập lời nhắn giới thiệu sách gửi tới độc giả..."
                  className="w-full p-2.5 rounded-xl border border-stone-300 bg-white text-xs text-slate-800 leading-relaxed font-normal"
                />
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Live Web Notification Preview */}
        {activeTab === 'preview' && (
          <div className="flex-1 overflow-hidden flex flex-col space-y-3">
            <div className="flex items-center justify-between text-xs bg-slate-50 p-2.5 rounded-xl border border-stone-200">
              <span className="font-bold text-slate-700 flex items-center gap-1.5">
                <Eye className="w-4 h-4 text-blue-600" /> Bản xem trước thông báo hiển thị trong Chuông Thông Báo trên web:
              </span>
              <button
                type="button"
                onClick={handleFetchPreview}
                className="px-2.5 py-1 bg-white hover:bg-stone-100 border border-stone-200 rounded-lg font-bold text-slate-700 flex items-center gap-1 cursor-pointer"
              >
                <ArrowsClockwise className={`w-3 h-3 ${loadingPreview ? 'animate-spin' : ''}`} /> Tải lại xem trước
              </button>
            </div>

            <div className="flex-1 bg-stone-100 rounded-2xl overflow-y-auto border border-stone-200 p-3 sm:p-4 max-h-[55vh]">
              {loadingPreview ? (
                <div className="flex items-center justify-center gap-2 text-slate-500 text-xs font-bold py-12">
                  <SpinnerGap className="w-5 h-5 animate-spin text-blue-600" /> Đang kết xuất bản xem trước...
                </div>
              ) : (
                <div
                  className="w-full"
                  dangerouslySetInnerHTML={{ __html: previewHtml }}
                />
              )}
            </div>
          </div>
        )}

        {/* Modal Footer Controls */}
        <div className="pt-4 mt-2 border-t border-stone-200 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-slate-500">
            {activeTab === 'compose' ? (
              <span>
                Sẵn sàng phát thông báo <strong className="text-slate-800">{selectedBookIds.length} cuốn sách</strong> trên web.
              </span>
            ) : (
              <button
                type="button"
                onClick={() => setActiveTab('compose')}
                className="text-blue-600 font-bold hover:underline cursor-pointer flex items-center gap-1"
              >
                &larr; Quay lại chọn sách & người nhận
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-stone-100 hover:bg-stone-200 text-slate-700 font-bold rounded-xl text-xs transition-colors cursor-pointer"
            >
              Hủy Bỏ
            </button>

            {activeTab === 'compose' && (
              <button
                type="button"
                onClick={handleFetchPreview}
                className="px-4 py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold rounded-xl text-xs border border-blue-200 transition-colors cursor-pointer flex items-center gap-1.5"
              >
                <Eye className="w-3.5 h-3.5" /> Xem Trước
              </button>
            )}

            <button
              type="button"
              data-testid="send-web-broadcast-btn"
              onClick={handleSendBroadcast}
              disabled={sending || selectedBookIds.length === 0}
              className="px-6 py-2.5 bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 hover:opacity-95 text-white font-extrabold rounded-xl shadow-md text-xs transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {sending ? (
                <>
                  <SpinnerGap className="w-4 h-4 animate-spin" /> Đang Gửi Thông Báo...
                </>
              ) : (
                <>
                  <PaperPlaneTilt className="w-4 h-4" /> Gửi Thông Báo Trên Web
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

'use client';
import React, { useState, useEffect } from 'react';
import { X, EnvelopeSimple, PaperPlaneTilt, BookOpenText, Check, Eye, GearSix, WarningCircle, CheckCircle, SpinnerGap, ArrowsClockwise, Users, User, ArrowSquareOut, Key, ShieldCheck, Funnel, MagnifyingGlass, CaretRight } from '@phosphor-icons/react';
import api from '../api';

export default function BookBroadcastEmailModal({ isOpen, onClose, preselectedBookId = null, onBroadcastSuccess }) {
  const [activeTab, setActiveTab] = useState('compose'); // 'compose' | 'preview' | 'config'
  
  // Data states
  const [allBooks, setAllBooks] = useState([]);
  const [selectedBookIds, setSelectedBookIds] = useState([]);
  const [bookSearch, setBookSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [categories, setCategories] = useState([]);
  
  // Readers
  const [readers, setReaders] = useState([]);
  const [targetType, setTargetType] = useState('all_readers'); // 'all_readers' | 'active_borrowers' | 'single_reader' | 'custom_emails'
  const [selectedReaderId, setSelectedReaderId] = useState('');
  const [customEmails, setCustomEmails] = useState('');

  // Email form
  const [subject, setSubject] = useState('[Thư Viện Online] Khám Phá Những Cuốn Sách Mới Nhất Vừa Cập Bến!');
  const [greetingMessage, setGreetingMessage] = useState(
    'Ban Quản Trị & Thủ Thư xin trân trọng giới thiệu đến bạn những tác phẩm sách mới chọn lọc vừa được nhập kho tuần này. Các ấn phẩm đã sẵn sàng trên kệ để bạn mượn đọc trực tuyến hoặc nhận tại quầy.'
  );

  // Gmail SMTP config state
  const [gmailConfig, setGmailConfig] = useState({
    gmail_user: '',
    gmail_app_password: '',
    gmail_sender_name: 'Thư Viện Online 4.0 - Tri Thức Số',
    is_configured: false,
    has_password: false,
  });
  const [testingGmail, setTestingGmail] = useState(false);
  const [testResult, setTestResult] = useState(null);
  const [savingConfig, setSavingConfig] = useState(false);

  // Preview state
  const [previewHtml, setPreviewHtml] = useState('');
  const [loadingPreview, setLoadingPreview] = useState(false);

  // Sending state
  const [sending, setSending] = useState(false);
  const [statusMsg, setStatusMsg] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);

  useEffect(() => {
    if (isOpen) {
      fetchBooksAndData();
      fetchGmailConfig();
      setStatusMsg(null);
      setErrorMsg(null);
    }
  }, [isOpen]);

  // Handle preselected book ID if opened from AddBookModal or a book card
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

      // Default select 4 newest books if no preselected
      if (!preselectedBookId && booksData.length > 0) {
        setSelectedBookIds(booksData.slice(0, 4).map(b => b.id));
      }
    } catch (err) {
      console.error('Fetch broadcast data error:', err);
    }
  };

  const fetchGmailConfig = async () => {
    try {
      const res = await api.get('/admin/gmail-config');
      setGmailConfig(prev => ({
        ...prev,
        ...res.data,
      }));
    } catch (err) {
      console.error('Fetch gmail config error:', err);
    }
  };

  const handleSaveGmailConfig = async (e) => {
    if (e) e.preventDefault();
    setSavingConfig(true);
    setTestResult(null);
    try {
      const res = await api.post('/admin/gmail-config', gmailConfig);
      setGmailConfig(prev => ({
        ...prev,
        ...res.data.config,
        has_password: Boolean(gmailConfig.gmail_app_password),
      }));
      setTestResult({
        success: true,
        message: 'Đã lưu cấu hình Gmail SMTP thành công!',
      });
    } catch (err) {
      setTestResult({
        success: false,
        message: err.response?.data?.message || 'Lỗi khi lưu cấu hình Gmail.',
      });
    } finally {
      setSavingConfig(false);
    }
  };

  const handleTestGmailConnection = async () => {
    setTestingGmail(true);
    setTestResult(null);
    try {
      const res = await api.post('/admin/gmail-config/test', {
        gmail_user: gmailConfig.gmail_user,
        gmail_app_password: gmailConfig.gmail_app_password,
      });
      setTestResult({
        success: true,
        message: res.data.message || 'Kết nối Gmail SMTP thành công!',
      });
    } catch (err) {
      setTestResult({
        success: false,
        message: err.response?.data?.message || 'Kết nối Gmail thất bại. Vui lòng kiểm tra lại tài khoản và Mật khẩu ứng dụng.',
      });
    } finally {
      setTestingGmail(false);
    }
  };

  const handleToggleSelectBook = (bookId) => {
    if (selectedBookIds.includes(bookId)) {
      setSelectedBookIds(selectedBookIds.filter(id => id !== bookId));
    } else {
      setSelectedBookIds([...selectedBookIds, bookId]);
    }
  };

  const handleSelectNewest4 = () => {
    setSelectedBookIds(allBooks.slice(0, 4).map(b => b.id));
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
      setPreviewHtml('<p style="color:red;padding:20px;">Không thể tải bản xem trước email.</p>');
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
      setErrorMsg('Vui lòng chọn độc giả nhận tin!');
      return;
    }

    if (targetType === 'custom_emails' && !customEmails.trim()) {
      setErrorMsg('Vui lòng nhập ít nhất 1 địa chỉ email nhận thư!');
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
        custom_emails: customEmails,
        subject,
        greeting_message: greetingMessage,
      });

      setStatusMsg(res.data.message || 'Đã gửi email giới thiệu sách thành công!');
      if (onBroadcastSuccess) {
        onBroadcastSuccess(res.data);
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Có lỗi xảy ra khi gửi email!');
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
    <div role="dialog" aria-modal="true" onClick={(e) => { if (e.target === e.currentTarget) onClose?.(); }} className="modal-overlay p-3 sm:p-5 z-50 overflow-y-auto">
      <div className="glass-panel w-full max-w-4xl p-5 sm:p-7 relative max-h-[92vh] flex flex-col my-auto bg-white/98 backdrop-blur-xl rounded-3xl shadow-2xl border border-stone-200">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 p-2 rounded-full hover:bg-stone-100 transition-colors z-10 cursor-pointer"
          title="Đóng cửa sổ"
         aria-label="Đóng cửa sổ">
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3.5 mb-5 pb-4 border-b border-stone-100">
          <div className="p-3 bg-gradient-to-tr from-amber-500 via-rose-500 to-indigo-600 text-white rounded-2xl shadow-md">
            <EnvelopeSimple className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                Giới Thiệu Sách Mới Qua Gmail
              </h2>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-100 text-amber-800 border border-amber-200">
                Thủ thư & Quản trị
              </span>
            </div>
            <p className="text-xs text-slate-500 font-medium mt-0.5">
              Gửi newsletter giới thiệu sách mới, sách bán chạy tới độc giả qua tài khoản Gmail với thiết kế biên tập trang trọng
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
            <button onClick={() => setStatusMsg(null)} className="text-emerald-700 hover:text-emerald-900 text-xs underline cursor-pointer">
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
            <button onClick={() => setErrorMsg(null)} className="text-rose-700 hover:text-rose-900 text-xs underline cursor-pointer">
              Đóng
            </button>
          </div>
        )}

        {/* Tab Navigation */}
        <div className="flex items-center justify-between border-b border-stone-200 mb-4 pb-1">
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
              <BookOpenText className="w-3.5 h-3.5" /> Soạn Thư & Chọn Sách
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
              <Eye className="w-3.5 h-3.5" /> Xem Trước Email ({selectedBookIds.length} sách)
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('config')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'config'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-stone-100'
              }`}
            >
              <GearSix className="w-3.5 h-3.5" /> Cài Đặt Gmail SMTP
            </button>
          </div>

          {/* Quick SMTP Status Pill */}
          <div className="hidden sm:flex items-center gap-1.5 text-[11px] font-semibold">
            {gmailConfig.is_configured ? (
              <span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full flex items-center gap-1">
                <Check className="w-3 h-3 text-emerald-600" /> Gmail SMTP: <strong className="font-bold">{gmailConfig.gmail_user}</strong>
              </span>
            ) : (
              <button
                type="button"
                onClick={() => setActiveTab('config')}
                className="px-2.5 py-1 bg-amber-50 text-amber-800 border border-amber-200 rounded-full flex items-center gap-1 hover:bg-amber-100 transition-colors cursor-pointer"
              >
                <Key className="w-3 h-3 text-amber-600" /> Chưa cấu hình App Password Gmail &rarr;
              </button>
            )}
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
                    onClick={() => setSelectedBookIds(allBooks.map(b => b.id))}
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
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              {/* Horizontal Scrollable Book Selection Cards */}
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
                            e.target.src = 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&w=600&q=80';
                          }}
                        />
                      </div>
                      <div className="flex-1 min-w-0 pr-4">
                        <h4 className="font-bold text-[11px] text-slate-900 truncate" title={b.title}>
                          {b.title}
                        </h4>
                        <p className="text-[10px] text-slate-500 truncate">
                          {b.author || 'Tác giả'}
                        </p>
                        <div className="text-[10px] font-extrabold text-rose-600">
                          {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(b.sale_price || 0)}
                        </div>
                      </div>

                      {/* Check indicator */}
                      <div className={`absolute top-2 right-2 w-4 h-4 rounded-full flex items-center justify-center border transition-all ${
                        isChecked ? 'bg-blue-600 border-blue-600 text-white' : 'border-stone-300 bg-white'
                      }`}>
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
                  Đối Tượng Nhận Email Giới Thiệu:
                </label>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { id: 'all_readers', label: 'Tất Cả Độc Giả', desc: `${readers.length} tài khoản`, icon: Users },
                  { id: 'active_borrowers', label: 'Đang Mượn Sách', desc: 'Độc giả đang có phiếu', icon: BookOpenText },
                  { id: 'single_reader', label: '1 Độc Giả Cụ Thể', desc: 'Chọn từ danh sách', icon: User },
                  { id: 'custom_emails', label: 'Email Tùy Chọn / Thử', desc: 'Gửi tới email nhập tay', icon: EnvelopeSimple },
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
                    <option value="">-- Chọn độc giả nhận email ({readers.length}) --</option>
                    {readers.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name} ({r.email})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Custom emails input */}
              {targetType === 'custom_emails' && (
                <div className="pt-2 space-y-1">
                  <label className="text-[11px] font-bold text-slate-700">
                    Nhập danh sách email (cách nhau bởi dấu phẩy hoặc dòng mới):
                  </label>
                  <input
                    type="text"
                    placeholder="ví dụ: admin@gmail.com, thuthu@gmail.com, reader1@gmail.com"
                    value={customEmails}
                    onChange={(e) => setCustomEmails(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-stone-300 bg-white text-xs text-slate-800 font-mono"
                  />
                  <p className="text-[10px] text-slate-400">
                    Mẹo: Bạn có thể nhập email cá nhân của bạn để kiểm tra diện mạo email thực tế trong Gmail trước khi gửi diện rộng.
                  </p>
                </div>
              )}
            </div>

            {/* Step 3: Email Subject & Custom Greeting Message */}
            <div className="space-y-3 bg-stone-50/70 p-4 rounded-2xl border border-stone-200">
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center text-[10px]">
                  3
                </span>
                <label className="font-bold text-slate-800 text-sm">
                  Tiêu Đề Thư & Lời Ngỏ Của Thủ Thư:
                </label>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Tiêu đề email (Subject) <span className="text-rose-500">*</span>:
                </label>
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Ví dụ: [Thư Viện] Những cuốn sách mới cực hot tuần này..."
                  className="w-full p-2.5 rounded-xl border border-stone-300 bg-white text-xs font-semibold text-slate-800"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Lời ngỏ mở đầu từ Thủ thư / Ban quản trị:
                </label>
                <textarea
                  rows="3"
                  value={greetingMessage}
                  onChange={(e) => setGreetingMessage(e.target.value)}
                  placeholder="Nhập thông điệp chào đón và giới thiệu sách..."
                  className="w-full p-2.5 rounded-xl border border-stone-300 bg-white text-xs text-slate-800 leading-relaxed font-normal"
                />
              </div>
            </div>

          </div>
        )}

        {/* Tab 2: Live Email HTML Preview */}
        {activeTab === 'preview' && (
          <div className="flex-1 overflow-hidden flex flex-col space-y-3">
            <div className="flex items-center justify-between text-xs bg-slate-50 p-2.5 rounded-xl border border-stone-200">
              <span className="font-bold text-slate-700 flex items-center gap-1.5">
                <Eye className="w-4 h-4 text-blue-600" /> Bản xem trước giao diện Email gửi tới Gmail:
              </span>
              <button
                type="button"
                onClick={handleFetchPreview}
                className="px-2.5 py-1 bg-white hover:bg-stone-100 border border-stone-200 rounded-lg font-bold text-slate-700 flex items-center gap-1 cursor-pointer"
              >
                <ArrowsClockwise className={`w-3 h-3 ${loadingPreview ? 'animate-spin' : ''}`} /> Tải lại xem trước
              </button>
            </div>

            <div className="flex-1 bg-stone-100 rounded-2xl overflow-hidden border border-stone-200 p-2 flex items-center justify-center">
              {loadingPreview ? (
                <div className="flex items-center gap-2 text-slate-500 text-xs font-bold py-12">
                  <SpinnerGap className="w-5 h-5 animate-spin text-blue-600" /> Đang kết xuất giao diện email...
                </div>
              ) : (
                <iframe
                  title="Email Preview"
                  srcDoc={previewHtml}
                  className="w-full h-full min-h-[420px] rounded-xl bg-white border-0 shadow-inner"
                />
              )}
            </div>
          </div>
        )}

        {/* Tab 3: Gmail SMTP Settings & App Password Guide */}
        {activeTab === 'config' && (
          <div className="flex-1 overflow-y-auto pr-1 space-y-4 text-xs">
            <div className="p-4 bg-indigo-50/60 border border-indigo-200 rounded-2xl space-y-2">
              <h3 className="font-bold text-indigo-900 text-sm flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-indigo-600" /> Cấu Hình Máy Chủ Gmail SMTP (Gửi Thư Thực Tế)
              </h3>
              <p className="text-slate-600 text-xs leading-relaxed">
                Để hệ thống có thể chuyển tiếp thư trực tiếp từ tài khoản Gmail của bạn tới hòm thư của độc giả, hãy cung cấp địa chỉ Gmail và <strong>Mật khẩu ứng dụng (Google App Password)</strong> 16 ký tự.
              </p>
            </div>

            {testResult && (
              <div className={`p-3.5 rounded-2xl border text-xs font-semibold flex items-center gap-2 ${
                testResult.success
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-rose-50 border-rose-200 text-rose-800'
              }`}>
                {testResult.success ? <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" /> : <WarningCircle className="w-4 h-4 text-rose-600 shrink-0" />}
                <span>{testResult.message}</span>
              </div>
            )}

            <form onSubmit={handleSaveGmailConfig} className="space-y-3.5 bg-white p-4 rounded-2xl border border-stone-200">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="font-bold text-slate-800 block mb-1">
                    Địa chỉ Gmail người gửi <span className="text-rose-500">*</span>:
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="ví dụ: thuvienonline.edu@gmail.com"
                    value={gmailConfig.gmail_user}
                    onChange={(e) => setGmailConfig({ ...gmailConfig, gmail_user: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-stone-300 bg-stone-50 font-medium text-slate-800 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-800 block mb-1">
                    Tên hiển thị người gửi (Sender Name):
                  </label>
                  <input
                    type="text"
                    placeholder="Thư Viện Online 4.0 - Tri Thức Số"
                    value={gmailConfig.gmail_sender_name}
                    onChange={(e) => setGmailConfig({ ...gmailConfig, gmail_sender_name: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-stone-300 bg-stone-50 font-medium text-slate-800 focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="font-bold text-slate-800">
                    Mật khẩu ứng dụng Gmail (App Password - 16 ký tự) <span className="text-rose-500">*</span>:
                  </label>
                  {gmailConfig.has_password && (
                    <span className="text-[10px] text-emerald-600 font-bold bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                      Đã lưu mật khẩu ứng dụng
                    </span>
                  )}
                </div>
                <input
                  type="password"
                  placeholder="xxxx xxxx xxxx xxxx (16 ký tự không dấu cách)"
                  value={gmailConfig.gmail_app_password}
                  onChange={(e) => setGmailConfig({ ...gmailConfig, gmail_app_password: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-stone-300 bg-stone-50 font-mono text-slate-800 focus:bg-white"
                />
                <p className="text-[10px] text-slate-400 mt-1">
                  Lưu ý: Đây KHÔNG phải là mật khẩu đăng nhập Gmail thông thường, mà là Mật khẩu ứng dụng 16 ký tự do Google cấp riêng cho việc gửi mail tự động.
                </p>
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleTestGmailConnection}
                  disabled={testingGmail || !gmailConfig.gmail_user}
                  className="px-4 py-2 bg-stone-100 hover:bg-stone-200 text-slate-700 font-bold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  {testingGmail ? <SpinnerGap className="w-3.5 h-3.5 animate-spin" /> : <ArrowsClockwise className="w-3.5 h-3.5 text-blue-600" />}
                  Kiểm Tra Kết Nối Gmail
                </button>

                <button
                  type="submit"
                  disabled={savingConfig}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-xs transition-all flex items-center gap-1.5 cursor-pointer ml-auto disabled:opacity-60"
                >
                  {savingConfig ? <SpinnerGap className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                  Lưu Cấu Hình SMTP
                </button>
              </div>
            </form>

            {/* Quick 3-Step Guide */}
            <div className="bg-stone-50 p-4 rounded-2xl border border-stone-200 space-y-2">
              <h4 className="font-bold text-slate-800 text-xs flex items-center gap-1.5">
                 Hướng dẫn tạo Mật khẩu ứng dụng Gmail trong 1 phút:
              </h4>
              <ol className="list-decimal list-inside space-y-1 text-slate-600 text-[11px] leading-relaxed">
                <li>Truy cập trang quản lý Google: <a href="https://myaccount.google.com/security" target="_blank" rel="noreferrer" className="text-blue-600 font-bold underline inline-flex items-center gap-0.5">myaccount.google.com/security <ArrowSquareOut className="w-2.5 h-2.5" /></a></li>
                <li>Bật <strong>Xác minh 2 bước (2-Step Verification)</strong> nếu tài khoản chưa bật.</li>
                <li>Tìm mục <strong>Mật khẩu ứng dụng (App passwords)</strong> &rarr; Đặt tên ứng dụng là "Thư Viện Online" &rarr; Nhấn "Tạo".</li>
                <li>Google sẽ cung cấp mã 16 ký tự dạng <code className="bg-white px-1.5 py-0.5 rounded border border-stone-200 font-mono font-bold text-blue-600">abcd efgh ijkl mnop</code> &rarr; Dán vào ô Mật khẩu ứng dụng ở trên.</li>
              </ol>
            </div>
          </div>
        )}

        {/* Modal Footer Controls */}
        <div className="pt-4 mt-2 border-t border-stone-200 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-slate-500">
            {activeTab === 'compose' ? (
              <span>Sẵn sàng gửi <strong className="text-slate-800">{selectedBookIds.length} cuốn sách</strong> tới độc giả.</span>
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
                <Eye className="w-3.5 h-3.5" /> Xem Trước Thư
              </button>
            )}

            <button
              type="button"
              onClick={handleSendBroadcast}
              disabled={sending || selectedBookIds.length === 0}
              className="px-6 py-2.5 bg-gradient-to-r from-blue-600 via-indigo-600 to-rose-600 hover:opacity-95 text-white font-extrabold rounded-xl shadow-md text-xs transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {sending ? (
                <>
                  <SpinnerGap className="w-4 h-4 animate-spin" /> Đang Gửi Qua Gmail...
                </>
              ) : (
                <>
                  <PaperPlaneTilt className="w-4 h-4" /> Phát Thư Giới Thiệu Ngay
                </>
              )}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}

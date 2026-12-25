'use client';
import React, { useState } from 'react';
import { X, Plus, Trash, UploadSimple, FilmStrip, Image, FloppyDisk, ArrowUp, ArrowDown, SpinnerGap, CheckCircle, WarningCircle, Link, ArrowCounterClockwise } from '@phosphor-icons/react';
import api, { getImageUrl } from '../api';

const EMPTY_SLIDE = {
  title: '',
  highlight: '',
  subtitle: '',
  badge: 'Video / Ảnh Nổi Bật',
  media_type: 'image',
  media_url: '',
  poster_url: '',
  cta_label: 'Khám Phá Ngay',
  cta_url: '',
  book_id: '',
  is_active: true,
};

export default function BannerManagerModal({
  isOpen,
  onClose,
  initialSlides = [],
  initialAutoPlayMs = 5500,
  catalogBooks = [],
  onSaved,
}) {
  const [slides, setSlides] = useState(() =>
    (initialSlides || []).map((s, i) => ({
      ...EMPTY_SLIDE,
      ...s,
      id: s.id || `slide_${Date.now()}_${i}`,
      book_id: s.book_id ? String(s.book_id) : '',
    }))
  );
  const [autoPlayMs, setAutoPlayMs] = useState(initialAutoPlayMs || 5500);
  const [draft, setDraft] = useState({ ...EMPTY_SLIDE });
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  if (!isOpen) return null;

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setFeedback({ type: '', text: '' });
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await api.post('/banner-slides', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setDraft((prev) => ({
        ...prev,
        media_url: res.data.url,
        media_type: res.data.media_type || (file.type?.startsWith('video/') ? 'video' : 'image'),
        badge:
          prev.badge === EMPTY_SLIDE.badge
            ? res.data.media_type === 'video'
              ? 'Video Giới Thiệu'
              : 'Bộ Sưu Tập Nổi Bật'
            : prev.badge,
      }));
      setFeedback({ type: 'success', text: res.data.message || 'Tải tệp media thành công!' });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Không thể tải lên tệp. Hãy kiểm tra định dạng JPG/PNG/WEBP/MP4/WEBM.',
      });
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleAddSlide = () => {
    if (!draft.media_url.trim()) {
      setFeedback({ type: 'error', text: 'Vui lòng tải lên Ảnh/Video hoặc dán đường dẫn URL trước khi thêm!' });
      return;
    }
    if (!draft.title.trim()) {
      setFeedback({ type: 'error', text: 'Vui lòng nhập tiêu đề cho slide!' });
      return;
    }

    const isVideo = draft.media_type === 'video' || /\.(mp4|webm|mov)(\?.*)?$/i.test(draft.media_url);
    const newSlide = {
      ...draft,
      id: `custom_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      media_type: isVideo ? 'video' : 'image',
      media_url: draft.media_url.trim(),
      title: draft.title.trim(),
      book_id: draft.book_id ? Number(draft.book_id) : null,
      is_active: true,
    };

    setSlides((prev) => [newSlide, ...prev]);
    setDraft({ ...EMPTY_SLIDE });
    setFeedback({ type: 'success', text: 'Đã thêm slide vào danh sách — bấm "Lưu Cấu Hình Banner" để áp dụng!' });
  };

  const handleMove = (idx, delta) => {
    const target = idx + delta;
    if (target < 0 || target >= slides.length) return;
    setSlides((prev) => {
      const next = [...prev];
      const [item] = next.splice(idx, 1);
      next.splice(target, 0, item);
      return next;
    });
  };

  const handleDelete = (id) => {
    setSlides((prev) => prev.filter((s) => s.id !== id));
  };

  const handleResetDefaultVideos = async () => {
    setSaving(true);
    setFeedback({ type: '', text: '' });
    try {
      const res = await api.post('/banner-slides', { reset_default: true });
      const next = res.data.slides || [];
      setSlides(next.map((s) => ({ ...EMPTY_SLIDE, ...s, book_id: s.book_id ? String(s.book_id) : '' })));
      if (res.data.auto_play_ms) setAutoPlayMs(res.data.auto_play_ms);
      setFeedback({ type: 'success', text: res.data.message || 'Đã khôi phục 3 slide Video Trailer mặc định!' });
      onSaved?.({ slides: next, auto_play_ms: res.data.auto_play_ms || 7500 });
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Không thể khôi phục video mẫu!' });
    } finally {
      setSaving(false);
    }
  };

  const handleSaveAll = async () => {
    setSaving(true);
    setFeedback({ type: '', text: '' });
    try {
      const payload = {
        slides: slides.map((s) => ({
          ...s,
          book_id: s.book_id ? Number(s.book_id) : null,
        })),
        auto_play_ms: Number(autoPlayMs) || 5500,
      };
      const res = await api.post('/banner-slides', payload);
      setFeedback({ type: 'success', text: res.data.message || 'Đã lưu cấu hình Banner!' });
      onSaved?.({ slides: res.data.slides || payload.slides, auto_play_ms: res.data.auto_play_ms || payload.auto_play_ms });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Lỗi lưu cấu hình banner!',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div role="dialog" aria-modal="true" onClick={(e) => { if (e.target === e.currentTarget) onClose?.(); }} className="fixed inset-0 z-[120] bg-slate-950/75 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-[#131B2E] border border-slate-700/80 rounded-3xl w-full max-w-4xl max-h-[92vh] overflow-hidden shadow-2xl flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center text-white shadow-lg">
              <FilmStrip className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-extrabold text-white">
                Quản Lý Banner Trình Chiếu (Ảnh & Video)
              </h3>
              <p className="text-xs text-slate-400">
                Tải lên video MP4/WEBM hoặc ảnh nổi bật để tự động trượt qua lại trên trang chủ
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
           aria-label="Đóng">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-6 flex-1">
          {feedback.text && (
            <div
              className={`p-3 rounded-xl text-xs font-bold flex items-center gap-2 border ${
                feedback.type === 'error'
                  ? 'bg-rose-500/15 text-rose-300 border-rose-500/35'
                  : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35'
              }`}
            >
              {feedback.type === 'error' ? (
                <WarningCircle className="w-4 h-4 shrink-0" />
              ) : (
                <CheckCircle className="w-4 h-4 shrink-0" />
              )}
              <span>{feedback.text}</span>
            </div>
          )}

          {/* Speed Selector */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-[#161F30] border border-slate-700/80">
            <div>
              <div className="text-xs font-extrabold text-white">Tốc độ tự động chuyển slide</div>
              <div className="text-[11px] text-slate-400">
                Các slide tùy chỉnh sẽ hiển thị ưu tiên trước, sau đó tự nối tiếp các siêu phẩm từ kho sách
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              {[
                { label: 'Nhanh (3.5s)', ms: 3500 },
                { label: 'Vừa (5.5s)', ms: 5500 },
                { label: 'Chậm (8s)', ms: 8000 },
                { label: 'Video (12s)', ms: 12000 },
              ].map((opt) => (
                <button
                  key={opt.ms}
                  type="button"
                  onClick={() => setAutoPlayMs(opt.ms)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    autoPlayMs === opt.ms
                      ? 'bg-violet-600 text-white border-violet-500 shadow'
                      : 'bg-slate-800/80 text-slate-300 border-slate-700 hover:bg-slate-700'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Add New Slide Form */}
          <div className="p-4 sm:p-5 rounded-2xl bg-[#161F30] border border-slate-700/80 space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-extrabold text-white flex items-center gap-2">
                <Plus className="w-4 h-4 text-violet-400" /> Thêm Slide Ảnh hoặc Video Mới
              </h4>
              <div className="flex items-center gap-1.5 text-xs">
                <button
                  type="button"
                  onClick={() => setDraft((d) => ({ ...d, media_type: 'image' }))}
                  className={`px-2.5 py-1 rounded-lg font-bold flex items-center gap-1 cursor-pointer ${
                    draft.media_type === 'image'
                      ? 'bg-violet-600 text-white'
                      : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  <Image className="w-3.5 h-3.5" /> Ảnh
                </button>
                <button
                  type="button"
                  onClick={() => setDraft((d) => ({ ...d, media_type: 'video' }))}
                  className={`px-2.5 py-1 rounded-lg font-bold flex items-center gap-1 cursor-pointer ${
                    draft.media_type === 'video'
                      ? 'bg-rose-600 text-white'
                      : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  <FilmStrip className="w-3.5 h-3.5" /> Video
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {/* Upload or Paste Media URL */}
              <div className="md:col-span-2 flex flex-col sm:flex-row gap-2.5">
                <div className="flex-1 relative">
                  <Link className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={draft.media_url}
                    onChange={(e) => {
                      const val = e.target.value;
                      const isVid = /\.(mp4|webm|mov)(\?.*)?$/i.test(val);
                      setDraft((d) => ({
                        ...d,
                        media_url: val,
                        media_type: isVid ? 'video' : d.media_type,
                      }));
                    }}
                    placeholder="Dán link Ảnh/Video (https://... hoặc /storage/...) hoặc bấm Tải Lên →"
                    className="input-control w-full pl-9 pr-3 py-2.5 text-xs"
                  />
                </div>
                <label className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white text-xs font-bold cursor-pointer shrink-0 shadow">
                  {uploading ? <SpinnerGap className="w-4 h-4 animate-spin" /> : <UploadSimple className="w-4 h-4" />}
                  <span>{uploading ? 'Đang tải...' : 'Tải Ảnh / Video'}</span>
                  <input
                    type="file"
                    accept="image/*,video/mp4,video/webm,video/quicktime"
                    onChange={handleFileUpload}
                    disabled={uploading}
                    className="hidden"
                  />
                </label>
              </div>

              {/* Instant Preview */}
              {draft.media_url && (
                <div className="md:col-span-2 rounded-xl overflow-hidden border border-slate-700 bg-slate-950 h-44 relative">
                  {draft.media_type === 'video' ? (
                    <video
                      src={getImageUrl(draft.media_url)}
                      autoPlay
                      loop
                      muted
                      playsInline
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <img
                      src={getImageUrl(draft.media_url)}
                      alt="Xem trước banner"
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>
              )}

              <div>
                <label className="block text-[11px] font-bold text-slate-300 mb-1">Tiêu đề chính *</label>
                <input
                  type="text"
                  value={draft.title}
                  onChange={(e) => setDraft((d) => ({ ...d, title: e.target.value }))}
                  placeholder="VD: Ra Mắt Bộ Sưu Tập Manga Mùa Đông"
                  className="input-control w-full px-3 py-2 text-xs"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-300 mb-1">Dòng nhấn mạnh / Phụ đề ngắn</label>
                <input
                  type="text"
                  value={draft.highlight}
                  onChange={(e) => setDraft((d) => ({ ...d, highlight: e.target.value }))}
                  placeholder="VD: Giảm 20% + Freeship đơn từ 200k"
                  className="input-control w-full px-3 py-2 text-xs"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-[11px] font-bold text-slate-300 mb-1">Mô tả chi tiết</label>
                <textarea
                  rows={2}
                  value={draft.subtitle}
                  onChange={(e) => setDraft((d) => ({ ...d, subtitle: e.target.value }))}
                  placeholder="Mô tả ngắn hiển thị dưới tiêu đề banner..."
                  className="input-control w-full px-3 py-2 text-xs resize-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-300 mb-1">Nhãn góc trên (Badge)</label>
                <input
                  type="text"
                  value={draft.badge}
                  onChange={(e) => setDraft((d) => ({ ...d, badge: e.target.value }))}
                  placeholder="VD: Trailer Mới / Sự Kiện Hot"
                  className="input-control w-full px-3 py-2 text-xs"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-300 mb-1">Liên kết tới sách trong kho (tùy chọn)</label>
                <select
                  value={draft.book_id}
                  onChange={(e) => setDraft((d) => ({ ...d, book_id: e.target.value }))}
                  className="input-control w-full px-3 py-2 text-xs"
                >
                  <option value="">-- Không liên kết sách cụ thể --</option>
                  {catalogBooks.map((b) => (
                    <option key={b.id} value={b.id}>
                      #{b.id} - {b.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleAddSlide}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold cursor-pointer transition-colors"
              >
                <Plus className="w-4 h-4" /> Thêm Vào Danh Sách Slide
              </button>
            </div>
          </div>

          {/* Current Custom Slides List */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-300">
                Slide Video / Ảnh Đang Bật ({slides.length})
              </h4>
              <button
                type="button"
                onClick={handleResetDefaultVideos}
                disabled={saving}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 text-[11px] font-bold border border-slate-700 cursor-pointer disabled:opacity-50"
              >
                <ArrowCounterClockwise className="w-3.5 h-3.5" /> Khôi Phục 3 Video Mẫu
              </button>
            </div>

            {slides.length === 0 ? (
              <div className="p-5 rounded-2xl border border-dashed border-slate-700 text-center text-xs text-slate-400">
                Chưa có slide tùy chỉnh nào. Trang chủ hiện đang tự động trình chiếu Banner Thương Hiệu + Top 5 Siêu Phẩm thật trong kho sách.
              </div>
            ) : (
              <div className="space-y-2.5">
                {slides.map((s, idx) => (
                  <div
                    key={s.id}
                    className="flex flex-col sm:flex-row items-start sm:items-center gap-3 p-3 rounded-2xl bg-[#161F30] border border-slate-700/80"
                  >
                    <div className="w-full sm:w-28 h-18 rounded-xl overflow-hidden bg-slate-950 shrink-0 relative border border-slate-700">
                      {s.media_type === 'video' ? (
                        <video
                          src={getImageUrl(s.media_url)}
                          muted
                          loop
                          autoPlay
                          playsInline
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <img
                          src={getImageUrl(s.media_url)}
                          alt={s.title}
                          className="w-full h-full object-cover"
                        />
                      )}
                      <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-slate-950/80 text-[9px] font-bold text-white uppercase">
                        {s.media_type === 'video' ? 'Video' : 'Ảnh'}
                      </span>
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-extrabold text-white truncate">{s.title}</div>
                      {s.highlight && <div className="text-[11px] text-amber-300 truncate">{s.highlight}</div>}
                      <div className="text-[11px] text-slate-400 truncate">{s.media_url}</div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => handleMove(idx, -1)}
                        className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 disabled:opacity-30 cursor-pointer"
                        title="Đưa lên trước"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === slides.length - 1}
                        onClick={() => handleMove(idx, 1)}
                        className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 disabled:opacity-30 cursor-pointer"
                        title="Đưa xuống sau"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(s.id)}
                        className="p-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/35 text-rose-300 cursor-pointer"
                        title="Xóa slide"
                      >
                        <Trash className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-800 flex items-center justify-end gap-2.5 bg-[#0F172A]/60">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold cursor-pointer"
          >
            Đóng
          </button>
          <button
            type="button"
            onClick={handleSaveAll}
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white text-xs font-extrabold shadow-lg disabled:opacity-50 cursor-pointer"
          >
            {saving ? <SpinnerGap className="w-4 h-4 animate-spin" /> : <FloppyDisk className="w-4 h-4" />}
            <span>{saving ? 'Đang lưu...' : 'Lưu Cấu Hình Banner'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

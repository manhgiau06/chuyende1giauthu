'use client';
import React, { useState, useEffect } from 'react';
import { X, UploadSimple, Plus, Trash, ArrowUp, ArrowDown, BookOpenText, Check, FileText, ArrowsClockwise } from '@phosphor-icons/react';
import api, { getImageUrl } from '../api';

export default function ChapterPagesManagerModal({ isOpen, onClose, book }) {
  const [chapters, setChapters] = useState([]);
  const [chapterNum, setChapterNum] = useState(1);
  const [chapterTitle, setChapterTitle] = useState('Chương 1 — Bản Đọc Thử');
  const [pages, setPages] = useState([]);
  const [newFiles, setNewFiles] = useState([]);
  const [newNovelParagraph, setNewNovelParagraph] = useState('');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    if (isOpen && book?.id) {
      fetchChapters();
      setFeedback('');
      setNewFiles([]);
    }
  }, [isOpen, book?.id]);

  const fetchChapters = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/books/${book.id}/chapters?full=1`);
      const list = res.data.chapters || [];
      setChapters(list);
      if (list.length > 0) {
        selectChapterObj(list[0]);
      } else {
        setChapterNum(1);
        setChapterTitle('Chương 1 — Bản Đọc Thử');
        setPages([]);
      }
    } catch (err) {
      console.error('Error loading chapters for manager:', err);
    } finally {
      setLoading(false);
    }
  };

  const selectChapterObj = (chap) => {
    setChapterNum(chap.chapter_number);
    setChapterTitle(chap.title || `Chương ${chap.chapter_number}`);
    setPages(Array.isArray(chap.pages) ? chap.pages : []);
    setNewFiles([]);
  };

  if (!isOpen || !book) return null;

  const movePage = (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= pages.length) return;
    const copy = [...pages];
    const [removed] = copy.splice(idx, 1);
    copy.splice(target, 0, removed);
    setPages(copy);
  };

  const removePage = (idx) => {
    setPages(pages.filter((_, i) => i !== idx));
  };

  const addNovelPage = () => {
    if (!newNovelParagraph.trim()) return;
    const paras = newNovelParagraph
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    setPages([
      ...pages,
      {
        pageType: 'novel',
        header: book.title,
        paragraphs: paras,
        pageNumber: pages.length + 1,
      },
    ]);
    setNewNovelParagraph('');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      setFeedback('');
      const fd = new FormData();
      fd.append('action', 'save_chapter');
      fd.append('chapter_number', String(chapterNum));
      fd.append('title', chapterTitle);
      fd.append('existing_pages_json', JSON.stringify(pages));
      for (const f of newFiles) {
        fd.append('page_files', f);
      }

      const res = await api.post(`/books/${book.id}/chapters`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setFeedback(res.data.message || 'Đã lưu trang đọc thử thành công!');
      setNewFiles([]);
      await fetchChapters();
    } catch (err) {
      setFeedback(err.response?.data?.message || 'Lỗi khi lưu chương đọc thử.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div role="dialog" aria-modal="true" onClick={(e) => { if (e.target === e.currentTarget) onClose?.(); }} className="fixed inset-0 z-[65] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
      <div className="w-full max-w-3xl max-h-[90vh] bg-[#0F172A] border border-amber-500/40 rounded-3xl shadow-2xl overflow-hidden flex flex-col text-slate-100">
        {/* Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-950/60 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-amber-300 shrink-0">
              <BookOpenText className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="font-bold text-white text-sm sm:text-base truncate">
                Quản Lý Trang Đọc Thử Sách Lật 3D — {book.title}
              </h3>
              <p className="text-xs text-slate-400">
                Tải lên ảnh trang Manga thật (.jpg, .png, .webp) hoặc thêm trang văn bản nguyên tác
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer" aria-label="Đóng">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSave} className="p-6 overflow-y-auto flex-1 space-y-5 text-xs">
          {feedback && (
            <div className="px-4 py-2.5 rounded-xl bg-emerald-950/70 border border-emerald-500/40 text-emerald-300 font-bold flex items-center gap-2">
              <Check className="w-4 h-4" /> {feedback}
            </div>
          )}

          {/* Chapter Selector / New Chapter */}
          <div className="flex flex-wrap items-center gap-2">
            {chapters.map((c) => (
              <button
                key={c.chapter_number}
                type="button"
                onClick={() => selectChapterObj(c)}
                className={`px-3 py-1.5 rounded-xl font-bold border cursor-pointer ${
                  chapterNum === c.chapter_number
                    ? 'bg-amber-500 text-slate-950 border-amber-400'
                    : 'bg-slate-900 text-slate-300 border-slate-700 hover:bg-slate-800'
                }`}
              >
                Chương {c.chapter_number} ({c.pages?.length || 0} trang)
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                const nextNum = (chapters[chapters.length - 1]?.chapter_number || 0) + 1;
                setChapterNum(nextNum);
                setChapterTitle(`Chương ${nextNum} — Tập Mới`);
                setPages([]);
              }}
              className="px-3 py-1.5 rounded-xl bg-blue-600/20 hover:bg-blue-600 text-blue-300 hover:text-white border border-blue-500/40 font-bold flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Thêm Chương Mới
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-bold text-slate-300 mb-1">Số Chương</label>
              <input
                type="number"
                min="1"
                value={chapterNum}
                onChange={(e) => setChapterNum(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block font-bold text-slate-300 mb-1">Tiêu Đề Chương</label>
              <input
                type="text"
                required
                value={chapterTitle}
                onChange={(e) => setChapterTitle(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
              />
            </div>
          </div>

          {/* Upload Multiple Real Manga Page Scans */}
          <div className="p-4 rounded-2xl bg-[#131B2E] border border-dashed border-amber-500/40 space-y-2">
            <label className="flex items-center justify-center gap-2 py-3 cursor-pointer text-amber-300 font-bold hover:text-amber-200">
              <UploadSimple className="w-4 h-4" />
              <span>
                {newFiles.length > 0
                  ? `Đã chọn ${newFiles.length} ảnh trang truyện mới (Bấm Lưu bên dưới để tải lên)`
                  : 'Chọn tải lên nhiều ảnh trang truyện Manga cùng lúc (.jpg, .png, .webp)'}
              </span>
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={(e) => setNewFiles(Array.from(e.target.files || []))}
                className="hidden"
              />
            </label>
          </div>

          {/* Add Literary Text Page */}
          <div className="p-3.5 rounded-2xl bg-[#131B2E] border border-slate-800 space-y-2">
            <div className="font-bold text-slate-300 flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-blue-400" /> Hoặc thêm trang sách chữ (Tiểu thuyết / Light Novel):
            </div>
            <div className="flex gap-2">
              <textarea
                rows={2}
                value={newNovelParagraph}
                onChange={(e) => setNewNovelParagraph(e.target.value)}
                placeholder="Nhập nội dung đoạn văn của trang sách (xuống dòng để tách đoạn)..."
                className="flex-1 p-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-100 text-xs"
              />
              <button
                type="button"
                onClick={addNovelPage}
                className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-blue-600 text-slate-200 hover:text-white font-bold shrink-0 cursor-pointer"
              >
                + Thêm Trang Chữ
              </button>
            </div>
          </div>

          {/* Existing Pages Grid with Reorder & Delete */}
          <div>
            <div className="font-bold text-slate-300 mb-2">
              Danh sách trang hiện có trong Chương {chapterNum} ({pages.length} trang):
            </div>
            {loading ? (
              <div className="py-8 text-center text-slate-400">
                <ArrowsClockwise className="w-5 h-5 animate-spin mx-auto mb-1" /> Đang tải...
              </div>
            ) : pages.length === 0 ? (
              <div className="p-6 text-center rounded-xl bg-slate-900/50 border border-slate-800 text-slate-500">
                Chưa có trang nào. Hãy chọn tải ảnh trang truyện hoặc thêm trang chữ ở trên!
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3">
                {pages.map((p, idx) => (
                  <div key={idx} className="p-2 rounded-xl bg-[#131B2E] border border-slate-700 flex flex-col justify-between gap-2">
                    <div className="text-[10px] font-bold text-amber-300 flex items-center justify-between">
                      <span>Trang {idx + 1}</span>
                      <span className="text-slate-500">{p.pageType === 'novel' ? 'Chữ' : 'Tranh'}</span>
                    </div>

                    {p.pageType === 'novel' ? (
                      <div className="h-28 p-2 rounded bg-[#FCF6E6] text-[#2F2418] text-[9px] font-serif-book overflow-hidden leading-snug">
                        {(p.paragraphs || [])[0] || 'Trang chữ'}
                      </div>
                    ) : (
                      <img
                        src={getImageUrl(p.image)}
                        alt={`Trang ${idx + 1}`}
                        className="w-full h-28 object-contain rounded bg-slate-950"
                      />
                    )}

                    <div className="flex items-center justify-between pt-1 border-t border-slate-800">
                      <div className="flex gap-1">
                        <button type="button" onClick={() => movePage(idx, -1)} className="p-1 rounded bg-slate-800 hover:bg-slate-700 cursor-pointer" title="Lên trước">
                          <ArrowUp className="w-3 h-3" />
                        </button>
                        <button type="button" onClick={() => movePage(idx, 1)} className="p-1 rounded bg-slate-800 hover:bg-slate-700 cursor-pointer" title="Xuống sau">
                          <ArrowDown className="w-3 h-3" />
                        </button>
                      </div>
                      <button type="button" onClick={() => removePage(idx)} className="p-1 rounded bg-rose-950/80 hover:bg-rose-600 text-rose-300 hover:text-white cursor-pointer" title="Xóa trang">
                        <Trash className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Save Footer */}
          <div className="pt-3 border-t border-slate-800 flex justify-end gap-2.5">
            <button type="button" onClick={onClose} className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold cursor-pointer">
              Đóng
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-extrabold shadow-lg cursor-pointer"
            >
              {saving ? 'Đang lưu trang sách...' : 'Lưu Toàn Bộ Trang Đọc Thử'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

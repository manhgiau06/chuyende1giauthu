'use client';
import React, { useState, useEffect } from 'react';
import { BookOpen, X, ChevronRight } from 'lucide-react';
import { getImageUrl } from '../api';

export default function ContinueReadingBar({ onSelectBook }) {
  const [history, setHistory] = useState(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const checkHistory = () => {
      try {
        const raw = localStorage.getItem('manga_reading_history');
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && parsed.bookId) {
            setHistory(parsed);
          }
        }
      } catch (e) {
        // ignore
      }
    };

    checkHistory();
    const handleStorage = (e) => {
      if (!e.key || e.key === 'manga_reading_history') checkHistory();
    };
    window.addEventListener('reading-history-updated', checkHistory);
    window.addEventListener('storage', handleStorage);
    window.addEventListener('focus', checkHistory);
    return () => {
      window.removeEventListener('reading-history-updated', checkHistory);
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('focus', checkHistory);
    };
  }, []);

  if (!history || dismissed) return null;

  return (
    <div className="fixed bottom-5 left-5 z-40 max-w-sm w-[calc(100vw-2.5rem)] sm:w-full bg-[#131B2E]/95 backdrop-blur-md border border-blue-500/50 rounded-2xl p-3 shadow-2xl flex items-center justify-between gap-3 animate-in slide-in-from-bottom-5">
      <div className="flex items-center gap-2.5 min-w-0">
        {history.cover && (
          <img
            src={getImageUrl(history.cover)}
            alt={history.title}
            className="w-10 h-14 object-cover rounded-lg border border-slate-700 shrink-0 shadow-md"
          />
        )}
        <div className="min-w-0">
          <div className="text-[10px] font-bold text-blue-400 uppercase tracking-wider flex items-center gap-1">
            <BookOpen className="w-3 h-3" /> Đọc Tiếp Dở Dang
          </div>
          <div className="font-bold text-white text-xs truncate" title={history.title}>
            {history.title}
          </div>
          <div className="text-[11px] text-slate-400 font-mono">
            Chương {Number(history.chapterNumber || 1)} · Trang {Number(history.page || 0) + 1} / {history.totalPages || 3}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1 shrink-0">
        <button
          onClick={() => {
            if (onSelectBook) {
              onSelectBook({
                id: history.bookId,
                title: history.title,
                cover_image: history.cover,
                resumeChapter: history.chapterNumber || 1,
                resumePage: history.page || 0,
              });
            }
          }}
          className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center gap-1 cursor-pointer"
        >
          <span>Đọc</span>
          <ChevronRight className="w-3 h-3" />
        </button>
        <button
          onClick={() => {
            setDismissed(true);
            try {
              localStorage.removeItem('manga_reading_history');
            } catch (e) {}
          }}
          className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
          title="Tắt thông báo này"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

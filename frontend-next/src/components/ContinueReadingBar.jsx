'use client';
import React, { useState, useEffect } from 'react';
import { BookOpenText, X, CaretRight } from '@phosphor-icons/react';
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
    <div
      data-testid="continue-reading-bar"
      className="fixed bottom-[max(0.5rem,env(safe-area-inset-bottom))] left-2.5 right-2.5 sm:right-auto sm:left-5 sm:bottom-5 z-40 sm:max-w-sm sm:w-full bg-[#131B2E]/95 backdrop-blur-md border border-blue-500/50 rounded-2xl p-2 sm:p-3 shadow-2xl flex items-center justify-between gap-2 sm:gap-3 animate-in slide-in-from-bottom-5"
    >
      <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
        {history.cover && (
          <img
            src={getImageUrl(history.cover)}
            alt={history.title}
            className="w-8 h-11 sm:w-10 sm:h-14 object-cover rounded-lg border border-slate-700 shrink-0 shadow-md"
          />
        )}
        <div className="min-w-0">
          <div className="text-[9px] sm:text-[10px] font-bold text-blue-400 uppercase tracking-wider flex items-center gap-1 truncate">
            <BookOpenText className="w-3 h-3 shrink-0" /> Đọc Tiếp
          </div>
          <div className="font-bold text-white text-[11px] sm:text-xs truncate" title={history.title}>
            {history.title}
          </div>
          <div className="text-[10px] sm:text-[11px] text-slate-400 font-mono truncate">
            Ch.{Number(history.chapterNumber || 1)} · Tr.{Number(history.page || 0) + 1}/{history.totalPages || 3}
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
          className="px-2.5 sm:px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-[11px] sm:text-xs font-bold transition-all shadow-md flex items-center gap-0.5 sm:gap-1 cursor-pointer"
        >
          <span>Đọc</span>
          <CaretRight className="w-3 h-3" />
        </button>
        <button
          onClick={() => {
            setDismissed(true);
            try {
              localStorage.removeItem('manga_reading_history');
              window.dispatchEvent(new Event('reading-history-updated'));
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

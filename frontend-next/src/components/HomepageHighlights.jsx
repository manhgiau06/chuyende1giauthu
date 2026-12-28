'use client';
import React, { useState, useEffect, useMemo } from 'react';
import { Lightning, Clock, BookOpenText, ShoppingBag, CaretRight, Heart } from '@phosphor-icons/react';
import api, { getImageUrl } from '../api';

function formatCountdown(sec) {
  const s = Math.max(0, sec);
  const h = String(Math.floor(s / 3600)).padStart(2, '0');
  const m = String(Math.floor((s % 3600) / 60)).padStart(2, '0');
  const r = String(s % 60).padStart(2, '0');
  return { h, m, r };
}

export default function HomepageHighlights({
  catalogBooks = [],
  wishlistBookIds = [],
  user = null,
  onSelectBook,
  onOpenFlipbook,
  onAddToCart,
}) {
  const [poolBooks, setPoolBooks] = useState([]);
  const [secondsLeft, setSecondsLeft] = useState(7200);

  useEffect(() => {
    const syncSlot = () => {
      const now = new Date();
      const secsInSlot = (now.getHours() % 2) * 3600 + now.getMinutes() * 60 + now.getSeconds();
      return 7200 - secsInSlot;
    };
    setSecondsLeft(syncSlot());
    const t = setInterval(() => {
      setSecondsLeft((prev) => (prev > 1 ? prev - 1 : 7200));
    }, 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    // Reuse catalogBooks passed from App.jsx when full pool is already loaded (avoids duplicate /api/books request)
    if (Array.isArray(catalogBooks) && catalogBooks.length >= 12) {
      setPoolBooks(catalogBooks);
      return;
    }
    let active = true;
    api
      .get('/books', { params: { per_page: 30, page: 1 } })
      .then((res) => {
        if (!active) return;
        const rows = res.data?.data || res.data || [];
        if (Array.isArray(rows) && rows.length > 0) setPoolBooks(rows);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [catalogBooks]);

  const allBooks = poolBooks.length > 0 ? poolBooks : catalogBooks;

  // 1. Flash Sale 4 top salable books
  const flashSaleBooks = useMemo(() => {
    const salable = allBooks.filter((b) => b.is_salable && Number(b.sale_price || 0) > 0 && Number(b.available_stock_count ?? 1) > 0);
    return salable.slice(0, 4).map((b, idx) => {
      const price = Number(b.sale_price || 0);
      const fakeOriginal = Math.round((price * 1.25) / 1000) * 1000;
      const soldCount = Math.min(18, 9 + ((Number(b.id) * 3 + idx * 4) % 10));
      return { ...b, fakeOriginal, soldCount, quota: 20 };
    });
  }, [allBooks]);

  // 2. Personalized Recommendations based on 3D Flipbook reading history & Wishlist
  const { recommendedBooks, reasonLabel } = useMemo(() => {
    if (allBooks.length === 0) return { recommendedBooks: [], reasonLabel: '' };

    let lastReadId = null;
    let lastReadTitle = '';
    try {
      const raw = localStorage.getItem('manga_reading_history');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed?.bookId) {
          lastReadId = Number(parsed.bookId);
          lastReadTitle = parsed.title || '';
        }
      }
    } catch {}

    const seedIds = new Set([...(wishlistBookIds || []).map(Number), ...(lastReadId ? [lastReadId] : [])]);
    const seedBooks = allBooks.filter((b) => seedIds.has(Number(b.id)));
    const preferredCatIds = new Set(seedBooks.map((b) => Number(b.category_id)).filter(Boolean));

    if (preferredCatIds.size > 0) {
      const sameGenre = allBooks.filter(
        (b) => preferredCatIds.has(Number(b.category_id)) && !seedIds.has(Number(b.id))
      );
      const extras = allBooks.filter((b) => !seedIds.has(Number(b.id)) && !sameGenre.includes(b));
      const picked = [...sameGenre, ...extras].slice(0, 4);

      const label = lastReadTitle
        ? `Vì bạn vừa đọc thử "${lastReadTitle}"`
        : 'Dựa theo gu truyện Yêu Thích của bạn';
      return { recommendedBooks: picked, reasonLabel: label };
    }

    // Fallback: picks from index 4..8 so it doesn't duplicate Flash Sale 100%
    const fallback = (allBooks.length >= 8 ? allBooks.slice(4, 8) : allBooks.slice(0, 4));
    return {
      recommendedBooks: fallback,
      reasonLabel: 'Tuyển chọn Manga & Tiểu thuyết được yêu thích nhất tuần',
    };
  }, [allBooks, wishlistBookIds]);

  if (allBooks.length === 0) return null;

  const { h, m, r } = formatCountdown(secondsLeft);

  return (
    <div className="space-y-6">
      {/* ================================================================ */}
      {/* 1. FLASH SALE GIỜ VÀNG SĂN MANGA */}
      {/* ================================================================ */}
      {flashSaleBooks.length > 0 && (
        <section className="rounded-2xl bg-[#151821] border border-[#252A36] p-5 sm:p-6 shadow-sm relative overflow-hidden">

          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/25 flex items-center justify-center text-rose-400">
                <Lightning weight="fill" className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2 tracking-tight">
                  <span>Flash Sale Giờ Vàng</span>
                  <span className="px-2 py-0.5 text-[10px] font-bold rounded-md bg-rose-500/15 text-rose-300 border border-rose-500/30">
                    -20%
                  </span>
                </h2>
                <p className="text-xs text-slate-400">
                  Săn ấn phẩm sưu tầm giá ưu đãi · Freeship tự động đơn từ 200.000đ
                </p>
              </div>
            </div>

            {/* Live Countdown Box */}
            <div className="flex items-center gap-2 bg-[#1B1F2B] px-3.5 py-2 rounded-xl border border-[#252A36]">
              <Clock className="w-4 h-4 text-rose-400" />
              <span className="text-[11px] font-medium text-slate-300 hidden sm:inline">Kết thúc sau:</span>
              <div className="flex items-center gap-1 font-mono font-bold text-xs">
                <span className="px-2 py-1 rounded-md bg-rose-600 text-white">{h}</span>
                <span className="text-rose-400">:</span>
                <span className="px-2 py-1 rounded-md bg-rose-600 text-white">{m}</span>
                <span className="text-rose-400">:</span>
                <span className="px-2 py-1 rounded-md bg-rose-600 text-white">{r}</span>
              </div>
            </div>
          </div>

          {/* 4 Flash Sale Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {flashSaleBooks.map((b) => {
              const soldPct = Math.round((b.soldCount / b.quota) * 100);
              return (
                <div
                  key={b.id}
                  className="group bg-[#1B1F2B] hover:border-rose-500/40 hover:shadow-lg rounded-xl border border-[#252A36] p-3 flex flex-col justify-between gap-3 transition-all duration-200"
                >
                  <div className="flex gap-3">
                    <div
                      role="button"
                      tabIndex={0}
                      aria-label={`Xem chi tiết ${b.title}`}
                      onClick={() => onSelectBook && onSelectBook(b)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onSelectBook && onSelectBook(b);
                        }
                      }}
                      className="relative w-20 h-28 rounded-xl overflow-hidden shrink-0 border border-white/10 cursor-pointer bg-slate-950"
                    >
                      <img
                        src={getImageUrl(b.cover_image)}
                        alt={b.title}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded-md bg-rose-600 text-white text-[9px] font-black shadow">
                        -20%
                      </span>
                    </div>

                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <div className="text-[10px] font-bold text-amber-400 truncate">
                          {b.category?.name || 'Manga Hot'}
                        </div>
                        <h3 className="text-xs font-extrabold text-white line-clamp-2 mt-0.5">
                          <button
                            type="button"
                            onClick={() => onSelectBook && onSelectBook(b)}
                            className="text-left w-full hover:text-rose-300 transition-colors cursor-pointer"
                          >
                            {b.title}
                          </button>
                        </h3>
                        <p className="text-[10px] text-slate-400 truncate mt-0.5">{b.author}</p>
                      </div>

                      <div className="pt-1">
                        <div className="text-sm font-black text-rose-400 leading-none">
                          {Number(b.sale_price || 0).toLocaleString('vi-VN')}đ
                        </div>
                        <div className="text-[10px] text-slate-500 line-through">
                          {b.fakeOriginal.toLocaleString('vi-VN')}đ
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Progress Bar "Đã bán X/20 suất" */}
                  <div className="space-y-2">
                    <div className="flash-progress-track relative w-full h-4 rounded-full bg-rose-950/80 border border-rose-500/25 overflow-hidden">
                      <div
                        className="h-full bg-rose-600 rounded-full transition-all"
                        style={{ width: `${soldPct}%` }}
                      />
                      <div className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-white">
                        Đã bán {b.soldCount}/{b.quota} suất
                      </div>
                    </div>

                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => onOpenFlipbook && onOpenFlipbook(b)}
                        className="flex-1 py-1.5 px-2 rounded-lg bg-[#151821] hover:bg-slate-800 border border-[#252A36] text-slate-200 text-[11px] font-semibold flex items-center justify-center gap-1 cursor-pointer transition-colors"
                      >
                        <BookOpenText className="w-3 h-3" /> Đọc thử
                      </button>
                      {!user || user.role === 'reader' ? (
                        <button
                          type="button"
                          onClick={() => onAddToCart && onAddToCart(b)}
                          className="flex-1 py-1.5 px-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-semibold flex items-center justify-center gap-1 cursor-pointer transition-colors"
                        >
                          <ShoppingBag className="w-3 h-3" /> Săn ngay
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onSelectBook && onSelectBook(b)}
                          className="flex-1 py-1.5 px-2 rounded-lg bg-[#151821] hover:bg-slate-800 border border-[#252A36] text-amber-300 text-[11px] font-semibold flex items-center justify-center gap-1 cursor-pointer transition-colors"
                        >
                          Quản lý
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ================================================================ */}
      {/* 2. GỢI Ý RIÊNG THEO GU ĐỌC CỦA BẠN */}
      {/* ================================================================ */}
      {recommendedBooks.length > 0 && (
        <section className="rounded-2xl bg-[#151821] border border-[#252A36] p-3.5 sm:p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3 sm:mb-4">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-white tracking-tight">
                Gợi Ý Theo Gu Đọc Của Bạn
              </h2>
              <p className="text-xs text-slate-400 flex items-center gap-1.5 mt-0.5">
                <Heart weight="fill" className="w-3.5 h-3.5 text-amber-500 shrink-0" /> {reasonLabel}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3.5">
            {recommendedBooks.map((b) => (
              <div
                key={b.id}
                role="button"
                tabIndex={0}
                aria-label={`Xem chi tiết ${b.title}`}
                className="group bg-[#1B1F2B] rounded-xl border border-[#252A36] hover:border-amber-500/40 hover:shadow-md p-2.5 sm:p-3 flex items-center gap-3 transition-all duration-200 cursor-pointer overflow-hidden"
                onClick={() => onSelectBook && onSelectBook(b)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectBook && onSelectBook(b);
                  }
                }}
              >
                <img
                  src={getImageUrl(b.cover_image)}
                  alt={b.title}
                  loading="lazy"
                  decoding="async"
                  className="w-14 h-20 object-cover rounded-lg border border-white/10 shrink-0"
                />
                <div className="flex-1 min-w-0 space-y-1">
                  <div className="text-[10px] font-semibold text-amber-400 truncate">{b.category?.name || 'Đề xuất'}</div>
                  <h3 className="text-xs font-bold text-white line-clamp-2 group-hover:text-amber-300 transition-colors">
                    {b.title}
                  </h3>
                  <div className="flex items-center justify-between gap-2 pt-0.5">
                    <span className="text-xs font-bold text-rose-400 truncate">
                      {Number(b.sale_price || 0).toLocaleString('vi-VN')}đ
                    </span>
                    <button
                      type="button"
                      aria-label={`Đọc thử 3D ${b.title}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (onOpenFlipbook) onOpenFlipbook(b);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-[#151821] hover:bg-slate-800 border border-[#252A36] text-slate-300 text-[10px] font-semibold flex items-center gap-0.5 cursor-pointer transition-colors shrink-0 whitespace-nowrap"
                    >
                      Đọc 3D <CaretRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

'use client';
import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  X, ChevronLeft, ChevronRight, Volume2, VolumeX, ZoomIn, ZoomOut,
  Bookmark, ShoppingCart, Sparkles, BookOpen, RotateCcw, ArrowLeftRight, Maximize2, Minimize2
} from 'lucide-react';
import api, { getImageUrl } from '../api';

// Synthesize a realistic soft paper page-flip rustle using Web Audio API
function playPaperFlipSound() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const duration = 0.18;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
      const t = i / bufferSize;
      // Bell-shaped paper friction envelope
      const envelope = Math.sin(Math.PI * t) * Math.pow(1 - t, 0.7);
      data[i] = (Math.random() * 2 - 1) * envelope * 0.28;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1400, ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(650, ctx.currentTime + duration);
    filter.Q.value = 0.9;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.35, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    noise.start();
    noise.stop(ctx.currentTime + duration);
    setTimeout(() => ctx.close().catch(() => {}), 300);
  } catch {
    // Ignore audio restrictions
  }
}

export default function RealisticFlipbookModal({
  isOpen,
  onClose,
  book,
  user,
  onUpdateUser,
  onBorrow,
  onAddToCart,
}) {
  const [chapters, setChapters] = useState([]);
  const [selectedChapterNum, setSelectedChapterNum] = useState(1);
  const [loading, setLoading] = useState(true);

  // Spread index: each spread shows [leftPage, rightPage]
  const [spreadIndex, setSpreadIndex] = useState(0);
  // 3D turning animation state: null | { dir: 'next' | 'prev', targetSpread: number, flipped: boolean }
  const [turnAnim, setTurnAnim] = useState(null);

  // Reader controls
  const [rtlMode, setRtlMode] = useState(false); // Right-to-Left Japanese Tankobon mode
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [showViCaption, setShowViCaption] = useState(true);
  const [zoomLevel, setZoomLevel] = useState(1); // 1 | 1.35 | 1.7
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [bookmarkedSpread, setBookmarkedSpread] = useState(null);
  const [rewardToast, setRewardToast] = useState('');

  const dragStartX = useRef(null);

  useEffect(() => {
    if (isOpen && book?.id) {
      loadBookChapters(book.id);
      const savedBm = localStorage.getItem(`flipbook_bm_${book.id}`);
      setBookmarkedSpread(savedBm !== null ? Number(savedBm) : null);
    }
  }, [isOpen, book?.id]);

  const loadBookChapters = async (bookId) => {
    try {
      setLoading(true);
      const res = await api.get(`/books/${bookId}/chapters`);
      const chaps = res.data.chapters || [];
      setChapters(chaps);
      const initChap = Number(book?.resumeChapter || res.data.progress?.chapter_number || chaps[0]?.chapter_number || 1);
      setSelectedChapterNum(initChap);
      const initSpread = book?.resumePage !== undefined ? Math.floor(Number(book.resumePage) / 2) : 0;
      setSpreadIndex(initSpread);
    } catch (err) {
      console.error('Error loading flipbook chapters:', err);
    } finally {
      setLoading(false);
    }
  };

  // Build physical book pages array (tối đa 20 trang đầu đọc thử, luôn chẵn để mở 2 trang song song)
  const MAX_PREVIEW_PAGES = 20;
  const activeChap = chapters.find((c) => c.chapter_number === selectedChapterNum) || chapters[0];
  const rawPages = React.useMemo(
    () => (activeChap?.pages || []).slice(0, MAX_PREVIEW_PAGES),
    [activeChap]
  );

  const allLeafPages = React.useMemo(() => {
    if (!book) return [];
    const list = [
      // Page 0 (Left Inner Endpaper / Frontispiece)
      {
        pageType: 'frontispiece',
        pageNumber: 'I',
      },
      // Page 1 (Right Cover & Title Leaf)
      {
        pageType: 'title_cover',
        pageNumber: 'II',
      },
      // Content pages (2 .. N+1)
      ...rawPages.map((p, i) => ({
        ...p,
        displayNum: i + 1,
      })),
      // Conversion / Colophon Page
      {
        pageType: 'colophon_cta',
        pageNumber: 'END',
      },
    ];
    // Pad to even number of pages so every spread has a left & right face
    if (list.length % 2 !== 0) {
      list.push({ pageType: 'endpaper_back', pageNumber: '' });
    }
    return list;
  }, [book, rawPages]);

  const totalSpreads = Math.max(1, Math.ceil(allLeafPages.length / 2));

  // Sync reading progress to backend & localStorage
  useEffect(() => {
    if (!isOpen || !book?.id || loading) return;
    const currentPageIdx = Math.min(rawPages.length - 1, Math.max(0, spreadIndex * 2));
    try {
      localStorage.setItem(
        'manga_reading_history',
        JSON.stringify({
          bookId: book.id,
          title: book.title,
          cover: book.cover_image,
          chapterNumber: selectedChapterNum,
          page: currentPageIdx,
          totalPages: Math.max(1, rawPages.length),
          timestamp: Date.now(),
        })
      );
    } catch {}

    api.post(`/books/${book.id}/chapters`, {
      action: 'progress',
      chapter_number: selectedChapterNum,
      page_index: currentPageIdx,
    })
      .then((res) => {
        if (res.data?.user && onUpdateUser) onUpdateUser(res.data.user);
        if (res.data?.reward_message) setRewardToast(res.data.reward_message);
      })
      .catch(() => {});
  }, [isOpen, book?.id, selectedChapterNum, spreadIndex, loading]);

  const triggerFlip = useCallback(
    (direction) => {
      if (turnAnim) return; // Mid-flip lock
      const nextSpread = direction === 'next' ? spreadIndex + 1 : spreadIndex - 1;
      if (nextSpread < 0 || nextSpread >= totalSpreads) return;

      if (soundEnabled) playPaperFlipSound();

      // Start 3D turn
      setTurnAnim({ dir: direction, targetSpread: nextSpread, flipped: false });
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setTurnAnim((prev) => (prev ? { ...prev, flipped: true } : null));
        });
      });

      setTimeout(() => {
        setSpreadIndex(nextSpread);
        setTurnAnim(null);
      }, 620);
    },
    [turnAnim, spreadIndex, totalSpreads, soundEnabled]
  );

  // Keyboard navigation
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight') {
        rtlMode ? triggerFlip('prev') : triggerFlip('next');
      } else if (e.key === 'ArrowLeft') {
        rtlMode ? triggerFlip('next') : triggerFlip('prev');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, rtlMode, triggerFlip, onClose]);

  if (!isOpen || !book) return null;

  const toggleBookmark = () => {
    const nextVal = bookmarkedSpread === spreadIndex ? null : spreadIndex;
    setBookmarkedSpread(nextVal);
    if (nextVal === null) localStorage.removeItem(`flipbook_bm_${book.id}`);
    else localStorage.setItem(`flipbook_bm_${book.id}`, String(nextVal));
  };

  // Helper to get [leftPage, rightPage] for a given spread index (respecting RTL mode!)
  const getSpreadPair = (sIdx) => {
    const pA = allLeafPages[sIdx * 2] || { pageType: 'endpaper_back' };
    const pB = allLeafPages[sIdx * 2 + 1] || { pageType: 'endpaper_back' };
    return rtlMode ? [pB, pA] : [pA, pB];
  };

  const [currLeft, currRight] = getSpreadPair(spreadIndex);

  // Determine base pages & 3D turning leaf faces during animation
  let baseLeft = currLeft;
  let baseRight = currRight;
  let leafFront = null;
  let leafBack = null;
  let leafRotationDeg = 0;

  if (turnAnim) {
    const [targetLeft, targetRight] = getSpreadPair(turnAnim.targetSpread);
    const movingRightToLeft = (!rtlMode && turnAnim.dir === 'next') || (rtlMode && turnAnim.dir === 'prev');

    if (movingRightToLeft) {
      // Right leaf lifts up (0deg -> -180deg) revealing targetRight underneath
      baseLeft = currLeft;
      baseRight = targetRight;
      leafFront = currRight;
      leafBack = targetLeft;
      leafRotationDeg = turnAnim.flipped ? -180 : 0;
    } else {
      // Left leaf lifts from left (-180deg -> 0deg) revealing targetLeft underneath
      baseLeft = targetLeft;
      baseRight = currRight;
      leafFront = targetRight;
      leafBack = currLeft;
      leafRotationDeg = turnAnim.flipped ? 0 : -180;
    }
  }

  // Dynamic stacked paper thickness (left grows as you read, right shrinks!)
  const progressRatio = totalSpreads > 1 ? spreadIndex / (totalSpreads - 1) : 0.5;
  const effectiveRatio = rtlMode ? 1 - progressRatio : progressRatio;
  const leftStackPx = Math.round(4 + effectiveRatio * 14);
  const rightStackPx = Math.round(4 + (1 - effectiveRatio) * 14);

  const borrowCount = book.available_copies_count ?? 0;

  // Render a single physical book page face
  const renderPageContent = (page, side) => {
    if (!page) return null;
    const resolvedType = page.pageType || (page.image ? 'manga_scan' : page.paragraphs ? 'novel' : '');

    if (resolvedType === 'frontispiece') {
      return (
        <div className="w-full h-full bg-[#F4EFE4] text-[#3B2F2F] p-6 sm:p-8 flex flex-col justify-between relative select-none">
          <div className="border-2 border-double border-[#C8B89A] h-full rounded-sm p-5 flex flex-col justify-between items-center text-center">
            <div className="text-[10px] tracking-[0.25em] uppercase text-[#8A7658] font-bold">
              Ấn Bản Thư Viện Tri Thức Số
            </div>

            <div className="space-y-3 my-auto">
              <div className="w-14 h-14 mx-auto rounded-full border-2 border-[#B69B6A] flex items-center justify-center text-[#8B6B38] font-serif-book font-black text-lg">
                藏書
              </div>
              <h3 className="font-serif-book font-bold text-base sm:text-lg text-[#2C221E] leading-snug">
                {book.title}
              </h3>
              <p className="text-xs italic text-[#6E5D46]">Nguyên tác: {book.author}</p>
              <div className="w-12 h-0.5 bg-[#C8B89A] mx-auto" />
              <p className="text-[11px] text-[#5C4E3A] leading-relaxed line-clamp-4 max-w-xs">
                {book.description || 'Ấn phẩm đọc thử chính thức với hiệu ứng lật trang giấy 3D chân thực.'}
              </p>
            </div>

            <div className="space-y-1 text-[10px] text-[#8A7658] font-mono">
              <div>NXB: {book.publisher || 'NXB Kim Đồng / NXB Trẻ'} • {book.publish_year || '2025'}</div>
              <div>{activeChap?.title || 'Chương 1 — Bản Đọc Thử'}</div>
            </div>
          </div>
        </div>
      );
    }

    if (resolvedType === 'title_cover') {
      return (
        <div className="w-full h-full bg-[#FAF6EC] text-[#2C221E] p-4 sm:p-6 flex flex-col items-center justify-between relative select-none">
          <div className="text-[10px] uppercase tracking-widest text-[#8A7658] font-semibold">
            Bìa Trong & Đọc Thử {rawPages.length} Trang Đầu
          </div>
          <div className="relative w-[78%] h-[76%] rounded-md overflow-hidden shadow-xl border-4 border-white bg-slate-900">
            <img
              src={getImageUrl(book.cover_image)}
              alt={book.title}
              className="w-full h-full object-contain bg-slate-950"
            />
          </div>
          <div className="text-[11px] font-serif-book font-bold text-[#5C4E3A] flex items-center gap-1.5">
            <span>Bấm mép trang hoặc phím → để lật đọc {rawPages.length} trang đầu</span>
          </div>
        </div>
      );
    }

    if (resolvedType === 'manga_scan') {
      return (
        <div className="w-full h-full bg-[#FAF8F2] text-slate-900 flex flex-col justify-between relative select-none overflow-hidden">
          {/* Top Running Header */}
          <div className="px-4 pt-2 pb-1 flex items-center justify-between text-[9px] text-slate-500 font-mono border-b border-stone-200/70 shrink-0">
            <span className="truncate max-w-[70%] uppercase">{book.title}</span>
            <span>TRANG {page.displayNum}</span>
          </div>

          {/* Real Manga Scan Artwork */}
          <div className="flex-1 min-h-0 flex items-center justify-center p-1.5 sm:p-2 bg-[#FAF8F2] overflow-hidden relative">
            <img
              src={getImageUrl(page.image)}
              alt={page.caption || `Trang ${page.displayNum}`}
              className="w-full h-full object-contain select-none pointer-events-none"
              draggable={false}
            />

            {/* Optional Vietnamese Scene Subtitle Bar */}
            {showViCaption && page.caption && (
              <div className="absolute bottom-2 left-2 right-2 px-2.5 py-1.5 rounded-lg bg-slate-950/82 backdrop-blur-xs border border-amber-400/40 text-[10px] sm:text-[11px] text-amber-100 font-medium text-center shadow-lg">
                {page.caption}
              </div>
            )}
          </div>

          {/* Outer Page Folio */}
          <div className={`px-4 py-1 text-[10px] font-serif-book font-bold text-stone-500 shrink-0 ${side === 'left' ? 'text-left' : 'text-right'}`}>
            — {page.displayNum} —
          </div>
        </div>
      );
    }

    if (resolvedType === 'novel') {
      return (
        <div className="w-full h-full bg-[#FCF6E6] text-[#2F2418] p-6 sm:p-8 flex flex-col justify-between relative select-none overflow-y-auto">
          <div>
            <div className="text-center text-[9px] tracking-[0.22em] uppercase text-[#9A8467] border-b border-[#E5D7BE] pb-2 mb-4 font-bold">
              {page.header || book.title}
            </div>

            {page.chapterHeading && (
              <div className="mb-4 text-center">
                <h4 className="font-serif-book font-black text-sm sm:text-base text-[#3D2B1F] tracking-wide">
                  {page.chapterHeading}
                </h4>
                <div className="w-10 h-0.5 bg-[#B89B72] mx-auto mt-1.5" />
              </div>
            )}

            <div className="space-y-3 font-serif-book text-xs sm:text-[13.5px] leading-[1.75] text-justify text-[#33261A]">
              {(page.paragraphs || []).map((para, idx) => (
                <p key={idx} className={idx > 0 ? 'indent-5' : ''}>
                  {idx === 0 && page.dropCap ? (
                    <>
                      <span className="float-left font-serif-book font-black text-4xl leading-[0.85] mr-2 mt-1 text-[#8B5A2B]">
                        {page.dropCap}
                      </span>
                      {para.slice(1)}
                    </>
                  ) : (
                    para
                  )}
                </p>
              ))}
            </div>
          </div>

          <div className={`pt-3 border-t border-[#E8DCC6] text-[10px] font-serif-book font-bold text-[#8A7658] ${side === 'left' ? 'text-left' : 'text-right'}`}>
            Trang {page.pageNumber || page.displayNum}
          </div>
        </div>
      );
    }

    if (resolvedType === 'colophon_cta') {
      return (
        <div className="w-full h-full bg-[#F6EFE0] text-[#2E2318] p-6 sm:p-8 flex flex-col items-center justify-center text-center relative">
          <div className="border-2 border-dashed border-[#BA9B6B] rounded-xl p-5 w-full h-full flex flex-col items-center justify-center gap-3">
            <div className="px-3 py-1 rounded-full bg-rose-900/15 border border-rose-800/40 text-rose-900 text-[10px] font-black uppercase tracking-widest">
              Hết {rawPages.length} Trang Đọc Thử Miễn Phí
            </div>
            <h3 className="font-serif-book font-black text-base sm:text-lg text-[#2C1E12]">
              Đọc Trọn Bộ Bản Giấy Sắc Nét!
            </h3>
            <p className="text-xs text-[#5E4B35] leading-relaxed max-w-xs">
              Bạn vừa đọc hết <strong>{rawPages.length} trang đầu tiên</strong> của <strong>{book.title}</strong>. Hãy đặt mượn tại thư viện hoặc sở hữu ngay ấn bản trọn bộ để theo dõi diễn biến tiếp theo!
            </p>

            <div className="w-full space-y-2 pt-2 max-w-[230px]">
              {borrowCount > 0 && onBorrow && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onBorrow(book);
                    onClose();
                  }}
                  className="w-full py-2.5 px-4 rounded-xl bg-blue-700 hover:bg-blue-600 text-white font-bold text-xs shadow-md flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Bookmark className="w-3.5 h-3.5" /> Mượn Sách Giấy ({borrowCount} bản sẵn)
                </button>
              )}
              {onAddToCart && (!user || user.role === 'reader') && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onAddToCart(book);
                    onClose();
                  }}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white font-bold text-xs shadow-md flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <ShoppingCart className="w-3.5 h-3.5" /> Mua Sách ({new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(book.sale_price || 0)})
                </button>
              )}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setSpreadIndex(0);
                }}
                className="w-full py-1.5 text-[11px] font-bold text-[#7A6245] hover:underline flex items-center justify-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" /> Lật về lại trang đầu
              </button>
            </div>
          </div>
        </div>
      );
    }

    // Back endpaper
    return (
      <div className="w-full h-full bg-[#EFE8D8] flex items-center justify-center p-6 select-none">
        <div className="text-center opacity-40 font-serif-book text-xs text-[#6E5D46]">
          ✦ TRI THỨC SỐ MANGA 4.0 ✦
        </div>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-[60] flex flex-col bg-[#070A10]/95 backdrop-blur-lg text-slate-100 select-none animate-fadeIn">
      {/* Top Studio Control Bar */}
      <div className="px-4 sm:px-6 py-3 bg-[#0D1322]/95 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 z-20">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-amber-300 shrink-0">
            <BookOpen className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h3 className="font-bold text-xs sm:text-sm text-white truncate max-w-[220px] sm:max-w-md">
              {book.title}
            </h3>
            <div className="flex items-center gap-2 text-[11px] text-slate-400">
              {chapters.length > 1 ? (
                <select
                  value={selectedChapterNum}
                  onChange={(e) => {
                    setSelectedChapterNum(Number(e.target.value));
                    setSpreadIndex(0);
                  }}
                  className="bg-slate-900 border border-slate-700 rounded px-2 py-0.5 text-[11px] text-amber-300 font-bold"
                >
                  {chapters.map((c) => (
                    <option key={c.chapter_number} value={c.chapter_number}>
                      {c.title}
                    </option>
                  ))}
                </select>
              ) : (
                <span className="text-amber-300 font-semibold truncate">{activeChap?.title || 'Chương 1'}</span>
              )}
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-[10px] font-bold shrink-0">
                Đọc thử {rawPages.length}/20 trang đầu
              </span>
            </div>
          </div>
        </div>

        {/* Interactive Flipbook Controls */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            type="button"
            onClick={() => setRtlMode(!rtlMode)}
            className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold border flex items-center gap-1.5 transition cursor-pointer ${
              rtlMode
                ? 'bg-amber-500/20 text-amber-300 border-amber-400/50'
                : 'bg-slate-800/90 text-slate-300 border-slate-700 hover:text-white'
            }`}
            title="Chuyển đổi chiều lật sách (Chuẩn Nhật Phải→Trái hoặc Trái→Phải)"
          >
            <ArrowLeftRight className="w-3.5 h-3.5" />
            <span className="hidden md:inline">{rtlMode ? 'Lật chuẩn Nhật (P→T)' : 'Lật thường (T→P)'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowViCaption(!showViCaption)}
            className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold border transition cursor-pointer ${
              showViCaption
                ? 'bg-blue-600/20 text-blue-300 border-blue-500/40'
                : 'bg-slate-800/90 text-slate-400 border-slate-700'
            }`}
            title="Bật/tắt thanh thuyết minh bối cảnh Tiếng Việt"
          >
            Phụ đề Việt
          </button>

          <button
            type="button"
            onClick={toggleBookmark}
            className={`p-2 rounded-xl border transition cursor-pointer ${
              bookmarkedSpread === spreadIndex
                ? 'bg-rose-600 text-white border-rose-400 shadow-md'
                : 'bg-slate-800/90 text-slate-300 border-slate-700 hover:text-rose-300'
            }`}
            title="Kẹp dây ruy-băng đỏ đánh dấu trang này"
          >
            <Bookmark className="w-4 h-4 fill-current" />
          </button>

          <button
            type="button"
            onClick={() => setSoundEnabled(!soundEnabled)}
            className="p-2 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-slate-300 border border-slate-700 cursor-pointer"
            title={soundEnabled ? 'Đang bật tiếng giấy lật' : 'Đang tắt tiếng giấy lật'}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 text-emerald-400" /> : <VolumeX className="w-4 h-4 text-slate-500" />}
          </button>

          <button
            type="button"
            onClick={() => setZoomLevel((z) => (z === 1 ? 1.35 : z === 1.35 ? 1.7 : 1))}
            className="px-2.5 py-1.5 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-slate-200 border border-slate-700 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
            title="Phóng to trang sách"
          >
            {zoomLevel > 1 ? <ZoomOut className="w-3.5 h-3.5 text-amber-400" /> : <ZoomIn className="w-3.5 h-3.5" />}
            <span>{Math.round(zoomLevel * 100)}%</span>
          </button>

          <button
            type="button"
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="hidden sm:flex p-2 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-slate-300 border border-slate-700 cursor-pointer"
            title="Mở rộng bàn đọc sách"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-rose-950/70 hover:bg-rose-600 text-rose-300 hover:text-white border border-rose-700/50 cursor-pointer ml-1"
            title="Đóng sách (Esc)"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {rewardToast && (
        <div className="mx-auto mt-2 px-4 py-1.5 rounded-full bg-amber-500/20 border border-amber-400/50 text-amber-200 text-xs font-bold flex items-center gap-2 z-20">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>{rewardToast}</span>
          <button onClick={() => setRewardToast('')} className="text-[10px] underline ml-2 cursor-pointer">Ẩn</button>
        </div>
      )}

      {/* 3D STUDIO READING DESK */}
      <div
        className="flex-1 overflow-auto flex items-center justify-center p-4 sm:p-8 relative"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(30,41,59,0.55) 0%, rgba(7,10,16,0.98) 75%)',
        }}
        onMouseDown={(e) => {
          dragStartX.current = e.clientX;
        }}
        onMouseUp={(e) => {
          if (dragStartX.current === null) return;
          const diff = e.clientX - dragStartX.current;
          dragStartX.current = null;
          if (Math.abs(diff) > 60) {
            if (diff < 0) rtlMode ? triggerFlip('prev') : triggerFlip('next');
            else rtlMode ? triggerFlip('next') : triggerFlip('prev');
          }
        }}
      >
        {loading ? (
          <div className="text-center space-y-3">
            <div className="w-10 h-10 border-3 border-amber-400 border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-xs text-slate-400">Đang mở sách in & tải trang truyện thật...</p>
          </div>
        ) : (
          <div
            className="relative flex items-center justify-center transition-transform duration-300"
            style={{
              transform: `scale(${zoomLevel})`,
              transformOrigin: 'center center',
            }}
          >
            {/* Left Desk Flip Arrow */}
            <button
              type="button"
              onClick={() => (rtlMode ? triggerFlip('next') : triggerFlip('prev'))}
              disabled={(!rtlMode && spreadIndex === 0) || (rtlMode && spreadIndex >= totalSpreads - 1)}
              className="hidden lg:flex mr-5 w-11 h-11 rounded-full bg-slate-900/90 hover:bg-amber-500 text-slate-200 hover:text-slate-950 border border-slate-700 items-center justify-center shadow-xl disabled:opacity-20 transition cursor-pointer z-30"
              title="Lật sang trái (←)"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>

            {/* ================================================================= */}
            {/* THE 3D PHYSICAL HARDCOVER BOOK OBJECT                             */}
            {/* ================================================================= */}
            <div
              className="relative rounded-xl p-2 sm:p-3 bg-gradient-to-b from-[#2A1B12] via-[#1E130C] to-[#140C07] shadow-[0_35px_70px_-15px_rgba(0,0,0,0.92),0_0_0_2px_rgba(180,140,90,0.28)]"
              style={{
                perspective: '2400px',
              }}
            >
              {/* Red Silk Bookmark Ribbon sticking out top of spine */}
              {bookmarkedSpread === spreadIndex && (
                <div
                  className="absolute -top-3 left-1/2 -translate-x-1/2 w-5 h-10 bg-gradient-to-b from-rose-600 to-rose-800 shadow-lg z-40"
                  style={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 80%, 0 100%)' }}
                  title="Trang đã đánh dấu ruy-băng"
                />
              )}

              {/* Stacked Paper Edges + Open Two-Page Spread */}
              <div className="flex items-stretch relative">
                {/* Left Stacked Pages Edge */}
                <div
                  className="rounded-l-sm shrink-0 transition-all duration-500"
                  style={{
                    width: `${leftStackPx}px`,
                    background:
                      'repeating-linear-gradient(90deg, #dfd7c2 0px, #bfb59d 1px, #f3ede0 2px, #d4cbb4 3px)',
                    boxShadow: 'inset -2px 0 4px rgba(0,0,0,0.25)',
                  }}
                />

                {/* Book Spread Stage */}
                <div
                  className={`relative grid grid-cols-2 bg-[#F5EFE0] overflow-visible shadow-inner ${
                    isFullscreen
                      ? 'w-[86vw] max-w-[1140px] h-[76vh] max-h-[780px]'
                      : 'w-[90vw] max-w-[880px] h-[64vh] sm:h-[70vh] max-h-[650px]'
                  }`}
                  style={{ transformStyle: 'preserve-3d' }}
                >
                  {/* LEFT STATIONARY PAGE */}
                  <div
                    onClick={() => (rtlMode ? triggerFlip('next') : triggerFlip('prev'))}
                    className="relative w-full h-full overflow-hidden cursor-pointer group/left"
                  >
                    {renderPageContent(baseLeft, 'left')}

                    {/* Realistic Right-Edge Spine Crease Shadow on Left Page */}
                    <div
                      className="pointer-events-none absolute inset-y-0 right-0 w-10 z-10"
                      style={{
                        background:
                          'linear-gradient(to left, rgba(20,14,8,0.28) 0%, rgba(20,14,8,0.08) 45%, transparent 100%)',
                      }}
                    />

                    {/* Bottom-Left Interactive Corner Curl Hint */}
                    <div
                      className="pointer-events-none absolute bottom-0 left-0 w-8 h-8 group-hover/left:w-12 group-hover/left:h-12 transition-all duration-300 z-20"
                      style={{
                        background: 'linear-gradient(45deg, rgba(0,0,0,0.18) 0%, #fffdf7 48%, rgba(210,198,172,0.9) 52%, transparent 55%)',
                      }}
                    />
                  </div>

                  {/* RIGHT STATIONARY PAGE */}
                  <div
                    onClick={() => (rtlMode ? triggerFlip('prev') : triggerFlip('next'))}
                    className="relative w-full h-full overflow-hidden cursor-pointer group/right"
                  >
                    {renderPageContent(baseRight, 'right')}

                    {/* Realistic Left-Edge Spine Crease Shadow on Right Page */}
                    <div
                      className="pointer-events-none absolute inset-y-0 left-0 w-10 z-10"
                      style={{
                        background:
                          'linear-gradient(to right, rgba(20,14,8,0.3) 0%, rgba(20,14,8,0.08) 45%, transparent 100%)',
                      }}
                    />

                    {/* Bottom-Right Interactive Corner Curl Hint */}
                    <div
                      className="pointer-events-none absolute bottom-0 right-0 w-8 h-8 group-hover/right:w-12 group-hover/right:h-12 transition-all duration-300 z-20"
                      style={{
                        background: 'linear-gradient(315deg, rgba(0,0,0,0.18) 0%, #fffdf7 48%, rgba(210,198,172,0.9) 52%, transparent 55%)',
                      }}
                    />
                  </div>

                  {/* Center Spine Binding Groove Line */}
                  <div className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-[3px] bg-gradient-to-r from-stone-900/40 via-stone-950/60 to-stone-900/40 z-30" />

                  {/* ========================================================= */}
                  {/* 3D ANIMATED TURNING SHEET (FRONT + BACK FACES)            */}
                  {/* ========================================================= */}
                  {turnAnim && (
                    <div
                      className="pointer-events-none absolute top-0 bottom-0 left-1/2 w-1/2 z-40"
                      style={{
                        transformOrigin: 'left center',
                        transformStyle: 'preserve-3d',
                        transition: 'transform 620ms cubic-bezier(0.645, 0.045, 0.355, 1)',
                        transform: `rotateY(${leafRotationDeg}deg)`,
                      }}
                    >
                      {/* Front Face of the Turning Sheet */}
                      <div
                        className="absolute inset-0 w-full h-full overflow-hidden shadow-2xl"
                        style={{
                          backfaceVisibility: 'hidden',
                          WebkitBackfaceVisibility: 'hidden',
                        }}
                      >
                        {renderPageContent(leafFront, 'right')}
                        <div
                          className="absolute inset-0"
                          style={{
                            background:
                              'linear-gradient(to right, rgba(0,0,0,0.22) 0%, transparent 25%, rgba(0,0,0,0.08) 100%)',
                          }}
                        />
                      </div>

                      {/* Back Face of the Turning Sheet */}
                      <div
                        className="absolute inset-0 w-full h-full overflow-hidden shadow-2xl"
                        style={{
                          backfaceVisibility: 'hidden',
                          WebkitBackfaceVisibility: 'hidden',
                          transform: 'rotateY(180deg)',
                        }}
                      >
                        {renderPageContent(leafBack, 'left')}
                        <div
                          className="absolute inset-0"
                          style={{
                            background:
                              'linear-gradient(to left, rgba(0,0,0,0.25) 0%, transparent 25%, rgba(0,0,0,0.08) 100%)',
                          }}
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Right Stacked Pages Edge */}
                <div
                  className="rounded-r-sm shrink-0 transition-all duration-500"
                  style={{
                    width: `${rightStackPx}px`,
                    background:
                      'repeating-linear-gradient(90deg, #f3ede0 0px, #bfb59d 1px, #dfd7c2 2px, #cec4ac 3px)',
                    boxShadow: 'inset 2px 0 4px rgba(0,0,0,0.25)',
                  }}
                />
              </div>
            </div>

            {/* Right Desk Flip Arrow */}
            <button
              type="button"
              onClick={() => (rtlMode ? triggerFlip('prev') : triggerFlip('next'))}
              disabled={(!rtlMode && spreadIndex >= totalSpreads - 1) || (rtlMode && spreadIndex === 0)}
              className="hidden lg:flex ml-5 w-11 h-11 rounded-full bg-slate-900/90 hover:bg-amber-500 text-slate-200 hover:text-slate-950 border border-slate-700 items-center justify-center shadow-xl disabled:opacity-20 transition cursor-pointer z-30"
              title="Lật sang phải (→)"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </div>
        )}
      </div>

      {/* Bottom Page Slider & Quick Navigation Bar */}
      <div className="px-6 py-2.5 bg-[#0D1322]/95 border-t border-slate-800 flex items-center justify-between gap-4 text-xs z-20">
        <button
          type="button"
          onClick={() => (rtlMode ? triggerFlip('next') : triggerFlip('prev'))}
          disabled={(!rtlMode && spreadIndex === 0) || (rtlMode && spreadIndex >= totalSpreads - 1)}
          className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-30 font-bold flex items-center gap-1 cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" /> {rtlMode ? 'Trang Tiếp' : 'Trang Trước'}
        </button>

        <div className="flex-1 max-w-md flex items-center gap-3">
          <span className="text-[11px] text-amber-300 font-mono whitespace-nowrap font-bold">
            Mặt sách {spreadIndex + 1} / {totalSpreads}
          </span>
          <input
            type="range"
            min={0}
            max={Math.max(0, totalSpreads - 1)}
            value={spreadIndex}
            onChange={(e) => setSpreadIndex(Number(e.target.value))}
            className="flex-1 accent-amber-400 cursor-pointer h-1.5"
          />
          {bookmarkedSpread !== null && bookmarkedSpread !== spreadIndex && (
            <button
              type="button"
              onClick={() => setSpreadIndex(bookmarkedSpread)}
              className="text-[11px] text-rose-400 hover:underline whitespace-nowrap font-semibold cursor-pointer"
            >
              Mở trang kẹp nơ #{bookmarkedSpread + 1}
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => (rtlMode ? triggerFlip('prev') : triggerFlip('next'))}
          disabled={(!rtlMode && spreadIndex >= totalSpreads - 1) || (rtlMode && spreadIndex === 0)}
          className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold disabled:opacity-30 flex items-center gap-1 cursor-pointer"
        >
          {rtlMode ? 'Trang Trước' : 'Lật Trang Tiếp'} <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

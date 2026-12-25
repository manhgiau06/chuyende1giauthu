'use client';
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { X, CaretLeft, CaretRight, SpeakerHigh, SpeakerSlash, MagnifyingGlassPlus, MagnifyingGlassMinus, BookmarkSimple, ShoppingCart, BookOpenText, ArrowCounterClockwise, ArrowsLeftRight, ArrowsOut, ArrowsIn, DeviceMobile } from '@phosphor-icons/react';
import api, { getImageUrl } from '../api';

// Synthesize a realistic soft paper page-flip rustle using Web Audio API
function playPaperFlipSound() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const duration = 0.16;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
      const t = i / bufferSize;
      const envelope = Math.sin(Math.PI * t) * Math.pow(1 - t, 0.7);
      data[i] = (Math.random() * 2 - 1) * envelope * 0.25;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1400, ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(650, ctx.currentTime + duration);
    filter.Q.value = 0.9;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.32, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    noise.start();
    noise.stop(ctx.currentTime + duration);
    setTimeout(() => ctx.close().catch(() => {}), 300);
  } catch {
    // Ignore audio restrictions on mobile browsers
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

  // Detect mobile viewport (< 768px) -> default to 1-page touch-swipe mode
  const [isMobileViewport, setIsMobileViewport] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );
  const [singlePageMode, setSinglePageMode] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );

  // Desktop 2-page spread index & Mobile 1-page index (kept synchronized)
  const [spreadIndex, setSpreadIndex] = useState(0);
  const [singlePageIndex, setSinglePageIndex] = useState(1); // start on Cover/Title page (idx 1) on mobile

  // 3D turning animation state (desktop 2-page) & mobile flip transition
  const [turnAnim, setTurnAnim] = useState(null);
  const [mobileSlideAnim, setMobileSlideAnim] = useState(null); // null | 'next' | 'prev'

  // Live interactive touch drag state for responsive finger-follow swipe
  const [dragOffsetX, setDragOffsetX] = useState(0);
  const [isDraggingTouch, setIsDraggingTouch] = useState(false);
  const [showSwipeHint, setShowSwipeHint] = useState(true);

  // Reader controls
  const [rtlMode, setRtlMode] = useState(false); // Right-to-Left Japanese Tankobon mode
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [showViCaption, setShowViCaption] = useState(true);
  const [zoomLevel, setZoomLevel] = useState(1); // 1 | 1.35 | 1.7
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [bookmarkedPage, setBookmarkedPage] = useState(null);
  const [rewardToast, setRewardToast] = useState('');

  const dragStartX = useRef(null);
  const touchRef = useRef({
    startX: 0,
    startY: 0,
    startTime: 0,
    lockedAxis: null, // 'x' | 'y' | null
    active: false,
  });
  const lastTapRef = useRef(0);

  // Listen to screen resize / phone rotation
  useEffect(() => {
    const onResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobileViewport(mobile);
      setSinglePageMode((prev) => {
        if (mobile && !prev) return true;
        return prev;
      });
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Lock body scroll while flipbook is open (prevents iOS/Android rubber-band background scroll)
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && book?.id) {
      const mobileNow = typeof window !== 'undefined' && window.innerWidth < 768;
      setIsMobileViewport(mobileNow);
      setSinglePageMode(mobileNow);
      setZoomLevel(1);
      setDragOffsetX(0);
      setShowSwipeHint(true);
      loadBookChapters(book.id);
      const savedBm = localStorage.getItem(`flipbook_bm_${book.id}`);
      setBookmarkedPage(savedBm !== null ? Number(savedBm) : null);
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
      const resumePageNum = book?.resumePage !== undefined ? Number(book.resumePage) : 0;
      const initSpread = Math.floor(resumePageNum / 2);
      setSpreadIndex(initSpread);
      // Mobile: if resuming from page > 0, jump directly to content page (index = resumePageNum + 2), else show cover (1)
      setSinglePageIndex(resumePageNum > 0 ? resumePageNum + 2 : 1);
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
      { pageType: 'frontispiece', pageNumber: 'I' },
      { pageType: 'title_cover', pageNumber: 'II' },
      ...rawPages.map((p, i) => ({
        ...p,
        displayNum: i + 1,
      })),
      { pageType: 'colophon_cta', pageNumber: 'END' },
    ];
    if (list.length % 2 !== 0) {
      list.push({ pageType: 'endpaper_back', pageNumber: '' });
    }
    return list;
  }, [book, rawPages]);

  // Mobile single-page list omits trailing blank endpaper so swipe ends cleanly on CTA
  const mobileLeafPages = React.useMemo(
    () => allLeafPages.filter((p) => p.pageType !== 'endpaper_back'),
    [allLeafPages]
  );

  const totalSpreads = Math.max(1, Math.ceil(allLeafPages.length / 2));
  const totalMobilePages = Math.max(1, mobileLeafPages.length);

  // Keep singlePageIndex & spreadIndex clamped when chapter changes
  useEffect(() => {
    setSpreadIndex((s) => Math.min(Math.max(0, s), totalSpreads - 1));
    setSinglePageIndex((p) => Math.min(Math.max(0, p), totalMobilePages - 1));
  }, [totalSpreads, totalMobilePages]);

  // Switch cleanly between 1-page and 2-page view keeping current reading position
  const togglePageMode = () => {
    if (singlePageMode) {
      setSpreadIndex(Math.min(totalSpreads - 1, Math.floor(singlePageIndex / 2)));
      setSinglePageMode(false);
    } else {
      setSinglePageIndex(Math.min(totalMobilePages - 1, Math.max(1, spreadIndex * 2)));
      setSinglePageMode(true);
    }
    setZoomLevel(1);
    setDragOffsetX(0);
  };

  // Sync reading progress to backend & localStorage
  useEffect(() => {
    if (!isOpen || !book?.id || loading) return;
    const rawIdx = singlePageMode
      ? Math.max(0, singlePageIndex - 2)
      : Math.max(0, spreadIndex * 2 - 2);
    const currentPageIdx = Math.min(Math.max(0, rawPages.length - 1), rawIdx);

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
      window.dispatchEvent(new Event('reading-history-updated'));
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
  }, [isOpen, book?.id, selectedChapterNum, spreadIndex, singlePageIndex, singlePageMode, loading, rawPages.length]);

  const triggerFlip = useCallback(
    (direction) => {
      setShowSwipeHint(false);

      if (singlePageMode) {
        if (mobileSlideAnim) return;
        const nextIdx = direction === 'next' ? singlePageIndex + 1 : singlePageIndex - 1;
        if (nextIdx < 0 || nextIdx >= totalMobilePages) return;

        if (soundEnabled) playPaperFlipSound();
        setMobileSlideAnim(direction);
        setTimeout(() => {
          setSinglePageIndex(nextIdx);
          setSpreadIndex(Math.floor(nextIdx / 2));
          setMobileSlideAnim(null);
        }, 210);
        return;
      }

      if (turnAnim) return;
      const nextSpread = direction === 'next' ? spreadIndex + 1 : spreadIndex - 1;
      if (nextSpread < 0 || nextSpread >= totalSpreads) return;

      if (soundEnabled) playPaperFlipSound();

      setTurnAnim({ dir: direction, targetSpread: nextSpread, flipped: false });
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setTurnAnim((prev) => (prev ? { ...prev, flipped: true } : null));
        });
      });

      setTimeout(() => {
        setSpreadIndex(nextSpread);
        setSinglePageIndex(Math.min(totalMobilePages - 1, nextSpread * 2));
        setTurnAnim(null);
      }, 560);
    },
    [
      singlePageMode,
      mobileSlideAnim,
      singlePageIndex,
      totalMobilePages,
      turnAnim,
      spreadIndex,
      totalSpreads,
      soundEnabled,
    ]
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

  const currentStep = singlePageMode ? singlePageIndex : spreadIndex;
  const totalSteps = singlePageMode ? totalMobilePages : totalSpreads;

  const toggleBookmark = () => {
    const nextVal = bookmarkedPage === currentStep ? null : currentStep;
    setBookmarkedPage(nextVal);
    if (nextVal === null) localStorage.removeItem(`flipbook_bm_${book.id}`);
    else localStorage.setItem(`flipbook_bm_${book.id}`, String(nextVal));
  };

  // =========================================================================
  // TOUCH SWIPE HANDLERS (MOBILE & TABLET — SMOOTH FINGER-FOLLOW PAGE FLIP)
  // =========================================================================
  const handleTouchStart = (e) => {
    if (e.touches.length !== 1) return; // allow pinch-zoom with 2 fingers
    if (zoomLevel > 1) return; // when zoomed in, let user pan freely
    const t = e.touches[0];
    touchRef.current = {
      startX: t.clientX,
      startY: t.clientY,
      startTime: Date.now(),
      lockedAxis: null,
      active: true,
    };
  };

  const handleTouchMove = (e) => {
    if (!touchRef.current.active || e.touches.length !== 1 || zoomLevel > 1) return;
    const t = e.touches[0];
    const dx = t.clientX - touchRef.current.startX;
    const dy = t.clientY - touchRef.current.startY;

    if (!touchRef.current.lockedAxis) {
      if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy) * 1.15) {
        touchRef.current.lockedAxis = 'x';
        setIsDraggingTouch(true);
      } else if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) {
        touchRef.current.lockedAxis = 'y';
        touchRef.current.active = false;
        return;
      }
    }

    if (touchRef.current.lockedAxis === 'x') {
      // Check bounds and apply gentle elastic resistance at first/last page
      const swipingLeft = dx < 0;
      const dir = swipingLeft ? (rtlMode ? 'prev' : 'next') : (rtlMode ? 'next' : 'prev');
      const atEdge =
        (dir === 'next' && currentStep >= totalSteps - 1) ||
        (dir === 'prev' && currentStep <= 0);
      const clamped = atEdge ? dx * 0.25 : Math.max(-180, Math.min(180, dx));
      setDragOffsetX(clamped);
    }
  };

  const handleTouchEnd = (e) => {
    if (!touchRef.current.active) {
      setIsDraggingTouch(false);
      setDragOffsetX(0);
      return;
    }
    const elapsed = Date.now() - touchRef.current.startTime;
    const endX = e.changedTouches?.[0]?.clientX ?? touchRef.current.startX;
    const dx = endX - touchRef.current.startX;
    const wasHorizontal = touchRef.current.lockedAxis === 'x';

    touchRef.current.active = false;
    touchRef.current.lockedAxis = null;
    setIsDraggingTouch(false);
    setDragOffsetX(0);

    if (wasHorizontal) {
      const triggered = Math.abs(dx) >= 45 || (Math.abs(dx) >= 22 && elapsed < 260);
      if (triggered) {
        if (dx < 0) rtlMode ? triggerFlip('prev') : triggerFlip('next');
        else rtlMode ? triggerFlip('next') : triggerFlip('prev');
      }
    }
  };

  // Single-page smart tap zones (Left 30% = prev, Right 30% = next, Center double-tap = zoom)
  const handleSinglePageTap = (e) => {
    if (e.target.closest('button')) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / Math.max(1, rect.width);
    const now = Date.now();

    // Double-tap center to zoom 100% <-> 150%
    if (relX >= 0.28 && relX <= 0.72) {
      if (now - lastTapRef.current < 300) {
        setZoomLevel((z) => (z === 1 ? 1.5 : 1));
        lastTapRef.current = 0;
      } else {
        lastTapRef.current = now;
      }
      return;
    }

    if (zoomLevel > 1) return;
    if (relX < 0.28) {
      rtlMode ? triggerFlip('next') : triggerFlip('prev');
    } else if (relX > 0.72) {
      rtlMode ? triggerFlip('prev') : triggerFlip('next');
    }
  };

  // Helper to get [leftPage, rightPage] for desktop 2-page spread
  const getSpreadPair = (sIdx) => {
    const pA = allLeafPages[sIdx * 2] || { pageType: 'endpaper_back' };
    const pB = allLeafPages[sIdx * 2 + 1] || { pageType: 'endpaper_back' };
    return rtlMode ? [pB, pA] : [pA, pB];
  };

  const [currLeft, currRight] = getSpreadPair(spreadIndex);

  let baseLeft = currLeft;
  let baseRight = currRight;
  let leafFront = null;
  let leafBack = null;
  let leafRotationDeg = 0;

  if (turnAnim) {
    const [targetLeft, targetRight] = getSpreadPair(turnAnim.targetSpread);
    const movingRightToLeft = (!rtlMode && turnAnim.dir === 'next') || (rtlMode && turnAnim.dir === 'prev');

    if (movingRightToLeft) {
      baseLeft = currLeft;
      baseRight = targetRight;
      leafFront = currRight;
      leafBack = targetLeft;
      leafRotationDeg = turnAnim.flipped ? -180 : 0;
    } else {
      baseLeft = targetLeft;
      baseRight = currRight;
      leafFront = targetRight;
      leafBack = currLeft;
      leafRotationDeg = turnAnim.flipped ? 0 : -180;
    }
  }

  const progressRatio = totalSteps > 1 ? currentStep / (totalSteps - 1) : 0.5;
  const effectiveRatio = rtlMode ? 1 - progressRatio : progressRatio;
  const leftStackPx = Math.round((singlePageMode ? 3 : 4) + effectiveRatio * (singlePageMode ? 6 : 14));
  const rightStackPx = Math.round((singlePageMode ? 3 : 4) + (1 - effectiveRatio) * (singlePageMode ? 6 : 14));

  const borrowCount = book.available_copies_count ?? 0;

  // Compute human-friendly current page label
  const activeMobilePage = mobileLeafPages[singlePageIndex] || mobileLeafPages[0];
  const pageProgressLabel = singlePageMode
    ? activeMobilePage?.displayNum
      ? `Trang ${activeMobilePage.displayNum} / ${rawPages.length}`
      : activeMobilePage?.pageType === 'colophon_cta'
        ? `Hết ${rawPages.length} trang`
        : 'Trang bìa'
    : `Mặt sách ${spreadIndex + 1} / ${totalSpreads}`;

  // Render a single physical book page face
  const renderPageContent = (page, side) => {
    if (!page) return null;
    const resolvedType = page.pageType || (page.image ? 'manga_scan' : page.paragraphs ? 'novel' : '');

    if (resolvedType === 'frontispiece') {
      return (
        <div className="w-full h-full bg-[#F4EFE4] text-[#3B2F2F] p-4 sm:p-8 flex flex-col justify-between relative select-none">
          <div className="border-2 border-double border-[#C8B89A] h-full rounded-sm p-4 sm:p-5 flex flex-col justify-between items-center text-center">
            <div className="text-[10px] tracking-[0.22em] uppercase text-[#8A7658] font-bold">
              Ấn Bản Thư Viện Tri Thức Số
            </div>

            <div className="space-y-2.5 sm:space-y-3 my-auto">
              <div className="w-12 h-12 sm:w-14 sm:h-14 mx-auto rounded-full border-2 border-[#B69B6A] flex items-center justify-center text-[#8B6B38] font-serif-book font-black text-base sm:text-lg">
                藏書
              </div>
              <h3 className="font-serif-book font-bold text-sm sm:text-lg text-[#2C221E] leading-snug">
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
          <div className="text-[10px] uppercase tracking-widest text-[#8A7658] font-semibold text-center">
            Bìa Trong & Đọc Thử {rawPages.length} Trang Đầu
          </div>
          <div className="relative w-[76%] h-[74%] rounded-md overflow-hidden shadow-xl border-4 border-white bg-slate-900">
            <img
              src={getImageUrl(book.cover_image)}
              alt={book.title}
              className="w-full h-full object-contain bg-slate-950"
            />
          </div>
          <div className="text-[11px] font-serif-book font-bold text-[#5C4E3A] text-center">
            {singlePageMode
              ? 'Vuốt sang trái hoặc chạm mép phải để mở trang 1'
              : `Bấm mép trang hoặc phím → để lật đọc ${rawPages.length} trang đầu`}
          </div>
        </div>
      );
    }

    if (resolvedType === 'manga_scan') {
      return (
        <div className="w-full h-full bg-[#FAF8F2] text-slate-900 flex flex-col justify-between relative select-none overflow-hidden">
          {/* Top Running Header */}
          <div className="px-3 sm:px-4 pt-1.5 sm:pt-2 pb-1 flex items-center justify-between text-[9px] text-slate-500 font-mono border-b border-stone-200/70 shrink-0">
            <span className="truncate max-w-[70%] uppercase">{book.title}</span>
            <span className="font-bold text-slate-700">TRANG {page.displayNum}</span>
          </div>

          {/* Real Manga Scan Artwork */}
          <div className="flex-1 min-h-0 flex items-center justify-center p-1 sm:p-2 bg-[#FAF8F2] overflow-hidden relative">
            <img
              src={getImageUrl(page.image)}
              alt={page.caption || `Trang ${page.displayNum}`}
              className="w-full h-full object-contain select-none pointer-events-none"
              draggable={false}
            />

            {/* High-Contrast Vietnamese Scene Subtitle Bar */}
            {showViCaption && page.caption && (
              <div
                style={{ backgroundColor: 'rgba(15, 23, 42, 0.92)' }}
                className="absolute bottom-2 left-2 right-2 px-3 py-1.5 rounded-lg border border-amber-400/60 text-[10px] sm:text-[11px] text-amber-100 font-semibold text-center shadow-xl leading-snug"
              >
                {page.caption}
              </div>
            )}
          </div>

          {/* Outer Page Folio */}
          <div className={`px-3 sm:px-4 py-1 text-[10px] font-serif-book font-bold text-stone-500 shrink-0 ${side === 'left' ? 'text-left' : side === 'center' ? 'text-center' : 'text-right'}`}>
            — {page.displayNum} / {rawPages.length} —
          </div>
        </div>
      );
    }

    if (resolvedType === 'novel') {
      return (
        <div className="w-full h-full bg-[#FCF6E6] text-[#2F2418] p-4 sm:p-7 flex flex-col justify-between relative select-none overflow-y-auto overscroll-contain">
          <div>
            <div className="text-center text-[9px] tracking-[0.2em] uppercase text-[#9A8467] border-b border-[#E5D7BE] pb-1.5 mb-3 font-bold">
              {page.header || book.title}
            </div>

            {page.chapterHeading && (
              <div className="mb-3 text-center">
                <h4 className="font-serif-book font-black text-xs sm:text-base text-[#3D2B1F] tracking-wide">
                  {page.chapterHeading}
                </h4>
                <div className="w-10 h-0.5 bg-[#B89B72] mx-auto mt-1" />
              </div>
            )}

            <div className="space-y-2.5 sm:space-y-3 font-serif-book text-[13px] sm:text-[13.5px] leading-[1.72] text-justify text-[#33261A]">
              {(page.paragraphs || []).map((para, idx) => (
                <p key={idx} className={idx > 0 ? 'indent-5' : ''}>
                  {idx === 0 && page.dropCap ? (
                    <>
                      <span className="float-left font-serif-book font-black text-3xl sm:text-4xl leading-[0.85] mr-2 mt-1 text-[#8B5A2B]">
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

          <div className={`pt-2.5 mt-2 border-t border-[#E8DCC6] text-[10px] font-serif-book font-bold text-[#8A7658] ${side === 'left' ? 'text-left' : side === 'center' ? 'text-center' : 'text-right'}`}>
            Trang {page.pageNumber || page.displayNum} / {rawPages.length}
          </div>
        </div>
      );
    }

    if (resolvedType === 'colophon_cta') {
      return (
        <div className="w-full h-full bg-[#F6EFE0] text-[#2E2318] p-5 sm:p-8 flex flex-col items-center justify-center text-center relative">
          <div className="border-2 border-dashed border-[#BA9B6B] rounded-xl p-4 sm:p-5 w-full h-full flex flex-col items-center justify-center gap-3">
            <div className="px-3 py-1 rounded-full bg-rose-900/15 border border-rose-800/40 text-rose-900 text-[10px] font-black uppercase tracking-widest">
              Hết {rawPages.length} Trang Đọc Thử Miễn Phí
            </div>
            <h3 className="font-serif-book font-black text-base sm:text-lg text-[#2C1E12]">
              Đọc Trọn Bộ Bản Giấy Sắc Nét!
            </h3>
            <p className="text-xs text-[#5E4B35] leading-relaxed max-w-xs">
              Bạn vừa đọc hết <strong>{rawPages.length} trang đầu tiên</strong> của <strong>{book.title}</strong>. Hãy đặt mượn tại thư viện hoặc sở hữu ngay ấn bản trọn bộ để theo dõi diễn biến tiếp theo!
            </p>

            <div className="w-full space-y-2 pt-2 max-w-[240px]">
              {borrowCount > 0 && onBorrow && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onBorrow(book);
                    if (user) onClose();
                  }}
                  className="w-full py-2.5 px-4 rounded-xl bg-blue-700 hover:bg-blue-600 text-white font-bold text-xs shadow-md flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <BookmarkSimple className="w-3.5 h-3.5" /> Mượn Sách Giấy ({borrowCount} bản sẵn)
                </button>
              )}
              {onAddToCart && (!user || user.role === 'reader') && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onAddToCart(book);
                    if (user) onClose();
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
                  setSinglePageIndex(1);
                }}
                className="w-full py-1.5 text-[11px] font-bold text-[#7A6245] hover:underline flex items-center justify-center gap-1 cursor-pointer"
              >
                <ArrowCounterClockwise className="w-3 h-3" /> Lật về lại trang đầu
              </button>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="w-full h-full bg-[#EFE8D8] flex items-center justify-center p-6 select-none">
        <div className="text-center opacity-40 font-serif-book text-xs text-[#6E5D46]">
          TRI THỨC SỐ 
        </div>
      </div>
    );
  };

  // Compute interactive transform for mobile 1-page swipe/flip
  const mobileTransformStyle = (() => {
    if (mobileSlideAnim === 'next') {
      const sign = rtlMode ? 1 : -1;
      return {
        transform: `translateX(${sign * 42}px) rotateY(${sign * 26}deg) scale(0.96)`,
        opacity: 0.35,
        transition: 'transform 200ms ease-out, opacity 200ms ease-out',
      };
    }
    if (mobileSlideAnim === 'prev') {
      const sign = rtlMode ? -1 : 1;
      return {
        transform: `translateX(${sign * 42}px) rotateY(${sign * 26}deg) scale(0.96)`,
        opacity: 0.35,
        transition: 'transform 200ms ease-out, opacity 200ms ease-out',
      };
    }
    if (isDraggingTouch && dragOffsetX !== 0) {
      const rot = Math.max(-18, Math.min(18, dragOffsetX * 0.09));
      return {
        transform: `translateX(${dragOffsetX}px) rotateY(${rot}deg)`,
        transition: 'none',
      };
    }
    return {
      transform: 'translateX(0px) rotateY(0deg)',
      opacity: 1,
      transition: 'transform 240ms cubic-bezier(0.22, 1, 0.36, 1), opacity 200ms ease',
    };
  })();

  return (
    <div role="dialog" aria-modal="true"
      data-keep-dark="true"
      className="fixed inset-0 z-[60] flex flex-col bg-[#070A10]/97 backdrop-blur-lg text-slate-100 select-none animate-fadeIn"
      style={{ height: '100dvh' }}
    >
      {/* Top Studio Control Bar (Responsive for Mobile & Desktop) */}
      <div className="px-3 sm:px-6 py-2.5 sm:py-3 bg-[#0D1322]/95 border-b border-slate-800 flex items-center justify-between gap-2 z-20 shrink-0">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-amber-300 shrink-0">
            <BookOpenText className="w-4 h-4" />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="font-bold text-xs sm:text-sm text-white truncate">
              {book.title}
            </h3>
            <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px] text-slate-400 overflow-hidden">
              {chapters.length > 1 ? (
                <select
                  value={selectedChapterNum}
                  onChange={(e) => {
                    setSelectedChapterNum(Number(e.target.value));
                    setSpreadIndex(0);
                    setSinglePageIndex(1);
                  }}
                  className="bg-slate-900 border border-slate-700 rounded px-1.5 py-0.5 text-[10px] sm:text-[11px] text-amber-300 font-bold"
                >
                  {chapters.map((c) => (
                    <option key={c.chapter_number} value={c.chapter_number}>
                      {c.title}
                    </option>
                  ))}
                </select>
              ) : (
                <span className="text-amber-300 font-semibold truncate hidden sm:inline">
                  {activeChap?.title || 'Chương 1'}
                </span>
              )}
              <span className="px-1.5 sm:px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-[9px] sm:text-[10px] font-bold shrink-0">
                Đọc thử {rawPages.length}/20 trang
              </span>
            </div>
          </div>
        </div>

        {/* Interactive Flipbook Controls */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          {/* 1 Page / 2 Page Mode Toggle */}
          <button
            type="button"
            onClick={togglePageMode}
            className={`px-2 sm:px-2.5 py-1.5 rounded-xl text-[10px] sm:text-[11px] font-bold border flex items-center gap-1 transition cursor-pointer ${
              singlePageMode
                ? 'bg-emerald-600/25 text-emerald-300 border-emerald-500/50'
                : 'bg-slate-800/90 text-slate-300 border-slate-700 hover:text-white'
            }`}
            aria-label={singlePageMode ? 'Đổi sang chế độ xem 2 trang' : 'Đổi sang chế độ xem 1 trang'}
            title={singlePageMode ? 'Đang xem 1 trang (tối ưu vuốt mobile) — bấm để đổi 2 trang' : 'Đang xem sách đôi 2 trang — bấm để đổi 1 trang'}
          >
            {singlePageMode ? <DeviceMobile className="w-3.5 h-3.5" /> : <BookOpenText className="w-3.5 h-3.5" />}
            <span className="hidden xs:inline">{singlePageMode ? '1 Trang' : '2 Trang'}</span>
          </button>

          <button
            type="button"
            onClick={() => setRtlMode(!rtlMode)}
            className={`px-2 sm:px-2.5 py-1.5 rounded-xl text-[10px] sm:text-[11px] font-bold border flex items-center gap-1 transition cursor-pointer ${
              rtlMode
                ? 'bg-amber-500/20 text-amber-300 border-amber-400/50'
                : 'bg-slate-800/90 text-slate-300 border-slate-700 hover:text-white'
            }`}
            title="Chuyển đổi chiều lật sách (Chuẩn Nhật Phải→Trái hoặc Trái→Phải)"
          >
            <ArrowsLeftRight className="w-3.5 h-3.5" />
            <span className="hidden md:inline">{rtlMode ? 'Lật chuẩn Nhật (P→T)' : 'Lật thường (T→P)'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowViCaption(!showViCaption)}
            className={`px-2 sm:px-2.5 py-1.5 rounded-xl text-[10px] sm:text-[11px] font-bold border transition cursor-pointer ${
              showViCaption
                ? 'bg-blue-600/25 text-blue-300 border-blue-500/50'
                : 'bg-slate-800/90 text-slate-400 border-slate-700'
            }`}
            title="Bật/tắt thanh thuyết minh bối cảnh Tiếng Việt"
          >
            <span className="sm:hidden">Vi</span>
            <span className="hidden sm:inline">Phụ đề Việt</span>
          </button>

          <button
            type="button"
            onClick={toggleBookmark}
            className={`p-1.5 sm:p-2 rounded-xl border transition cursor-pointer ${
              bookmarkedPage === currentStep
                ? 'bg-rose-600 text-white border-rose-400 shadow-md'
                : 'bg-slate-800/90 text-slate-300 border-slate-700 hover:text-rose-300'
            }`}
            title="Kẹp dây ruy-băng đỏ đánh dấu trang này"
           aria-label="Kẹp dây ruy-băng đỏ đánh dấu trang này">
            <BookmarkSimple weight="fill" className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </button>

          <button
            type="button"
            onClick={() => setSoundEnabled(!soundEnabled)}
            className="hidden sm:flex p-2 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-slate-300 border border-slate-700 cursor-pointer"
            title={soundEnabled ? 'Đang bật tiếng giấy lật' : 'Đang tắt tiếng giấy lật'}
          >
            {soundEnabled ? <SpeakerHigh className="w-4 h-4 text-emerald-400" /> : <SpeakerSlash className="w-4 h-4 text-slate-500" />}
          </button>

          <button
            type="button"
            onClick={() => setZoomLevel((z) => (z === 1 ? 1.4 : z === 1.4 ? 1.75 : 1))}
            className="px-2 sm:px-2.5 py-1.5 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-slate-200 border border-slate-700 text-[10px] sm:text-[11px] font-bold flex items-center gap-1 cursor-pointer"
            title="Phóng to trang sách"
          >
            {zoomLevel > 1 ? <MagnifyingGlassMinus className="w-3.5 h-3.5 text-amber-400" /> : <MagnifyingGlassPlus className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{Math.round(zoomLevel * 100)}%</span>
          </button>

          <button
            type="button"
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="hidden md:flex p-2 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-slate-300 border border-slate-700 cursor-pointer"
            title="Mở rộng bàn đọc sách"
          >
            {isFullscreen ? <ArrowsIn className="w-4 h-4" /> : <ArrowsOut className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 sm:p-2 rounded-xl bg-rose-950/70 hover:bg-rose-600 text-rose-300 hover:text-white border border-rose-700/50 cursor-pointer ml-0.5"
            title="Đóng sách (Esc)"
           aria-label="Đóng sách (Esc)">
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {rewardToast && (
        <div className="mx-auto mt-1.5 px-3.5 py-1 rounded-full bg-amber-500/20 border border-amber-400/50 text-amber-200 text-[11px] font-bold flex items-center gap-2 z-20 shrink-0">
          
          <span>{rewardToast}</span>
          <button onClick={() => setRewardToast('')} className="text-[10px] underline ml-1 cursor-pointer">Ẩn</button>
        </div>
      )}

      {/* 3D STUDIO READING DESK (SUPPORTS BOTH MOUSE DRAG & MOBILE TOUCH SWIPE) */}
      <div
        className="flex-1 min-h-0 overflow-auto flex items-center justify-center p-2 sm:p-6 relative"
        style={{
          background: 'radial-gradient(ellipse at center, rgba(30,41,59,0.55) 0%, rgba(7,10,16,0.98) 75%)',
          touchAction: zoomLevel > 1 ? 'pan-x pan-y' : 'pan-y',
        }}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onMouseDown={(e) => {
          dragStartX.current = e.clientX;
        }}
        onMouseUp={(e) => {
          if (dragStartX.current === null) return;
          const diff = e.clientX - dragStartX.current;
          dragStartX.current = null;
          if (Math.abs(diff) > 55) {
            if (diff < 0) rtlMode ? triggerFlip('prev') : triggerFlip('next');
            else rtlMode ? triggerFlip('next') : triggerFlip('prev');
          }
        }}
      >
        {loading ? (
          <div className="text-center space-y-3">
            <div className="w-10 h-10 border-3 border-amber-400 border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-xs text-slate-400">Đang mở sách in & tải 20 trang đọc thử...</p>
          </div>
        ) : singlePageMode ? (
          /* ================================================================= */
          /* MOBILE-FIRST 1-PAGE INTERACTIVE TOUCH-SWIPE BOOK                  */
          /* ================================================================= */
          <div className="relative flex flex-col items-center justify-center w-full h-full">
            <div
              className="relative transition-transform duration-200"
              style={{
                transform: `scale(${zoomLevel})`,
                transformOrigin: 'center center',
                perspective: '1600px',
              }}
            >
              <div
                onClick={handleSinglePageTap}
                className="relative rounded-xl p-1.5 sm:p-2 bg-gradient-to-b from-[#2A1B12] via-[#1E130C] to-[#140C07] shadow-[0_24px_55px_-10px_rgba(0,0,0,0.92),0_0_0_2px_rgba(180,140,90,0.28)]"
                style={mobileTransformStyle}
              >
                {/* Red Silk Bookmark Ribbon */}
                {bookmarkedPage === singlePageIndex && (
                  <div
                    className="absolute -top-2.5 right-6 w-4 h-9 bg-gradient-to-b from-rose-600 to-rose-800 shadow-lg z-40"
                    style={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 80%, 0 100%)' }}
                  />
                )}

                <div className="flex items-stretch">
                  {/* Thin Left Spine Edge */}
                  <div
                    className="rounded-l-sm shrink-0"
                    style={{
                      width: `${leftStackPx}px`,
                      background: 'linear-gradient(90deg, #3b281c, #6e523a, #2c1e15)',
                    }}
                  />

                  {/* Crisp Full-Width Single Page */}
                  <div className="relative w-[88vw] max-w-[460px] h-[70dvh] max-h-[680px] bg-[#F5EFE0] overflow-hidden shadow-inner">
                    {renderPageContent(activeMobilePage, 'center')}

                    {/* Subtle Spine Binding Shadow on Left */}
                    <div
                      className="pointer-events-none absolute inset-y-0 left-0 w-5 z-10"
                      style={{
                        background: 'linear-gradient(to right, rgba(20,14,8,0.22) 0%, transparent 100%)',
                      }}
                    />

                    {/* Bottom-Right Page Curl Hint */}
                    <div
                      className="pointer-events-none absolute bottom-0 right-0 w-7 h-7 z-20"
                      style={{
                        background:
                          'linear-gradient(315deg, rgba(0,0,0,0.18) 0%, #fffdf7 48%, rgba(210,198,172,0.9) 52%, transparent 55%)',
                      }}
                    />
                  </div>

                  {/* Right Stacked Pages Edge */}
                  <div
                    className="rounded-r-sm shrink-0 transition-all duration-300"
                    style={{
                      width: `${rightStackPx}px`,
                      background: 'repeating-linear-gradient(90deg, #f3ede0 0px, #bfb59d 1px, #dfd7c2 2px)',
                    }}
                  />
                </div>
              </div>
            </div>

            {/* First-visit swipe hint pill on mobile */}
            {showSwipeHint && isMobileViewport && (
              <div className="mt-2.5 px-3 py-1 rounded-full bg-slate-900/90 border border-amber-400/40 text-amber-200 text-[10px] font-bold flex items-center gap-1.5 shadow-lg">
                <span> Vuốt trái / phải để lật trang · Nhấn đúp để phóng to</span>
              </div>
            )}
          </div>
        ) : (
          /* ================================================================= */
          /* DESKTOP / TABLET 3D PHYSICAL HARDCOVER 2-PAGE SPREAD              */
          /* ================================================================= */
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
              className="hidden md:flex mr-3 lg:mr-5 w-10 h-10 lg:w-11 lg:h-11 rounded-full bg-slate-900/90 hover:bg-amber-500 text-slate-200 hover:text-slate-950 border border-slate-700 items-center justify-center shadow-xl disabled:opacity-20 transition cursor-pointer z-30"
              title="Lật sang trái (←)"
            >
              <CaretLeft className="w-6 h-6" />
            </button>

            <div
              className="relative rounded-xl p-2 sm:p-3 bg-gradient-to-b from-[#2A1B12] via-[#1E130C] to-[#140C07] shadow-[0_35px_70px_-15px_rgba(0,0,0,0.92),0_0_0_2px_rgba(180,140,90,0.28)]"
              style={{ perspective: '2400px' }}
            >
              {/* Red Silk Bookmark Ribbon sticking out top of spine */}
              {bookmarkedPage === spreadIndex && (
                <div
                  className="absolute -top-3 left-1/2 -translate-x-1/2 w-5 h-10 bg-gradient-to-b from-rose-600 to-rose-800 shadow-lg z-40"
                  style={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 80%, 0 100%)' }}
                  title="Trang đã đánh dấu ruy-băng"
                />
              )}

              <div className="flex items-stretch relative">
                {/* Left Stacked Pages Edge */}
                <div
                  className="rounded-l-sm shrink-0 transition-all duration-500"
                  style={{
                    width: `${leftStackPx}px`,
                    background: 'repeating-linear-gradient(90deg, #dfd7c2 0px, #bfb59d 1px, #f3ede0 2px, #d4cbb4 3px)',
                    boxShadow: 'inset -2px 0 4px rgba(0,0,0,0.25)',
                  }}
                />

                {/* Book Spread Stage */}
                <div
                  className={`relative grid grid-cols-2 bg-[#F5EFE0] overflow-visible shadow-inner ${
                    isFullscreen
                      ? 'w-[86vw] max-w-[1140px] h-[76dvh] max-h-[780px]'
                      : 'w-[86vw] max-w-[880px] h-[64dvh] sm:h-[70dvh] max-h-[650px]'
                  }`}
                  style={{ transformStyle: 'preserve-3d' }}
                >
                  {/* LEFT STATIONARY PAGE */}
                  <div
                    onClick={() => (rtlMode ? triggerFlip('next') : triggerFlip('prev'))}
                    className="relative w-full h-full overflow-hidden cursor-pointer group/left"
                  >
                    {renderPageContent(baseLeft, 'left')}
                    <div
                      className="pointer-events-none absolute inset-y-0 right-0 w-10 z-10"
                      style={{
                        background: 'linear-gradient(to left, rgba(20,14,8,0.28) 0%, rgba(20,14,8,0.08) 45%, transparent 100%)',
                      }}
                    />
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
                    <div
                      className="pointer-events-none absolute inset-y-0 left-0 w-10 z-10"
                      style={{
                        background: 'linear-gradient(to right, rgba(20,14,8,0.3) 0%, rgba(20,14,8,0.08) 45%, transparent 100%)',
                      }}
                    />
                    <div
                      className="pointer-events-none absolute bottom-0 right-0 w-8 h-8 group-hover/right:w-12 group-hover/right:h-12 transition-all duration-300 z-20"
                      style={{
                        background: 'linear-gradient(315deg, rgba(0,0,0,0.18) 0%, #fffdf7 48%, rgba(210,198,172,0.9) 52%, transparent 55%)',
                      }}
                    />
                  </div>

                  {/* Center Spine Binding Groove Line */}
                  <div className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-[3px] bg-gradient-to-r from-stone-900/40 via-stone-950/60 to-stone-900/40 z-30" />

                  {/* 3D ANIMATED TURNING SHEET */}
                  {turnAnim && (
                    <div
                      className="pointer-events-none absolute top-0 bottom-0 left-1/2 w-1/2 z-40"
                      style={{
                        transformOrigin: 'left center',
                        transformStyle: 'preserve-3d',
                        transition: 'transform 560ms cubic-bezier(0.645, 0.045, 0.355, 1)',
                        transform: `rotateY(${leafRotationDeg}deg)`,
                      }}
                    >
                      <div
                        className="absolute inset-0 w-full h-full overflow-hidden shadow-2xl"
                        style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}
                      >
                        {renderPageContent(leafFront, 'right')}
                        <div
                          className="absolute inset-0"
                          style={{
                            background: 'linear-gradient(to right, rgba(0,0,0,0.22) 0%, transparent 25%, rgba(0,0,0,0.08) 100%)',
                          }}
                        />
                      </div>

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
                            background: 'linear-gradient(to left, rgba(0,0,0,0.25) 0%, transparent 25%, rgba(0,0,0,0.08) 100%)',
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
                    background: 'repeating-linear-gradient(90deg, #f3ede0 0px, #bfb59d 1px, #dfd7c2 2px, #cec4ac 3px)',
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
              className="hidden md:flex ml-3 lg:ml-5 w-10 h-10 lg:w-11 lg:h-11 rounded-full bg-slate-900/90 hover:bg-amber-500 text-slate-200 hover:text-slate-950 border border-slate-700 items-center justify-center shadow-xl disabled:opacity-20 transition cursor-pointer z-30"
              title="Lật sang phải (→)"
            >
              <CaretRight className="w-6 h-6" />
            </button>
          </div>
        )}
      </div>

      {/* Bottom Page Slider & Touch-Friendly Navigation Bar */}
      <div
        className="px-3 sm:px-6 py-2.5 bg-[#0D1322]/95 border-t border-slate-800 flex items-center justify-between gap-2 sm:gap-4 text-xs z-20 shrink-0"
        style={{ paddingBottom: 'max(0.625rem, env(safe-area-inset-bottom))' }}
      >
        <button
          type="button"
          onClick={() => (rtlMode ? triggerFlip('next') : triggerFlip('prev'))}
          disabled={(!rtlMode && currentStep === 0) || (rtlMode && currentStep >= totalSteps - 1)}
          className="px-2.5 sm:px-3.5 py-2 sm:py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-30 font-bold flex items-center gap-1 cursor-pointer active:scale-95 shrink-0"
        >
          <CaretLeft className="w-4 h-4" />
          <span className="hidden sm:inline">{rtlMode ? 'Trang Tiếp' : 'Trang Trước'}</span>
        </button>

        <div className="flex-1 max-w-md flex items-center gap-2 sm:gap-3 min-w-0">
          <span className="text-[11px] text-amber-300 font-mono whitespace-nowrap font-bold">
            {pageProgressLabel}
          </span>
          <input
            type="range"
            min={0}
            max={Math.max(0, totalSteps - 1)}
            value={currentStep}
            onChange={(e) => {
              const val = Number(e.target.value);
              if (singlePageMode) {
                setSinglePageIndex(val);
                setSpreadIndex(Math.floor(val / 2));
              } else {
                setSpreadIndex(val);
                setSinglePageIndex(Math.min(totalMobilePages - 1, val * 2));
              }
            }}
            className="flex-1 accent-amber-400 cursor-pointer h-2 min-w-[60px]"
          />
          {bookmarkedPage !== null && bookmarkedPage !== currentStep && (
            <button
              type="button"
              onClick={() => {
                if (singlePageMode) setSinglePageIndex(bookmarkedPage);
                else setSpreadIndex(bookmarkedPage);
              }}
              className="hidden sm:inline text-[11px] text-rose-400 hover:underline whitespace-nowrap font-semibold cursor-pointer"
            >
              Mở kẹp nơ #{bookmarkedPage + 1}
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => (rtlMode ? triggerFlip('prev') : triggerFlip('next'))}
          disabled={(!rtlMode && currentStep >= totalSteps - 1) || (rtlMode && currentStep === 0)}
          className="px-2.5 sm:px-3.5 py-2 sm:py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold disabled:opacity-30 flex items-center gap-1 cursor-pointer active:scale-95 shrink-0"
        >
          <span className="hidden sm:inline">{rtlMode ? 'Trang Trước' : 'Lật Trang Tiếp'}</span>
          <CaretRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

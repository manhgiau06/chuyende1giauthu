'use client';
import React, { useState, useEffect, useMemo, useRef, useCallback, Suspense, lazy } from 'react';
import { CaretLeft, CaretRight, Play, Pause, BookOpenText, Eye, SpeakerHigh, SpeakerSlash, FilmStrip, Image, Star, ArrowsLeftRight, Sliders, ArrowSquareOut } from '@phosphor-icons/react';
import api, { getImageUrl } from '../api';

const BannerManagerModal = lazy(() => import('./BannerManagerModal'));

const DEFAULT_VIDEO_SLIDES = [
  {
    id: 'video-shonen-legends',
    title: 'Đại Tiệc Siêu Phẩm Shonen & Hành Động',
    highlight: 'One Piece • JoJo Part 7 Màu • Solo Leveling',
    subtitle:
      'Hành trình phiêu lưu bùng nổ từ Đại Hải Trình tới trường đua Steel Ball Run bản màu — hỗ trợ lật xem thử 20 trang đầu sắc nét ngay trên trình đọc 3D.',
    badge: 'Video Trailer • Shonen',
    media_type: 'video',
    media_url: '/banners/trailer-shonen-legends.mp4',
    poster_url: '/banners/poster-shonen-legends.jpg',
    cta_label: 'Xem Siêu Phẩm One Piece',
    cta_url: '',
    book_id: 18,
    is_active: true,
  },
  {
    id: 'video-seinen-classics',
    title: 'Kiệt Tác Seinen & Kiếm Đạo Huyền Thoại',
    highlight: 'Berserk • Vagabond • Attack on Titan',
    subtitle:
      'Những trang vẽ mực đỉnh cao lịch sử manga Nhật Bản — bản in tuyển chọn, có sẵn cả mượn trực tuyến lẫn mua sưu tầm bọc plastic chống ẩm.',
    badge: 'Video Trailer • Seinen Kinh Điển',
    media_type: 'video',
    media_url: '/banners/trailer-seinen-classics.mp4',
    poster_url: '/banners/poster-seinen-classics.jpg',
    cta_label: 'Khám Phá Berserk Tập 1',
    cta_url: '',
    book_id: 52,
    is_active: true,
  },
  {
    id: 'video-fantasy-collection',
    title: 'Thế Giới Kỳ Ảo & Trải Nghiệm Lật Trang 3D',
    highlight: 'Frieren • Dandadan • Record of Ragnarok',
    subtitle:
      'Đắm mình vào các bộ truyện tranh màu và hành động kỳ ảo ăn khách nhất năm — giao nhanh toàn quốc, Freeship tự động đơn từ 200.000đ.',
    badge: 'Video Trailer • Kỳ Ảo',
    media_type: 'video',
    media_url: '/banners/trailer-fantasy-collection.mp4',
    poster_url: '/banners/poster-fantasy-collection.jpg',
    cta_label: 'Đọc Thử Frieren Ngay',
    cta_url: '',
    book_id: 41,
    is_active: true,
  },
];

const SPOTLIGHT_BADGES = [
  'Siêu Phẩm Đề Cử',
  'Đọc Thử 20 Trang Thật',
  'Bán Chạy Tuần Này',
  'Kinh Điển Không Thể Bỏ Lỡ',
  'Tuyển Tập Nổi Bật',
];

const PRIORITY_KEYWORDS = [
  'jojo',
  'one piece',
  'berserk',
  'vagabond',
  'one-punch man',
  'solo leveling',
  'attack on titan',
  'frieren',
  'record of ragnarok',
  'dandadan',
  'kaguya-sama',
  'chainsaw man',
];

function formatVnd(amount) {
  const num = Number(amount || 0);
  if (!num) return '';
  return `${num.toLocaleString('vi-VN')}đ`;
}

export default function HeroBannerCarousel({
  catalogBooks = [],
  theme = 'dark',
  user = null,
  onSelectBook,
  onOpenFlipbook,
  onExploreCatalog,
}) {
  const [customSlides, setCustomSlides] = useState(DEFAULT_VIDEO_SLIDES);
  const [autoPlayMs, setAutoPlayMs] = useState(7500);
  const [activeIndex, setActiveIndex] = useState(0);
  const [slideDirection, setSlideDirection] = useState('next');
  const [isHovered, setIsHovered] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [isTabHidden, setIsTabHidden] = useState(false);
  const [isManagerOpen, setIsManagerOpen] = useState(false);
  const [marqueeReverse, setMarqueeReverse] = useState(false);
  const [marqueePaused, setMarqueePaused] = useState(false);

  const touchStartX = useRef(null);
  const touchStartY = useRef(null);
  const videoRef = useRef(null);

  const isStaff = Boolean(user && (user.role === 'admin' || user.role === 'librarian'));
  const isLight = theme === 'light';

  // Fetch custom admin/librarian banner slides (if any configured)
  const fetchBannerConfig = useCallback(async () => {
    try {
      const res = await api.get('/banner-slides');
      if (Array.isArray(res.data?.slides)) {
        setCustomSlides(res.data.slides.filter((s) => s && s.is_active !== false));
      }
      if (Number(res.data?.auto_play_ms) >= 2500) {
        setAutoPlayMs(Number(res.data.auto_play_ms));
      }
    } catch {
      // Fallback smoothly to curated catalog slides
    }
  }, []);

  useEffect(() => {
    fetchBannerConfig();
  }, [fetchBannerConfig]);

  // Pause timers when browser tab is hidden
  useEffect(() => {
    const onVisChange = () => setIsTabHidden(document.hidden);
    document.addEventListener('visibilitychange', onVisChange);
    return () => document.removeEventListener('visibilitychange', onVisChange);
  }, []);

  // Pick featured spotlight books from real catalog
  const spotlightBooks = useMemo(() => {
    const withCovers = (catalogBooks || []).filter((b) => b && b.cover_image);
    if (withCovers.length === 0) return [];

    const chosen = [];
    const usedIds = new Set();

    // Prioritize iconic blockbuster titles first
    for (const kw of PRIORITY_KEYWORDS) {
      if (chosen.length >= 5) break;
      const found = withCovers.find(
        (b) => !usedIds.has(b.id) && (b.title || '').toLowerCase().includes(kw)
      );
      if (found) {
        chosen.push(found);
        usedIds.add(found.id);
      }
    }

    // Fill remaining slots by views / rating / recency
    if (chosen.length < 5) {
      const sortedRest = withCovers
        .filter((b) => !usedIds.has(b.id))
        .sort((a, b) => Number(b.views_count || 0) - Number(a.views_count || 0) || Number(b.id) - Number(a.id));
      for (const b of sortedRest) {
        if (chosen.length >= 5) break;
        chosen.push(b);
        usedIds.add(b.id);
      }
    }

    return chosen;
  }, [catalogBooks]);

  // Covers for the 3D vertical wall (Slide 1) and horizontal auto-running filmstrip
  const marqueeBooks = useMemo(() => {
    const list = (catalogBooks || []).filter((b) => b && b.cover_image);
    if (list.length === 0) return [];
    return list.slice(0, 18);
  }, [catalogBooks]);

  // Build unified slides array: all custom/default media slides + 4 deduplicated spotlight books
  const slides = useMemo(() => {
    const list = [];
    const linkedBookIds = new Set();

    for (const cs of customSlides) {
      const linkedBook = cs.book_id
        ? catalogBooks.find((b) => Number(b.id) === Number(cs.book_id)) || null
        : null;
      if (linkedBook) linkedBookIds.add(Number(linkedBook.id));
      list.push({
        id: cs.id,
        kind: 'custom',
        badge: cs.badge || (cs.media_type === 'video' ? 'Video Giới Thiệu' : 'Banner Nổi Bật'),
        title: cs.title,
        highlight: cs.highlight || '',
        subtitle: cs.subtitle || '',
        mediaType: cs.media_type === 'video' ? 'video' : 'image',
        mediaUrl: cs.media_url,
        posterUrl: cs.poster_url || linkedBook?.cover_image || '',
        ctaLabel: cs.cta_label || 'Khám Phá Ngay',
        ctaUrl: cs.cta_url || '',
        book: linkedBook,
      });
    }

    // Prioritize spotlight books not already linked by customSlides
    const preferredBooks = spotlightBooks.filter((b) => !linkedBookIds.has(Number(b.id)));
    const remainingBooks = spotlightBooks.filter((b) => linkedBookIds.has(Number(b.id)));
    const chosenBooks = [...preferredBooks, ...remainingBooks].slice(0, 4);

    chosenBooks.forEach((book, idx) => {
      list.push({
        id: `book-slide-${book.id}`,
        kind: 'book',
        badge: SPOTLIGHT_BADGES[idx % SPOTLIGHT_BADGES.length],
        title: book.title,
        highlight: book.author ? `Tác giả: ${book.author}` : '',
        subtitle:
          book.description ||
          'Bản in tuyển chọn sắc nét, hỗ trợ đọc thử miễn phí 20 trang đầu ngay trên trình đọc lật trang 3D và giao nhanh toàn quốc.',
        mediaType: 'image',
        mediaUrl: book.cover_image,
        posterUrl: book.cover_image,
        ctaLabel: 'Xem Chi Tiết',
        ctaUrl: '',
        book,
      });
    });

    if (list.length === 0) {
      list.push({
        id: 'fallback-editorial',
        kind: 'custom',
        badge: 'Không Gian Tri Thức',
        title: 'Đắm Mình Vào Từng Trang Sách',
        highlight: 'Mượn Tiện Lợi & Mua Chu Đáo',
        subtitle:
          'Trải nghiệm mượn sách giấy trực tuyến, lật xem thử 20 trang đầu trước khi chọn và giao nhanh toàn quốc.',
        mediaType: 'image',
        mediaUrl: '/login-bg.jpg',
        posterUrl: '/login-bg.jpg',
        ctaLabel: 'Khám Phá Kho Sách',
        ctaUrl: '',
        book: null,
      });
    }

    return list;
  }, [customSlides, spotlightBooks, catalogBooks]);

  // Keep activeIndex in bounds when slides change
  const safeIndex = slides.length > 0 ? activeIndex % slides.length : 0;
  const activeSlide = slides[safeIndex] || slides[0];
  const backdropUrl =
    activeSlide?.mediaType === 'video'
      ? activeSlide.posterUrl || activeSlide.book?.cover_image
      : activeSlide?.mediaUrl;
  const metaChipClass = `inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs font-medium backdrop-blur-sm ${
    isLight
      ? 'bg-white/80 text-[#2E2547] border-[#D8CEEE]'
      : 'bg-[#151821]/80 text-slate-200 border-white/15'
  }`;
  const mediaTagClass =
    'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-950/75 text-slate-100 text-[10px] font-semibold tracking-wide border border-white/15 backdrop-blur-sm';
  const isAutoPlaying = !isHovered && !isTabHidden && !isManagerOpen && slides.length > 1;

  const goToSlide = useCallback(
    (nextIdx, dir = 'next') => {
      if (slides.length <= 1) return;
      const wrapped = ((nextIdx % slides.length) + slides.length) % slides.length;
      setSlideDirection(dir);
      setActiveIndex(wrapped);
    },
    [slides.length]
  );

  const handleNext = useCallback(() => goToSlide(safeIndex + 1, 'next'), [goToSlide, safeIndex]);
  const handlePrev = useCallback(() => goToSlide(safeIndex - 1, 'prev'), [goToSlide, safeIndex]);

  // Auto-advance interval
  useEffect(() => {
    if (!isAutoPlaying) return;
    const timer = setInterval(() => {
      setSlideDirection('next');
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, autoPlayMs);
    return () => clearInterval(timer);
  }, [isAutoPlaying, autoPlayMs, slides.length]);

  // Ensure active video auto-plays cleanly
  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    vid.muted = isMuted;
    const p = vid.play?.();
    if (p && typeof p.catch === 'function') p.catch(() => {});
  }, [safeIndex, isMuted]);

  // Mobile Touch Swipe handlers
  const handleTouchStart = (e) => {
    if (!e.touches || e.touches.length !== 1) return;
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null || !e.changedTouches?.[0]) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    const dy = e.changedTouches[0].clientY - touchStartY.current;
    touchStartX.current = null;
    touchStartY.current = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      if (dx < 0) handleNext();
      else handlePrev();
    }
  };

  const handleCustomCta = (slide) => {
    if (slide.book && onSelectBook) {
      onSelectBook(slide.book);
      return;
    }
    if (slide.ctaUrl) {
      if (slide.ctaUrl.startsWith('http://') || slide.ctaUrl.startsWith('https://')) {
        window.open(slide.ctaUrl, '_blank', 'noopener,noreferrer');
      } else {
        window.location.href = slide.ctaUrl;
      }
      return;
    }
    onExploreCatalog?.();
  };

  // Helper to get companion covers for a spotlight book slide
  const companionCovers = useMemo(() => {
    if (!activeSlide || activeSlide.kind !== 'book') return [];
    const others = marqueeBooks.filter((b) => b.id !== activeSlide.book?.id);
    return others.slice(0, 2);
  }, [activeSlide, marqueeBooks]);

  return (
    <section
      aria-label="Banner trình chiếu ảnh và video nổi bật"
      aria-roledescription="carousel"
      className="space-y-3"
    >
      {/* ================================================================== */}
      {/* 1. MAIN AUTO-SLIDING HERO SHOWCASE (IMAGES & VIDEOS) */}
      {/* ================================================================== */}
      <div
        data-keep-dark={isLight ? undefined : 'true'}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className={`relative overflow-hidden rounded-2xl sm:rounded-3xl transition-colors duration-300 select-none border ${
          isLight
            ? 'bg-gradient-to-br from-[#EAE3F7] via-[#F3EEFB] to-[#E5DCFA] text-[#18132B] border-[#D4C7EE] shadow-md'
            : 'bg-gradient-to-br from-[#0F1524] via-[#172036] to-[#101625] text-white border-[#283146] shadow-xl'
        }`}
      >
        {/* Atmospheric Full-Bleed Backdrop Layer — Identical Across All Slides */}
        {backdropUrl && (
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            <img
              key={`bg-${activeSlide?.id}`}
              src={getImageUrl(backdropUrl)}
              alt=""
              aria-hidden="true"
              className={`w-full h-full object-cover object-center scale-110 blur-[1.5px] hero-ken-burns transition-opacity duration-700 ${
                isLight ? 'opacity-30' : 'opacity-35'
              }`}
            />
            {isLight ? (
              <>
                <div className="absolute inset-0 bg-gradient-to-r from-[#EFEAF9]/90 via-[#EFEAF9]/60 to-[#E5DCFA]/30" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#EFEAF9]/75 via-transparent to-transparent" />
              </>
            ) : (
              <>
                <div className="absolute inset-0 bg-gradient-to-r from-[#0F1524]/90 via-[#151D30]/65 to-[#121A2E]/35" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0F1524]/80 via-transparent to-transparent" />
              </>
            )}
          </div>
        )}

        {/* Top-right floating toolbar (Admin/Librarian Media Manager) */}
        {isStaff && (
          <div className="absolute top-3.5 right-3.5 sm:top-5 sm:right-5 z-20 flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsManagerOpen(true)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold backdrop-blur-md border transition-all cursor-pointer shadow-sm hover:scale-[1.03] active:scale-95 ${
                isLight
                  ? 'bg-slate-900 text-white border-slate-800 hover:bg-slate-800'
                  : 'bg-amber-500/90 text-slate-950 border-amber-400 hover:bg-amber-400'
              }`}
              title="Thêm hoặc chỉnh sửa Video / Ảnh tự chạy trên Banner"
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>Quản lý Ảnh / Video</span>
            </button>
          </div>
        )}

        {/* Main Slide Grid Content */}
        <div
          key={`${activeSlide?.id}-${safeIndex}`}
          aria-live="polite"
          className={`relative z-10 px-3.5 pt-3.5 pb-9 sm:px-8 sm:pt-8 sm:pb-14 md:px-12 md:pt-10 md:pb-14 grid grid-cols-1 lg:grid-cols-12 gap-3 lg:gap-8 items-center min-h-0 sm:min-h-[380px] touch-pan-y ${
            slideDirection === 'next' ? 'hero-slide-next' : 'hero-slide-prev'
          }`}
        >
          {/* ================= LEFT COLUMN: 100% UNIFIED COPY & CTAs ================= */}
          <div className="lg:col-span-7 space-y-2 sm:space-y-4">
            {/* Row 1: Unified Badges (single horizontal row on mobile with fade hint) */}
            <div className={`flex flex-nowrap sm:flex-wrap items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar pr-4 sm:pr-0 [mask-image:linear-gradient(90deg,#000_0%,#000_92%,transparent_100%)] sm:[mask-image:none] ${isStaff ? 'pr-32 sm:pr-0' : ''}`}>
              <span
                className={`inline-flex items-center gap-1.5 px-2 sm:px-2.5 py-0.5 sm:py-1 text-[10px] sm:text-xs font-semibold rounded-md border backdrop-blur-sm whitespace-nowrap shrink-0 ${
                  isLight
                    ? 'bg-white/85 text-amber-800 border-amber-200/90'
                    : 'bg-[#151821]/80 text-amber-300 border-white/15'
                }`}
              >
                {activeSlide?.mediaType === 'video' ? (
                  <FilmStrip className={`w-3.5 h-3.5 shrink-0 ${isLight ? 'text-amber-700' : 'text-amber-400'}`} />
                ) : (
                  <BookOpenText className={`w-3.5 h-3.5 shrink-0 ${isLight ? 'text-amber-700' : 'text-amber-400'}`} />
                )}
                <span>{activeSlide?.badge}</span>
              </span>

              {activeSlide?.book?.category?.name && (
                <span
                  className={`inline-flex items-center px-2 sm:px-2.5 py-0.5 sm:py-1 text-[10px] sm:text-xs font-medium rounded-md border backdrop-blur-sm whitespace-nowrap shrink-0 ${
                    isLight
                      ? 'bg-white/80 text-[#3B3256] border-[#D4C7EE]'
                      : 'bg-[#151821]/80 text-slate-200 border-white/15'
                  }`}
                >
                  {activeSlide.book.category.name}
                </span>
              )}
            </div>

            {/* Row 2: Unified Heading + Highlight */}
            <div className="space-y-0.5 sm:space-y-1.5">
              <h2
                className={`font-serif-book text-lg sm:text-3xl md:text-[36px] font-bold leading-snug sm:leading-tight tracking-tight line-clamp-2 ${
                  isLight ? 'text-[#18132B]' : 'text-white'
                }`}
              >
                {activeSlide?.title}
              </h2>
              {activeSlide?.highlight && (
                <p
                  className={`text-xs sm:text-base font-semibold truncate ${
                    isLight ? 'text-violet-800' : 'text-amber-400'
                  }`}
                >
                  {activeSlide.highlight}
                </p>
              )}
            </div>

            {/* Row 3: Unified Subtitle / Synopsis (Desktop & Tablet — keeps mobile above the fold) */}
            <p
              className={`hidden sm:block text-sm md:text-[15px] leading-relaxed font-sans-book line-clamp-2 max-w-xl ${
                isLight ? 'text-[#3B3256]' : 'text-slate-200'
              }`}
            >
              {activeSlide?.subtitle}
            </p>

            {/* Row 4: Unified Neutral Meta Strip (single scrollable row on mobile with fade hint) */}
            <div className="flex flex-nowrap sm:flex-wrap items-center gap-1.5 sm:gap-2 pt-0.5 overflow-x-auto no-scrollbar pr-4 sm:pr-0 [mask-image:linear-gradient(90deg,#000_0%,#000_92%,transparent_100%)] sm:[mask-image:none]">
              {activeSlide?.book ? (
                <>
                  {activeSlide.book.avg_rating ? (
                    <span className={`${metaChipClass} whitespace-nowrap shrink-0`}>
                      <Star weight="fill" className="w-3.5 h-3.5 text-amber-500" />
                      {activeSlide.book.avg_rating} ({activeSlide.book.reviews_count || 0})
                    </span>
                  ) : null}
                  {Number(activeSlide.book.views_count || 0) > 0 && (
                    <span className={`${metaChipClass} whitespace-nowrap shrink-0`}>
                      <Eye className="w-3.5 h-3.5" />
                      {Number(activeSlide.book.views_count).toLocaleString('vi-VN')} lượt đọc
                    </span>
                  )}
                  {activeSlide.book.is_salable && Number(activeSlide.book.sale_price) > 0 && (
                    <span className={`${metaChipClass} whitespace-nowrap shrink-0`}>
                      Giá bìa: {formatVnd(activeSlide.book.sale_price)}
                    </span>
                  )}
                  {activeSlide.book.is_borrowable && Number(activeSlide.book.available_copies_count || 0) > 0 && (
                    <span className={`${metaChipClass} whitespace-nowrap shrink-0`}>
                      Còn {activeSlide.book.available_copies_count} bản mượn
                    </span>
                  )}
                </>
              ) : (
                <>
                  <span className={`${metaChipClass} whitespace-nowrap shrink-0`}>Tuyển chọn biên tập</span>
                  <span className={`${metaChipClass} whitespace-nowrap shrink-0`}>Cập nhật mới nhất</span>
                </>
              )}
            </div>

            {/* Row 5: Unified 2-Button CTA Bar (equal 2-col on mobile, inline flex on sm+) */}
            <div className={`${activeSlide?.book ? 'grid grid-cols-2' : 'flex'} sm:flex sm:flex-wrap items-center gap-2 sm:gap-2.5 pt-0.5 sm:pt-1`}>
              <button
                type="button"
                onClick={() => handleCustomCta(activeSlide)}
                className="inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-amber-500 hover:bg-amber-400 text-slate-950 transition-colors cursor-pointer whitespace-nowrap"
              >
                {activeSlide?.ctaUrl && !activeSlide?.book ? (
                  <ArrowSquareOut className="w-4 h-4 shrink-0" />
                ) : (
                  <BookOpenText className="w-4 h-4 shrink-0" />
                )}
                <span className="truncate">{activeSlide?.ctaLabel || 'Xem Chi Tiết'}</span>
              </button>

              {activeSlide?.book && (
                <button
                  type="button"
                  onClick={() => onOpenFlipbook?.(activeSlide.book)}
                  className={`inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                    isLight
                      ? 'bg-white/90 hover:bg-white text-[#18132B] border-[#D4C7EE]'
                      : 'bg-[#1B1F2B]/90 hover:bg-slate-800 text-slate-100 border-white/15'
                  }`}
                >
                  <BookOpenText className="w-4 h-4 shrink-0" />
                  <span className="truncate">Đọc Thử 20 Trang</span>
                </button>
              )}
            </div>
          </div>

          {/* ================= RIGHT COLUMN: UNIFIED MEDIA STAGE (Compact Top Card on Mobile) ================= */}
          <div className="lg:col-span-5 order-first lg:order-last">
            {activeSlide?.mediaType === 'video' ? (
              <div
                data-keep-dark="true"
                role="button"
                tabIndex={0}
                aria-label={activeSlide?.title || 'Xem chi tiết video'}
                onClick={() => handleCustomCta(activeSlide)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleCustomCta(activeSlide);
                  }
                }}
                className={`group relative h-[156px] sm:h-auto sm:aspect-[16/10] w-full rounded-xl sm:rounded-2xl overflow-hidden border shadow-xl bg-[#0E1015] cursor-pointer ${
                  isLight ? 'border-[#D4C7EE]' : 'border-white/15'
                }`}
              >
                <video
                  ref={videoRef}
                  key={activeSlide.mediaUrl}
                  src={getImageUrl(activeSlide.mediaUrl)}
                  poster={activeSlide.posterUrl ? getImageUrl(activeSlide.posterUrl) : undefined}
                  autoPlay
                  loop
                  muted={isMuted}
                  playsInline
                  className="w-full h-full object-cover"
                />
                <div className={`absolute top-3 left-3 z-20 ${mediaTagClass}`}>
                  <FilmStrip className="w-3 h-3 text-amber-400" />
                  <span>VIDEO TRAILER</span>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsMuted((m) => !m);
                  }}
                  aria-label={isMuted ? 'Bật âm thanh video' : 'Tắt âm thanh video'}
                  aria-pressed={!isMuted}
                  className="absolute bottom-3 right-3 z-20 p-2 rounded-lg bg-slate-950/75 hover:bg-slate-900 text-white border border-white/15 backdrop-blur-md transition-colors cursor-pointer"
                  title={isMuted ? 'Bật âm thanh video' : 'Tắt âm thanh video'}
                >
                  {isMuted ? <SpeakerSlash className="w-4 h-4" /> : <SpeakerHigh className="w-4 h-4" />}
                </button>
              </div>
            ) : activeSlide?.kind === 'book' && activeSlide.book ? (
              <div
                data-keep-dark="true"
                role="button"
                tabIndex={0}
                aria-label={`Xem chi tiết ${activeSlide.title}`}
                onClick={() => handleCustomCta(activeSlide)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleCustomCta(activeSlide);
                  }
                }}
                className={`group relative h-[156px] sm:h-auto sm:aspect-[16/10] w-full rounded-xl sm:rounded-2xl overflow-hidden border shadow-xl bg-[#0E1015] cursor-pointer ${
                  isLight ? 'border-[#D4C7EE]' : 'border-white/15'
                }`}
              >
                <img
                  src={getImageUrl(activeSlide.book.cover_image)}
                  alt=""
                  aria-hidden="true"
                  className="absolute inset-0 w-full h-full object-cover opacity-30 blur-lg scale-110"
                />
                <div className="absolute inset-0 bg-slate-950/70" />

                <div className={`absolute top-3 left-3 z-20 ${mediaTagClass}`}>
                  <BookOpenText className="w-3 h-3 text-amber-400" />
                  <span>SIÊU PHẨM ĐỀ CỬ</span>
                </div>

                {/* Centered 3-panel manga showcase mirroring video trailers */}
                <div className="relative z-10 h-full flex items-center justify-center gap-3 px-6 py-5">
                  <div className="hidden sm:block h-[74%] aspect-[2/3] rounded-lg overflow-hidden border border-white/15 shadow-lg bg-slate-900 -rotate-3 opacity-90">
                    <img
                      src={`/manga-pages/book-${activeSlide.book.id}/page-01.jpg`}
                      onError={(e) => {
                        if (companionCovers[0]?.cover_image) {
                          e.currentTarget.src = getImageUrl(companionCovers[0].cover_image);
                        } else {
                          e.currentTarget.style.display = 'none';
                        }
                      }}
                      alt="Trang đọc thử 1"
                      className="w-full h-full object-cover object-top"
                    />
                  </div>

                  <div className="relative z-10 h-[88%] aspect-[2/3] rounded-xl overflow-hidden shadow-2xl ring-1 ring-white/25 transition-transform duration-300 group-hover:scale-[1.03] shrink-0">
                    <img
                      src={getImageUrl(activeSlide.book.cover_image)}
                      alt={activeSlide.book.title}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="hidden sm:block h-[74%] aspect-[2/3] rounded-lg overflow-hidden border border-white/15 shadow-lg bg-slate-900 rotate-3 opacity-90">
                    <img
                      src={`/manga-pages/book-${activeSlide.book.id}/page-02.jpg`}
                      onError={(e) => {
                        if (companionCovers[1]?.cover_image) {
                          e.currentTarget.src = getImageUrl(companionCovers[1].cover_image);
                        } else {
                          e.currentTarget.style.display = 'none';
                        }
                      }}
                      alt="Trang đọc thử 2"
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenFlipbook?.(activeSlide.book);
                  }}
                  aria-label="Đọc thử 20 trang"
                  className="absolute bottom-3 right-3 z-20 p-2 rounded-lg bg-slate-950/75 hover:bg-slate-900 text-white border border-white/15 backdrop-blur-md transition-colors cursor-pointer"
                  title="Đọc thử 20 trang"
                >
                  <Eye className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div
                data-keep-dark="true"
                role="button"
                tabIndex={0}
                aria-label={activeSlide?.title || 'Xem chi tiết ảnh nổi bật'}
                onClick={() => handleCustomCta(activeSlide)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleCustomCta(activeSlide);
                  }
                }}
                className={`group relative h-[156px] sm:h-auto sm:aspect-[16/10] w-full rounded-xl sm:rounded-2xl overflow-hidden border shadow-xl bg-[#0E1015] cursor-pointer ${
                  isLight ? 'border-[#D4C7EE]' : 'border-white/15'
                }`}
              >
                <img
                  src={getImageUrl(activeSlide.mediaUrl)}
                  alt={activeSlide.title}
                  className="w-full h-full object-cover hero-ken-burns"
                />
                <div className={`absolute top-3 left-3 z-20 ${mediaTagClass}`}>
                  <Image className="w-3 h-3 text-amber-400" />
                  <span>ẢNH NỔI BẬT</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Left / Right Floating Navigation Arrows (Desktop) */}
        {slides.length > 1 && (
          <>
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Slide trước"
              className={`hidden md:flex items-center justify-center absolute left-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full backdrop-blur-md border transition-colors duration-200 cursor-pointer opacity-80 hover:opacity-100 hover:shadow-md ${
                isLight
                  ? 'bg-white/85 text-[#18132B] border-[#D4C7EE] shadow-sm hover:bg-white'
                  : 'bg-[#151821]/85 text-white border-white/15 hover:bg-[#1B1F2B]'
              }`}
            >
              <CaretLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Slide tiếp theo"
              className={`hidden md:flex items-center justify-center absolute right-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full backdrop-blur-md border transition-colors duration-200 cursor-pointer opacity-80 hover:opacity-100 hover:shadow-md ${
                isLight
                  ? 'bg-white/85 text-[#18132B] border-[#D4C7EE] shadow-sm hover:bg-white'
                  : 'bg-[#151821]/85 text-white border-white/15 hover:bg-[#1B1F2B]'
              }`}
            >
              <CaretRight className="w-5 h-5" />
            </button>
          </>
        )}

        {/* Bottom Progress Indicators & Controls Bar */}
        {slides.length > 1 && (
          <div className="absolute inset-x-0 bottom-0 z-20 px-5 sm:px-8 md:px-12 py-1.5 flex items-center justify-between gap-3">
            {/* Segmented Animated Progress Bars (larger py-2 touch target) */}
            <div className="flex-1 flex items-center gap-1.5 sm:gap-2 max-w-md">
              {slides.map((s, idx) => {
                const isActive = idx === safeIndex;
                const isPast = idx < safeIndex;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => goToSlide(idx, idx > safeIndex ? 'next' : 'prev')}
                    aria-label={`Chuyển đến slide ${idx + 1}: ${s.title}`}
                    className={`group relative py-2 transition-all cursor-pointer ${
                      isActive ? 'flex-[2.2]' : 'flex-1 hover:opacity-90'
                    }`}
                  >
                    <span
                      className={`block h-1.5 w-full rounded-full overflow-hidden ${
                        isLight ? 'bg-[#18132B]/15' : 'bg-white/20'
                      }`}
                    >
                      {isPast && (
                        <span
                          className={`block w-full h-full ${isLight ? 'bg-violet-700' : 'bg-amber-400'}`}
                        />
                      )}
                      {isActive && (
                        <span
                          key={`prog-${safeIndex}-${autoPlayMs}`}
                          className={`block w-full h-full hero-progress-bar ${
                            isLight ? 'bg-violet-700' : 'bg-amber-400'
                          }`}
                          style={{
                            animationDuration: `${autoPlayMs}ms`,
                            animationPlayState: isAutoPlaying ? 'running' : 'paused',
                          }}
                        />
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* ================================================================== */}
      {/* 2. AUTO-SCROLLING HORIZONTAL COVER FILMSTRIP (CHẠY QUA LẠI LIÊN TỤC) */}
      {/* ================================================================== */}
      {marqueeBooks.length >= 6 && (
        <div
          data-keep-dark={isLight ? undefined : 'true'}
          className={`rounded-2xl border px-3.5 py-2.5 sm:px-4 sm:py-3 overflow-hidden transition-colors ${
            isLight
              ? 'bg-white border-[#E2E0DA] shadow-xs'
              : 'bg-[#151821] border-[#252A36] shadow-lg'
          }`}
        >
          <div className="flex items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-2 text-xs font-extrabold">
              <span className="w-2 h-2 rounded-full bg-amber-500" />
              <span className={isLight ? 'text-slate-900' : 'text-slate-100'}>
                Băng Chuyền Siêu Phẩm Tự Động
              </span>
              <span className={`hidden sm:inline text-[11px] font-medium ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                (Rê chuột để dừng • Bấm vào bìa để xem ngay)
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setMarqueeReverse((r) => !r)}
                aria-label={marqueeReverse ? 'Đổi hướng băng chuyền sang trái' : 'Đổi hướng băng chuyền sang phải'}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
                  isLight
                    ? 'bg-[#F4F3F0] hover:bg-[#ECEAE4] text-slate-800 border-[#D8D5CD]'
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
                }`}
                title="Đảo chiều chạy qua lại"
              >
                <ArrowsLeftRight className="w-3 h-3" />
                <span className="hidden sm:inline">{marqueeReverse ? 'Chạy Phải' : 'Chạy Trái'}</span>
              </button>
              <button
                type="button"
                onClick={() => setMarqueePaused((p) => !p)}
                aria-label={marqueePaused ? 'Tiếp tục băng chuyền' : 'Tạm dừng băng chuyền'}
                aria-pressed={marqueePaused}
                className={`p-1 rounded-lg border transition-colors cursor-pointer ${
                  isLight
                    ? 'bg-[#F4F3F0] hover:bg-[#ECEAE4] text-slate-800 border-[#D8D5CD]'
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
                }`}
                title={marqueePaused ? 'Tiếp tục băng chuyền' : 'Tạm dừng băng chuyền'}
              >
                {marqueePaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          <div className="hero-marquee-container hero-mask-fade-x overflow-hidden">
            <div
              className={`gap-3 py-1 ${
                marqueeReverse ? 'hero-marquee-track-right' : 'hero-marquee-track-left'
              } ${marqueePaused ? 'hero-marquee-paused' : ''}`}
            >
              {[...marqueeBooks, ...marqueeBooks].map((book, idx) => (
                <button
                  key={`strip-${book.id}-${idx}`}
                  type="button"
                  onClick={() => onSelectBook?.(book)}
                  className={`group flex items-center gap-2 sm:gap-2.5 p-1.5 pr-2.5 sm:pr-3 rounded-xl border transition-all duration-200 hover:-translate-y-0.5 shrink-0 w-40 sm:w-52 text-left cursor-pointer ${
                    isLight
                      ? 'bg-white hover:bg-[#FAF9F6] border-[#E2E0DA] hover:border-amber-400 shadow-xs'
                      : 'bg-[#1B1F2B] hover:bg-[#222736] border-[#252A36] hover:border-amber-400/50'
                  }`}
                >
                  <div className="w-10 h-14 rounded-lg overflow-hidden shrink-0 shadow-xs bg-slate-900">
                    <img
                      src={getImageUrl(book.cover_image)}
                      alt={book.title}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-xs font-bold line-clamp-2 leading-snug ${
                        isLight ? 'text-slate-900 group-hover:text-amber-700' : 'text-slate-100 group-hover:text-amber-300'
                      }`}
                    >
                      {book.title}
                    </p>
                    <p className={`text-[10px] mt-0.5 truncate ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                      {book.author || 'Tri Thức Số'}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Lazy-Loaded Banner Manager Modal for Admin / Librarian */}
      {isManagerOpen && isStaff && (
        <Suspense fallback={null}>
          <BannerManagerModal
            isOpen={isManagerOpen}
            onClose={() => setIsManagerOpen(false)}
            initialSlides={customSlides}
            initialAutoPlayMs={autoPlayMs}
            catalogBooks={catalogBooks}
            onSaved={({ slides: nextSlides, auto_play_ms }) => {
              setCustomSlides((nextSlides || []).filter((s) => s.is_active !== false));
              if (auto_play_ms) setAutoPlayMs(auto_play_ms);
              setActiveIndex(0);
              setIsManagerOpen(false);
            }}
          />
        </Suspense>
      )}
    </section>
  );
}

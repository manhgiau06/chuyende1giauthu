'use client';
import React, { useState, useEffect, useMemo, useRef, useCallback, Suspense, lazy } from 'react';
import {
  Sparkles, ChevronLeft, ChevronRight, Play, Pause, BookOpen, Eye,
  Volume2, VolumeX, Film, Image as ImageIcon, Star, ArrowLeftRight, Settings2, ExternalLink
} from 'lucide-react';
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
  const [isPaused, setIsPaused] = useState(false);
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

  const verticalWallCol1 = useMemo(() => {
    const base = marqueeBooks.filter((_, i) => i % 2 === 0).slice(0, 6);
    return base.length > 0 ? [...base, ...base] : [];
  }, [marqueeBooks]);

  const verticalWallCol2 = useMemo(() => {
    const base = marqueeBooks.filter((_, i) => i % 2 === 1).slice(0, 6);
    const fallback = base.length > 0 ? base : marqueeBooks.slice(0, 6);
    return fallback.length > 0 ? [...fallback, ...fallback] : [];
  }, [marqueeBooks]);

  // Build unified slides array:
  // Slide 1: Iconic Brand Banner ("Đắm Mình Vào Từng Trang Sách...") with live Video Player right on the right half!
  // Next: All custom / default Video & Image slides -> Spotlight real books
  const slides = useMemo(() => {
    const list = [];

    const firstVideoSlide = customSlides.find((s) => s && s.media_type === 'video' && s.media_url) || customSlides[0] || null;

    // Slide 1: Exact Editorial Brand Banner on left + Live Auto-Playing Video (or 3D Cover Wall fallback) on right
    list.push({
      id: 'brand-showcase',
      kind: 'brand',
      badge: 'Không Gian Tri Thức & Xuất Bản Chuẩn Biên Tập',
      title: 'Đắm Mình Vào Từng Trang Sách,',
      highlight: 'Mượn Tiện Lợi & Mua Chu Đáo',
      subtitle:
        'Trải nghiệm mượn sách giấy trực tuyến, lật xem thử 20 trang đầu trước khi chọn, hỗ trợ bọc sách plastic chống ẩm và thanh toán chuyển khoản tự động 24/7.',
      mediaType: firstVideoSlide?.media_type === 'video' ? 'video' : firstVideoSlide?.media_url ? 'image' : 'wall',
      mediaUrl: firstVideoSlide?.media_url || '',
      posterUrl: firstVideoSlide?.poster_url || '',
      videoCaption: firstVideoSlide?.highlight || firstVideoSlide?.title || '',
      book: firstVideoSlide?.book_id
        ? catalogBooks.find((b) => Number(b.id) === Number(firstVideoSlide.book_id)) || null
        : null,
    });

    for (const cs of customSlides) {
      const linkedBook = cs.book_id
        ? catalogBooks.find((b) => Number(b.id) === Number(cs.book_id)) || null
        : null;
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

    // Spotlight real books with Ken Burns & live preview cards
    spotlightBooks.slice(0, 4).forEach((book, idx) => {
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
        book,
      });
    });

    return list;
  }, [customSlides, spotlightBooks, catalogBooks]);

  // Keep activeIndex in bounds when slides change
  const safeIndex = slides.length > 0 ? activeIndex % slides.length : 0;
  const activeSlide = slides[safeIndex] || slides[0];
  const isAutoPlaying = !isPaused && !isHovered && !isTabHidden && !isManagerOpen && slides.length > 1;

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
        className={`relative overflow-hidden rounded-2xl sm:rounded-3xl transition-all duration-500 select-none ${
          isLight
            ? 'bg-gradient-to-br from-[#E4D9F7] via-[#EFEAF9] to-[#E5DAFA] text-[#1E1538] border border-[#D4C7EE] shadow-md'
            : 'bg-gradient-to-br from-[#0F172A] via-[#1B2942] to-[#111B2E] text-white border border-slate-700/70 shadow-2xl'
        }`}
      >
        {/* Subtle Ambient Motion Backdrop */}
        {activeSlide?.mediaType === 'image' && activeSlide.mediaUrl && (
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            <img
              key={`bg-${activeSlide.id}`}
              src={getImageUrl(activeSlide.mediaUrl)}
              alt=""
              aria-hidden="true"
              className={`w-full h-full object-cover blur-2xl hero-ken-burns transition-opacity duration-700 ${
                isLight ? 'opacity-[0.14] scale-110' : 'opacity-[0.22] scale-110'
              }`}
            />
            <div
              className={`absolute inset-0 ${
                isLight
                  ? 'bg-gradient-to-r from-[#EDE6FA]/95 via-[#EFEAF9]/88 to-[#E4D9F7]/70'
                  : 'bg-gradient-to-r from-[#0F172A]/95 via-[#131E33]/85 to-[#0F172A]/60'
              }`}
            />
          </div>
        )}

        {activeSlide?.mediaType === 'video' && (
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            {activeSlide.posterUrl && (
              <img
                src={getImageUrl(activeSlide.posterUrl)}
                alt=""
                aria-hidden="true"
                className={`w-full h-full object-cover blur-2xl scale-110 ${
                  isLight ? 'opacity-[0.14]' : 'opacity-[0.22]'
                }`}
              />
            )}
            <div
              className={`absolute inset-0 ${
                isLight
                  ? 'bg-gradient-to-r from-[#EDE6FA]/95 via-[#EFEAF9]/90 to-[#E4D9F7]/75'
                  : 'bg-gradient-to-r from-[#0F172A]/95 via-[#131E33]/88 to-[#0F172A]/65'
              }`}
            />
          </div>
        )}

        {/* Ambient Glowing Orbs */}
        <div
          className={`absolute -right-24 -bottom-24 w-80 h-80 rounded-full blur-3xl pointer-events-none ${
            isLight ? 'bg-purple-400/20' : 'bg-amber-500/15'
          }`}
        />
        <div
          className={`absolute left-1/3 -top-16 w-96 h-96 rounded-full blur-3xl pointer-events-none ${
            isLight ? 'bg-indigo-400/15' : 'bg-blue-500/15'
          }`}
        />

        {/* Top-right floating toolbar (Live mode indicator + Admin/Librarian Media Manager) */}
        <div className="absolute top-3.5 right-3.5 sm:top-5 sm:right-5 z-20 flex items-center gap-2">
          <span
            className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold backdrop-blur-md border ${
              isLight
                ? 'bg-[#F6F3FC]/85 text-violet-800 border-[#D6CBF0]'
                : 'bg-slate-900/60 text-slate-200 border-white/15'
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                isAutoPlaying ? 'bg-emerald-500 animate-pulse' : 'bg-amber-400'
              }`}
            />
            {activeSlide?.mediaType === 'video' ? 'Đang phát Video' : isAutoPlaying ? 'Tự động trình chiếu' : 'Đang tạm dừng'}
          </span>

          {isStaff && (
            <button
              type="button"
              onClick={() => setIsManagerOpen(true)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold backdrop-blur-md border transition-all cursor-pointer shadow-sm hover:scale-[1.03] active:scale-95 ${
                isLight
                  ? 'bg-violet-600 text-white border-violet-500 hover:bg-violet-700'
                  : 'bg-amber-500/90 text-slate-950 border-amber-400 hover:bg-amber-400'
              }`}
              title="Thêm hoặc chỉnh sửa Video / Ảnh tự chạy trên Banner"
            >
              <Settings2 className="w-3.5 h-3.5" />
              <span>Quản lý Ảnh / Video</span>
            </button>
          )}
        </div>

        {/* Main Slide Grid Content */}
        <div
          key={`${activeSlide?.id}-${safeIndex}`}
          className={`relative z-10 px-4 pt-5 pb-12 sm:px-8 sm:pt-8 sm:pb-16 md:px-12 md:pt-10 md:pb-16 grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-center min-h-[300px] sm:min-h-[390px] touch-pan-y ${
            slideDirection === 'next' ? 'hero-slide-next' : 'hero-slide-prev'
          }`}
        >
          {/* ================= LEFT COLUMN: COPY & CTAs ================= */}
          <div className="lg:col-span-7 space-y-3 sm:space-y-4">
            {/* Badge */}
            <div className={`flex flex-wrap items-center gap-1.5 sm:gap-2 ${isStaff ? 'pr-32 sm:pr-0' : ''}`}>
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 sm:px-3.5 sm:py-1.5 backdrop-blur-md text-[11px] sm:text-xs font-bold rounded-full border shadow-xs ${
                  isLight
                    ? 'bg-violet-200/85 text-violet-900 border-violet-300/90'
                    : 'bg-white/10 text-amber-200 border-white/15'
                }`}
              >
                {activeSlide?.mediaType === 'video' ? (
                  <Film className={`w-3.5 h-3.5 shrink-0 ${isLight ? 'text-rose-600' : 'text-rose-400'}`} />
                ) : (
                  <Sparkles className={`w-3.5 h-3.5 shrink-0 ${isLight ? 'text-violet-700' : 'text-amber-300'}`} />
                )}
                <span>{activeSlide?.badge}</span>
              </span>

              {activeSlide?.kind === 'book' && activeSlide.book?.category?.name && (
                <span
                  className={`inline-flex items-center px-2.5 py-1 text-[11px] font-bold rounded-full border ${
                    isLight
                      ? 'bg-[#F6F3FC]/90 text-indigo-800 border-[#D6CBF0]'
                      : 'bg-sky-500/15 text-sky-300 border-sky-400/25'
                  }`}
                >
                  {activeSlide.book.category.name}
                </span>
              )}
            </div>

            {/* Title */}
            {activeSlide?.kind === 'brand' ? (
              <h1
                className={`font-serif-book text-2xl sm:text-4xl md:text-[42px] font-bold leading-tight tracking-tight ${
                  isLight ? 'text-[#1E1538]' : 'text-white'
                }`}
              >
                {activeSlide.title} <br className="hidden sm:inline" />
                <span className={`italic ${isLight ? 'text-violet-700' : 'text-amber-400'}`}>
                  {activeSlide.highlight}
                </span>
              </h1>
            ) : (
              <div className="space-y-1.5">
                <h2
                  className={`font-serif-book text-2xl sm:text-3xl md:text-[38px] font-bold leading-tight tracking-tight line-clamp-2 ${
                    isLight ? 'text-[#1E1538]' : 'text-white'
                  }`}
                >
                  {activeSlide?.title}
                </h2>
                {activeSlide?.highlight && (
                  <p
                    className={`text-sm sm:text-base font-bold italic ${
                      isLight ? 'text-violet-700' : 'text-amber-300'
                    }`}
                  >
                    {activeSlide.highlight}
                  </p>
                )}
              </div>
            )}

            {/* Subtitle / Synopsis */}
            <p
              className={`text-sm md:text-[15px] leading-relaxed font-sans-book line-clamp-3 max-w-xl ${
                isLight ? 'text-[#433763]' : 'text-slate-200'
              }`}
            >
              {activeSlide?.subtitle}
            </p>

            {/* Brand Slide Stats OR Book Slide Meta + CTAs OR Custom Slide CTA */}
            {activeSlide?.kind === 'brand' && (
              <div className="grid grid-cols-3 gap-2.5 sm:gap-3 pt-1 text-xs max-w-xl">
                <div
                  className={`p-2.5 sm:p-3 backdrop-blur-md rounded-2xl border ${
                    isLight
                      ? 'bg-[#F6F3FC]/90 border-[#D6CBF0] shadow-xs'
                      : 'bg-white/10 border-white/15'
                  }`}
                >
                  <div className={`font-serif-book font-bold text-sm sm:text-lg ${isLight ? 'text-violet-700' : 'text-amber-300'}`}>
                    43+ Đầu Sách
                  </div>
                  <div className={`text-[10px] sm:text-[11px] mt-0.5 ${isLight ? 'text-[#4C406B]' : 'text-slate-200'}`}>
                    Manga & Tiểu thuyết thật
                  </div>
                </div>
                <div
                  className={`p-2.5 sm:p-3 backdrop-blur-md rounded-2xl border ${
                    isLight
                      ? 'bg-[#F6F3FC]/90 border-[#D6CBF0] shadow-xs'
                      : 'bg-white/10 border-white/15'
                  }`}
                >
                  <div className={`font-serif-book font-bold text-sm sm:text-lg ${isLight ? 'text-emerald-700' : 'text-emerald-300'}`}>
                    Look Inside
                  </div>
                  <div className={`text-[10px] sm:text-[11px] mt-0.5 ${isLight ? 'text-[#4C406B]' : 'text-slate-200'}`}>
                    Đọc thử 20 trang đầu
                  </div>
                </div>
                <div
                  className={`p-2.5 sm:p-3 backdrop-blur-md rounded-2xl border ${
                    isLight
                      ? 'bg-[#F6F3FC]/90 border-[#D6CBF0] shadow-xs'
                      : 'bg-white/10 border-white/15'
                  }`}
                >
                  <div className={`font-serif-book font-bold text-sm sm:text-lg ${isLight ? 'text-indigo-700' : 'text-sky-300'}`}>
                    Freeship 200k
                  </div>
                  <div className={`text-[10px] sm:text-[11px] mt-0.5 ${isLight ? 'text-[#4C406B]' : 'text-slate-200'}`}>
                    Thanh toán QR 24/7
                  </div>
                </div>
              </div>
            )}

            {activeSlide?.kind === 'book' && activeSlide.book && (
              <div className="space-y-3.5 pt-1">
                {/* Real Stats Strip */}
                <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                  {activeSlide.book.avg_rating ? (
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl border ${
                        isLight
                          ? 'bg-amber-100/90 text-amber-800 border-amber-300'
                          : 'bg-amber-500/20 text-amber-300 border-amber-400/30'
                      }`}
                    >
                      <Star className="w-3.5 h-3.5 fill-current" />
                      {activeSlide.book.avg_rating} ({activeSlide.book.reviews_count || 0})
                    </span>
                  ) : null}

                  {Number(activeSlide.book.views_count || 0) > 0 && (
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl border ${
                        isLight
                          ? 'bg-[#F6F3FC]/90 text-[#433763] border-[#D6CBF0]'
                          : 'bg-white/10 text-slate-200 border-white/15'
                      }`}
                    >
                      <Eye className="w-3.5 h-3.5" />
                      {Number(activeSlide.book.views_count).toLocaleString('vi-VN')} lượt đọc
                    </span>
                  )}

                  {activeSlide.book.is_salable && Number(activeSlide.book.sale_price) > 0 && (
                    <span
                      className={`inline-flex items-center px-3 py-1 rounded-xl border ${
                        isLight
                          ? 'bg-rose-100/90 text-rose-700 border-rose-300'
                          : 'bg-rose-500/20 text-rose-300 border-rose-400/30'
                      }`}
                    >
                      Giá bìa: {formatVnd(activeSlide.book.sale_price)}
                    </span>
                  )}

                  {activeSlide.book.is_borrowable && Number(activeSlide.book.available_copies_count || 0) > 0 && (
                    <span
                      className={`inline-flex items-center px-2.5 py-1 rounded-xl border ${
                        isLight
                          ? 'bg-emerald-100/90 text-emerald-800 border-emerald-300'
                          : 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30'
                      }`}
                    >
                      Còn {activeSlide.book.available_copies_count} bản mượn
                    </span>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => onOpenFlipbook?.(activeSlide.book)}
                    className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold shadow-lg transition-all cursor-pointer hover:scale-[1.02] active:scale-95 ${
                      isLight
                        ? 'bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white shadow-violet-500/25'
                        : 'bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-slate-950 shadow-amber-500/25'
                    }`}
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>Đọc Thử 20 Trang</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onSelectBook?.(activeSlide.book)}
                    className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold border transition-all cursor-pointer hover:scale-[1.02] active:scale-95 ${
                      isLight
                        ? 'bg-[#F6F3FC]/95 hover:bg-white text-[#1E1538] border-[#C9BBE8]'
                        : 'bg-white/10 hover:bg-white/20 text-white border-white/20'
                    }`}
                  >
                    <Eye className="w-4 h-4" />
                    <span>Xem Chi Tiết</span>
                  </button>
                </div>
              </div>
            )}

            {activeSlide?.kind === 'custom' && (
              <div className="flex flex-wrap items-center gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => handleCustomCta(activeSlide)}
                  className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold shadow-lg transition-all cursor-pointer hover:scale-[1.02] active:scale-95 ${
                    isLight
                      ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-violet-500/25'
                      : 'bg-gradient-to-r from-blue-500 to-indigo-500 text-white shadow-blue-500/25'
                  }`}
                >
                  {activeSlide.ctaUrl && !activeSlide.book ? (
                    <ExternalLink className="w-4 h-4" />
                  ) : (
                    <Sparkles className="w-4 h-4" />
                  )}
                  <span>{activeSlide.ctaLabel || 'Khám Phá Ngay'}</span>
                </button>

                {activeSlide.book && (
                  <button
                    type="button"
                    onClick={() => onOpenFlipbook?.(activeSlide.book)}
                    className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold border transition-all cursor-pointer ${
                      isLight
                        ? 'bg-[#F6F3FC]/95 hover:bg-white text-[#1E1538] border-[#C9BBE8]'
                        : 'bg-white/10 hover:bg-white/20 text-white border-white/20'
                    }`}
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>Đọc Thử 20 Trang</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {/* ================= RIGHT COLUMN: MOVING VISUAL / VIDEO STAGE ================= */}
          <div className="lg:col-span-5">
            {/* Case A: Brand Slide -> Live Video Player (when video exists) OR Dual Opposite-Scrolling 3D Cover Wall */}
            {activeSlide?.kind === 'brand' && activeSlide.mediaType === 'video' && activeSlide.mediaUrl ? (
              <div className="space-y-2.5">
                <div
                  data-keep-dark="true"
                  onClick={() => (activeSlide.book ? onSelectBook?.(activeSlide.book) : handleNext())}
                  className="group relative aspect-[16/10] w-full rounded-2xl overflow-hidden border border-white/20 shadow-2xl bg-slate-950 cursor-pointer"
                >
                  <video
                    ref={videoRef}
                    key={`brand-vid-${activeSlide.mediaUrl}`}
                    src={getImageUrl(activeSlide.mediaUrl)}
                    poster={activeSlide.posterUrl ? getImageUrl(activeSlide.posterUrl) : undefined}
                    autoPlay
                    loop
                    muted={isMuted}
                    playsInline
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-3 left-3 z-20 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-600/90 text-white text-[10px] font-extrabold tracking-wide shadow">
                    <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                    VIDEO TRAILER
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsMuted((m) => !m);
                    }}
                    className="absolute bottom-3 right-3 z-20 p-2 rounded-full bg-slate-950/75 hover:bg-slate-900 text-white border border-white/20 backdrop-blur-md transition-all cursor-pointer"
                    title={isMuted ? 'Bật âm thanh video' : 'Tắt âm thanh video'}
                  >
                    {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  </button>
                  {activeSlide.videoCaption && (
                    <div className="absolute inset-x-0 bottom-0 p-3 pr-14 bg-gradient-to-t from-slate-950/90 via-slate-950/50 to-transparent text-left">
                      <p className="text-[11px] font-bold text-amber-300 truncate">{activeSlide.videoCaption}</p>
                    </div>
                  )}
                </div>

                {/* Quick Video Trailer Switcher Pills */}
                {customSlides.length > 1 && (
                  <div className="flex items-center justify-center gap-1.5 flex-wrap">
                    {customSlides.slice(0, 3).map((vs, idx) => (
                      <button
                        key={`quick-vid-${vs.id}`}
                        type="button"
                        onClick={() => goToSlide(idx + 1, 'next')}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold border transition-all cursor-pointer ${
                          isLight
                            ? 'bg-[#F6F3FC]/90 hover:bg-violet-600 hover:text-white text-violet-900 border-[#D4C7EE]'
                            : 'bg-white/10 hover:bg-amber-400 hover:text-slate-950 text-slate-200 border-white/15'
                        }`}
                      >
                        <Film className="w-3 h-3" />
                        <span>Video #{idx + 1}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ) : activeSlide?.kind === 'brand' ? (
              <div className="relative h-[220px] sm:h-[260px] lg:h-[310px] rounded-2xl overflow-hidden hero-marquee-container">
                {verticalWallCol1.length > 0 ? (
                  <div className="grid grid-cols-2 gap-3 h-full px-1 hero-mask-fade-y">
                    {/* Column 1 gliding UP */}
                    <div className="overflow-hidden h-full">
                      <div className={`hero-marquee-col-up gap-3 ${isPaused ? 'hero-marquee-paused' : ''}`}>
                        {verticalWallCol1.map((b, i) => (
                          <button
                            key={`col1-${b.id}-${i}`}
                            type="button"
                            onClick={() => onSelectBook?.(b)}
                            className={`group relative aspect-[2/3] w-full rounded-xl overflow-hidden border shadow-md transition-transform duration-300 hover:scale-[1.03] cursor-pointer shrink-0 ${
                              isLight ? 'border-[#D4C7EE] bg-white' : 'border-slate-700/80 bg-slate-900'
                            }`}
                            title={b.title}
                          >
                            <img
                              src={getImageUrl(b.cover_image)}
                              alt={b.title}
                              loading="lazy"
                              className="w-full h-full object-cover"
                            />
                            <div
                              data-keep-dark="true"
                              className="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-slate-950/90 via-slate-950/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity text-left"
                            >
                              <p className="text-[11px] font-bold text-white line-clamp-1">{b.title}</p>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Column 2 gliding DOWN */}
                    <div className="overflow-hidden h-full">
                      <div className={`hero-marquee-col-down gap-3 ${isPaused ? 'hero-marquee-paused' : ''}`}>
                        {verticalWallCol2.map((b, i) => (
                          <button
                            key={`col2-${b.id}-${i}`}
                            type="button"
                            onClick={() => onSelectBook?.(b)}
                            className={`group relative aspect-[2/3] w-full rounded-xl overflow-hidden border shadow-md transition-transform duration-300 hover:scale-[1.03] cursor-pointer shrink-0 ${
                              isLight ? 'border-[#D4C7EE] bg-white' : 'border-slate-700/80 bg-slate-900'
                            }`}
                            title={b.title}
                          >
                            <img
                              src={getImageUrl(b.cover_image)}
                              alt={b.title}
                              loading="lazy"
                              className="w-full h-full object-cover"
                            />
                            <div
                              data-keep-dark="true"
                              className="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-slate-950/90 via-slate-950/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity text-left"
                            >
                              <p className="text-[11px] font-bold text-white line-clamp-1">{b.title}</p>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="w-full h-full rounded-2xl overflow-hidden border border-white/15">
                    <img
                      src="/login-bg.jpg"
                      alt="Không gian thư viện số"
                      className="w-full h-full object-cover hero-ken-burns"
                    />
                  </div>
                )}
              </div>
            ) : null}

            {/* Case B: Spotlight Book Slide -> Cinematic Ken Burns Stage + Floating 3D Cover + Live Preview */}
            {activeSlide?.kind === 'book' && activeSlide.book && (
              <div
                data-keep-dark="true"
                onClick={() => onSelectBook?.(activeSlide.book)}
                className="group relative aspect-[16/10] w-full rounded-2xl overflow-hidden border border-white/15 shadow-2xl cursor-pointer bg-slate-950"
              >
                {/* Slow Ken Burns background */}
                <img
                  src={getImageUrl(activeSlide.book.cover_image)}
                  alt=""
                  aria-hidden="true"
                  className="absolute inset-0 w-full h-full object-cover opacity-45 blur-md hero-ken-burns"
                />
                <div className="absolute inset-0 bg-gradient-to-tr from-slate-950/90 via-slate-900/55 to-indigo-950/45" />

                {/* Floating 3D Cover + Companion Preview Pages */}
                <div className="relative z-10 h-full flex items-center justify-center gap-4 sm:gap-5 px-5 py-4">
                  {/* Main 2:3 Cover */}
                  <div className="relative h-[88%] aspect-[2/3] rounded-xl overflow-hidden shadow-2xl ring-2 ring-white/25 transition-transform duration-500 group-hover:scale-105 group-hover:-rotate-1 shrink-0">
                    <img
                      src={getImageUrl(activeSlide.book.cover_image)}
                      alt={activeSlide.book.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/15 to-transparent animate-shimmer-sweep pointer-events-none" />
                  </div>

                  {/* Secondary stacked preview cards (real manga preview page or companion covers) */}
                  <div className="hidden sm:flex flex-col gap-2.5 h-[84%] w-28 md:w-32 shrink-0 justify-center">
                    <div className="relative flex-1 rounded-xl overflow-hidden border border-white/20 shadow-lg bg-slate-900 animate-float-phase-1">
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
                      <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-slate-950/80 text-[9px] font-bold text-amber-300">
                        Trang 1
                      </span>
                    </div>
                    <div className="relative flex-1 rounded-xl overflow-hidden border border-white/20 shadow-lg bg-slate-900 animate-float-phase-3">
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
                      <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-slate-950/80 text-[9px] font-bold text-sky-300">
                        Trang 2
                      </span>
                    </div>
                  </div>
                </div>

                {/* Bottom Overlay Badge */}
                <div className="absolute bottom-2.5 left-3 right-3 z-20 flex items-center justify-between text-[10px] font-bold text-white/90">
                  <span className="px-2 py-0.5 rounded-full bg-slate-950/75 border border-white/15 backdrop-blur-sm">
                    Look Inside • 20 Trang Đầu
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-violet-600/85 text-white">
                    Bấm xem ngay →
                  </span>
                </div>
              </div>
            )}

            {/* Case C: Custom Video OR Custom Image Slide */}
            {activeSlide?.kind === 'custom' && (
              <div
                data-keep-dark="true"
                className="relative aspect-[16/10] w-full rounded-2xl overflow-hidden border border-white/20 shadow-2xl bg-slate-950"
              >
                {activeSlide.mediaType === 'video' ? (
                  <>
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
                    <div className="absolute top-3 left-3 z-20 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-600/90 text-white text-[10px] font-extrabold tracking-wide shadow">
                      <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                      VIDEO
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setIsMuted((m) => !m);
                      }}
                      className="absolute bottom-3 right-3 z-20 p-2 rounded-full bg-slate-950/75 hover:bg-slate-900 text-white border border-white/20 backdrop-blur-md transition-all cursor-pointer"
                      title={isMuted ? 'Bật âm thanh video' : 'Tắt âm thanh video'}
                    >
                      {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                    </button>
                  </>
                ) : (
                  <>
                    <img
                      src={getImageUrl(activeSlide.mediaUrl)}
                      alt={activeSlide.title}
                      className="w-full h-full object-cover hero-ken-burns"
                    />
                    <div className="absolute top-3 left-3 z-20 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-950/75 text-white text-[10px] font-bold border border-white/15 backdrop-blur-sm">
                      <ImageIcon className="w-3 h-3 text-amber-300" />
                      ẢNH NỔI BẬT
                    </div>
                  </>
                )}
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
              className={`hidden md:flex items-center justify-center absolute left-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full backdrop-blur-md border transition-all cursor-pointer opacity-75 hover:opacity-100 hover:scale-110 active:scale-95 ${
                isLight
                  ? 'bg-[#F6F3FC]/90 text-[#1E1538] border-[#C9BBE8] shadow-sm hover:bg-white'
                  : 'bg-slate-900/75 text-white border-white/15 hover:bg-slate-800'
              }`}
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Slide tiếp theo"
              className={`hidden md:flex items-center justify-center absolute right-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full backdrop-blur-md border transition-all cursor-pointer opacity-75 hover:opacity-100 hover:scale-110 active:scale-95 ${
                isLight
                  ? 'bg-[#F6F3FC]/90 text-[#1E1538] border-[#C9BBE8] shadow-sm hover:bg-white'
                  : 'bg-slate-900/75 text-white border-white/15 hover:bg-slate-800'
              }`}
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </>
        )}

        {/* Bottom Progress Indicators & Controls Bar */}
        {slides.length > 1 && (
          <div className="absolute inset-x-0 bottom-0 z-20 px-5 sm:px-8 md:px-12 py-3 flex items-center justify-between gap-3">
            {/* Segmented Animated Progress Bars */}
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
                    className={`group relative h-1.5 rounded-full overflow-hidden transition-all cursor-pointer ${
                      isActive ? 'flex-[2.2]' : 'flex-1 hover:opacity-90'
                    } ${isLight ? 'bg-violet-300/65' : 'bg-white/20'}`}
                  >
                    {isPast && (
                      <span
                        className={`block w-full h-full ${isLight ? 'bg-violet-600' : 'bg-amber-400'}`}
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
                  </button>
                );
              })}
            </div>

            {/* Compact Prev / Pause / Next Controls */}
            <div className="flex items-center gap-1.5 shrink-0">
              <span
                className={`text-[11px] font-bold tabular-nums mr-1 ${
                  isLight ? 'text-[#4C406B]' : 'text-slate-300'
                }`}
              >
                {safeIndex + 1}/{slides.length}
              </span>

              <button
                type="button"
                onClick={handlePrev}
                aria-label="Slide trước"
                className={`md:hidden p-1.5 rounded-lg border transition-colors cursor-pointer ${
                  isLight
                    ? 'bg-[#F6F3FC]/90 text-[#1E1538] border-[#D4C7EE]'
                    : 'bg-white/10 text-white border-white/15'
                }`}
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() => setIsPaused((p) => !p)}
                aria-label={isPaused ? 'Tiếp tục chạy tự động' : 'Tạm dừng chạy tự động'}
                className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                  isLight
                    ? 'bg-[#F6F3FC]/90 hover:bg-white text-violet-800 border-[#D4C7EE]'
                    : 'bg-white/10 hover:bg-white/20 text-white border-white/15'
                }`}
                title={isPaused ? 'Tiếp tục chạy' : 'Tạm dừng'}
              >
                {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
              </button>

              <button
                type="button"
                onClick={handleNext}
                aria-label="Slide sau"
                className={`md:hidden p-1.5 rounded-lg border transition-colors cursor-pointer ${
                  isLight
                    ? 'bg-[#F6F3FC]/90 text-[#1E1538] border-[#D4C7EE]'
                    : 'bg-white/10 text-white border-white/15'
                }`}
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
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
              ? 'bg-[#F4F0FC]/90 border-[#D6CBF0] shadow-xs'
              : 'bg-[#131B2E]/90 border-slate-800 shadow-lg'
          }`}
        >
          <div className="flex items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-2 text-xs font-extrabold">
              <span className="w-2 h-2 rounded-full bg-violet-500 animate-pulse" />
              <span className={isLight ? 'text-[#1E1538]' : 'text-slate-100'}>
                Băng Chuyền Siêu Phẩm Tự Động
              </span>
              <span className={`hidden sm:inline text-[11px] font-medium ${isLight ? 'text-[#5A4D7C]' : 'text-slate-400'}`}>
                (Rê chuột để dừng • Bấm vào bìa để xem ngay)
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setMarqueeReverse((r) => !r)}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
                  isLight
                    ? 'bg-[#EAE3F9] hover:bg-[#DFD5F5] text-violet-900 border-[#D1C4EC]'
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
                }`}
                title="Đảo chiều chạy qua lại"
              >
                <ArrowLeftRight className="w-3 h-3" />
                <span className="hidden sm:inline">{marqueeReverse ? 'Chạy Phải' : 'Chạy Trái'}</span>
              </button>
              <button
                type="button"
                onClick={() => setMarqueePaused((p) => !p)}
                className={`p-1 rounded-lg border transition-colors cursor-pointer ${
                  isLight
                    ? 'bg-[#EAE3F9] hover:bg-[#DFD5F5] text-violet-900 border-[#D1C4EC]'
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
                      ? 'bg-white/90 hover:bg-white border-[#DDD3F3] hover:border-violet-400 shadow-xs'
                      : 'bg-[#161F30] hover:bg-[#1E293B] border-slate-700/80 hover:border-amber-400/50'
                  }`}
                >
                  <div className="w-10 h-14 rounded-lg overflow-hidden shrink-0 shadow-xs bg-slate-900">
                    <img
                      src={getImageUrl(book.cover_image)}
                      alt={book.title}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-xs font-bold line-clamp-2 leading-snug ${
                        isLight ? 'text-[#1E1538] group-hover:text-violet-700' : 'text-slate-100 group-hover:text-amber-300'
                      }`}
                    >
                      {book.title}
                    </p>
                    <p className={`text-[10px] mt-0.5 truncate ${isLight ? 'text-[#615285]' : 'text-slate-400'}`}>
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

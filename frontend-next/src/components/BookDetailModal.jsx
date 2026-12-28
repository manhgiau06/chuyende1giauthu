'use client';
import React, { useState, useEffect } from 'react';
import { X, BookmarkSimple, Books, ShoppingCart, Star, ShieldCheck, ChatCircle, PaperPlaneTilt, Clock, CheckCircle, WarningCircle, BookOpenText, CaretLeft, CaretRight, Sun, Moon, TextT, Stack, UserCheck, Eye, EyeSlash, Plus, Check, Gift, Heart } from '@phosphor-icons/react';
import api, { getImageUrl } from '../api';
import AvatarFrame from './AvatarFrame';
import ChapterPagesManagerModal from './ChapterPagesManagerModal';
import { getCultivationRealm } from '../utils/gamification';

function buildComprehensivePreviewPages(book) {
  const title = book.title || 'Tác phẩm';
  const author = book.author || 'Tác giả';
  const category = book.category?.name || 'Tri thức tổng hợp';
  const publisher = book.publisher || 'Nhà xuất bản Tri Thức';
  const year = book.publish_year || '2024';
  const isbn = book.isbn || '978-604-0-12345-6';
  const desc = book.description || 'Tác phẩm truyền tải nhiều tư tưởng giá trị sâu sắc đến bạn đọc.';

  return [
    {
      type: 'cover_front',
      chapter: 'Bìa Trước Tác Phẩm',
      content: [
        `Ấn bản chính thức được phát hành bởi ${publisher}.`,
        `Tựa sách: "${title}" — Tác giả: ${author}.`,
        `Mã đăng ký xuất bản quốc tế (ISBN): ${isbn}. Năm xuất bản: ${year}.`
      ],
      isCover: true,
      image: book.cover_image
    },
    {
      type: 'toc',
      chapter: 'Mục Lục Tác Phẩm (Table of Contents)',
      content: [
        `• Lời tựa từ Ban biên tập & Lời tri ân độc giả (Trang 05)`,
        `• Phần I: Nền tảng tư duy & Bối cảnh nguyên tác (Trang 15)`,
        `• Phần II: Những luận điểm đột phá và phân tích chuyên sâu (Trang 65)`,
        `• Phần III: Ứng dụng thực hành & Nghiên cứu tình huống (Trang 140)`,
        `• Phần IV: Tương lai phát triển và thông điệp gửi gắm (Trang 220)`,
        `• Phụ lục & Tài liệu tham khảo đối chiếu (Trang 285)`
      ]
    },
    {
      type: 'text',
      chapter: 'Trang 01 — Lời Mở Đầu & Đặt Vấn Đề',
      content: [
        `"Mỗi cuốn sách mở ra là một chân trời mới, nơi người đọc tìm thấy những mảnh ghép còn thiếu của nhận thức."`,
        `Trong tác phẩm "${title}", tác giả ${author} không bắt đầu bằng những định nghĩa khô khan. Thay vào đó, tác giả đưa bạn đọc bước vào một câu chuyện thực tế, nơi các xung đột tư tưởng bắt đầu bộc lộ.`,
        desc
      ]
    },
    {
      type: 'text',
      chapter: 'Trang 02 — Phân Tích Luận Điểm Cốt Lõi',
      content: [
        `Khi nhìn nhận lĩnh vực ${category} dưới lăng kính hiện đại, độc giả sẽ nhận thấy sự giao thoa mật thiết giữa lý thuyết kinh điển và trải nghiệm thực tiễn.`,
        `Tác giả chỉ ra rằng: "Sự thấu suốt không đến từ việc tiếp nhận thụ động, mà bắt đầu từ hành vi chủ động phản biện từng luận điểm."`,
        `Ba câu hỏi mà cuốn sách thách thức người đọc phải trả lời bao gồm:\n1. Giá trị cốt lõi bạn đang theo đuổi là gì?\n2. Những giả định nào của bạn chưa từng được kiểm chứng?\n3. Bạn sẽ làm gì khác đi sau khi gấp cuốn sách này lại?`
      ]
    },
    {
      type: 'text',
      chapter: 'Trang 03 — Trích Đoạn Chương Thực Tiễn',
      content: [
        `"Thói quen và môi trường định hình 80% kết quả cuối cùng."`,
        `Thông qua những ví dụ sống động và số liệu thực nghiệm, ấn phẩm chứng minh rằng bất kỳ mục tiêu lớn lao nào cũng có thể được cụ thể hóa bằng chuỗi hành động có thể đo lường.`,
        `Đánh giá từ Hội đồng Thư viện: Đầu sách này có lượng độc giả tra cứu cao, hỗ trợ sinh viên và người đi làm củng cố tư duy logic và kiến thức chuyên ngành.`
      ]
    },
    {
      type: 'cover_back',
      chapter: 'Bìa Sau & Lời Tuyên Ngôn Biên Tập',
      content: [
        `"Một cuốn sách đáng giá trên kệ sách của mọi gia đình và tủ sách cơ quan."`,
        `Trích nhận định của Báo Tuổi Trẻ & Tạp chí Tri Thức.`,
        `Bạn vừa trải nghiệm chế độ "Đọc Thử" trực quan (20 trang đầu chuẩn biên tập). Hãy nhấn "Mượn Sách" hoặc "Mua Sách" để sở hữu trọn vẹn tác phẩm!`
      ]
    }
  ];
}

const ANIME_STICKERS = [
  { id: 'masterpiece', label: 'Siêu Phẩm', badge: 'bg-orange-950/80 text-orange-300 border-orange-500/40' },
  { id: 'emotional', label: 'Cảm Động', badge: 'bg-sky-950/80 text-sky-300 border-sky-500/40' },
  { id: 'hilarious', label: 'Cười Xỉu', badge: 'bg-amber-950/80 text-amber-300 border-amber-500/40' },
  { id: 'plottwist', label: 'Plot Twist', badge: 'bg-purple-950/80 text-purple-300 border-purple-500/40' },
  { id: 'godtier', label: 'Thần Tác', badge: 'bg-rose-950/80 text-rose-300 border-rose-500/40' },
];

export default function BookDetailModal({ 
  book, 
  onClose, 
  onSelectBook,
  onOpenFlipbook,
  onBorrow, 
  onAddToCart, 
  onRequireLogin,
  user,
  onUpdateUser,
  isWishlisted = false,
  onToggleWishlist,
  onFilterByAuthor,
  allBooks = []
}) {
  const [isChapterManagerOpen, setIsChapterManagerOpen] = useState(false);
  const [reviews, setReviews] = useState([]);
  const [avgRating, setAvgRating] = useState(5.0);
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState('');
  const [selectedSticker, setSelectedSticker] = useState('masterpiece');
  const [isSpoilerChecked, setIsSpoilerChecked] = useState(false);
  const [reviewType, setReviewType] = useState('content'); // 'content' | 'paper'
  const [activeReviewFilter, setActiveReviewFilter] = useState('all'); // 'all' | 'content' | 'paper'
  const [unmaskedSpoilers, setUnmaskedSpoilers] = useState({});
  const [loadingReview, setLoadingReview] = useState(false);
  const [chapterRewardToast, setChapterRewardToast] = useState('');

  // Manga Chapters state
  const [chapters, setChapters] = useState([]);
  const [selectedChapterNum, setSelectedChapterNum] = useState(1);
  const [readerMode, setReaderMode] = useState('webtoon'); // 'webtoon' | 'paged'

  // 3. Synopsis Collapse state
  const [isSynopsisExpanded, setIsSynopsisExpanded] = useState(false);

  // 3. Look Inside Modal Reader state
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [previewPage, setPreviewPage] = useState(0);
  const [readerTheme, setReaderTheme] = useState('dark'); // 'sepia' | 'light' | 'dark'
  const [fontSize, setFontSize] = useState('base'); // 'sm' | 'base' | 'lg'

  // Reservation states
  const [reserving, setReserving] = useState(false);
  const [reserveMsg, setReserveMsg] = useState('');
  const [reserveError, setReserveError] = useState('');

  // Personal Bookshelf (A1) state
  const [shelfStatus, setShelfStatus] = useState(null);
  const [shelfLoading, setShelfLoading] = useState(false);
  const [shelfNotice, setShelfNotice] = useState('');

  const SHELF_OPTIONS = [
    { key: 'reading', label: 'Đang đọc', activeCls: 'bg-sky-600 text-white border-sky-400 shadow-sm' },
    { key: 'plan_to_read', label: 'Muốn đọc', activeCls: 'bg-amber-600 text-white border-amber-400 shadow-sm' },
    { key: 'completed', label: 'Đã đọc xong', activeCls: 'bg-emerald-600 text-white border-emerald-400 shadow-sm' },
    { key: 'favorite_collect', label: 'Sưu tầm VIP', activeCls: 'bg-purple-600 text-white border-purple-400 shadow-sm' },
  ];

  const handleToggleShelf = async (nextStatus) => {
    if (!user) {
      onRequireLogin?.('Vui lòng đăng nhập để xếp truyện vào Kệ Cá Nhân của bạn!');
      return;
    }
    if (!book?.id || shelfLoading) return;
    const targetStatus = shelfStatus === nextStatus ? 'none' : nextStatus;
    setShelfLoading(true);
    setShelfNotice('');
    try {
      const res = await api.post('/user/bookshelf', {
        book_id: book.id,
        status: targetStatus,
      });
      setShelfStatus(res.data.status || null);
      setShelfNotice(res.data.message || '');
    } catch (err) {
      setShelfNotice(err.response?.data?.message || 'Không thể cập nhật kệ truyện!');
    } finally {
      setShelfLoading(false);
    }
  };

  useEffect(() => {
    if (book) {
      fetchReviews();
      fetchChapters(book.id);
      if (book.resumePage !== undefined || book.resumeChapter !== undefined) {
        setIsPreviewOpen(true);
        setSelectedChapterNum(Number(book.resumeChapter) || 1);
        setPreviewPage(Number(book.resumePage) || 0);
      } else {
        setIsPreviewOpen(false);
        setSelectedChapterNum(1);
        setPreviewPage(0);
      }
      setIsSynopsisExpanded(false);
      setReserveMsg('');
      setReserveError('');
      setChapterRewardToast('');
      setShelfNotice('');
      if (user) {
        api
          .get('/user/bookshelf', { params: { book_id: book.id } })
          .then((res) => setShelfStatus(res.data?.status || null))
          .catch(() => setShelfStatus(null));
      } else {
        setShelfStatus(null);
      }
    }
  }, [book, user?.id]);

  useEffect(() => {
    if (!book) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !isChapterManagerOpen) {
        onClose?.();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [book, isChapterManagerOpen, onClose]);

  const fetchChapters = async (bookId) => {
    try {
      const res = await api.get(`/books/${bookId}/chapters`);
      setChapters(res.data.chapters || []);
      if (res.data.progress && book?.resumeChapter === undefined) {
        setSelectedChapterNum(Number(res.data.progress.chapter_number) || 1);
      }
    } catch (err) {
      console.error('Error loading chapters:', err);
    }
  };

  useEffect(() => {
    if (book && isPreviewOpen) {
      try {
        const activeChap = chapters.find((c) => c.chapter_number === selectedChapterNum);
        localStorage.setItem(
          'manga_reading_history',
          JSON.stringify({
            bookId: book.id,
            title: book.title,
            cover: book.cover_image,
            chapterNumber: selectedChapterNum,
            page: previewPage,
            totalPages: activeChap?.pages?.length || 3,
            timestamp: Date.now(),
          })
        );
      } catch (e) {}

      // Sync reading progress & trigger daily reading reward on server
      api.post(`/books/${book.id}/chapters`, {
        action: 'progress',
        chapter_number: selectedChapterNum,
        page_index: previewPage,
      })
        .then((res) => {
          if (res.data?.user && onUpdateUser) {
            onUpdateUser(res.data.user);
          }
          if (res.data?.reward_message) {
            setChapterRewardToast(res.data.reward_message);
          }
        })
        .catch(() => {});
    }
  }, [book?.id, isPreviewOpen, selectedChapterNum, previewPage]);

  const fetchReviews = async () => {
    try {
      const res = await api.get(`/books/${book.id}/reviews`);
      setReviews(res.data.reviews || []);
      setAvgRating(res.data.avg_rating || 5.0);
    } catch (err) {
      console.error(err);
    }
  };

  const handlePostReview = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    setLoadingReview(true);
    try {
      const spoilerPrefix = isSpoilerChecked ? '[SPOILER] ' : '';
      const res = await api.post(`/books/${book.id}/reviews`, {
        rating: newRating,
        sticker_id: selectedSticker,
        comment: `${spoilerPrefix}[${reviewType === 'paper' ? 'Chất lượng giấy & Đóng gói' : 'Nội dung tác phẩm'}] ${newComment}`,
      });
      if (res.data?.user && onUpdateUser) {
        onUpdateUser(res.data.user);
      }
      setNewComment('');
      setIsSpoilerChecked(false);
      fetchReviews();
    } catch (err) {
      alert(err.response?.data?.message || 'Không thể gửi đánh giá!');
    } finally {
      setLoadingReview(false);
    }
  };

  const handleReserveBook = async () => {
    if (!user) {
      if (onRequireLogin) {
        onRequireLogin('Vui lòng đăng nhập để đặt trước sách (xếp hàng tự động)!');
      } else {
        alert('Vui lòng đăng nhập để sử dụng tính năng đặt trước sách!');
      }
      return;
    }
    if (user.role !== 'reader') {
      alert('Chỉ tài khoản độc giả mới có thể đặt trước sách!');
      return;
    }
    setReserving(true);
    setReserveMsg('');
    setReserveError('');
    try {
      const res = await api.post('/reservations', { book_id: book.id });
      setReserveMsg(res.data.message);
    } catch (err) {
      setReserveError(err.response?.data?.message || 'Có lỗi xảy ra khi đặt trước sách!');
    } finally {
      setReserving(false);
    }
  };

  if (!book) return null;

  const basePrice = Number(book.sale_price || 0);
  const borrowCount = book.available_copies_count ?? 0;
  const stockCount = book.available_stock_count ?? 0;

  // Filter reviews
  const filteredReviews = reviews.filter(rev => {
    if (activeReviewFilter === 'all') return true;
    if (activeReviewFilter === 'paper') return rev.comment.includes('Chất lượng giấy');
    return !rev.comment.includes('Chất lượng giấy');
  });

  return (
    <div role="dialog" aria-modal="true"
      data-testid="book-detail-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-1.5 sm:p-4 md:p-6 overflow-y-auto bg-slate-950/85 backdrop-blur-sm"
    >
      <div className="bg-[#131B2E] rounded-2xl sm:rounded-3xl w-full max-w-4xl p-4 sm:p-7 relative max-h-[95dvh] sm:max-h-[92vh] overflow-y-auto shadow-2xl border border-slate-700/80 text-slate-100">
        
        {/* Top-Right Quick Actions: Wishlist Heart + Close */}
        <div className="absolute top-3 right-3 sm:top-4 sm:right-4 flex items-center gap-1.5 z-20">
          {onToggleWishlist && (
            <button
              type="button"
              data-testid="book-detail-wishlist-btn"
              onClick={() => onToggleWishlist(book.id)}
              className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full border flex items-center justify-center transition-all cursor-pointer active:scale-90 ${
                isWishlisted
                  ? 'bg-rose-600 text-white border-rose-400 shadow-lg shadow-rose-500/35'
                  : 'bg-slate-900/80 text-slate-300 border-slate-700 hover:text-rose-400 hover:border-rose-500/60 hover:bg-slate-800'
              }`}
              title={isWishlisted ? 'Bỏ khỏi sách yêu thích' : 'Thêm vào sách yêu thích'}
              aria-label={isWishlisted ? 'Bỏ khỏi sách yêu thích' : 'Thêm vào sách yêu thích'}
              aria-pressed={isWishlisted}
            >
              <Heart weight={isWishlisted ? 'fill' : 'regular'} className={`w-4 h-4 sm:w-5 sm:h-5 transition-transform `} />
            </button>
          )}
          <button 
            type="button"
            onClick={onClose} 
            className="p-2 text-slate-400 hover:text-white rounded-full bg-slate-900/70 sm:bg-transparent hover:bg-slate-800 transition-colors cursor-pointer"
            title="Đóng cửa sổ"
           aria-label="Đóng cửa sổ">
            <X className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 sm:gap-6 md:gap-8 pt-9 sm:pt-0">
          
          {/* Left Column: Aspect Ratio Book Cover & Badges (md: 5 cols) */}
          <div className="md:col-span-5 flex flex-col items-center">
            <div className="w-full max-w-[200px] sm:max-w-[280px] book-cover-aspect rounded-2xl shadow-sm border border-slate-700 p-2.5 sm:p-3 relative group bg-[#161F30]">
              <img
                src={book.cover_image}
                alt={book.title}
                onError={(e) => {
                  e.target.src = 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&w=600&q=80';
                }}
              />

              {/* 3D Realistic Flipbook Primary Trigger */}
              <button
                type="button"
                onClick={() => {
                  if (onOpenFlipbook) {
                    onOpenFlipbook(book);
                  } else {
                    setIsPreviewOpen(true);
                    setPreviewPage(0);
                  }
                }}
                className="absolute inset-x-3 bottom-3 py-2.5 px-3 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 rounded-xl text-xs font-extrabold flex items-center justify-center gap-2 shadow-xl transition-all hover:scale-102 cursor-pointer border border-amber-300"
              >
                <BookOpenText className="w-4 h-4" />
                Mở Sách Giả Lật 3D (Trang Thật)
              </button>
            </div>

            {/* Secondary Scroll Mode & Staff Chapter Manager */}
            <div className="w-full max-w-[280px] mt-2.5 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  setIsPreviewOpen(!isPreviewOpen);
                  setPreviewPage(0);
                }}
                className="w-full py-2 px-3 rounded-xl bg-[#161F30] hover:bg-slate-800 text-blue-300 border border-slate-700 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Stack className="w-3.5 h-3.5 text-blue-400" />
                {isPreviewOpen ? 'Ẩn khung đọc cuộn dọc' : 'Đọc chế độ cuộn dọc Webtoon'}
              </button>

              {user && (user.role === 'admin' || user.role === 'librarian') && (
                <button
                  type="button"
                  onClick={() => setIsChapterManagerOpen(true)}
                  className="w-full py-2 px-3 rounded-xl bg-amber-950/60 hover:bg-amber-900/70 text-amber-300 border border-amber-500/40 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  
                  Quản Lý & Tải Trang Đọc Thử
                </button>
              )}
            </div>

            {/* Rating Summary Card */}
            <div className="w-full max-w-[280px] mt-4 p-3.5 bg-[#161F30] rounded-2xl border border-slate-700 text-center shadow-xs">
              <div className="text-xs text-slate-400 font-medium mb-1">Đánh giá chuẩn độc giả:</div>
              <div className="flex items-center justify-center gap-1.5 text-amber-400 font-extrabold text-xl">
                <Star weight="fill" className="w-5 h-5" /> {avgRating} <span className="text-xs text-slate-500 font-normal">/ 5.0</span>
              </div>
              <div className="text-[11px] text-slate-400 mt-1">Dựa trên {reviews.length} lượt nhận xét thực tế</div>
            </div>
          </div>

          {/* Right Column: Title, Format Selector, Metadata & Synopsis (md: 7 cols) */}
          <div className="md:col-span-7 space-y-4">
            
            {/* Category badge & Title */}
            <div>
              <div className="flex items-center gap-2 mb-2 pr-20 flex-wrap">
                <span className="px-2.5 py-1 text-xs font-bold rounded-lg bg-blue-950/80 text-blue-300 border border-blue-700/60">
                  {book.category?.name || 'Văn học & Tri thức'}
                </span>
                <span className="text-xs text-slate-400">• Năm XB: {book.publish_year || '2024'}</span>
              </div>

              <h1 className="font-serif-book font-bold text-2xl sm:text-3xl text-slate-100 leading-tight mb-2">
                {book.title}
              </h1>

              {/* Author Hyperlink & Creator Info */}
              <div className="text-sm text-slate-300 flex flex-wrap items-center gap-x-4 gap-y-1">
                <div className="flex items-center gap-1.5">
                  <span>Tác giả:</span>
                  <button
                    type="button"
                    onClick={() => {
                      if (onFilterByAuthor) onFilterByAuthor(book.author);
                      onClose();
                    }}
                    className="font-bold text-blue-400 hover:text-blue-300 hover:underline flex items-center gap-1 cursor-pointer"
                    title={`Xem tất cả sách của tác giả ${book.author}`}
                  >
                    <UserCheck className="w-4 h-4" /> {book.author}
                  </button>
                </div>

                <div className="flex items-center gap-1 text-xs text-slate-400">
                  <span className="text-slate-500">•</span>
                  <span>Tạo bởi:</span>
                  <span className="font-semibold text-blue-300 bg-blue-950/70 px-2 py-0.5 rounded border border-blue-800/60">
                    Thủ thư ({book.created_by_user?.email || 'thuthu@thuvien.vn'})
                  </span>
                </div>
              </div>
            </div>

            {/* Real Price & Freeship Info (Matches Server Checkout 100%) */}
            <div className="p-3.5 bg-[#161F30] rounded-2xl border border-slate-700 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Giá bán chính thức</div>
                <div className="flex items-baseline gap-2.5 mt-0.5">
                  <span className="font-serif-book font-extrabold text-2xl text-rose-400">
                    {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(basePrice)}
                  </span>
                  <span className="px-2 py-0.5 text-[11px] font-bold rounded-md bg-emerald-950/70 text-emerald-300 border border-emerald-700/60">
                    Freeship đơn từ 200k
                  </span>
                </div>
              </div>
              <div className="text-xs text-slate-300 space-y-0.5 text-left sm:text-right">
                <div>Bản mượn sẵn sàng: <strong className="text-blue-400">{borrowCount} bản</strong></div>
                <div>Tồn kho bán mới: <strong className="text-emerald-400">{stockCount} cuốn</strong></div>
              </div>
            </div>

            {/* Personal Bookshelf Quick Picker (A1) */}
            <div data-testid="book-shelf-picker" className="p-3 bg-[#161F30] rounded-2xl border border-slate-700 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                  <Books className="w-4 h-4 text-sky-400" /> Xếp vào Kệ Truyện Cá Nhân
                </span>
                {shelfStatus && (
                  <span className="text-[10px] font-semibold text-emerald-400">
                    Bấm lại để gỡ
                  </span>
                )}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                {SHELF_OPTIONS.map((opt) => {
                  const active = shelfStatus === opt.key;
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      disabled={shelfLoading}
                      data-testid={`shelf-btn-${opt.key}`}
                      onClick={() => handleToggleShelf(opt.key)}
                      className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold border transition-all cursor-pointer flex items-center justify-center gap-1 disabled:opacity-50 ${
                        active
                          ? opt.activeCls
                          : 'bg-slate-900/70 text-slate-300 border-slate-700 hover:border-sky-500/60 hover:text-white'
                      }`}
                    >
                      {active && <Check className="w-3 h-3 shrink-0" />}
                      <span className="truncate">{opt.label}</span>
                    </button>
                  );
                })}
              </div>
              {shelfNotice && (
                <div className="text-[11px] font-medium text-emerald-300">{shelfNotice}</div>
              )}
            </div>

            {/* 3. Bảng Thông số Xuất bản (Metadata Table - 2 Cột) */}
            <div className="bg-[#161F30] rounded-2xl border border-slate-700 overflow-hidden text-xs">
              <div className="p-2.5 bg-[#1E293B] font-bold text-slate-200 border-b border-slate-700 flex items-center justify-between">
                <span>Thông số xuất bản chi tiết</span>
                <span className="text-[10px] text-slate-400 font-normal">Dữ liệu thư viện</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-slate-700/70">
                <div className="p-2.5 flex justify-between gap-2">
                  <span className="text-slate-400 shrink-0">Mã ISBN:</span>
                  <span className="font-semibold text-slate-200 truncate">{book.isbn || 'Đang cập nhật'}</span>
                </div>
                <div className="p-2.5 flex justify-between gap-2">
                  <span className="text-slate-400 shrink-0">Nhà xuất bản:</span>
                  <span className="font-semibold text-slate-200 truncate">{book.publisher || 'Đang cập nhật'}</span>
                </div>
                <div className="p-2.5 flex justify-between gap-2">
                  <span className="text-slate-400 shrink-0">Năm xuất bản:</span>
                  <span className="font-semibold text-slate-200">{book.publish_year || '2024'}</span>
                </div>
                <div className="p-2.5 flex justify-between gap-2">
                  <span className="text-slate-400 shrink-0">Đọc thử miễn phí:</span>
                  <span className="font-semibold text-emerald-400">20 trang đầu</span>
                </div>
              </div>
            </div>

            {/* 3. Tóm tắt nội dung (Synopsis Collapse with "Xem thêm / Thu gọn") */}
            <div className="bg-[#161F30] rounded-2xl border border-slate-700 p-4 space-y-2">
              <h4 className="font-serif-book font-bold text-sm text-slate-100">Tóm tắt nội dung tác phẩm:</h4>
              <p className={`book-synopsis text-slate-300 transition-all ${isSynopsisExpanded ? '' : 'line-clamp-3'}`}>
                {book.description || 'Tác phẩm đặc sắc trong kho sách số hóa của Thư viện Tri Thức Số.'}
              </p>
              <button
                type="button"
                onClick={() => setIsSynopsisExpanded(!isSynopsisExpanded)}
                className="text-xs font-bold text-blue-400 hover:text-blue-300 hover:underline cursor-pointer"
              >
                {isSynopsisExpanded ? '▲ Thu gọn tóm tắt' : '▼ Xem thêm toàn bộ nội dung'}
              </button>
            </div>

            {/* Policy Reminder */}
            <div className="p-3 bg-teal-950/50 border border-teal-800 rounded-xl text-xs text-teal-200 flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 shrink-0 text-teal-400 mt-0.5" />
              <div>
                <strong>Quy định mượn & mua:</strong> Mượn tối đa 3 cuốn sách giấy trong 14 ngày (gia hạn online 01 lần). Đơn mua sách mới từ 200.000đ được miễn phí vận chuyển tự động.
              </div>
            </div>

            {/* Reservation Notices */}
            {reserveMsg && (
              <div className="p-3 bg-emerald-950/60 border border-emerald-800 text-emerald-300 text-xs font-semibold rounded-xl flex items-start gap-2">
                <CheckCircle className="w-4 h-4 shrink-0 text-emerald-400 mt-0.5" />
                <div>{reserveMsg}</div>
              </div>
            )}
            {reserveError && (
              <div className="p-3 bg-rose-950/60 border border-rose-800 text-rose-300 text-xs font-semibold rounded-xl flex items-start gap-2">
                <WarningCircle className="w-4 h-4 shrink-0 text-rose-400 mt-0.5" />
                <div>{reserveError}</div>
              </div>
            )}

            {/* Desktop Action Buttons */}
            <div className="flex flex-wrap gap-2.5 pt-2">
              {borrowCount > 0 ? (
                <button
                  onClick={() => { onBorrow(book); if (user) onClose(); }}
                  className="py-3 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white shadow-md flex-1 cursor-pointer transition-all"
                >
                  <BookmarkSimple className="w-4 h-4" /> Mượn Sách Giấy ({borrowCount} bản sẵn sàng)
                </button>
              ) : (
                <button
                  onClick={handleReserveBook}
                  disabled={reserving}
                  className="flex-1 py-3 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white shadow-md transition-all cursor-pointer"
                  title="Tất cả bản sách đang được mượn, đăng ký xếp hàng tự động">
                  <Clock className="w-4 h-4" /> {reserving ? 'Đang xếp hàng...' : 'Đặt Trước Sách (Xếp Hàng)'}
                </button>
              )}

              {!user || user.role === 'reader' ? (
                <button
                  onClick={() => { 
                    onAddToCart({ ...book, sale_price: basePrice }); 
                    if (user) onClose(); 
                  }}
                  disabled={stockCount <= 0}
                  className="py-3 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 bg-[#0D9488] hover:bg-[#0F766E] text-white shadow-md flex-1 cursor-pointer transition-all disabled:opacity-50"
                >
                  <ShoppingCart className="w-4 h-4" /> 
                  {`Thêm Vào Giỏ Mua (${stockCount} kho)`}
                </button>
              ) : (
                <div className="py-3 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 bg-amber-950/50 text-amber-300 border border-amber-500/40 flex-1">
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  <span>Tài khoản {user.role === 'admin' ? 'Admin' : 'Thủ thư'} chỉ quản lý (không mua sách)</span>
                </div>
              )}
            </div>

          </div>
        </div>

        {/* 4. Real Related Books from Full Library Catalog (Same Category or Author) */}
        {(() => {
          const relatedBooks = (Array.isArray(allBooks) ? allBooks : [])
            .filter((b) => Number(b.id) !== Number(book.id))
            .sort((a, b) => {
              const scoreA = (a.category_id === book.category_id ? 2 : 0) + (a.author === book.author ? 3 : 0);
              const scoreB = (b.category_id === book.category_id ? 2 : 0) + (b.author === book.author ? 3 : 0);
              return scoreB - scoreA;
            })
            .slice(0, 3);
          if (relatedBooks.length === 0) return null;
          return (
            <div className="mt-6 p-4 sm:p-5 bg-[#161F30] rounded-2xl border border-slate-700 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-serif-book font-bold text-base text-slate-100 flex items-center gap-2">
                  <Stack className="w-4 h-4 text-blue-400" /> Có Thể Bạn Cũng Thích (Cùng Thể Loại)
                </h3>
                <span className="text-[11px] text-slate-400 font-medium">Dữ liệu thật từ kho thư viện</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                {relatedBooks.map((rb) => (
                  <button
                    key={rb.id}
                    type="button"
                    onClick={() => onSelectBook && onSelectBook(rb)}
                    className="p-3 bg-[#131B2E] rounded-xl border border-slate-700/80 flex gap-3 items-center justify-between hover:border-blue-500/60 transition-all text-left cursor-pointer"
                  >
                    <img
                      src={rb.cover_image}
                      alt={rb.title}
                      className="w-11 h-16 object-cover rounded-lg border border-slate-700 shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <h4 className="font-serif-book font-bold text-xs text-slate-100 line-clamp-2">{rb.title}</h4>
                      <div className="text-[10px] text-slate-400 truncate mt-0.5">{rb.author}</div>
                      <div className="text-xs font-bold text-rose-400 mt-1">
                        {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(rb.sale_price)}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          );
        })()}

        {/* 3. MANGA CHAPTER READER (Trình Đọc Chapter Manga Chuyên Nghiệp) */}
        {isPreviewOpen && (() => {
          const activeChapObj = chapters.find((c) => c.chapter_number === selectedChapterNum) || chapters[0];
          const chapPages = activeChapObj?.pages?.length > 0
            ? activeChapObj.pages
            : buildComprehensivePreviewPages(book).map((p) => ({
                panelTitle: p.chapter,
                sfx: 'ゴゴゴ',
                image: book.cover_image,
                caption: book.title,
                dialogue: p.content[0] || '',
                narration: p.content.slice(1).join(' '),
              }));
          const currentPanel = chapPages[previewPage] || chapPages[0];
          const themeClasses =
            readerTheme === 'light'
              ? 'reader-light bg-white text-slate-900 border-stone-300'
              : readerTheme === 'sepia'
              ? 'reader-sepia bg-[#FDF6E3] text-[#433422] border-[#E8D8B8]'
              : 'bg-[#0B0F17] text-slate-100 border-amber-500/30';

          return (
            <div className="mt-6 pt-5 border-t border-slate-700">
              <div className={`rounded-2xl border p-4 sm:p-6 shadow-2xl transition-colors ${themeClasses}`}>
                {chapterRewardToast && (
                  <div className="mb-3 px-4 py-2 rounded-xl bg-amber-500/20 border border-amber-400/50 text-amber-300 text-xs font-bold flex items-center justify-between">
                    <span>{chapterRewardToast}</span>
                    <button type="button" onClick={() => setChapterRewardToast('')} className="text-[10px] underline cursor-pointer">Đóng</button>
                  </div>
                )}

                {/* Reader Top Toolbar */}
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 mb-4 border-b border-slate-700/60">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <BookOpenText className="w-5 h-5 text-amber-400" />
                    <span className="text-xs font-black uppercase tracking-wider text-amber-400">
                      Manga Reader
                    </span>
                    {chapters.length > 0 && (
                      <select
                        value={selectedChapterNum}
                        onChange={(e) => {
                          setSelectedChapterNum(Number(e.target.value));
                          setPreviewPage(0);
                        }}
                        className="px-3 py-1.5 rounded-xl bg-[#161F30] border border-slate-700 text-xs font-bold text-white"
                      >
                        {chapters.map((c) => (
                          <option key={c.chapter_number} value={c.chapter_number}>
                            {c.title} ({c.views_count} lượt đọc)
                          </option>
                        ))}
                      </select>
                    )}
                  </div>

                  {/* Mode & Theme Controls */}
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <button
                      type="button"
                      onClick={() => setReaderMode(readerMode === 'webtoon' ? 'paged' : 'webtoon')}
                      className="px-2.5 py-1 rounded-lg text-xs font-bold bg-blue-600/20 text-blue-300 border border-blue-500/40 cursor-pointer"
                    >
                      {readerMode === 'webtoon' ? 'Chế độ: Cuộn Dọc Webtoon' : 'Chế độ: Lật Từng Trang'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setReaderTheme('dark')}
                      className={`px-2 py-1 rounded-lg text-xs font-bold border cursor-pointer ${readerTheme === 'dark' ? 'border-amber-400 text-amber-300' : 'opacity-60 border-slate-600'}`}
                    >
                      <Moon className="w-3.5 h-3.5 inline" /> Tối
                    </button>
                    <button
                      type="button"
                      onClick={() => setReaderTheme('light')}
                      className={`px-2 py-1 rounded-lg text-xs font-bold border cursor-pointer ${readerTheme === 'light' ? 'border-amber-500 text-amber-600 font-black' : 'opacity-60 border-slate-600'}`}
                    >
                      <Sun className="w-3.5 h-3.5 inline" /> Sáng
                    </button>
                    <button
                      type="button"
                      onClick={() => setReaderTheme('sepia')}
                      className={`px-2 py-1 rounded-lg text-xs font-bold border cursor-pointer ${readerTheme === 'sepia' ? 'border-amber-600 font-black' : 'opacity-60 border-slate-600'}`}
                    >
                      Kem
                    </button>
                  </div>
                </div>

                {/* Manga & Novel Panels Render (Supports both manga_scan & novel pages!) */}
                {readerMode === 'webtoon' ? (
                  <div className="space-y-5 max-h-[60vh] overflow-y-auto pr-1">
                    {chapPages.map((panel, pIdx) => {
                      const isNovelPage = panel.pageType === 'novel' || (!panel.image && Array.isArray(panel.paragraphs));
                      if (isNovelPage) {
                        return (
                          <div key={pIdx} className="rounded-2xl border border-amber-500/30 bg-[#FCF6E6] text-[#2F2418] p-5 sm:p-6 space-y-3 shadow-lg">
                            <div className="flex items-center justify-between text-[10px] uppercase tracking-widest text-[#8A7658] font-bold border-b border-[#E5D7BE] pb-2">
                              <span>{panel.header || book.title}</span>
                              <span>Trang {panel.pageNumber || pIdx + 1} / {chapPages.length}</span>
                            </div>
                            {panel.chapterHeading && (
                              <h4 className="font-serif-book font-black text-base text-[#3D2B1F] text-center">
                                {panel.chapterHeading}
                              </h4>
                            )}
                            <div className="space-y-2.5 font-serif-book text-sm leading-relaxed text-justify">
                              {(panel.paragraphs || []).map((para, idx) => (
                                <p key={idx} className={idx > 0 ? 'indent-5' : ''}>{para}</p>
                              ))}
                            </div>
                          </div>
                        );
                      }
                      return (
                        <div key={pIdx} className="rounded-2xl border border-slate-700/80 bg-[#131B2E]/90 p-3 sm:p-4 space-y-2.5 text-slate-100">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-extrabold text-amber-300">
                              {panel.panelTitle || `Trang ${panel.pageNumber || pIdx + 1}`} / {chapPages.length}
                            </span>
                            {panel.sfx && (
                              <span className="px-2.5 py-0.5 rounded-full bg-rose-950/90 border border-rose-500/50 text-rose-300 text-[11px] font-black tracking-wider">
                                {panel.sfx}
                              </span>
                            )}
                          </div>
                          <div className="relative max-w-2xl mx-auto rounded-xl overflow-hidden border border-slate-700 shadow-2xl bg-slate-950">
                            <img
                              src={getImageUrl(panel.image || book.cover_image)}
                              alt={panel.caption || panel.panelTitle || `Trang ${pIdx + 1}`}
                              loading="lazy"
                              className="w-full max-h-[75vh] object-contain bg-slate-950"
                            />
                          </div>
                          {panel.caption && (
                            <div className="p-2.5 rounded-xl bg-slate-950/90 border border-amber-500/30 text-xs font-semibold text-amber-200 text-center">
                              {panel.caption}
                            </div>
                          )}
                          {panel.dialogue && (
                            <div className="p-3 rounded-xl bg-slate-950/90 border-l-4 border-amber-400 text-sm font-bold italic text-amber-100">
                              {panel.dialogue}
                            </div>
                          )}
                          {panel.narration && (
                            <p className="text-xs text-slate-300 leading-relaxed">{panel.narration}</p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="space-y-4">
                    {(() => {
                      const isNovelPage = currentPanel.pageType === 'novel' || (!currentPanel.image && Array.isArray(currentPanel.paragraphs));
                      if (isNovelPage) {
                        return (
                          <div className="rounded-2xl border border-amber-500/30 bg-[#FCF6E6] text-[#2F2418] p-5 sm:p-6 space-y-3 shadow-lg">
                            <div className="flex items-center justify-between text-[10px] uppercase tracking-widest text-[#8A7658] font-bold border-b border-[#E5D7BE] pb-2">
                              <span>{currentPanel.header || book.title}</span>
                              <span>Trang {currentPanel.pageNumber || previewPage + 1} / {chapPages.length}</span>
                            </div>
                            {currentPanel.chapterHeading && (
                              <h4 className="font-serif-book font-black text-base text-[#3D2B1F] text-center">
                                {currentPanel.chapterHeading}
                              </h4>
                            )}
                            <div className="space-y-2.5 font-serif-book text-sm leading-relaxed text-justify">
                              {(currentPanel.paragraphs || []).map((para, idx) => (
                                <p key={idx} className={idx > 0 ? 'indent-5' : ''}>{para}</p>
                              ))}
                            </div>
                          </div>
                        );
                      }
                      return (
                        <div className="rounded-2xl border border-slate-700/80 bg-[#131B2E]/90 p-3 sm:p-4 space-y-2.5 text-slate-100">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-extrabold text-amber-300">
                              {currentPanel.panelTitle || `Trang ${previewPage + 1}`} / {chapPages.length}
                            </span>
                            {currentPanel.sfx && (
                              <span className="px-2.5 py-0.5 rounded-full bg-rose-950/90 border border-rose-500/50 text-rose-300 text-[11px] font-black">
                                {currentPanel.sfx}
                              </span>
                            )}
                          </div>
                          <div className="max-w-2xl mx-auto rounded-xl overflow-hidden border border-slate-700 bg-slate-950">
                            <img
                              src={getImageUrl(currentPanel.image || book.cover_image)}
                              alt={currentPanel.caption || currentPanel.panelTitle || `Trang ${previewPage + 1}`}
                              className="w-full max-h-[70vh] object-contain"
                            />
                          </div>
                          {currentPanel.caption && (
                            <div className="p-2.5 rounded-xl bg-slate-950/90 border border-amber-500/30 text-xs font-semibold text-amber-200 text-center">
                              {currentPanel.caption}
                            </div>
                          )}
                          {currentPanel.dialogue && (
                            <div className="p-3 rounded-xl bg-slate-950/90 border-l-4 border-amber-400 text-sm font-bold italic text-amber-100">
                              {currentPanel.dialogue}
                            </div>
                          )}
                          {currentPanel.narration && (
                            <p className="text-xs text-slate-300 leading-relaxed">{currentPanel.narration}</p>
                          )}
                        </div>
                      );
                    })()}

                    <div className="flex items-center justify-between pt-2 text-xs font-bold">
                      <button
                        type="button"
                        disabled={previewPage === 0}
                        onClick={() => setPreviewPage((p) => Math.max(0, p - 1))}
                        className="px-3 py-1.5 rounded-xl bg-slate-800 text-slate-200 disabled:opacity-30 flex items-center gap-1 cursor-pointer"
                      >
                        <CaretLeft className="w-4 h-4" /> Khung trước
                      </button>
                      <span>
                        Khung {previewPage + 1} / {chapPages.length}
                      </span>
                      <button
                        type="button"
                        disabled={previewPage === chapPages.length - 1}
                        onClick={() => setPreviewPage((p) => Math.min(chapPages.length - 1, p + 1))}
                        className="px-3 py-1.5 rounded-xl bg-slate-800 text-slate-200 disabled:opacity-30 flex items-center gap-1 cursor-pointer"
                      >
                        Khung sau <CaretRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}

                {/* Chapter Next/Prev Navigation */}
                {chapters.length > 1 && (
                  <div className="flex items-center justify-between pt-4 mt-4 border-t border-slate-700/60 text-xs font-bold">
                    <button
                      type="button"
                      disabled={selectedChapterNum <= 1}
                      onClick={() => {
                        setSelectedChapterNum((c) => Math.max(1, c - 1));
                        setPreviewPage(0);
                      }}
                      className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 disabled:opacity-35 flex items-center gap-1 cursor-pointer"
                    >
                      <CaretLeft className="w-4 h-4" /> Chương Trước
                    </button>
                    <span className="text-amber-300">
                      Chương {selectedChapterNum} / {chapters.length}
                    </span>
                    <button
                      type="button"
                      disabled={selectedChapterNum >= chapters.length}
                      onClick={() => {
                        setSelectedChapterNum((c) => Math.min(chapters.length, c + 1));
                        setPreviewPage(0);
                      }}
                      className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold disabled:opacity-35 flex items-center gap-1 cursor-pointer"
                    >
                      Chương Tiếp Theo <CaretRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })()}

        {/* 3. Author Bio Card */}
        <div className="mt-6 p-4 sm:p-5 bg-[#161F30] rounded-2xl border border-slate-700 space-y-2">
          <h3 className="font-serif-book font-bold text-base text-slate-100 flex items-center gap-2">
            <UserCheck className="w-4 h-4 text-blue-400" /> Mangaka / Tác giả nguyên tác: {book.author}
          </h3>
          <p className="text-xs text-slate-300 leading-relaxed font-sans-book">
            {book.author} là tác giả đứng sau sự thành công vang dội của tác phẩm thuộc dòng {book.category?.name || 'Manga & Anime'}, nổi tiếng với nét vẽ giàu cảm xúc, cốt truyện nhiều tầng chiều sâu và hệ thống nhân vật để lại dấu ấn sâu đậm trong lòng hàng triệu người hâm mộ toàn cầu.
          </p>
        </div>

        {/* 4. Đánh giá & Nhận xét (Thế Hệ Mới: Danh Hiệu Phát Sáng + Sticker Anime + Spoiler) */}
        <div className="mt-6 p-4 sm:p-5 bg-[#161F30] rounded-2xl border border-slate-700 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-700/80 pb-3">
            <h3 className="font-serif-book font-bold text-base text-slate-100 flex items-center gap-2">
              <ChatCircle className="w-4 h-4 text-blue-400" /> Cộng Đồng Đạo Hữu Bình Luận ({reviews.length})
            </h3>

            <div className="flex items-center gap-1.5 text-xs">
              {[
                { id: 'all', label: 'Tất cả' },
                { id: 'content', label: 'Cốt truyện & Nét vẽ' },
                { id: 'paper', label: 'Giấy in & Đóng gói' },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setActiveReviewFilter(f.id)}
                  className={`px-2.5 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                    activeReviewFilter === f.id
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'bg-[#131B2E] text-slate-300 hover:bg-[#1E293B] hover:text-white border border-slate-700'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {/* Post Review Form */}
          {user ? (
            <form onSubmit={handlePostReview} className="p-3.5 bg-[#131B2E] rounded-xl border border-slate-700 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-semibold text-slate-300">Đánh giá:</span>
                  <div className="flex gap-1 text-amber-400">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setNewRating(star)}
                        className={`p-0.5 cursor-pointer ${newRating >= star ? 'text-amber-400' : 'text-slate-600'}`}
                      >
                        <Star weight="fill" className="w-4 h-4" />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-3 text-xs">
                  <label className="flex items-center gap-1.5 text-amber-300 font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isSpoilerChecked}
                      onChange={(e) => setIsSpoilerChecked(e.target.checked)}
                    />
                    Cảnh báo Spoiler
                  </label>
                  <select
                    value={reviewType}
                    onChange={(e) => setReviewType(e.target.value)}
                    className="p-1.5 rounded-lg border border-slate-700 bg-[#161F30] font-medium text-slate-200 text-xs"
                  >
                    <option value="content">Cốt truyện & Nét vẽ</option>
                    <option value="paper">Chất lượng giấy & Đóng gói</option>
                  </select>
                </div>
              </div>

              {/* Anime Reaction Stickers Picker */}
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[11px] text-slate-400 mr-1">Biểu cảm Anime:</span>
                {ANIME_STICKERS.map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setSelectedSticker(st.id)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-bold border transition-all cursor-pointer ${
                      selectedSticker === st.id
                        ? `${st.badge} ring-2 ring-amber-400 scale-105`
                        : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Chia sẻ cảm nhận của bạn (+20 EXP, +5 LT cho đánh giá đầu tiên)..."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  className="p-2 text-xs rounded-lg border border-slate-700 bg-[#161F30] text-slate-100 placeholder-slate-400 flex-1 focus:outline-none focus:border-blue-500"
                />
                <button type="submit" disabled={loadingReview} className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-bold cursor-pointer">
                  <PaperPlaneTilt className="w-3.5 h-3.5 inline mr-1" /> Gửi
                </button>
              </div>
            </form>
          ) : (
            <div className="p-3.5 bg-[#131B2E] rounded-xl text-center text-xs text-slate-300 border border-slate-700/60 flex flex-wrap items-center justify-center gap-3">
              <span>Đăng nhập để bình luận, gắn Sticker Anime và nhận thưởng Tu Vi!</span>
              {onRequireLogin && (
                <button
                  type="button"
                  onClick={() => onRequireLogin('Vui lòng đăng nhập để viết bình luận và đánh giá truyện!')}
                  className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs transition-all cursor-pointer shadow-sm"
                >
                  Đăng nhập để bình luận
                </button>
              )}
            </div>
          )}

          {/* Reviews List */}
          <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
            {filteredReviews.length === 0 ? (
              <div className="text-center py-4 text-xs text-slate-400">
                Chưa có nhận xét nào trong mục này. Hãy là người đầu tiên đánh giá!
              </div>
            ) : (
              filteredReviews.map((rev) => {
                const hasSpoiler =
                  rev.comment?.includes('[SPOILER]') ||
                  rev.comment?.toLowerCase().includes('kết cục') ||
                  rev.comment?.toLowerCase().includes('hung thủ');
                const isUnmasked = unmaskedSpoilers[rev.id];
                const realm = getCultivationRealm(rev.reader?.level || 1);
                const stickerObj = ANIME_STICKERS.find((s) => s.id === rev.sticker_id);

                return (
                  <div key={rev.id} className="p-3.5 bg-[#131B2E] rounded-xl border border-slate-700/80 space-y-2">
                    <div className="flex items-center justify-between text-xs gap-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <AvatarFrame
                          src={getImageUrl(rev.reader?.avatar_url)}
                          frameUrl={getImageUrl(rev.reader?.avatar_frame_url)}
                          size="xs"
                          alt={rev.reader?.name}
                        />
                        <span className="font-bold text-slate-100">{rev.reader?.name || 'Độc giả'}</span>

                        {rev.reader?.active_title_name && (
                          <span className={`text-[9px] px-2 py-0.2 rounded-full border font-bold inline-flex items-center gap-1 ${rev.reader.active_title_color || 'bg-amber-950 text-amber-300 border-amber-500/40'}`}>
                            {rev.reader.active_title_icon && <span>{rev.reader.active_title_icon}</span>}
                            <span>{rev.reader.active_title_name}</span>
                          </span>
                        )}

                        <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded-full border ${realm.badgeClass}`}>
                          {realm.icon} Lv.{rev.reader?.level || 1} · {realm.title}
                        </span>

                        {stickerObj && (
                          <span className={`text-[10px] font-bold px-2 py-0.2 rounded-full border ${stickerObj.badge}`}>
                            {stickerObj.label}
                          </span>
                        )}
                      </div>

                      <div className="flex text-amber-400 shrink-0">
                        {[...Array(rev.rating || 5)].map((_, i) => (
                          <Star key={i} weight="fill" className="w-3 h-3" />
                        ))}
                      </div>
                    </div>

                    {hasSpoiler && !isUnmasked ? (
                      <div className="relative p-2 bg-amber-950/40 border border-amber-800/60 rounded-lg text-xs">
                        <p className="spoiler-mask text-slate-300">{rev.comment?.replace('[SPOILER] ', '')}</p>
                        <button
                          type="button"
                          onClick={() => setUnmaskedSpoilers({ ...unmaskedSpoilers, [rev.id]: true })}
                          className="absolute inset-0 flex items-center justify-center bg-amber-950/80 backdrop-blur-xs font-bold text-amber-300 gap-1.5 rounded-lg cursor-pointer hover:bg-amber-900/80"
                        >
                          <EyeSlash className="w-3.5 h-3.5 text-amber-400" />
                          <span>Bình luận có tiết lộ nội dung (Spoiler) — Bấm để xem</span>
                        </button>
                      </div>
                    ) : (
                      <p className="text-xs text-slate-300 font-sans-book leading-relaxed">
                        {rev.comment?.replace('[SPOILER] ', '')}
                      </p>
                    )}

                    <div className="text-[10px] text-slate-500">{new Date(rev.created_at || Date.now()).toLocaleDateString('vi-VN')}</div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* 5. Mobile Sticky Bottom Bar (Sticky Bar ghim chân màn hình trên điện thoại) */}
        <div className="md:hidden sticky -bottom-5 sm:-bottom-7 -mx-5 sm:-mx-7 bg-[#131B2E]/95 backdrop-blur-md border-t border-slate-800 p-3 px-4 flex items-center justify-between gap-3 shadow-2xl z-30">
          <div>
            <div className="text-[10px] text-slate-400 uppercase font-bold">Giá bán chính thức:</div>
            <div className="font-serif-book font-extrabold text-base text-rose-400">
              {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(basePrice)}
            </div>
          </div>

          <div className="flex gap-2">
            {borrowCount > 0 ? (
              <button
                onClick={() => { onBorrow(book); if (user) onClose(); }}
                className="py-2.5 px-3 bg-blue-600 text-white rounded-xl text-xs font-bold flex items-center gap-1 shadow-sm"
              >
                <BookmarkSimple className="w-3.5 h-3.5" /> Mượn
              </button>
            ) : (
              <button
                onClick={handleReserveBook}
                className="py-2.5 px-3 bg-amber-500 text-white rounded-xl text-xs font-bold flex items-center gap-1"
              >
                <Clock className="w-3.5 h-3.5" /> Đặt Trước
              </button>
            )}

            {(!user || user.role === 'reader') && (
              <button
                onClick={() => { 
                  onAddToCart({ ...book, sale_price: basePrice }); 
                  if (user) onClose(); 
                }}
                disabled={stockCount <= 0}
                className="py-2.5 px-3 bg-[#0D9488] text-white rounded-xl text-xs font-bold flex items-center gap-1 shadow-sm disabled:opacity-50"
              >
                <ShoppingCart className="w-3.5 h-3.5" /> Thêm Giỏ
              </button>
            )}
          </div>
        </div>

        <ChapterPagesManagerModal
          isOpen={isChapterManagerOpen}
          onClose={() => {
            setIsChapterManagerOpen(false);
            fetchChapters(book.id);
          }}
          book={book}
        />

      </div>
    </div>
  );
}

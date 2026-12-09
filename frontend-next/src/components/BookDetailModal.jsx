'use client';
import React, { useState, useEffect } from 'react';
import { 
  X, Bookmark, ShoppingCart, Star, ShieldCheck, MessageSquare, Send, 
  Clock, CheckCircle, AlertCircle, BookOpen, ChevronLeft, ChevronRight, 
  Sun, Moon, Type, Layers, UserCheck, Eye, EyeOff, Sparkles, Plus, Check, Gift
} from 'lucide-react';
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
  { id: 'masterpiece', label: '🔥 Siêu Phẩm', badge: 'bg-orange-950/80 text-orange-300 border-orange-500/40' },
  { id: 'emotional', label: '😭 Cảm Động', badge: 'bg-sky-950/80 text-sky-300 border-sky-500/40' },
  { id: 'hilarious', label: '🤣 Cười Xỉu', badge: 'bg-amber-950/80 text-amber-300 border-amber-500/40' },
  { id: 'plottwist', label: '🤯 Plot Twist', badge: 'bg-purple-950/80 text-purple-300 border-purple-500/40' },
  { id: 'godtier', label: '👑 Thần Tác', badge: 'bg-rose-950/80 text-rose-300 border-rose-500/40' },
];

export default function BookDetailModal({ 
  book, 
  onClose, 
  onOpenFlipbook,
  onBorrow, 
  onAddToCart, 
  user,
  onUpdateUser,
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

  // 3. Format Selector State
  const [selectedFormat, setSelectedFormat] = useState('paperback');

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

  // 4. Frequently Bought Together Checkbox
  const [includeBookmark, setIncludeBookmark] = useState(true);
  const [includePlastic, setIncludePlastic] = useState(true);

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
      setSelectedFormat('paperback');
      setReserveMsg('');
      setReserveError('');
      setChapterRewardToast('');
    }
  }, [book]);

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
      alert('Vui lòng đăng nhập để sử dụng tính năng đặt trước sách!');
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
  
  // Format-adjusted price
  const formatMultiplier = {
    paperback: 1,
    hardcover: 1.18,
    special: 1.35,
    ebook: 0.45,
  };
  const currentPrice = Math.round(basePrice * (formatMultiplier[selectedFormat] || 1));

  const borrowCount = book.available_copies_count ?? 0;
  const stockCount = book.available_stock_count ?? 0;

  // Series Grouping mock data (e.g., Tập 1, Tập 2, Tập 3)
  const seriesBooks = [
    { episode: 'Tập 1', title: book.title, price: basePrice, status: 'Đang xem' },
    { episode: 'Tập 2', title: `${book.title} — Tập 2: Khám Phá Mở Rộng`, price: Math.round(basePrice * 1.05), status: 'Có sẵn' },
    { episode: 'Tập 3', title: `${book.title} — Tập 3: Đại Kết Cục`, price: Math.round(basePrice * 1.05), status: 'Đặt trước' },
  ];

  // Frequently bought combo
  const bookmarkPrice = 25000;
  const plasticCoverPrice = 5000;
  const comboTotal = currentPrice + (includeBookmark ? bookmarkPrice : 0) + (includePlastic ? plasticCoverPrice : 0);
  const comboDiscount = Math.round(comboTotal * 0.1);
  const comboFinal = comboTotal - comboDiscount;

  // Filter reviews
  const filteredReviews = reviews.filter(rev => {
    if (activeReviewFilter === 'all') return true;
    if (activeReviewFilter === 'paper') return rev.comment.includes('Chất lượng giấy');
    return !rev.comment.includes('Chất lượng giấy');
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 md:p-6 overflow-y-auto bg-slate-950/85 backdrop-blur-sm">
      <div className="bg-[#131B2E] rounded-3xl w-full max-w-4xl p-5 sm:p-7 relative max-h-[92vh] overflow-y-auto shadow-2xl border border-slate-700/80 text-slate-100">
        
        {/* Close Button */}
        <button 
          onClick={onClose} 
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-full hover:bg-slate-800 transition-colors z-20 cursor-pointer"
          title="Đóng cửa sổ"
        >
          <X className="w-6 h-6" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8">
          
          {/* Left Column: Aspect Ratio Book Cover & Badges (md: 5 cols) */}
          <div className="md:col-span-5 flex flex-col items-center">
            <div className="w-full max-w-[280px] book-cover-aspect rounded-2xl shadow-sm border border-slate-700 p-3 relative group bg-[#161F30]">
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
                <BookOpen className="w-4 h-4" />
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
                <Layers className="w-3.5 h-3.5 text-blue-400" />
                {isPreviewOpen ? 'Ẩn khung đọc cuộn dọc' : 'Đọc chế độ cuộn dọc Webtoon'}
              </button>

              {user && (user.role === 'admin' || user.role === 'librarian') && (
                <button
                  type="button"
                  onClick={() => setIsChapterManagerOpen(true)}
                  className="w-full py-2 px-3 rounded-xl bg-amber-950/60 hover:bg-amber-900/70 text-amber-300 border border-amber-500/40 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  Quản Lý & Tải Trang Đọc Thử
                </button>
              )}
            </div>

            {/* Rating Summary Card */}
            <div className="w-full max-w-[280px] mt-4 p-3.5 bg-[#161F30] rounded-2xl border border-slate-700 text-center shadow-xs">
              <div className="text-xs text-slate-400 font-medium mb-1">Đánh giá chuẩn độc giả:</div>
              <div className="flex items-center justify-center gap-1.5 text-amber-400 font-extrabold text-xl">
                <Star className="w-5 h-5 fill-current" /> {avgRating} <span className="text-xs text-slate-500 font-normal">/ 5.0</span>
              </div>
              <div className="text-[11px] text-slate-400 mt-1">Dựa trên {reviews.length} lượt nhận xét thực tế</div>
            </div>
          </div>

          {/* Right Column: Title, Format Selector, Metadata & Synopsis (md: 7 cols) */}
          <div className="md:col-span-7 space-y-4">
            
            {/* Category badge & Title */}
            <div>
              <div className="flex items-center gap-2 mb-2">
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

            {/* 3. Format Selector (Bộ chọn Định dạng Bìa Mềm, Bìa Cứng, Đặc Biệt, E-Book) */}
            <div className="p-3 bg-[#161F30] rounded-2xl border border-slate-700 space-y-2">
              <div className="text-xs font-bold text-slate-200 flex items-center gap-1">
                <Layers className="w-3.5 h-3.5 text-blue-400" /> Chọn định dạng ấn bản:
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { id: 'paperback', label: 'Bìa Mềm', note: 'Chuẩn', mult: 1 },
                  { id: 'hardcover', label: 'Bìa Cứng', note: 'Bảo quản', mult: 1.18 },
                  { id: 'special', label: 'Bản Đ.Biệt', note: 'Kèm quà', mult: 1.35 },
                  { id: 'ebook', label: 'E-Book', note: 'Đọc ngay', mult: 0.45 },
                ].map((fmt) => {
                  const isSel = selectedFormat === fmt.id;
                  const priceFmt = Math.round(basePrice * fmt.mult);
                  return (
                    <button
                      key={fmt.id}
                      type="button"
                      onClick={() => setSelectedFormat(fmt.id)}
                      className={`p-2 rounded-xl text-left border transition-all cursor-pointer ${
                        isSel
                          ? 'border-blue-500 bg-blue-950/70 ring-2 ring-blue-500/30'
                          : 'border-slate-700/80 bg-[#131B2E] hover:bg-[#1E293B]'
                      }`}
                    >
                      <div className="font-bold text-xs text-slate-100">{fmt.label}</div>
                      <div className="text-[10px] text-slate-400">{fmt.note}</div>
                      <div className="text-[11px] font-black text-rose-400 mt-1">
                        {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(priceFmt)}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Dynamic Price Display */}
            <div className="flex items-baseline gap-3">
              <span className="font-serif-book font-extrabold text-2xl text-rose-400">
                {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(currentPrice)}
              </span>
              <span className="text-xs text-slate-500 line-through">
                {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(Math.round(currentPrice * 1.15))}
              </span>
              <span className="badge-discount px-2 py-0.5 text-xs font-extrabold rounded-md">Tiết kiệm 15%</span>
            </div>

            {/* 3. Bảng Thông số Xuất bản (Metadata Table - 2 Cột) */}
            <div className="bg-[#161F30] rounded-2xl border border-slate-700 overflow-hidden text-xs">
              <div className="p-2.5 bg-[#1E293B] font-bold text-slate-200 border-b border-slate-700 flex items-center justify-between">
                <span>Thông số xuất bản chi tiết</span>
                <span className="text-[10px] text-slate-400 font-normal">Chuẩn Cục Xuất Bản</span>
              </div>
              <div className="grid grid-cols-2 divide-x divide-y divide-slate-700/70">
                <div className="p-2.5 flex justify-between">
                  <span className="text-slate-400">Mã ISBN:</span>
                  <span className="font-semibold text-slate-200">{book.isbn || '978-604-0-12345-6'}</span>
                </div>
                <div className="p-2.5 flex justify-between">
                  <span className="text-slate-400">Nhà xuất bản:</span>
                  <span className="font-semibold text-slate-200">{book.publisher || 'NXB Tri Thức Trẻ'}</span>
                </div>
                <div className="p-2.5 flex justify-between">
                  <span className="text-slate-400">Kích thước:</span>
                  <span className="font-semibold text-slate-200">14.5 x 20.5 cm</span>
                </div>
                <div className="p-2.5 flex justify-between">
                  <span className="text-slate-400">Số trang:</span>
                  <span className="font-semibold text-slate-200">368 trang</span>
                </div>
                <div className="p-2.5 flex justify-between">
                  <span className="text-slate-400">Trọng lượng:</span>
                  <span className="font-semibold text-slate-200">420 gram</span>
                </div>
                <div className="p-2.5 flex justify-between">
                  <span className="text-slate-400">Ngôn ngữ:</span>
                  <span className="font-semibold text-slate-200">Tiếng Việt</span>
                </div>
              </div>
            </div>

            {/* 3. Tóm tắt nội dung (Synopsis Collapse with "Xem thêm / Thu gọn") */}
            <div className="bg-[#161F30] rounded-2xl border border-slate-700 p-4 space-y-2">
              <h4 className="font-serif-book font-bold text-sm text-slate-100">Tóm tắt nội dung tác phẩm:</h4>
              <p className={`book-synopsis text-slate-300 transition-all ${isSynopsisExpanded ? '' : 'line-clamp-3'}`}>
                {book.description || 'Tác phẩm đưa độc giả vào hành trình khám phá những bài học giá trị về tư duy, phong cách sống và nghệ thuật làm chủ bản thân trong thế giới hiện đại. Từng chương sách đan xen giữa thực tiễn và triết lý sống nhân văn.'}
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
                <strong>Quy định mượn & mua:</strong> Mượn tối đa 3 cuốn sách giấy trong 14 ngày (gia hạn online 01 lần). Đơn mua sách mới được bảo hành đổi trả trong 7 ngày nếu lỗi in ấn.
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
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-400 mt-0.5" />
                <div>{reserveError}</div>
              </div>
            )}

            {/* Desktop Action Buttons */}
            <div className="flex flex-wrap gap-2.5 pt-2">
              {borrowCount > 0 ? (
                <button
                  onClick={() => { onBorrow(book); onClose(); }}
                  className="py-3 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white shadow-md flex-1 cursor-pointer transition-all"
                >
                  <Bookmark className="w-4 h-4" /> Mượn Sách Giấy ({borrowCount} bản sẵn sàng)
                </button>
              ) : (
                <button
                  onClick={handleReserveBook}
                  disabled={reserving}
                  className="flex-1 py-3 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white shadow-md transition-all cursor-pointer"
                  title="Tất cả bản sách đang được mượn, đăng ký xếp hàng tự động"
                >
                  <Clock className="w-4 h-4" /> {reserving ? 'Đang xếp hàng...' : 'Đặt Trước Sách (Xếp Hàng)'}
                </button>
              )}

              {!user || user.role === 'reader' ? (
                <button
                  onClick={() => { 
                    onAddToCart({ ...book, sale_price: currentPrice, format: selectedFormat }); 
                    onClose(); 
                  }}
                  disabled={stockCount <= 0 && selectedFormat !== 'ebook'}
                  className="py-3 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 bg-[#0D9488] hover:bg-[#0F766E] text-white shadow-md flex-1 cursor-pointer transition-all disabled:opacity-50"
                >
                  <ShoppingCart className="w-4 h-4" /> 
                  {selectedFormat === 'ebook' ? 'Mua E-Book Tức Thì' : `Thêm Vào Giỏ Mua (${stockCount} kho)`}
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

        {/* 4. Frequently Bought Together (Mua kèm giảm thêm) */}
        <div className="mt-8 p-4 sm:p-5 bg-[#161F30] rounded-2xl border border-slate-700 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-serif-book font-bold text-base text-slate-100 flex items-center gap-2">
              <Gift className="w-4 h-4 text-rose-400" /> Thường Được Mua Cùng (Combo Tiết Kiệm)
            </h3>
            <span className="badge-discount px-2 py-0.5 text-xs font-bold rounded-md">Combo Giảm 10%</span>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 pt-2">
            <div className="space-y-2 text-xs">
              <label className="flex items-center gap-2 cursor-pointer font-semibold text-slate-200">
                <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>[Ấn phẩm chính] {book.title} ({new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(currentPrice)})</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer text-slate-300">
                <input
                  type="checkbox"
                  checked={includeBookmark}
                  onChange={(e) => setIncludeBookmark(e.target.checked)}
                  className="rounded text-blue-500 focus:ring-blue-500 bg-[#131B2E] border-slate-600"
                />
                <span>Bookmark kim loại mạ vàng khắc họa tiết hoa văn (+25.000đ)</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer text-slate-300">
                <input
                  type="checkbox"
                  checked={includePlastic}
                  onChange={(e) => setIncludePlastic(e.target.checked)}
                  className="rounded text-blue-500 focus:ring-blue-500 bg-[#131B2E] border-slate-600"
                />
                <span>Bọc bìa plastic chống trầy xước & ẩm mốc (+5.000đ)</span>
              </label>
            </div>

            <div className="sm:border-l border-slate-700 sm:pl-6 flex flex-col justify-center items-start sm:items-end">
              <div className="text-[11px] text-slate-500 line-through">
                {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(comboTotal)}
              </div>
              <div className="font-serif-book font-extrabold text-xl text-rose-400">
                {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(comboFinal)}
              </div>
              {!user || user.role === 'reader' ? (
                <button
                  type="button"
                  onClick={() => {
                    onAddToCart({ ...book, sale_price: comboFinal, format: selectedFormat });
                    onClose();
                  }}
                  className="mt-2 py-2 px-3.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-sm transition-all cursor-pointer"
                >
                  Mua Trọn Gói Combo
                </button>
              ) : (
                <span className="mt-2 px-3 py-1.5 rounded-lg bg-slate-800 text-amber-300 border border-amber-500/30 text-[11px] font-bold">
                  Chỉ Độc giả được mua
                </span>
              )}
            </div>
          </div>
        </div>

        {/* 4. Series Grouping (Quản lý theo Bộ sách / Các tập tiếp theo) */}
        <div className="mt-6 p-4 sm:p-5 bg-[#161F30] rounded-2xl border border-slate-700 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-serif-book font-bold text-base text-slate-100 flex items-center gap-2">
              <Layers className="w-4 h-4 text-blue-400" /> Các Tập Tiếp Theo Trong Cùng Bộ Sách
            </h3>
            {(!user || user.role === 'reader') && (
              <button
                type="button"
                onClick={() => {
                  onAddToCart({ ...book, title: `Trọn bộ 3 tập — ${book.title}`, sale_price: basePrice * 2.8 });
                  onClose();
                }}
                className="text-xs font-bold text-blue-400 hover:text-blue-300 hover:underline cursor-pointer"
              >
                Mua trọn bộ 3 tập (-15%)
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            {seriesBooks.map((sb, idx) => (
              <div key={idx} className="p-3 bg-[#131B2E] rounded-xl border border-slate-700/80 flex flex-col justify-between">
                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider text-blue-400">{sb.episode}</span>
                  <h4 className="font-serif-book font-bold text-xs text-slate-100 line-clamp-1 mt-0.5">{sb.title}</h4>
                  <div className="text-xs font-bold text-rose-400 mt-1">
                    {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(sb.price)}
                  </div>
                </div>
                <div className="pt-2 mt-2 border-t border-slate-700/70 flex items-center justify-between">
                  <span className="text-[10px] text-slate-400 font-medium">{sb.status}</span>
                  {idx > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        onAddToCart({ ...book, title: sb.title, sale_price: sb.price });
                        onClose();
                      }}
                      className="px-2 py-1 bg-[#161F30] hover:bg-[#1E293B] text-blue-300 border border-blue-700/60 rounded-lg text-[10px] font-bold cursor-pointer"
                    >
                      + Thêm tập này
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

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
                    <BookOpen className="w-5 h-5 text-amber-400" />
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
                      {readerMode === 'webtoon' ? '📜 Chế độ: Cuộn Dọc Webtoon' : '📖 Chế độ: Lật Từng Trang'}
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
                      onClick={() => setReaderTheme('sepia')}
                      className={`px-2 py-1 rounded-lg text-xs font-bold border cursor-pointer ${readerTheme === 'sepia' ? 'border-amber-600 font-black' : 'opacity-60 border-slate-600'}`}
                    >
                      Kem
                    </button>
                  </div>
                </div>

                {/* Manga Panels Render */}
                {readerMode === 'webtoon' ? (
                  <div className="space-y-6 max-h-[520px] overflow-y-auto pr-1">
                    {chapPages.map((panel, pIdx) => (
                      <div key={pIdx} className="rounded-2xl border border-slate-700/80 bg-[#131B2E]/90 p-4 space-y-3 text-slate-100">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-extrabold text-amber-300">{panel.panelTitle}</span>
                          {panel.sfx && (
                            <span className="px-2.5 py-0.5 rounded-full bg-rose-950/90 border border-rose-500/50 text-rose-300 text-[11px] font-black tracking-wider">
                              {panel.sfx}
                            </span>
                          )}
                        </div>
                        <div className="relative max-w-xs mx-auto rounded-xl overflow-hidden border-2 border-slate-700 shadow-2xl bg-slate-950">
                          <img
                            src={getImageUrl(panel.image || book.cover_image)}
                            alt={panel.panelTitle}
                            className="w-full h-72 object-contain bg-slate-950"
                          />
                        </div>
                        {panel.dialogue && (
                          <div className="p-3.5 rounded-2xl bg-slate-950/90 border-l-4 border-amber-400 text-sm font-bold italic text-amber-100">
                            {panel.dialogue}
                          </div>
                        )}
                        {panel.narration && (
                          <p className="text-xs text-slate-300 leading-relaxed">{panel.narration}</p>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="rounded-2xl border border-slate-700/80 bg-[#131B2E]/90 p-4 space-y-3 text-slate-100">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-extrabold text-amber-300">{currentPanel.panelTitle}</span>
                        {currentPanel.sfx && (
                          <span className="px-2.5 py-0.5 rounded-full bg-rose-950/90 border border-rose-500/50 text-rose-300 text-[11px] font-black">
                            {currentPanel.sfx}
                          </span>
                        )}
                      </div>
                      <div className="max-w-xs mx-auto rounded-xl overflow-hidden border-2 border-slate-700 bg-slate-950">
                        <img
                          src={getImageUrl(currentPanel.image || book.cover_image)}
                          alt={currentPanel.panelTitle}
                          className="w-full h-72 object-contain"
                        />
                      </div>
                      {currentPanel.dialogue && (
                        <div className="p-3.5 rounded-2xl bg-slate-950/90 border-l-4 border-amber-400 text-sm font-bold italic text-amber-100">
                          {currentPanel.dialogue}
                        </div>
                      )}
                      {currentPanel.narration && (
                        <p className="text-xs text-slate-300 leading-relaxed">{currentPanel.narration}</p>
                      )}
                    </div>

                    <div className="flex items-center justify-between pt-2 text-xs font-bold">
                      <button
                        type="button"
                        disabled={previewPage === 0}
                        onClick={() => setPreviewPage((p) => Math.max(0, p - 1))}
                        className="px-3 py-1.5 rounded-xl bg-slate-800 text-slate-200 disabled:opacity-30 flex items-center gap-1 cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4" /> Khung trước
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
                        Khung sau <ChevronRight className="w-4 h-4" />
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
                      <ChevronLeft className="w-4 h-4" /> Chương Trước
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
                      Chương Tiếp Theo <ChevronRight className="w-4 h-4" />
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
              <MessageSquare className="w-4 h-4 text-blue-400" /> Cộng Đồng Đạo Hữu Bình Luận ({reviews.length})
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
                        <Star className="w-4 h-4 fill-current" />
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
                  placeholder="Chia sẻ cảm nhận của bạn (+20 EXP, +5 💎 cho đánh giá đầu tiên)..."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  className="p-2 text-xs rounded-lg border border-slate-700 bg-[#161F30] text-slate-100 placeholder-slate-400 flex-1 focus:outline-none focus:border-blue-500"
                />
                <button type="submit" disabled={loadingReview} className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-bold cursor-pointer">
                  <Send className="w-3.5 h-3.5 inline mr-1" /> Gửi
                </button>
              </div>
            </form>
          ) : (
            <div className="p-3 bg-[#131B2E] rounded-xl text-center text-xs text-slate-400 border border-slate-700/60">
              Đăng nhập để bình luận, gắn Sticker Anime và nhận thưởng Tu Vi!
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
                            <span>{rev.reader.active_title_icon || '👑'}</span>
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
                          <Star key={i} className="w-3 h-3 fill-current" />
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
                          <EyeOff className="w-3.5 h-3.5 text-amber-400" />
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
            <div className="text-[10px] text-slate-400 uppercase font-bold">Giá ấn bản:</div>
            <div className="font-serif-book font-extrabold text-base text-rose-400">
              {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(currentPrice)}
            </div>
          </div>

          <div className="flex gap-2">
            {borrowCount > 0 ? (
              <button
                onClick={() => { onBorrow(book); onClose(); }}
                className="py-2.5 px-3 bg-blue-600 text-white rounded-xl text-xs font-bold flex items-center gap-1 shadow-sm"
              >
                <Bookmark className="w-3.5 h-3.5" /> Mượn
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
                  onAddToCart({ ...book, sale_price: currentPrice, format: selectedFormat }); 
                  onClose(); 
                }}
                className="py-2.5 px-3 bg-[#0D9488] text-white rounded-xl text-xs font-bold flex items-center gap-1 shadow-sm"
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

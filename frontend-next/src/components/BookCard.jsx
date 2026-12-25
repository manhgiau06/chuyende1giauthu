'use client';
import React from 'react';
import { Heart, Star, BookOpenText } from '@phosphor-icons/react';

export default function BookCard({ 
  book, 
  onSelect, 
  onOpenFlipbook,
  onBorrow, 
  onAddToCart, 
  user, 
  isWishlisted, 
  onToggleWishlist 
}) {
  const borrowCount = book.available_copies_count ?? 0;
  const stockCount = book.available_stock_count ?? 0;
  const avgRating = book.avg_rating != null ? Number(book.avg_rating) : null;
  const reviewsCount = Number(book.reviews_count || 0);
  const viewsCount = Number(book.views_count || 0);

  // Honest real-data badge selection
  const isOutOfStock = stockCount <= 0 && borrowCount <= 0;
  const isPopular = viewsCount >= 10 || reviewsCount >= 2;

  return (
    <div className="group bg-[#151821] rounded-xl border border-[#252A36] hover:border-amber-500/40 hover:shadow-lg transition-all duration-200 flex flex-col justify-between overflow-hidden">
      
      {/* Book Cover Showcase Stage */}
      <div 
        role="button"
        tabIndex={0}
        aria-label={`Xem chi tiết sách ${book.title}`}
        className="relative h-44 sm:h-56 bg-[#0E1015] flex items-center justify-center p-2.5 sm:p-4 cursor-pointer overflow-hidden border-b border-[#252A36]"
        onClick={() => onSelect(book)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelect(book);
          }
        }}
        title={`Xem chi tiết sách ${book.title}`}
      >
        {/* Physical Book Cover */}
        <div className="relative h-full flex items-center justify-center">
          <img
            src={book.cover_image}
            alt={book.title}
            loading="lazy"
            decoding="async"
            className="max-h-full max-w-[85%] object-contain rounded-r-sm rounded-l-xs shadow-[4px_8px_16px_rgba(0,0,0,0.5)] group-hover:scale-[1.03] transition-transform duration-300 ease-out"
            onError={(e) => {
              e.target.src = 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&w=600&q=80';
            }}
          />
        </div>

        {/* Quick 3D Flipbook Trigger (Always tappable on Mobile, Hover-reveal on Desktop) */}
        {onOpenFlipbook && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenFlipbook(book);
            }}
            className="opacity-95 sm:opacity-0 sm:group-hover:opacity-100 sm:translate-y-1 sm:group-hover:translate-y-0 transition-all duration-200 absolute bottom-2 sm:bottom-2.5 inset-x-2.5 sm:inset-x-4 py-1.5 px-2 sm:px-3 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-[10px] sm:text-[11px] flex items-center justify-center gap-1 sm:gap-1.5 z-20 cursor-pointer"
            title="Mở đọc thử cuốn sách giả lật 3D như thật"
          >
            <BookOpenText className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Đọc thử</span>
          </button>
        )}

        {/* Minimal Single Badge on Top-Left (Honest Real Status) */}
        <div className="absolute top-2.5 left-2.5 flex items-center gap-1 z-10 pointer-events-none">
          {isOutOfStock ? (
            <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded bg-amber-950/90 text-amber-300 border border-amber-700/50">
              Đặt trước
            </span>
          ) : isPopular ? (
            <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded bg-rose-950/90 text-rose-300 border border-rose-700/50">
              Nổi bật
            </span>
          ) : (
            <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-[#1B1F2B]/90 text-emerald-300 border border-[#252A36]">
              20tr đọc thử
            </span>
          )}
        </div>

        {/* Wishlist Heart Button on Top-Right */}
        {(!user || user.role === 'reader') && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (onToggleWishlist) onToggleWishlist(book.id);
            }}
            className={`absolute top-2.5 right-2.5 w-9 h-9 rounded-full border transition-colors z-10 flex items-center justify-center cursor-pointer ${
              isWishlisted
                ? 'bg-rose-600 text-white border-rose-500'
                : 'bg-[#1B1F2B]/90 text-slate-400 border-[#252A36] hover:text-rose-400'
            }`}
            aria-label={isWishlisted ? 'Xóa khỏi sách yêu thích' : 'Thêm vào sách yêu thích'}
            aria-pressed={Boolean(isWishlisted)}
            title={isWishlisted ? 'Xóa khỏi sách yêu thích' : 'Thêm vào sách yêu thích'}
          >
            <Heart weight={isWishlisted ? 'fill' : 'regular'} className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Book Details Body */}
      <div className="p-2.5 sm:p-4 flex-1 flex flex-col justify-between">
        <div>
          {/* Category & Real Rating */}
          <div className="flex items-center justify-between text-[10px] sm:text-[11px] text-slate-400 font-medium mb-1 sm:mb-1.5 gap-1">
            <span className="truncate max-w-[110px] sm:max-w-[165px] uppercase tracking-wider font-semibold text-slate-400">
              {book.category?.name || 'Sách tổng hợp'}
            </span>
            <span
              className="flex items-center gap-0.5 sm:gap-1 text-amber-400 font-bold shrink-0"
              title={reviewsCount > 0 ? `Đánh giá thực tế từ ${reviewsCount} độc giả` : 'Ấn phẩm mới — chưa có đánh giá'}
            >
              <Star weight="fill" className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              {reviewsCount > 0 && avgRating != null ? `${avgRating.toFixed(1)} (${reviewsCount})` : 'Mới'}
            </span>
          </div>

          {/* Book Title */}
          <h3 className="font-serif-book font-bold text-xs sm:text-[15px] text-slate-100 leading-snug line-clamp-2 mb-1">
            <button
              type="button"
              onClick={() => onSelect(book)}
              className="text-left w-full group-hover:text-blue-400 transition-colors cursor-pointer"
              title={book.title}
            >
              {book.title}
            </button>
          </h3>

          {/* Author */}
          <p className="text-[11px] sm:text-xs text-slate-400 truncate mb-1 sm:mb-1.5">
            <span className="hidden sm:inline">Tác giả: </span>
            <span className="text-slate-300 font-medium">{book.author}</span>
          </p>

          {/* Creator Librarian Info */}
          <div className="hidden sm:flex items-center gap-1 text-[11px] text-slate-400 mb-2 truncate">
            <span className="text-blue-400 font-bold">Thủ thư tạo:</span>
            <span className="text-slate-300 font-medium truncate" title="Đầu sách được tạo & quản lý bởi thuthu@thuvien.vn">
              {book.created_by_user?.email || 'thuthu@thuvien.vn'}
            </span>
          </div>

          {/* Real Sale Price */}
          <div className="flex items-baseline gap-1.5 sm:gap-2 mb-1.5 sm:mb-2 flex-wrap">
            <span className="font-bold text-sm sm:text-base text-rose-400">
              {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(book.sale_price)}
            </span>
          </div>

          {/* Availability Status as Clean Micro-Indicators */}
          <div className="flex items-center gap-1.5 sm:gap-2 text-[10px] sm:text-[11px] text-slate-400 mb-2.5 sm:mb-3.5">
            <span className="inline-flex items-center gap-1">
              <span className={`w-1.5 h-1.5 rounded-full ${borrowCount > 0 ? 'bg-blue-400' : 'bg-slate-600'}`} />
              Mượn: <strong className={borrowCount > 0 ? 'text-slate-200 font-semibold' : 'text-slate-500'}>{borrowCount}</strong>
            </span>
            <span className="text-slate-600">•</span>
            <span className="inline-flex items-center gap-1">
              <span className={`w-1.5 h-1.5 rounded-full ${stockCount > 0 ? 'bg-emerald-400' : 'bg-slate-600'}`} />
              Kho: <strong className={stockCount > 0 ? 'text-slate-200 font-semibold' : 'text-slate-500'}>{stockCount}</strong>
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 sm:gap-2 pt-2.5 sm:pt-3 border-t border-[#252A36]">
          <button
            onClick={() => onBorrow(book)}
            disabled={borrowCount <= 0}
            className={`py-1.5 sm:py-2 px-2 sm:px-2.5 rounded-lg text-[11px] sm:text-xs font-semibold flex items-center justify-center transition-colors cursor-pointer ${
              borrowCount > 0
                ? 'bg-[#1B1F2B] text-slate-200 hover:bg-slate-800 border border-[#252A36]'
                : 'bg-[#1B1F2B]/40 text-slate-500 border border-[#252A36] cursor-not-allowed'
            }`}
          >
            {borrowCount > 0 ? 'Mượn sách' : 'Hết bản'}
          </button>

          {!user || user.role === 'reader' ? (
            <button
              onClick={() => onAddToCart(book)}
              disabled={stockCount <= 0}
              className={`py-1.5 sm:py-2 px-2 sm:px-2.5 rounded-lg text-[11px] sm:text-xs font-semibold flex items-center justify-center transition-colors cursor-pointer ${
                stockCount > 0
                  ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                  : 'bg-[#1B1F2B]/40 text-slate-500 border border-[#252A36] cursor-not-allowed'
              }`}
            >
              {stockCount > 0 ? 'Thêm giỏ' : 'Hết kho'}
            </button>
          ) : (
            <button
              onClick={() => onSelect(book)}
              className="py-1.5 sm:py-2 px-2 sm:px-2.5 rounded-lg text-[11px] sm:text-xs font-semibold flex items-center justify-center bg-[#1B1F2B] hover:bg-slate-800 text-amber-300 border border-[#252A36] transition-colors cursor-pointer"
              title="Tài khoản Thủ thư / Admin chỉ có quyền quản lý, không mua sách"
            >
              Quản lý
            </button>
          )}
        </div>

      </div>
    </div>
  );
}

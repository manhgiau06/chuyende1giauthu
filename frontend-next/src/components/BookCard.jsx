'use client';
import React from 'react';
import { Bookmark, ShoppingCart, Heart, Star, BookOpen } from 'lucide-react';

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

  // Single neat badge selection
  const isBestSeller = book.id % 3 === 1;
  const isPreOrder = stockCount <= 0 && borrowCount <= 0;
  const discountPercent = 15;
  const originalPrice = Math.round(Number(book.sale_price || 0) * (1 + discountPercent / 100));

  return (
    <div className="group bg-[#131B2E] rounded-2xl border border-slate-700/80 hover:border-blue-500/70 hover:shadow-2xl hover:shadow-black/60 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between overflow-hidden">
      
      {/* Book Cover Showcase Stage */}
      <div 
        className="relative h-56 bg-gradient-to-b from-[#0D1424] to-[#161F30] flex items-center justify-center p-4 cursor-pointer overflow-hidden border-b border-slate-800"
        onClick={() => onSelect(book)}
        title={`Xem chi tiết sách ${book.title}`}
      >
        {/* Physical 3D Book Cover with realistic drop-shadow & spine highlight */}
        <div className="relative h-full flex items-center justify-center">
          <img
            src={book.cover_image}
            alt={book.title}
            loading="lazy"
            decoding="async"
            className="max-h-full max-w-[85%] object-contain rounded-r-md rounded-l-xs shadow-[6px_10px_20px_rgba(0,0,0,0.65)] group-hover:scale-105 group-hover:-rotate-1 transition-all duration-300 ease-out border-l-4 border-stone-200/30"
            onError={(e) => {
              e.target.src = 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&w=600&q=80';
            }}
          />
        </div>

        {/* Quick 3D Flipbook Trigger on Cover Hover */}
        {onOpenFlipbook && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenFlipbook(book);
            }}
            className="opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-200 absolute bottom-2.5 inset-x-4 py-1.5 px-3 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-extrabold text-[11px] shadow-xl flex items-center justify-center gap-1.5 z-20 cursor-pointer"
            title="Mở đọc thử cuốn sách giả lật 3D như thật"
          >
            <BookOpen className="w-3.5 h-3.5" /> Mở Sách Lật 3D
          </button>
        )}

        {/* Minimal Single Badge on Top-Left */}
        <div className="absolute top-2.5 left-2.5 flex items-center gap-1 z-10 pointer-events-none">
          {isBestSeller ? (
            <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-md bg-rose-950/80 text-rose-400 border border-rose-700/60 shadow-xs">
              Bán chạy
            </span>
          ) : isPreOrder ? (
            <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-md bg-amber-950/80 text-amber-400 border border-amber-700/60 shadow-xs">
              Đặt trước
            </span>
          ) : (
            <span className="px-2 py-0.5 text-[10px] font-extrabold rounded-md bg-emerald-950/80 text-emerald-400 border border-emerald-700/60 shadow-xs">
              -{discountPercent}%
            </span>
          )}
        </div>

        {/* Wishlist Heart Button on Top-Right */}
        {user && user.role === 'reader' && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (onToggleWishlist) onToggleWishlist(book.id);
            }}
            className={`absolute top-2.5 right-2.5 w-8 h-8 rounded-full border transition-all z-10 flex items-center justify-center cursor-pointer ${
              isWishlisted
                ? 'bg-rose-600 text-white border-rose-500 shadow-md'
                : 'bg-[#1E293B]/90 text-slate-400 border-slate-700 hover:text-rose-400 hover:bg-[#26354A] shadow-xs'
            }`}
            title={isWishlisted ? 'Xóa khỏi sách yêu thích' : 'Thêm vào sách yêu thích'}
          >
            <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
          </button>
        )}
      </div>

      {/* Book Details Body */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          {/* Category & Rating */}
          <div className="flex items-center justify-between text-[11px] text-slate-400 font-medium mb-1.5">
            <span className="truncate max-w-[170px] uppercase tracking-wider font-semibold text-slate-400">
              {book.category?.name || 'Sách tổng hợp'}
            </span>
            <span className="flex items-center gap-1 text-amber-400 font-bold shrink-0">
              <Star className="w-3.5 h-3.5 fill-current" /> 5.0
            </span>
          </div>

          {/* Book Title */}
          <h3 
            onClick={() => onSelect(book)}
            className="font-serif-book font-bold text-[15px] text-slate-100 leading-snug line-clamp-2 group-hover:text-blue-400 transition-colors cursor-pointer mb-1"
            title={book.title}
          >
            {book.title}
          </h3>

          {/* Author */}
          <p className="text-xs text-slate-400 truncate mb-1.5">
            Tác giả: <span className="text-slate-300 font-medium">{book.author}</span>
          </p>

          {/* Creator Librarian Info */}
          <div className="flex items-center gap-1 text-[11px] text-slate-400 mb-2 truncate">
            <span className="text-blue-400 font-bold">Thủ thư tạo:</span>
            <span className="text-slate-300 font-medium truncate" title="Đầu sách được tạo & quản lý bởi thuthu@thuvien.vn">
              {book.created_by_user?.email || 'thuthu@thuvien.vn'}
            </span>
          </div>

          {/* Price */}
          <div className="flex items-baseline gap-2 mb-2">
            <span className="font-bold text-base text-rose-400">
              {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(book.sale_price)}
            </span>
            <span className="text-xs text-slate-500 line-through">
              {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(originalPrice)}
            </span>
          </div>

          {/* Availability Status as Clean Micro-Indicators */}
          <div className="flex items-center gap-2 text-[11px] text-slate-400 mb-3.5">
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
        <div className="grid grid-cols-2 gap-2 pt-3 border-t border-slate-800">
          <button
            onClick={() => onBorrow(book)}
            disabled={borrowCount <= 0}
            className={`py-2 px-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              borrowCount > 0
                ? 'bg-blue-950/70 text-blue-300 hover:bg-blue-900 border border-blue-800/60 active:scale-98'
                : 'bg-slate-800/40 text-slate-500 border border-slate-800 cursor-not-allowed'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" />
            {borrowCount > 0 ? 'Mượn sách' : 'Hết bản'}
          </button>

          {!user || user.role === 'reader' ? (
            <button
              onClick={() => onAddToCart(book)}
              disabled={stockCount <= 0}
              className={`py-2 px-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-xs ${
                stockCount > 0
                  ? 'bg-[#0D9488] hover:bg-[#0F766E] text-white active:scale-98'
                  : 'bg-slate-800/40 text-slate-500 border border-slate-800 cursor-not-allowed'
              }`}
            >
              <ShoppingCart className="w-3.5 h-3.5" />
              {stockCount > 0 ? 'Thêm giỏ' : 'Hết kho'}
            </button>
          ) : (
            <button
              onClick={() => onSelect(book)}
              className="py-2 px-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 bg-slate-800/90 hover:bg-slate-700 text-amber-300 border border-amber-500/30 transition-all cursor-pointer"
              title="Tài khoản Thủ thư / Admin chỉ có quyền quản lý, không mua sách"
            >
              <BookOpen className="w-3.5 h-3.5" />
              Quản lý sách
            </button>
          )}
        </div>

      </div>
    </div>
  );
}

'use client';
import React, { useState, useRef, useEffect } from 'react';
import { 
  BookOpen, ShoppingBag, BookmarkCheck, User, LogOut, Shield, Truck, 
  Bell, Heart, ChevronDown, Search, Sparkles, Filter, ChevronRight, X, Mail,
  Calendar, Flame, Layers, QrCode, SearchCheck, Settings, FolderPlus, Send, BookPlus, Gem, Trophy, Gift, Crown, MessageSquare
} from 'lucide-react';
import { getImageUrl } from '../api';
import AvatarFrame from './AvatarFrame';
import { getCultivationRealm } from '../utils/gamification';

function removeVietnameseTones(str) {
  if (!str) return '';
  str = str.toLowerCase();
  str = str.replace(/à|á|ạ|ả|ã|â|ầ|ấ|ậ|ẩ|ẫ|ă|ằ|ắ|ặ|ẳ|ẵ/g, 'a');
  str = str.replace(/è|é|ẹ|ẻ|ẽ|ê|ề|ế|ệ|ể|ễ/g, 'e');
  str = str.replace(/ì|í|ị|ỉ|ĩ/g, 'i');
  str = str.replace(/ò|ó|ọ|ỏ|õ|ô|ồ|ố|ộ|ổ|ỗ|ơ|ờ|ớ|ợ|ở|ỡ/g, 'o');
  str = str.replace(/ù|ú|ụ|ủ|ũ|ư|ừ|ứ|ự|ử|ữ/g, 'u');
  str = str.replace(/ỳ|ý|ỵ|ỷ|ỹ/g, 'y');
  str = str.replace(/đ/g, 'd');
  str = str.replace(/\u0300|\u0301|\u0303|\u0309|\u0323/g, '');
  return str.trim();
}

export default function Navbar({ 
  user, 
  onOpenAuth, 
  onLogout, 
  cartCount, 
  notificationCount = 0,
  activeTab, 
  setActiveTab, 
  onOpenCart, 
  onOpenMyBorrows, 
  onOpenTrackDelivery, 
  onOpenProfile,
  onOpenAddCategory,
  onOpenAddBook,
  onOpenSendNotification,
  onOpenBookBroadcastEmail,
  onOpenWishlist,
  onOpenNotifications,
  onOpenDigitalCard,
  onOpenFindBook,
  onOpenAvatarFrames,
  onOpenReleaseSchedule,
  onOpenDailyCheckin,
  onOpenShop,
  onOpenLeaderboard,
  onOpenLuckyWheel,
  onOpenChatGroups,
  searchKeyword = '',
  setSearchKeyword,
  allBooks = [],
  onSelectBook,
  categories = [],
  onSelectCategory
}) {
  const [isMegaMenuOpen, setIsMegaMenuOpen] = useState(false);
  const [isServicesMenuOpen, setIsServicesMenuOpen] = useState(false);
  const [isRoleMenuOpen, setIsRoleMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isSearchSuggestOpen, setIsSearchSuggestOpen] = useState(false);
  const [localSearchInput, setLocalSearchInput] = useState(searchKeyword);

  const megaMenuRef = useRef(null);
  const servicesMenuRef = useRef(null);
  const roleMenuRef = useRef(null);
  const userMenuRef = useRef(null);
  const searchBarRef = useRef(null);

  useEffect(() => {
    setLocalSearchInput(searchKeyword);
  }, [searchKeyword]);

  // Click outside listener
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (megaMenuRef.current && !megaMenuRef.current.contains(event.target)) {
        setIsMegaMenuOpen(false);
      }
      if (servicesMenuRef.current && !servicesMenuRef.current.contains(event.target)) {
        setIsServicesMenuOpen(false);
      }
      if (roleMenuRef.current && !roleMenuRef.current.contains(event.target)) {
        setIsRoleMenuOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setIsUserMenuOpen(false);
      }
      if (searchBarRef.current && !searchBarRef.current.contains(event.target)) {
        setIsSearchSuggestOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Search suggestions
  const searchSuggestions = React.useMemo(() => {
    const raw = (localSearchInput || '').trim();
    if (!raw || raw.length < 1 || !Array.isArray(allBooks)) return [];

    const normQuery = removeVietnameseTones(raw);

    return allBooks.filter((b) => {
      const titleNorm = removeVietnameseTones(b.title || '');
      const authorNorm = removeVietnameseTones(b.author || '');
      const isbnNorm = (b.isbn || '').toLowerCase();
      const pubNorm = removeVietnameseTones(b.publisher || '');
      const catNorm = removeVietnameseTones(b.category?.name || '');

      return (
        titleNorm.includes(normQuery) ||
        authorNorm.includes(normQuery) ||
        isbnNorm.includes(normQuery) ||
        pubNorm.includes(normQuery) ||
        catNorm.includes(normQuery)
      );
    }).slice(0, 6);
  }, [localSearchInput, allBooks]);

  const handleSearchSubmit = (e) => {
    if (e) e.preventDefault();
    if (setSearchKeyword) setSearchKeyword(localSearchInput);
    setIsSearchSuggestOpen(false);
    if (setActiveTab) setActiveTab('catalog');
  };

  const realm = getCultivationRealm(user?.level || 1);
  const isStaff = Boolean(user && user.role !== 'reader');
  const isReader = !user || user.role === 'reader';

  return (
    <nav className="py-2.5 px-3 sm:px-6 mb-6 border-b border-slate-800/90 bg-[#0B0F17]/95 backdrop-blur-md sticky top-0 z-40 shadow-xl select-none">
      <div className="max-w-[1600px] w-full mx-auto flex items-center justify-between gap-2.5 lg:gap-4">
        
        {/* ========================================================================= */}
        {/* 1. LEFT ZONE: Brand Logo & Navigation Links */}
        {/* ========================================================================= */}
        <div className="flex items-center gap-2 lg:gap-3 shrink-0">
          {/* Logo */}
          <div
            onClick={() => {
              if (setActiveTab) setActiveTab('catalog');
              if (setSearchKeyword) setSearchKeyword('');
              if (onSelectCategory) onSelectCategory(null);
            }}
            className="flex items-center gap-2.5 cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-blue-600 via-indigo-600 to-amber-500 flex items-center justify-center text-white shadow-lg shadow-blue-500/20 group-hover:scale-105 transition-transform shrink-0">
              <BookOpen className="w-5 h-5 text-white" />
            </div>
            <div className="hidden sm:block">
              <div className="flex items-center gap-1.5 leading-none">
                <span className="font-serif-book font-black tracking-tight text-white text-base sm:text-lg">
                  TRI THỨC SỐ
                </span>
                <span className="px-1.5 py-0.5 rounded-md bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 text-[9px] font-black uppercase tracking-wider">
                  MANGA
                </span>
              </div>
              <span className="text-[10px] text-slate-400 font-medium block mt-0.5">
                Kho Truyện Tranh 4.0
              </span>
            </div>
          </div>

          {/* Mega Menu Trigger (Danh Mục Truyện) */}
          <div className="relative" ref={megaMenuRef}>
            <button
              type="button"
              onClick={() => setIsMegaMenuOpen(!isMegaMenuOpen)}
              className={`h-9 px-3 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 border cursor-pointer ${
                isMegaMenuOpen
                  ? 'bg-blue-600 text-white border-blue-500 shadow-sm'
                  : 'bg-[#161F30] text-slate-200 hover:text-white hover:bg-slate-800 border-slate-700/80'
              }`}
            >
              <Filter className="w-3.5 h-3.5 text-blue-400" />
              <span className="hidden md:inline">Danh Mục</span>
              <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${isMegaMenuOpen ? 'rotate-180' : ''}`} />
            </button>

            {/* Mega Menu Dropdown */}
            {isMegaMenuOpen && (
              <div className="absolute left-0 mt-2 w-[540px] max-w-[90vw] bg-[#131B2E] rounded-2xl shadow-2xl border border-slate-700/90 p-5 z-50 animate-in fade-in slide-in-from-top-2 text-slate-100">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-xs">
                  {/* Column 1: Manga Shonen */}
                  <div className="space-y-3">
                    <div className="font-bold text-slate-100 pb-1 border-b border-slate-700 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-blue-500" />
                      Manga Shonen & Hành Động
                    </div>
                    <div className="space-y-1 text-slate-300">
                      {['7 Viên Ngọc Rồng (Dragon Ball)', 'One Piece - Đảo Hải Tặc', 'Naruto Huyền Thoại Làng Lá', 'Bleach Sứ Mạng Thần Chết', 'Thanh Gươm Diệt Quỷ'].map((sub, idx) => (
                        <div
                          key={idx}
                          onClick={() => {
                            const keyword = sub.includes('(') ? sub.split('(')[1].replace(')', '') : sub.split(' ')[0];
                            if (setSearchKeyword) setSearchKeyword(keyword);
                            setIsMegaMenuOpen(false);
                          }}
                          className="p-1.5 rounded-lg hover:bg-blue-950/60 hover:text-blue-300 cursor-pointer flex items-center justify-between group transition-colors"
                        >
                          <span>{sub}</span>
                          <ChevronRight className="w-3 h-3 text-slate-600 group-hover:text-blue-400" />
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Column 2: Thể Thao & Kỳ Ảo */}
                  <div className="space-y-3">
                    <div className="font-bold text-slate-100 pb-1 border-b border-slate-700 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-500" />
                      Thể Thao, Siêu Nhiên & Kỳ Ảo
                    </div>
                    <div className="space-y-1 text-slate-300">
                      {['Slam Dunk & Haikyu!! Thể Thao', 'Tokyo Ghoul & Chainsaw Man', 'Harry Potter Phù Thủy', 'Thám Tử Conan & Death Note', 'Jujutsu Kaisen Chú Thuật'].map((sub, idx) => (
                        <div
                          key={idx}
                          onClick={() => {
                            const keyword = sub.includes('&') ? sub.split('&')[0].trim() : sub.split(' ')[0];
                            if (setSearchKeyword) setSearchKeyword(keyword);
                            setIsMegaMenuOpen(false);
                          }}
                          className="p-1.5 rounded-lg hover:bg-emerald-950/60 hover:text-emerald-300 cursor-pointer flex items-center justify-between group transition-colors"
                        >
                          <span>{sub}</span>
                          <ChevronRight className="w-3 h-3 text-slate-600 group-hover:text-emerald-400" />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Footer categories */}
                <div className="mt-4 pt-3 border-t border-slate-800 flex flex-wrap items-center gap-1.5">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Hệ thống:</span>
                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => {
                        if (onSelectCategory) onSelectCategory(cat.id);
                        setIsMegaMenuOpen(false);
                      }}
                      className="px-2.5 py-1 rounded-md bg-[#1E293B] hover:bg-blue-900/60 text-[11px] font-semibold text-slate-300 hover:text-blue-300 transition-colors border border-slate-700 cursor-pointer"
                    >
                      {cat.name}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Lịch Truyện Button */}
          <button
            onClick={onOpenReleaseSchedule}
            className="h-9 px-3 rounded-xl text-xs font-bold bg-[#161F30] hover:bg-blue-950/80 text-blue-300 hover:text-blue-200 border border-slate-700/80 hover:border-blue-500/60 flex items-center gap-1.5 cursor-pointer transition-all shrink-0"
            title="Lịch phát hành manga theo tuần"
          >
            <Calendar className="w-3.5 h-3.5 text-blue-400" />
            <span className="hidden md:inline">Lịch Truyện</span>
          </button>

          {/* Bảng Phong Thần Button (Compact Icon + BXH) */}
          {onOpenLeaderboard && (
            <button
              onClick={onOpenLeaderboard}
              className="h-9 px-2.5 rounded-xl text-xs font-bold bg-[#161F30] hover:bg-amber-950/60 text-amber-300 hover:text-amber-200 border border-slate-700/80 hover:border-amber-500/50 flex items-center gap-1.5 cursor-pointer transition-all shrink-0"
              title="Bảng Phong Thần: Xếp hạng Cao Thủ Tu Vi & Top Manga"
            >
              <Trophy className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden xl:inline">BXH</span>
            </button>
          )}
        </div>

        {/* ========================================================================= */}
        {/* 2. CENTER ZONE: Spacious Smart Search Bar with Auto-suggest */}
        {/* ========================================================================= */}
        <div className="flex-1 min-w-[280px] max-w-2xl relative mx-2 lg:mx-3" ref={searchBarRef}>
          <form onSubmit={handleSearchSubmit} className="relative w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Tìm kiếm truyện, manga, tác giả, tập..."
              value={localSearchInput}
              onFocus={() => setIsSearchSuggestOpen(true)}
              onChange={(e) => {
                setLocalSearchInput(e.target.value);
                setIsSearchSuggestOpen(true);
              }}
              className="w-full pl-9 sm:pl-10 pr-9 py-2 rounded-xl text-xs sm:text-sm bg-[#161F30] border border-slate-700/80 shadow-inner text-slate-100 placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
            />
            {localSearchInput && (
              <button 
                type="button"
                onClick={() => {
                  setLocalSearchInput('');
                  if (setSearchKeyword) setSearchKeyword('');
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 text-xs p-1 rounded-full hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </form>

          {/* Auto-suggest Popup */}
          {isSearchSuggestOpen && searchSuggestions.length > 0 && (
            <div className="absolute left-0 right-0 mt-2 bg-[#131B2E] rounded-2xl shadow-2xl border border-slate-700 p-2 z-50 animate-in fade-in slide-in-from-top-1 text-slate-100">
              <div className="px-3 py-1.5 text-[10px] font-black uppercase tracking-wider text-slate-400 flex items-center justify-between border-b border-slate-800 mb-1">
                <span>Gợi ý truyện phù hợp ({searchSuggestions.length})</span>
                <span className="text-[9px] text-blue-400 font-semibold cursor-pointer hover:underline" onClick={handleSearchSubmit}>
                  Xem tất cả ↵
                </span>
              </div>

              <div className="space-y-1">
                {searchSuggestions.map((book) => (
                  <div
                    key={book.id}
                    onClick={() => {
                      if (onSelectBook) onSelectBook(book);
                      setIsSearchSuggestOpen(false);
                    }}
                    className="p-2 rounded-xl hover:bg-slate-800/80 flex items-center gap-3 cursor-pointer transition-colors group"
                  >
                    <div className="w-9 h-12 bg-[#0B0F17] rounded-md overflow-hidden shrink-0 border border-slate-700">
                      <img 
                        src={book.cover_image} 
                        alt={book.title} 
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-xs text-slate-100 group-hover:text-blue-400 truncate">
                        {book.title}
                      </h4>
                      <p className="text-[11px] text-slate-400 truncate">
                        {book.author} • {book.category?.name || 'Manga'}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="font-black text-xs text-rose-400">
                        {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(book.sale_price)}
                      </div>
                      <span className="text-[10px] text-emerald-400 font-semibold">
                        {book.available_copies_count > 0 ? 'Có sẵn mượn' : 'Có bản mua'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* ========================================================================= */}
        {/* 3. RIGHT ZONE: Services Dropdown, Quick Actions & User Profile */}
        {/* ========================================================================= */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">

          {/* Shop Linh Thạch (Chỉ hiển thị cho Độc giả hoặc Khách) */}
          {isReader && (
            <button
              onClick={() => {
                if (!user && onOpenAuth) {
                  onOpenAuth();
                } else if (onOpenShop) {
                  onOpenShop();
                }
              }}
              className="h-8.5 px-2.5 rounded-xl text-xs font-black bg-gradient-to-r from-amber-500/20 via-yellow-500/20 to-cyan-500/15 hover:from-amber-500/30 hover:to-yellow-500/30 text-amber-300 border border-amber-500/40 hover:border-amber-400 flex items-center gap-1.5 cursor-pointer transition-all shrink-0 shadow-xs"
              title="Tiệm Linh Thạch: Đổi Khung Viền, Danh Hiệu & Voucher"
            >
              <Gem className="w-3.5 h-3.5 text-cyan-400 shrink-0 animate-pulse" />
              {user ? (
                <span className="font-mono text-xs font-black text-amber-300">
                  {(user.spirit_stones || 0).toLocaleString('vi-VN')}💎
                </span>
              ) : (
                <span className="text-[11px] font-bold">Tiệm 💎</span>
              )}
            </button>
          )}

          {/* Báo Danh Button (Chỉ hiển thị cho Độc giả đã đăng nhập) */}
          {user && user.role === 'reader' && (
            <button
              onClick={onOpenDailyCheckin}
              className="h-8.5 px-2.5 rounded-xl text-xs font-black bg-gradient-to-r from-orange-500/20 to-amber-500/20 hover:from-orange-500/30 text-orange-300 border border-orange-500/40 hover:border-orange-400 flex items-center gap-1.5 cursor-pointer transition-all shrink-0 shadow-xs"
              title="Điểm danh tu vi hàng ngày nhận Linh Thạch"
            >
              <Flame className="w-3.5 h-3.5 text-orange-400 shrink-0" />
              <span className="text-[11px] font-bold">Báo Danh</span>
            </button>
          )}

          {/* Nút Tủ Đồ Đặc Quyền cho Thủ thư & Quản trị (Mở khóa 100% không cần kim cương) */}
          {isStaff && (
            <button
              onClick={onOpenAvatarFrames}
              className="h-8.5 px-2.5 rounded-xl text-xs font-black bg-gradient-to-r from-amber-500/20 to-purple-500/20 hover:from-amber-500/30 hover:to-purple-500/30 text-amber-300 border border-amber-500/40 hover:border-amber-400 flex items-center gap-1.5 cursor-pointer transition-all shrink-0 shadow-xs"
              title="Mở khóa miễn phí toàn bộ Khung Viền & Danh Hiệu dành cho Quản trị / Thủ thư"
            >
              <Crown className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span className="text-[11px] font-bold hidden sm:inline">Tủ Đồ VIP</span>
            </button>
          )}

          {/* Nút Mở Nhóm Chat Cộng Đồng & Nghiệp Vụ */}
          {user && onOpenChatGroups && (
            <button
              onClick={onOpenChatGroups}
              className="h-8.5 px-2.5 rounded-xl text-xs font-black bg-gradient-to-r from-blue-600/25 to-indigo-600/25 hover:from-blue-600/40 hover:to-indigo-600/40 text-blue-200 border border-blue-500/40 hover:border-blue-400 flex items-center gap-1.5 cursor-pointer transition-all shrink-0 shadow-xs"
              title={isStaff ? 'Nhóm Chat Thư Viện (Tạo nhóm & Phân quyền thành viên)' : 'Nhóm Chat Cộng Đồng Thư Viện'}
            >
              <MessageSquare className="w-3.5 h-3.5 text-blue-400 shrink-0" />
              <span className="text-[11px] font-bold hidden sm:inline">Nhóm Chat</span>
            </button>
          )}

          {/* Services / Utilities Dropdown (Gộp các tính năng phụ: Vận đơn, Nhờ tìm, Thẻ TV, Tủ sách) */}
          <div className="relative" ref={servicesMenuRef}>
            <button
              onClick={() => setIsServicesMenuOpen(!isServicesMenuOpen)}
              className={`h-9 px-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 border cursor-pointer ${
                isServicesMenuOpen
                  ? 'bg-slate-800 text-white border-blue-500 shadow-sm'
                  : 'bg-[#161F30] text-slate-300 hover:text-white hover:bg-slate-800 border-slate-700/80'
              }`}
              title="Dịch vụ & Tiện ích thư viện"
            >
              <Layers className="w-3.5 h-3.5 text-indigo-400" />
              <span className="hidden xl:inline">Dịch Vụ</span>
              <ChevronDown className={`w-3 h-3 transition-transform ${isServicesMenuOpen ? 'rotate-180' : ''}`} />
            </button>

            {isServicesMenuOpen && (
              <div className="absolute right-0 mt-2 w-56 bg-[#131B2E] rounded-2xl shadow-2xl border border-slate-700 p-2 z-50 animate-in fade-in slide-in-from-top-2 text-slate-100 text-xs">
                <div className="px-3 py-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-800 mb-1">
                  Tiện Ích Độc Giả
                </div>

                <button
                  onClick={() => {
                    setIsServicesMenuOpen(false);
                    onOpenFindBook();
                  }}
                  className="w-full px-3 py-2 rounded-xl hover:bg-slate-800/80 flex items-center gap-2.5 text-left text-slate-200 hover:text-amber-300 transition-colors cursor-pointer"
                >
                  <SearchCheck className="w-4 h-4 text-amber-400 shrink-0" />
                  <div>
                    <div className="font-bold">Nhờ Thủ Thư Tìm Truyện</div>
                    <div className="text-[10px] text-slate-400">Gửi yêu cầu khi chưa có truyện</div>
                  </div>
                </button>

                <button
                  onClick={() => {
                    setIsServicesMenuOpen(false);
                    onOpenTrackDelivery();
                  }}
                  className="w-full px-3 py-2 rounded-xl hover:bg-slate-800/80 flex items-center gap-2.5 text-left text-slate-200 hover:text-blue-300 transition-colors cursor-pointer"
                >
                  <Truck className="w-4 h-4 text-blue-400 shrink-0" />
                  <div>
                    <div className="font-bold">Tra Cứu Vận Đơn</div>
                    <div className="text-[10px] text-slate-400">Hành trình giao truyện ViettelPost</div>
                  </div>
                </button>

                <button
                  onClick={() => {
                    setIsServicesMenuOpen(false);
                    onOpenDigitalCard();
                  }}
                  className="w-full px-3 py-2 rounded-xl hover:bg-slate-800/80 flex items-center gap-2.5 text-left text-slate-200 hover:text-purple-300 transition-colors cursor-pointer"
                >
                  <QrCode className="w-4 h-4 text-purple-400 shrink-0" />
                  <div>
                    <div className="font-bold">Thẻ Thư Viện Số</div>
                    <div className="text-[10px] text-slate-400">Mã QR mượn đọc tại quầy</div>
                  </div>
                </button>

                <button
                  onClick={() => {
                    setIsServicesMenuOpen(false);
                    onOpenMyBorrows();
                  }}
                  className="w-full px-3 py-2 rounded-xl hover:bg-slate-800/80 flex items-center gap-2.5 text-left text-slate-200 hover:text-cyan-300 transition-colors cursor-pointer"
                >
                  <BookmarkCheck className="w-4 h-4 text-cyan-400 shrink-0" />
                  <div>
                    <div className="font-bold">Tủ Sách & Đơn Mua</div>
                    <div className="text-[10px] text-slate-400">Phiếu mượn, đơn hàng & đặt trước</div>
                  </div>
                </button>

                {user && user.role === 'reader' && onOpenLuckyWheel && (
                  <button
                    onClick={() => {
                      setIsServicesMenuOpen(false);
                      onOpenLuckyWheel();
                    }}
                    className="w-full px-3 py-2 rounded-xl hover:bg-amber-500/10 flex items-center gap-2.5 text-left text-amber-200 hover:text-amber-300 transition-colors cursor-pointer"
                  >
                    <Gift className="w-4 h-4 text-amber-400 shrink-0" />
                    <div>
                      <div className="font-bold">🎡 Vòng Quay Bảo Khố</div>
                      <div className="text-[10px] text-amber-300/70">1 lượt miễn phí/ngày · Nổ hũ 200💎</div>
                    </div>
                  </button>
                )}

                {/* Staff tools trigger for smaller screens */}
                {user && (user.role === 'librarian' || user.role === 'admin') && (
                  <>
                    <div className="px-3 pt-2 pb-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-t border-slate-800 mt-1">
                      Công Cụ Nghiệp Vụ
                    </div>
                    <button
                      onClick={() => {
                        setIsServicesMenuOpen(false);
                        onOpenAddBook();
                      }}
                      className="w-full px-3 py-1.5 rounded-lg hover:bg-slate-800/80 flex items-center gap-2 text-slate-300 hover:text-white text-[11px]"
                    >
                      <BookPlus className="w-3.5 h-3.5 text-blue-400" /> Thêm Truyện Mới
                    </button>
                    <button
                      onClick={() => {
                        setIsServicesMenuOpen(false);
                        onOpenAddCategory();
                      }}
                      className="w-full px-3 py-1.5 rounded-lg hover:bg-slate-800/80 flex items-center gap-2 text-slate-300 hover:text-white text-[11px]"
                    >
                      <FolderPlus className="w-3.5 h-3.5 text-emerald-400" /> Thêm Thể Loại
                    </button>
                    <button
                      onClick={() => {
                        setIsServicesMenuOpen(false);
                        onOpenBookBroadcastEmail();
                      }}
                      className="w-full px-3 py-1.5 rounded-lg hover:bg-slate-800/80 flex items-center gap-2 text-slate-300 hover:text-white text-[11px]"
                    >
                      <Mail className="w-3.5 h-3.5 text-rose-400" /> Gửi Email Giới Thiệu
                    </button>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Notifications Button */}
          <button
            onClick={onOpenNotifications}
            className="relative w-9 h-9 flex items-center justify-center bg-[#161F30] hover:bg-slate-800 border border-slate-700/80 rounded-xl transition-all text-slate-300 hover:text-amber-400 cursor-pointer shadow-xs"
            title="Thông báo hệ thống"
          >
            <Bell className="w-4 h-4" />
            {notificationCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-rose-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center shadow-md animate-pulse">
                {notificationCount}
              </span>
            )}
          </button>

          {/* Wishlist Button */}
          {user && (
            <button
              onClick={onOpenWishlist}
              className="w-9 h-9 flex items-center justify-center bg-[#161F30] hover:bg-slate-800 border border-slate-700/80 rounded-xl transition-all text-slate-300 hover:text-rose-400 cursor-pointer shadow-xs"
              title="Danh sách truyện yêu thích"
            >
              <Heart className="w-4 h-4" />
            </button>
          )}

          {/* Mini Cart Button (Chỉ hiển thị cho Độc giả hoặc Khách chưa đăng nhập) */}
          {(!user || user.role === 'reader') && (
            <button
              onClick={onOpenCart}
              className="relative w-9 h-9 flex items-center justify-center bg-[#161F30] hover:bg-slate-800 border border-slate-700/80 rounded-xl transition-all text-slate-300 hover:text-emerald-400 shadow-xs cursor-pointer"
              title="Giỏ hàng mua truyện"
            >
              <ShoppingBag className="w-4 h-4" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-emerald-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center shadow-md">
                  {cartCount}
                </span>
              )}
            </button>
          )}

          {/* ========================================================================= */}
          {/* USER PROFILE & AVATAR WITH FRAME (Dropdown) */}
          {/* ========================================================================= */}
          {user ? (
            <div className="relative pl-1 border-l border-slate-800" ref={userMenuRef}>
              {/* Avatar Button Trigger: Tinh gọn, chỉ hiện avatar tròn với khung viền sắc nét, không bị tràn tên dài */}
              <button
                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                className="flex items-center gap-1 p-1 rounded-2xl hover:bg-slate-800/80 transition-all cursor-pointer group"
                title={`${user.name} - Cấp ${user.level || 1} (Bấm để mở menu cá nhân)`}
              >
                <div className="relative p-1 shrink-0">
                  <AvatarFrame
                    src={getImageUrl(user.avatar_url)}
                    frameUrl={getImageUrl(user.avatar_frame_url)}
                    alt={user.name}
                    size="sm"
                  />
                </div>
                <ChevronDown className={`w-3.5 h-3.5 text-slate-400 group-hover:text-amber-400 transition-transform ${isUserMenuOpen ? 'rotate-180' : ''}`} />
              </button>

              {/* User Dropdown Menu */}
              {isUserMenuOpen && (
                <div className="absolute right-0 mt-2 w-64 bg-[#131B2E] rounded-2xl shadow-2xl border border-slate-700/90 p-2.5 z-50 animate-in fade-in slide-in-from-top-2 text-slate-100 text-xs">
                  {/* User Profile Header Card */}
                  <div className="p-3 bg-[#0F172A] rounded-xl border border-slate-700/80 mb-2 flex items-center gap-3">
                    <AvatarFrame
                      src={getImageUrl(user.avatar_url)}
                      frameUrl={getImageUrl(user.avatar_frame_url)}
                      alt={user.name}
                      size="md"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="font-bold text-white text-xs truncate">{user.name}</div>
                      {user.active_title_name && (
                        <div className="mt-0.5">
                          <span className={`text-[9px] font-bold px-2 py-0.2 rounded-full border inline-flex items-center gap-1 ${user.active_title_color || 'bg-amber-950 text-amber-300 border-amber-500/40'}`}>
                            <span>{user.active_title_icon || '👑'}</span>
                            <span className="truncate max-w-[115px]">{user.active_title_name}</span>
                          </span>
                        </div>
                      )}
                      <div className="text-[10px] text-slate-400 font-mono truncate">{user.email}</div>
                      <div className="mt-1 flex items-center gap-2">
                        <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded-full border ${realm.badgeClass}`}>
                          {realm.title}
                        </span>
                      </div>
                      {!isStaff ? (
                        <div className="text-[10px] text-amber-400 font-bold mt-0.5">
                          💎 {(user.spirit_stones || 0).toLocaleString('vi-VN')} Linh Thạch
                        </div>
                      ) : (
                        <div className="text-[10px] text-amber-300 font-bold mt-1 flex items-center gap-1">
                          <Crown className="w-3 h-3 text-amber-400 shrink-0" />
                          <span>Mở khóa toàn bộ Khung & Danh hiệu</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Menu Items */}
                  <div className="space-y-0.5">
                    {/* Tiệm Linh Thạch (Chỉ Độc giả) */}
                    {!isStaff && (
                      <button
                        onClick={() => {
                          setIsUserMenuOpen(false);
                          if (onOpenShop) onOpenShop();
                        }}
                        className="w-full px-3 py-2 rounded-xl bg-gradient-to-r from-amber-500/10 to-cyan-500/10 hover:from-amber-500/20 hover:to-cyan-500/20 border border-amber-500/30 flex items-center gap-2.5 text-left text-amber-200 transition-colors cursor-pointer group mb-1"
                      >
                        <Gem className="w-4 h-4 text-cyan-400 group-hover:scale-110 transition-transform" />
                        <div>
                          <div className="font-bold flex items-center gap-1.5 text-xs text-amber-300">
                            Tiệm Linh Thạch
                            <span className="text-[9px] bg-amber-400/20 text-amber-300 px-1 rounded font-normal">HOT</span>
                          </div>
                          <div className="text-[10px] text-slate-400">Khung Viền, Danh Hiệu & Voucher</div>
                        </div>
                      </button>
                    )}

                    {/* Vòng Quay Bảo Khố (Chỉ Độc giả) */}
                    {!isStaff && onOpenLuckyWheel && (
                      <button
                        onClick={() => {
                          setIsUserMenuOpen(false);
                          onOpenLuckyWheel();
                        }}
                        className="w-full px-3 py-2 rounded-xl bg-gradient-to-r from-pink-500/10 to-amber-500/10 hover:from-pink-500/20 hover:to-amber-500/20 border border-pink-500/30 flex items-center gap-2.5 text-left text-pink-200 transition-colors cursor-pointer group mb-1"
                      >
                        <Gift className="w-4 h-4 text-pink-400 group-hover:rotate-12 transition-transform" />
                        <div>
                          <div className="font-bold flex items-center gap-1.5 text-xs text-pink-300">
                            🎡 Vòng Quay Bảo Khố
                            <span className="text-[9px] bg-emerald-500/25 text-emerald-300 px-1 rounded font-bold">FREE</span>
                          </div>
                          <div className="text-[10px] text-slate-400">Quay trúng 200💎 & Voucher 15K</div>
                        </div>
                      </button>
                    )}

                    {/* Tủ Đồ Đặc Quyền VIP (Cho Thủ Thư & Admin — Mở khóa 100% miễn phí) */}
                    {isStaff && (
                      <button
                        onClick={() => {
                          setIsUserMenuOpen(false);
                          onOpenAvatarFrames();
                        }}
                        className="w-full px-3 py-2 rounded-xl bg-gradient-to-r from-amber-500/15 to-purple-500/15 hover:from-amber-500/25 hover:to-purple-500/25 border border-amber-500/40 flex items-center gap-2.5 text-left text-amber-200 transition-colors cursor-pointer group mb-1"
                      >
                        <Crown className="w-4 h-4 text-amber-400 group-hover:scale-110 transition-transform" />
                        <div>
                          <div className="font-bold flex items-center gap-1.5 text-xs text-amber-300">
                            Tủ Đồ Đặc Quyền
                            <span className="text-[9px] bg-emerald-500/25 text-emerald-300 px-1.5 rounded font-bold">MỞ KHÓA 100%</span>
                          </div>
                          <div className="text-[10px] text-slate-400">Đổi miễn phí toàn bộ Khung & Danh Hiệu</div>
                        </div>
                      </button>
                    )}

                    {/* Nhóm Chat Thư Viện */}
                    {onOpenChatGroups && (
                      <button
                        onClick={() => {
                          setIsUserMenuOpen(false);
                          onOpenChatGroups();
                        }}
                        className="w-full px-3 py-2 rounded-xl hover:bg-slate-800 flex items-center gap-2.5 text-left text-slate-200 hover:text-blue-300 transition-colors cursor-pointer"
                      >
                        <MessageSquare className="w-4 h-4 text-blue-400" />
                        <div>
                          <div className="font-bold">Nhóm Chat Thư Viện</div>
                          <div className="text-[10px] text-slate-400">
                            {isStaff ? 'Tạo nhóm, trò chuyện & phân quyền thành viên' : 'Phòng thảo luận & thông báo thư viện'}
                          </div>
                        </div>
                      </button>
                    )}

                    {/* Bảng Phong Thần */}
                    {onOpenLeaderboard && (
                      <button
                        onClick={() => {
                          setIsUserMenuOpen(false);
                          onOpenLeaderboard();
                        }}
                        className="w-full px-3 py-2 rounded-xl hover:bg-slate-800 flex items-center gap-2.5 text-left text-slate-200 hover:text-amber-300 transition-colors cursor-pointer"
                      >
                        <Trophy className="w-4 h-4 text-amber-400" />
                        <div>
                          <div className="font-bold">Bảng Phong Thần (BXH)</div>
                          <div className="text-[10px] text-slate-400">Top Cao Thủ Tu Vi & Truyện Hot</div>
                        </div>
                      </button>
                    )}

                    {/* Tủ Đồ Bảo Vật Đã Sở Hữu (Chỉ Độc giả, vì Staff đã có nút VIP phía trên) */}
                    {!isStaff && (
                      <button
                        onClick={() => {
                          setIsUserMenuOpen(false);
                          onOpenAvatarFrames();
                        }}
                        className="w-full px-3 py-2 rounded-xl hover:bg-slate-800 flex items-center gap-2.5 text-left text-slate-200 hover:text-amber-300 transition-colors cursor-pointer group"
                      >
                        <Sparkles className="w-4 h-4 text-amber-400 group-hover:rotate-12 transition-transform" />
                        <div>
                          <div className="font-bold">Tủ Đồ Đã Sở Hữu</div>
                          <div className="text-[10px] text-slate-400">Thay nhanh Khung & Danh Hiệu đã mua</div>
                        </div>
                      </button>
                    )}

                    {/* Điểm danh hàng ngày (Chỉ Độc giả) */}
                    {!isStaff && (
                      <button
                        onClick={() => {
                          setIsUserMenuOpen(false);
                          onOpenDailyCheckin();
                        }}
                        className="w-full px-3 py-2 rounded-xl hover:bg-slate-800 flex items-center gap-2.5 text-left text-slate-200 hover:text-orange-300 transition-colors cursor-pointer"
                      >
                        <Flame className="w-4 h-4 text-orange-400" />
                        <div>
                          <div className="font-bold">Điểm Danh & Tu Vi</div>
                          <div className="text-[10px] text-slate-400">Chuỗi {user.streak_days || 1} ngày liên tiếp</div>
                        </div>
                      </button>
                    )}

                    {/* Xem Hồ Sơ Cá Nhân */}
                    <button
                      onClick={() => {
                        setIsUserMenuOpen(false);
                        onOpenProfile();
                      }}
                      className="w-full px-3 py-2 rounded-xl hover:bg-slate-800 flex items-center gap-2.5 text-left text-slate-200 hover:text-blue-300 transition-colors cursor-pointer"
                    >
                      <User className="w-4 h-4 text-blue-400" />
                      <div>
                        <div className="font-bold">Hồ Sơ Cá Nhân</div>
                        <div className="text-[10px] text-slate-400">Xem thông tin & đổi ảnh đại diện</div>
                      </div>
                    </button>

                    {/* Tủ Sách Cá Nhân */}
                    <button
                      onClick={() => {
                        setIsUserMenuOpen(false);
                        onOpenMyBorrows();
                      }}
                      className="w-full px-3 py-2 rounded-xl hover:bg-slate-800 flex items-center gap-2.5 text-left text-slate-200 hover:text-cyan-300 transition-colors cursor-pointer"
                    >
                      <BookmarkCheck className="w-4 h-4 text-cyan-400" />
                      <div>
                        <div className="font-bold">Tủ Truyện Cá Nhân</div>
                        <div className="text-[10px] text-slate-400">Lịch sử mượn trả & gia hạn</div>
                      </div>
                    </button>

                    {/* Thẻ Thư Viện */}
                    <button
                      onClick={() => {
                        setIsUserMenuOpen(false);
                        onOpenDigitalCard();
                      }}
                      className="w-full px-3 py-2 rounded-xl hover:bg-slate-800 flex items-center gap-2.5 text-left text-slate-200 hover:text-purple-300 transition-colors cursor-pointer"
                    >
                      <QrCode className="w-4 h-4 text-purple-400" />
                      <div>
                        <div className="font-bold">Thẻ Thư Viện Điện Tử</div>
                        <div className="text-[10px] text-slate-400">Mã QR mượn tại quầy</div>
                      </div>
                    </button>
                  </div>

                  {/* Role switch in dropdown */}
                  {user && (user.role === 'librarian' || user.role === 'admin') && (
                    <div className="border-t border-slate-800 mt-2 pt-2">
                      <div className="px-3 py-1 text-[10px] font-bold text-slate-400 uppercase">
                        Chuyển Giao Diện
                      </div>
                      <div className="grid grid-cols-2 gap-1 px-1">
                        <button
                          onClick={() => {
                            setIsUserMenuOpen(false);
                            setActiveTab('librarian');
                          }}
                          className="px-2 py-1.5 rounded-lg bg-indigo-950/60 hover:bg-indigo-900 border border-indigo-700/50 text-indigo-300 font-bold text-[11px] text-center"
                        >
                          Thủ Thư
                        </button>
                        {user.role === 'admin' && (
                          <button
                            onClick={() => {
                              setIsUserMenuOpen(false);
                              setActiveTab('admin');
                            }}
                            className="px-2 py-1.5 rounded-lg bg-purple-950/60 hover:bg-purple-900 border border-purple-700/50 text-purple-300 font-bold text-[11px] text-center"
                          >
                            Quản Trị
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Logout Button */}
                  <div className="border-t border-slate-800 mt-2 pt-1.5">
                    <button
                      onClick={() => {
                        setIsUserMenuOpen(false);
                        onLogout();
                      }}
                      className="w-full px-3 py-2 rounded-xl hover:bg-rose-950/80 text-slate-400 hover:text-rose-300 flex items-center gap-2 transition-colors cursor-pointer font-bold"
                    >
                      <LogOut className="w-4 h-4 text-rose-400" />
                      <span>Đăng Xuất Khỏi Hệ Thống</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <button
              onClick={onOpenAuth}
              className="h-9 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-md shadow-blue-500/20 flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <User className="w-3.5 h-3.5" />
              <span>Đăng Nhập</span>
            </button>
          )}

        </div>

      </div>
    </nav>
  );
}

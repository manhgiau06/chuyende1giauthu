'use client';
import React, { useState, useRef, useEffect } from 'react';
import { BookOpenText, ShoppingBag, BookmarkSimple, User, SignOut, Truck, Bell, Heart, CaretDown, MagnifyingGlass, X, EnvelopeSimple, CalendarBlank, Flame, QrCode, FolderPlus, BookBookmark, Diamond, Trophy, Gift, Crown, ChatCircle, Sun, Moon, ArrowsLeftRight, Package, MagicWand, Eye, EyeSlash } from '@phosphor-icons/react';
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
  theme = 'dark',
  onToggleTheme,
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
  onOpenVirtualCharacter,
  companionEnabled = true,
  onToggleCompanion,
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
    <nav className="py-1.5 sm:py-2.5 px-3 sm:px-6 mb-3 sm:mb-6 border-b border-slate-800/90 bg-[#0B0F17]/95 backdrop-blur-md sticky top-0 z-40 shadow-xl select-none transition-colors duration-300">
      <div className="max-w-[1600px] w-full mx-auto flex flex-wrap lg:flex-nowrap items-center justify-between gap-1.5 sm:gap-2 lg:gap-3">
        
        {/* ========================================================================= */}
        {/* 1. LEFT ZONE: Brand Logo & Desktop Navigation Links */}
        {/* ========================================================================= */}
        <div className="flex items-center gap-1.5 sm:gap-2 lg:gap-3 shrink-0 min-w-0">
          {/* Logo */}
          <div
            onClick={() => {
              if (setActiveTab) setActiveTab('catalog');
              if (setSearchKeyword) setSearchKeyword('');
              if (onSelectCategory) onSelectCategory(null);
            }}
            className="flex items-center gap-1.5 sm:gap-2.5 cursor-pointer group min-w-0"
          >
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-amber-500 flex items-center justify-center text-slate-950 shrink-0">
              <BookOpenText weight="fill" className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center leading-none">
                <span className="font-serif-book font-bold tracking-tight text-white text-sm sm:text-lg truncate">
                  Tri Thức Số
                </span>
              </div>
              <span className="hidden sm:block text-[10px] text-slate-400 font-medium mt-0.5 truncate">
                Thư Viện & Nhà Sách Manga
              </span>
            </div>
          </div>

          {/* Mega Menu Trigger (Danh Mục Truyện — Desktop inline; Mobile in quick strip below) */}
          <div className="relative hidden lg:block" ref={megaMenuRef}>
            <button
              type="button"
              onClick={() => setIsMegaMenuOpen(!isMegaMenuOpen)}
              className={`h-9 px-3 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 border cursor-pointer ${
                isMegaMenuOpen
                  ? 'bg-amber-500 text-slate-950 border-amber-500'
                  : 'bg-[#1B1F2B] text-slate-200 hover:text-white border-[#252A36]'
              }`}
            >
              <span className="hidden md:inline">Danh Mục</span>
              <CaretDown className={`w-3.5 h-3.5 transition-transform duration-200 ${isMegaMenuOpen ? 'rotate-180' : ''}`} />
            </button>

            {/* Mega Menu Dropdown */}
            {isMegaMenuOpen && (
              <div className="absolute left-0 mt-2 w-[540px] max-w-[calc(100vw-1.5rem)] max-h-[75dvh] overflow-y-auto bg-[#131B2E] rounded-2xl shadow-2xl border border-slate-700/90 p-4 sm:p-5 z-50 animate-in fade-in slide-in-from-top-2 text-slate-100">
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
                          className="p-1.5 rounded-lg hover:bg-[#1B1F2B] hover:text-amber-300 cursor-pointer transition-colors"
                        >
                          <span>{sub}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Column 2: Thể Thao & Kỳ Ảo */}
                  <div className="space-y-3">
                    <div className="font-bold text-slate-100 pb-1 border-b border-[#252A36] flex items-center gap-1.5">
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
                          className="p-1.5 rounded-lg hover:bg-[#1B1F2B] hover:text-amber-300 cursor-pointer transition-colors"
                        >
                          <span>{sub}</span>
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

          {/* Lịch Truyện Button (Desktop) */}
          <button
            onClick={onOpenReleaseSchedule}
            className="hidden lg:flex h-9 px-2.5 rounded-xl text-xs font-bold bg-[#161F30] hover:bg-blue-950/80 text-blue-300 hover:text-blue-200 border border-slate-700/80 hover:border-blue-500/60 items-center gap-1.5 cursor-pointer transition-all shrink-0"
            title="Lịch phát hành manga theo tuần"
          >
            <CalendarBlank className="w-3.5 h-3.5 text-blue-400" />
            <span className="hidden 2xl:inline">Lịch Truyện</span>
          </button>

          {/* Bảng Phong Thần Button (Desktop) */}
          {onOpenLeaderboard && (
            <button
              onClick={onOpenLeaderboard}
              className="hidden lg:flex h-9 px-2.5 rounded-xl text-xs font-bold bg-[#161F30] hover:bg-amber-950/60 text-amber-300 hover:text-amber-200 border border-slate-700/80 hover:border-amber-500/50 items-center gap-1.5 cursor-pointer transition-all shrink-0"
              title="Bảng Phong Thần: Xếp hạng Cao Thủ Tu Vi & Top Manga"
            >
              <Trophy className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden 2xl:inline">BXH</span>
            </button>
          )}
        </div>

        {/* ========================================================================= */}
        {/* 2. CENTER ZONE: Spacious Smart Search Bar with Auto-suggest */}
        {/* ========================================================================= */}
        <div className="order-3 lg:order-none w-full lg:w-auto lg:flex-1 lg:min-w-[220px] max-w-2xl relative lg:mx-2" ref={searchBarRef}>
          <form onSubmit={handleSearchSubmit} className="relative w-full">
            <MagnifyingGlass className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              aria-label="Tìm kiếm truyện, manga, tác giả"
              placeholder="Tìm kiếm truyện, manga, tác giả, tập..."
              value={localSearchInput}
              onFocus={() => setIsSearchSuggestOpen(true)}
              onChange={(e) => {
                setLocalSearchInput(e.target.value);
                setIsSearchSuggestOpen(true);
              }}
              className="w-full pl-9 sm:pl-10 pr-9 py-2 rounded-xl text-base sm:text-sm bg-[#161F30] border border-slate-700/80 shadow-inner text-slate-100 placeholder-slate-400 focus-visible:outline-none focus-visible:border-blue-500 focus-visible:ring-2 focus-visible:ring-blue-500/40 transition-colors"
            />
            {localSearchInput && (
              <button 
                type="button"
                aria-label="Xóa từ khóa tìm kiếm"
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
                  <button
                    key={book.id}
                    type="button"
                    onClick={() => {
                      if (onSelectBook) onSelectBook(book);
                      setIsSearchSuggestOpen(false);
                    }}
                    className="w-full text-left p-2 rounded-xl hover:bg-slate-800/80 flex items-center gap-3 cursor-pointer transition-colors group"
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
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* ========================================================================= */}
        {/* 3. RIGHT ZONE: Services Dropdown, Quick Actions & User Profile */}
        {/* ========================================================================= */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">

          {/* Shop Linh Thạch (Desktop top bar; Mobile quick strip below) */}
          {isReader && (
            <button
              onClick={() => {
                if (onOpenShop) {
                  onOpenShop();
                } else if (!user && onOpenAuth) {
                  onOpenAuth();
                }
              }}
              className="hidden lg:flex h-9 px-2.5 rounded-lg text-xs font-bold bg-[#1B1F2B] hover:bg-slate-800 text-amber-300 border border-[#252A36] items-center gap-1.5 cursor-pointer transition-colors shrink-0"
              title="Tiệm Linh Thạch: Đổi Khung Viền & Danh Hiệu"
            >
              <Diamond weight="fill" className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              {user ? (
                <span className="font-mono text-xs font-bold text-amber-300">
                  {(user.spirit_stones || 0).toLocaleString('vi-VN')}
                </span>
              ) : (
                <span className="text-[11px] font-semibold">Tiệm</span>
              )}
            </button>
          )}

          {/* Báo Danh Button (Desktop top bar; Mobile quick strip below) */}
          {isReader && onOpenDailyCheckin && (
            <button
              onClick={onOpenDailyCheckin}
              className="hidden lg:flex h-9 px-2.5 rounded-lg text-xs font-semibold bg-[#1B1F2B] hover:bg-slate-800 text-slate-200 border border-[#252A36] items-center gap-1.5 cursor-pointer transition-colors shrink-0"
              title="Điểm danh tu vi hàng ngày nhận Linh Thạch"
            >
              <Flame className="w-4 h-4 text-amber-400 shrink-0" />
              <span className="text-[11px] font-semibold hidden 2xl:inline">Báo Danh</span>
            </button>
          )}

          {/* Nút chuyển nhanh 2 giao diện (Kho Truyện ↔ Thủ Thư / Quản Trị) cho Staff */}
          {isStaff && (
            <button
              type="button"
              data-testid="staff-view-switcher"
              onClick={() => {
                if (activeTab === 'catalog') {
                  setActiveTab(user.role === 'admin' ? 'admin' : 'librarian');
                } else {
                  setActiveTab('catalog');
                }
              }}
              className={`h-8.5 sm:h-9 px-2.5 sm:px-3 rounded-xl text-xs font-extrabold flex items-center gap-1 sm:gap-1.5 cursor-pointer transition-all shrink-0 border shadow-xs ${
                activeTab === 'catalog'
                  ? 'bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white border-indigo-400/70 shadow-indigo-500/20'
                  : 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white border-emerald-400/70 shadow-emerald-500/20'
              }`}
              title={
                activeTab === 'catalog'
                  ? `Chuyển sang giao diện ${user.role === 'admin' ? 'Quản Trị' : 'Thủ Thư'}`
                  : 'Quay về giao diện Kho Truyện'
              }
            >
              <ArrowsLeftRight className="w-3.5 h-3.5 shrink-0" />
              <span className="text-[11px] font-bold">
                {activeTab === 'catalog' ? (user.role === 'admin' ? 'Quản Trị' : 'Thủ Thư') : 'Kho Truyện'}
              </span>
            </button>
          )}

          {/* Nút Tủ Đồ Đặc Quyền cho Thủ thư & Quản trị (Desktop top bar; Mobile quick strip below) */}
          {isStaff && (
            <button
              onClick={onOpenAvatarFrames}
              className="hidden lg:flex h-9 px-2.5 rounded-xl text-xs font-black bg-gradient-to-r from-amber-500/20 to-purple-500/20 hover:from-amber-500/30 hover:to-purple-500/30 text-amber-300 border border-amber-500/40 hover:border-amber-400 items-center gap-1.5 cursor-pointer transition-all shrink-0 shadow-xs"
              title="Mở khóa miễn phí toàn bộ Khung Viền & Danh Hiệu dành cho Quản trị / Thủ thư"
            >
              <Crown className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span className="text-[11px] font-bold hidden 2xl:inline">Tủ Đồ VIP</span>
            </button>
          )}

          {/* Nút Mở Nhóm Chat Cộng Đồng & Nghiệp Vụ (Desktop top bar; Mobile quick strip below) */}
          {onOpenChatGroups && (
            <button
              onClick={onOpenChatGroups}
              className="hidden lg:flex h-9 px-2.5 rounded-xl text-xs font-black bg-gradient-to-r from-blue-600/25 to-indigo-600/25 hover:from-blue-600/40 hover:to-indigo-600/40 text-blue-200 border border-blue-500/40 hover:border-blue-400 items-center gap-1.5 cursor-pointer transition-all shrink-0 shadow-xs"
              title={isStaff ? 'Nhóm Chat Thư Viện (Tạo nhóm & Phân quyền thành viên)' : 'Nhóm Chat Cộng Đồng Thư Viện'}
            >
              <ChatCircle className="w-3.5 h-3.5 text-blue-400 shrink-0" />
              <span className="text-[11px] font-bold hidden 2xl:inline">Nhóm Chat</span>
            </button>
          )}

          {/* Services / Utilities Dropdown (Desktop top bar; Mobile quick strip below) */}
          <div className="relative hidden lg:block" ref={servicesMenuRef}>
            <button
              onClick={() => setIsServicesMenuOpen(!isServicesMenuOpen)}
              className={`h-9 px-2.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 border cursor-pointer ${
                isServicesMenuOpen
                  ? 'bg-slate-800 text-white border-amber-500/60'
                  : 'bg-[#1B1F2B] text-slate-200 hover:text-white hover:bg-slate-800 border-[#252A36]'
              }`}
              title="Dịch vụ & Tiện ích thư viện"
            >
              <span className="hidden 2xl:inline">Dịch Vụ</span>
              <span className="2xl:hidden">Khác</span>
              <CaretDown className={`w-3 h-3 transition-transform ${isServicesMenuOpen ? 'rotate-180' : ''}`} />
            </button>

            {isServicesMenuOpen && (
              <div className="absolute right-0 mt-2 w-56 max-w-[calc(100vw-1.5rem)] max-h-[75dvh] overflow-y-auto bg-[#131B2E] rounded-2xl shadow-2xl border border-slate-700 p-2 z-50 animate-in fade-in slide-in-from-top-2 text-slate-100 text-xs">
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
                  <MagnifyingGlass className="w-4 h-4 text-amber-400 shrink-0" />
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

                {isReader && onOpenLuckyWheel && (
                  <button
                    onClick={() => {
                      setIsServicesMenuOpen(false);
                      onOpenLuckyWheel();
                    }}
                    className="w-full px-3 py-2 rounded-xl hover:bg-amber-500/10 flex items-center gap-2.5 text-left text-amber-200 hover:text-amber-300 transition-colors cursor-pointer"
                  >
                    <Gift className="w-4 h-4 text-amber-400 shrink-0" />
                    <div>
                      <div className="font-bold">Vòng Quay Bảo Khố</div>
                      <div className="text-[10px] text-amber-300/70">1 lượt miễn phí/ngày · Thưởng tối đa 200 Linh Thạch</div>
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
                      <BookBookmark className="w-3.5 h-3.5 text-blue-400" /> Thêm Truyện Mới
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
                      <EnvelopeSimple className="w-3.5 h-3.5 text-rose-400" /> Gửi Email Giới Thiệu
                    </button>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Standalone Light / Dark Theme Toggle Button (always visible in Navbar) */}
          {onToggleTheme && (
            <button
              type="button"
              onClick={onToggleTheme}
              data-testid="theme-toggle-btn"
              className={`relative w-9 h-9 flex items-center justify-center rounded-xl border transition-colors cursor-pointer shrink-0 ${
                theme === 'light'
                  ? 'bg-amber-50 hover:bg-amber-100 border-amber-300 text-amber-700'
                  : 'bg-[#1B1F2B] hover:bg-slate-800 border-[#252A36] text-amber-400 hover:text-amber-300'
              }`}
              title={theme === 'dark' ? 'Chuyển sang giao diện Sáng' : 'Chuyển sang giao diện Tối'}
              aria-label={theme === 'dark' ? 'Chuyển sang giao diện Sáng' : 'Chuyển sang giao diện Tối'}
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>
          )}

          {/* Notifications Button */}
          <button
            onClick={onOpenNotifications}
            className="relative w-9 h-9 flex items-center justify-center bg-[#1B1F2B] hover:bg-slate-800 border border-[#252A36] rounded-xl transition-colors text-slate-300 hover:text-white cursor-pointer shrink-0"
            title="Thông báo hệ thống"
          >
            <Bell className="w-4 h-4" />
            {notificationCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-rose-600 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                {notificationCount}
              </span>
            )}
          </button>

          {/* Wishlist Button (Desktop top bar; Mobile quick strip below) */}
          {isReader && onOpenWishlist && (
            <button
              onClick={onOpenWishlist}
              aria-label="Danh sách truyện yêu thích"
              className="hidden lg:flex w-9 h-9 items-center justify-center bg-[#161F30] hover:bg-slate-800 border border-slate-700/80 rounded-xl transition-all text-slate-300 hover:text-rose-400 cursor-pointer shadow-xs"
              title="Danh sách truyện yêu thích"
            >
              <Heart className="w-4 h-4" />
            </button>
          )}

          {/* Mini Cart Button (Chỉ hiển thị cho Độc giả hoặc Khách chưa đăng nhập) */}
          {(!user || user.role === 'reader') && (
            <button
              onClick={onOpenCart}
              className="relative w-9 h-9 flex items-center justify-center bg-[#161F30] hover:bg-slate-800 border border-slate-700/80 rounded-xl transition-all text-slate-300 hover:text-emerald-400 shadow-xs cursor-pointer shrink-0"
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
            <div className="relative pl-0.5 sm:pl-1 sm:border-l border-slate-800" ref={userMenuRef}>
              {/* Avatar Button Trigger: Tinh gọn, chỉ hiện avatar tròn với khung viền sắc nét, không bị tràn tên dài */}
              <button
                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                className="flex items-center gap-0.5 sm:gap-1 p-0.5 sm:p-1 rounded-2xl hover:bg-slate-800/80 transition-all cursor-pointer group"
                title={`${user.name} - Cấp ${user.level || 1} (Bấm để mở menu cá nhân)`}
              >
                <div className="relative p-0.5 sm:p-1 shrink-0 scale-90 sm:scale-100">
                  <AvatarFrame
                    src={getImageUrl(user.avatar_url)}
                    frameUrl={getImageUrl(user.avatar_frame_url)}
                    alt={user.name}
                    size="sm"
                  />
                </div>
                <CaretDown className={`hidden sm:block w-3.5 h-3.5 text-slate-400 group-hover:text-amber-400 transition-transform ${isUserMenuOpen ? 'rotate-180' : ''}`} />
              </button>

              {/* User Dropdown Menu */}
              {isUserMenuOpen && (
                <div className="absolute right-0 mt-2 w-64 max-w-[calc(100vw-1.5rem)] max-h-[75dvh] overflow-y-auto bg-[#131B2E] rounded-2xl shadow-2xl border border-slate-700/90 p-2.5 z-50 animate-in fade-in slide-in-from-top-2 text-slate-100 text-xs">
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
                            <span className="truncate max-w-[130px]">{user.active_title_name}</span>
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
                        <div className="text-[10px] text-amber-400 font-bold mt-1 flex items-center gap-1">
                          <Diamond weight="fill" className="w-3 h-3 text-amber-400 shrink-0" />
                          <span>{(user.spirit_stones || 0).toLocaleString('vi-VN')} Linh Thạch</span>
                        </div>
                      ) : (
                        <div className="text-[10px] text-amber-300 font-bold mt-1 flex items-center gap-1">
                          <Crown className="w-3 h-3 text-amber-400 shrink-0" />
                          <span>Mở khóa toàn bộ Khung & Danh hiệu</span>
                        </div>
                      )}
                    </div>
                  </div>

                {/* Menu Items (Tinh gọn, không trùng lặp nút đã nằm trên thanh Navbar) */}
                  <div className="space-y-0.5">
                    {/* Tủ Đồ Đặc Quyền VIP (Cho Thủ Thư & Admin — Mở khóa 100% miễn phí) */}
                    {isStaff && (
                      <button
                        onClick={() => {
                          setIsUserMenuOpen(false);
                          onOpenAvatarFrames();
                        }}
                        className="w-full px-3 py-2 rounded-xl bg-gradient-to-r from-amber-500/15 to-purple-500/15 hover:from-amber-500/25 hover:to-purple-500/25 border border-amber-500/40 flex items-center gap-2.5 text-left text-amber-200 transition-colors cursor-pointer group mb-1"
                      >
                        <Crown className="w-4 h-4 text-amber-400" />
                        <div>
                          <div className="font-bold flex items-center gap-1.5 text-xs text-amber-300">
                            Tủ Đồ Đặc Quyền
                            <span className="text-[9px] bg-emerald-500/25 text-emerald-300 px-1.5 rounded font-bold">MỞ KHÓA 100%</span>
                          </div>
                          <div className="text-[10px] text-slate-400">Đổi miễn phí toàn bộ Khung & Danh Hiệu</div>
                        </div>
                      </button>
                    )}

                    {/* Tủ Đồ Bảo Vật Đã Sở Hữu (Chỉ Độc giả) */}
                    {!isStaff && (
                      <button
                        onClick={() => {
                          setIsUserMenuOpen(false);
                          onOpenAvatarFrames();
                        }}
                        className="w-full px-3 py-2 rounded-xl hover:bg-slate-800 flex items-center gap-2.5 text-left text-slate-200 hover:text-amber-300 transition-colors cursor-pointer group"
                      >
                        <Package className="w-4 h-4 text-slate-400 shrink-0" />
                        <div>
                          <div className="font-bold">Tủ Đồ Đã Sở Hữu</div>
                          <div className="text-[10px] text-slate-400">Thay nhanh Khung & Danh Hiệu đã mua</div>
                        </div>
                      </button>
                    )}

                    {/* Thay Đồ Nhân Vật Ảo */}
                    {onOpenVirtualCharacter && (
                      <button
                        type="button"
                        data-testid="menu-virtual-character-btn"
                        onClick={() => {
                          setIsUserMenuOpen(false);
                          onOpenVirtualCharacter();
                        }}
                        className="w-full px-3 py-2 rounded-xl hover:bg-slate-800 flex items-center gap-2.5 text-left text-slate-200 hover:text-violet-300 transition-colors cursor-pointer"
                      >
                        <MagicWand className="w-4 h-4 text-violet-400 shrink-0" />
                        <div>
                          <div className="font-bold">Thay Đồ Nhân Vật Ảo</div>
                          <div className="text-[10px] text-slate-400">
                            {isStaff ? 'Mở khóa 100% trang phục Chibi 7 lớp' : 'Phối đồ & mua vật phẩm cho Chibi'}
                          </div>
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

                    {/* Tủ Sách & Đơn Mua Cá Nhân */}
                    <button
                      onClick={() => {
                        setIsUserMenuOpen(false);
                        onOpenMyBorrows();
                      }}
                      className="w-full px-3 py-2 rounded-xl hover:bg-slate-800 flex items-center gap-2.5 text-left text-slate-200 hover:text-cyan-300 transition-colors cursor-pointer"
                    >
                      <BookmarkSimple className="w-4 h-4 text-cyan-400" />
                      <div>
                        <div className="font-bold">Tủ Truyện & Đơn Mua</div>
                        <div className="text-[10px] text-slate-400">Lịch sử mượn trả, gia hạn & đơn hàng</div>
                      </div>
                    </button>
                  </div>

                  {/* Role switch in dropdown (Chuyển qua lại giữa Kho Truyện ↔ Thủ Thư / Quản Trị) */}
                  {user && (user.role === 'librarian' || user.role === 'admin') && (
                    <div className="border-t border-slate-800 mt-2 pt-2">
                      <div className="px-3 py-1 text-[10px] font-bold text-slate-400 uppercase flex items-center justify-between">
                        <span>Chuyển Giao Diện</span>
                        <span className="text-[9px] font-extrabold text-violet-400">
                          {activeTab === 'catalog' ? 'Đang ở: Kho Truyện' : activeTab === 'librarian' ? 'Đang ở: Thủ Thư' : 'Đang ở: Quản Trị'}
                        </span>
                      </div>
                      <div className={`grid gap-1.5 px-1 ${user.role === 'admin' ? 'grid-cols-3' : 'grid-cols-2'}`}>
                        <button
                          type="button"
                          onClick={() => {
                            setIsUserMenuOpen(false);
                            setActiveTab('catalog');
                          }}
                          className={`px-2 py-1.5 rounded-lg border font-bold text-[11px] text-center transition-all cursor-pointer ${
                            activeTab === 'catalog'
                              ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white border-violet-400 shadow-sm'
                              : 'bg-slate-800/80 hover:bg-slate-700 border-slate-700 text-slate-200'
                          }`}
                        >
                          Kho Truyện
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setIsUserMenuOpen(false);
                            setActiveTab('librarian');
                          }}
                          className={`px-2 py-1.5 rounded-lg border font-bold text-[11px] text-center transition-all cursor-pointer ${
                            activeTab === 'librarian'
                              ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white border-blue-400 shadow-sm'
                              : 'bg-indigo-950/60 hover:bg-indigo-900 border-indigo-700/50 text-indigo-300'
                          }`}
                        >
                          Thủ Thư
                        </button>
                        {user.role === 'admin' && (
                          <button
                            type="button"
                            onClick={() => {
                              setIsUserMenuOpen(false);
                              setActiveTab('admin');
                            }}
                            className={`px-2 py-1.5 rounded-lg border font-bold text-[11px] text-center transition-all cursor-pointer ${
                              activeTab === 'admin'
                                ? 'bg-gradient-to-r from-fuchsia-600 to-purple-600 text-white border-fuchsia-400 shadow-sm'
                                : 'bg-purple-950/60 hover:bg-purple-900 border-purple-700/50 text-purple-300'
                            }`}
                          >
                            Quản Trị
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Companion & Theme Toggles inside User Dropdown */}
                  {(onToggleCompanion || onToggleTheme) && (
                    <div className="border-t border-slate-800 mt-2 pt-2 px-1 space-y-1">
                      {onToggleCompanion && (
                        <button
                          type="button"
                          onClick={onToggleCompanion}
                          data-testid="companion-toggle-btn"
                          aria-label={companionEnabled ? 'Tắt nhân vật ảo đi dạo' : 'Bật nhân vật ảo đi dạo'}
                          className="w-full px-2.5 py-2 rounded-xl hover:bg-slate-800 flex items-center justify-between gap-2 text-left text-slate-200 transition-colors cursor-pointer"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            {companionEnabled ? (
                              <Eye className="w-4 h-4 text-emerald-400 shrink-0" />
                            ) : (
                              <EyeSlash className="w-4 h-4 text-slate-400 shrink-0" />
                            )}
                            <div className="min-w-0">
                              <div className="font-bold">Nhân Vật Ảo</div>
                              <div className="text-[10px] text-slate-400">
                                {companionEnabled ? 'Đang hiện góc màn hình — Bấm để tắt' : 'Đang ẩn — Bấm để bật đi dạo'}
                              </div>
                            </div>
                          </div>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold border whitespace-nowrap shrink-0 ${
                              companionEnabled
                                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                                : 'bg-slate-800 text-slate-400 border-slate-600'
                            }`}
                          >
                            {companionEnabled ? 'Bật' : 'Tắt'}
                          </span>
                        </button>
                      )}

                      {onToggleTheme && (
                        <button
                          type="button"
                          onClick={onToggleTheme}
                          data-testid="theme-toggle-btn"
                          aria-label={theme === 'dark' ? 'Chuyển sang giao diện Sáng' : 'Chuyển sang giao diện Tối'}
                          className="w-full px-2.5 py-2 rounded-xl hover:bg-slate-800 flex items-center justify-between gap-2 text-left text-slate-200 transition-colors cursor-pointer"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            {theme === 'dark' ? (
                              <Sun className="w-4 h-4 text-amber-400 shrink-0" />
                            ) : (
                              <Moon className="w-4 h-4 text-indigo-500 shrink-0" />
                            )}
                            <div className="min-w-0">
                              <div className="font-bold">Giao Diện {theme === 'dark' ? 'Tối' : 'Sáng'}</div>
                              <div className="text-[10px] text-slate-400">
                                Bấm để chuyển sang chế độ {theme === 'dark' ? 'Sáng' : 'Tối'}
                              </div>
                            </div>
                          </div>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold border whitespace-nowrap shrink-0 ${
                              theme === 'light'
                                ? 'bg-amber-100 text-amber-800 border-amber-300'
                                : 'bg-slate-800 text-amber-300 border-slate-600'
                            }`}
                          >
                            {theme === 'light' ? 'Sáng' : 'Tối'}
                          </span>
                        </button>
                      )}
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
                      <SignOut className="w-4 h-4 text-rose-400" />
                      <span>Đăng Xuất Khỏi Hệ Thống</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <button
              onClick={onOpenAuth}
              className="h-9 px-3.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center transition-colors cursor-pointer shrink-0"
            >
              <span>Đăng Nhập</span>
            </button>
          )}

        </div>

        {/* ========================================================================= */}
        {/* 4. MOBILE QUICK-ACTION STRIP (< lg): Scrollable labeled pills with right fade hint */}
        {/* ========================================================================= */}
        <div className="order-4 lg:hidden w-full flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-0.5 pb-0.5 pr-6 snap-x [mask-image:linear-gradient(90deg,#000_0%,#000_92%,transparent_100%)]">
          {isReader && (
            <button
              type="button"
              onClick={() => (onOpenShop ? onOpenShop() : !user && onOpenAuth?.())}
              className="snap-start h-8 px-2.5 rounded-xl text-[11px] font-extrabold whitespace-nowrap shrink-0 bg-gradient-to-r from-amber-500/20 to-cyan-500/15 text-amber-300 border border-amber-500/40 flex items-center gap-1 cursor-pointer"
            >
              <Diamond weight="fill" className="w-3.5 h-3.5 text-amber-400" />
              <span>{user ? `${(user.spirit_stones || 0).toLocaleString('vi-VN')} LT` : 'Tiệm'}</span>
            </button>
          )}

          {isReader && onOpenDailyCheckin && (
            <button
              type="button"
              onClick={onOpenDailyCheckin}
              className="snap-start h-8 px-2.5 rounded-xl text-[11px] font-bold whitespace-nowrap shrink-0 bg-orange-500/15 text-orange-300 border border-orange-500/35 flex items-center gap-1 cursor-pointer"
            >
              <Flame className="w-3.5 h-3.5 text-orange-400" />
              <span>Báo Danh</span>
            </button>
          )}

          {isStaff && (
            <button
              type="button"
              onClick={onOpenAvatarFrames}
              className="snap-start h-8 px-2.5 rounded-xl text-[11px] font-bold whitespace-nowrap shrink-0 bg-amber-500/15 text-amber-300 border border-amber-500/35 flex items-center gap-1 cursor-pointer"
            >
              <Crown className="w-3.5 h-3.5 text-amber-400" />
              <span>Tủ Đồ VIP</span>
            </button>
          )}

          {onOpenLeaderboard && (
            <button
              type="button"
              onClick={onOpenLeaderboard}
              className="snap-start h-8 px-2.5 rounded-xl text-[11px] font-bold whitespace-nowrap shrink-0 bg-[#161F30] text-amber-300 border border-slate-700/80 flex items-center gap-1 cursor-pointer"
            >
              <Trophy className="w-3.5 h-3.5 text-amber-400" />
              <span>BXH</span>
            </button>
          )}

          {onOpenReleaseSchedule && (
            <button
              type="button"
              onClick={onOpenReleaseSchedule}
              className="snap-start h-8 px-2.5 rounded-xl text-[11px] font-bold whitespace-nowrap shrink-0 bg-[#161F30] text-blue-300 border border-slate-700/80 flex items-center gap-1 cursor-pointer"
            >
              <CalendarBlank className="w-3.5 h-3.5 text-blue-400" />
              <span>Lịch Truyện</span>
            </button>
          )}

          {onOpenChatGroups && (
            <button
              type="button"
              onClick={onOpenChatGroups}
              className="snap-start h-8 px-2.5 rounded-xl text-[11px] font-bold whitespace-nowrap shrink-0 bg-blue-600/20 text-blue-200 border border-blue-500/35 flex items-center gap-1 cursor-pointer"
            >
              <ChatCircle className="w-3.5 h-3.5 text-blue-400" />
              <span>Nhóm Chat</span>
            </button>
          )}

          {isReader && onOpenWishlist && (
            <button
              type="button"
              onClick={onOpenWishlist}
              className="snap-start h-8 px-2.5 rounded-xl text-[11px] font-bold whitespace-nowrap shrink-0 bg-[#161F30] text-rose-300 border border-slate-700/80 flex items-center gap-1 cursor-pointer"
            >
              <Heart className="w-3.5 h-3.5 text-rose-400" />
              <span>Yêu Thích</span>
            </button>
          )}

          {onOpenFindBook && (
            <button
              type="button"
              onClick={onOpenFindBook}
              className="snap-start h-8 px-2.5 rounded-xl text-[11px] font-bold whitespace-nowrap shrink-0 bg-[#161F30] text-emerald-300 border border-slate-700/80 flex items-center gap-1 cursor-pointer"
            >
              <MagnifyingGlass className="w-3.5 h-3.5 text-emerald-400" />
              <span>Nhờ Tìm Sách</span>
            </button>
          )}

          {onOpenTrackDelivery && (
            <button
              type="button"
              onClick={onOpenTrackDelivery}
              className="snap-start h-8 px-2.5 rounded-xl text-[11px] font-bold whitespace-nowrap shrink-0 bg-[#161F30] text-sky-300 border border-slate-700/80 flex items-center gap-1 cursor-pointer"
            >
              <Truck className="w-3.5 h-3.5 text-sky-400" />
              <span>Vận Đơn</span>
            </button>
          )}

          {onOpenDigitalCard && (
            <button
              type="button"
              onClick={onOpenDigitalCard}
              className="snap-start h-8 px-2.5 rounded-xl text-[11px] font-bold whitespace-nowrap shrink-0 bg-[#161F30] text-purple-300 border border-slate-700/80 flex items-center gap-1 cursor-pointer"
            >
              <QrCode className="w-3.5 h-3.5 text-purple-400" />
              <span>Thẻ TV</span>
            </button>
          )}

          {isReader && onOpenLuckyWheel && (
            <button
              type="button"
              onClick={onOpenLuckyWheel}
              className="snap-start h-8 px-2.5 rounded-xl text-[11px] font-bold whitespace-nowrap shrink-0 bg-amber-500/15 text-amber-200 border border-amber-500/35 flex items-center gap-1 cursor-pointer"
            >
              <Gift className="w-3.5 h-3.5 text-amber-400" />
              <span>Vòng Quay</span>
            </button>
          )}
        </div>

      </div>
    </nav>
  );
}

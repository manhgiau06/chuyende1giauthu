import React, { useState, useEffect, useMemo, useRef, Suspense, lazy } from 'react';
import { IconContext, MagnifyingGlass, BookOpenText, CheckCircle, Plus, CaretLeft, CaretRight, SlidersHorizontal, ArrowCounterClockwise, House, Funnel, ArrowsDownUp } from '@phosphor-icons/react';
import api from './api';
import Navbar from './components/Navbar';
import LoginGate from './components/LoginGate';
import BookCard from './components/BookCard';
import HeroBannerCarousel from './components/HeroBannerCarousel';
import HomepageHighlights from './components/HomepageHighlights';
import ContinueReadingBar from './components/ContinueReadingBar';

// Lazy-load all on-demand views & modals to keep initial JS bundle fast and lightweight
const LibrarianView = lazy(() => import('./components/LibrarianView'));
const AdminView = lazy(() => import('./components/AdminView'));
const BookDetailModal = lazy(() => import('./components/BookDetailModal'));
const RealisticFlipbookModal = lazy(() => import('./components/RealisticFlipbookModal'));
const MyBorrowsModal = lazy(() => import('./components/MyBorrowsModal'));
const CartModal = lazy(() => import('./components/CartModal'));
const DeliveryModal = lazy(() => import('./components/DeliveryModal'));
const BankPaymentModal = lazy(() => import('./components/BankPaymentModal'));
const UserProfileModal = lazy(() => import('./components/UserProfileModal'));
const CategoryManageModal = lazy(() => import('./components/CategoryManageModal'));
const AddBookModal = lazy(() => import('./components/AddBookModal'));
const WishlistModal = lazy(() => import('./components/WishlistModal'));
const NotificationLogModal = lazy(() => import('./components/NotificationLogModal'));
const SendNotificationModal = lazy(() => import('./components/SendNotificationModal'));
const DigitalLibraryCardModal = lazy(() => import('./components/DigitalLibraryCardModal'));
const BookFindRequestModal = lazy(() => import('./components/BookFindRequestModal'));
const BookBroadcastEmailModal = lazy(() => import('./components/BookBroadcastEmailModal'));
const AvatarFrameModal = lazy(() => import('./components/AvatarFrameModal'));
const DailyCheckinModal = lazy(() => import('./components/DailyCheckinModal'));
const ReleaseScheduleModal = lazy(() => import('./components/ReleaseScheduleModal'));
const LinhThachShopModal = lazy(() => import('./components/LinhThachShopModal'));
const LeaderboardModal = lazy(() => import('./components/LeaderboardModal'));
const LuckyWheelModal = lazy(() => import('./components/LuckyWheelModal'));
const ChatGroupsModal = lazy(() => import('./components/ChatGroupsModal'));
const VirtualCharacterModal = lazy(() => import('./components/VirtualCharacterModal'));
const VirtualCompanionWalker = lazy(() => import('./components/VirtualCompanionWalker'));

export default function App() {
  const [user, setUser] = useState(null);
  const [authChecking, setAuthChecking] = useState(() => {
    try {
      return typeof window !== 'undefined' && Boolean(localStorage.getItem('token'));
    } catch {
      return false;
    }
  });
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authPromptMessage, setAuthPromptMessage] = useState('');
  const [activeTab, setActiveTab] = useState('catalog'); // 'catalog', 'librarian', 'admin'
  const [books, setBooks] = useState([]);
  const [catalogPool, setCatalogPool] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [debouncedKeyword, setDebouncedKeyword] = useState('');
  const [availabilityFilter, setAvailabilityFilter] = useState('all'); // 'all' | 'borrowable' | 'salable'
  const [sortBy, setSortBy] = useState('newest'); // 'newest' | 'price_asc' | 'price_desc' | 'year_desc' | 'title_asc'
  const [currentPage, setCurrentPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [totalBooks, setTotalBooks] = useState(0);
  const [loading, setLoading] = useState(false);

  // 2. Server-side Faceted Filters State
  const [priceRange, setPriceRange] = useState('all'); // 'all' | 'under100k' | '100kTo200k' | 'above200k'
  const [publisherFilter, setPublisherFilter] = useState('all');
  const [showFacetedFilters, setShowFacetedFilters] = useState(false);

  // Modals visibility
  const [selectedBook, setSelectedBook] = useState(null);
  const [isMyBorrowsOpen, setIsMyBorrowsOpen] = useState(false);
  const [myBorrowsInitialTab, setMyBorrowsInitialTab] = useState('tickets');
  const [isDigitalCardOpen, setIsDigitalCardOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isTrackDeliveryOpen, setIsTrackDeliveryOpen] = useState(false);
  const [trackingPrefill, setTrackingPrefill] = useState('');
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isCategoryManageOpen, setIsCategoryManageOpen] = useState(false);
  const [isAddBookOpen, setIsAddBookOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [isNotificationLogOpen, setIsNotificationLogOpen] = useState(false);
  const [isSendNotificationOpen, setIsSendNotificationOpen] = useState(false);
  const [isFindBookOpen, setIsFindBookOpen] = useState(false);
  const [isBroadcastEmailOpen, setIsBroadcastEmailOpen] = useState(false);
  const [broadcastPreselectedBookId, setBroadcastPreselectedBookId] = useState(null);

  const handleOpenBroadcastEmail = (bookId = null) => {
    const validBookId = typeof bookId === 'number' || typeof bookId === 'string' ? bookId : null;
    setBroadcastPreselectedBookId(validBookId);
    setIsBroadcastEmailOpen(true);
  };
  const [isAvatarFrameOpen, setIsAvatarFrameOpen] = useState(false);
  const [isDailyCheckinOpen, setIsDailyCheckinOpen] = useState(false);
  const [isReleaseScheduleOpen, setIsReleaseScheduleOpen] = useState(false);
  const [isShopOpen, setIsShopOpen] = useState(false);
  const [isLeaderboardOpen, setIsLeaderboardOpen] = useState(false);
  const [isLuckyWheelOpen, setIsLuckyWheelOpen] = useState(false);
  const [isChatGroupsOpen, setIsChatGroupsOpen] = useState(false);
  const [isVirtualCharacterOpen, setIsVirtualCharacterOpen] = useState(false);
  const [characterRefreshKey, setCharacterRefreshKey] = useState(0);
  const [companionEnabled, setCompanionEnabled] = useState(() => {
    try {
      const saved = localStorage.getItem('virtual_companion_enabled');
      if (saved !== null) return saved !== '0';
      return localStorage.getItem('virtual_companion_collapsed') !== '1';
    } catch {
      return true;
    }
  });
  const handleToggleCompanion = () => {
    setCompanionEnabled((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('virtual_companion_enabled', next ? '1' : '0');
        localStorage.removeItem('virtual_companion_collapsed');
      } catch {}
      return next;
    });
  };
  const [flipbookBook, setFlipbookBook] = useState(null);

  const handleOpenFlipbook = async (bookOrPartial) => {
    if (!bookOrPartial) {
      setFlipbookBook(null);
      return;
    }
    const extraProps = {};
    if (bookOrPartial.resumePage !== undefined) extraProps.resumePage = bookOrPartial.resumePage;
    if (bookOrPartial.resumeChapter !== undefined) extraProps.resumeChapter = bookOrPartial.resumeChapter;

    if (bookOrPartial.sale_price !== undefined && bookOrPartial.author && bookOrPartial.cover_image) {
      setFlipbookBook(bookOrPartial);
      return;
    }

    const pool = catalogPool.length > 0 ? catalogPool : books;
    const foundLocal = pool.find((b) => Number(b.id) === Number(bookOrPartial.id));
    if (foundLocal) {
      setFlipbookBook({ ...foundLocal, ...extraProps });
      return;
    }

    try {
      const res = await api.get(`/books/${bookOrPartial.id}`);
      const fullBook = res.data.book || res.data;
      setFlipbookBook({ ...fullBook, ...extraProps });
    } catch {
      setFlipbookBook(bookOrPartial);
    }
  };

  const handleSelectBook = async (bookOrPartial) => {
    if (!bookOrPartial) {
      setSelectedBook(null);
      return;
    }
    const extraProps = {};
    if (bookOrPartial.resumePage !== undefined) extraProps.resumePage = bookOrPartial.resumePage;
    if (bookOrPartial.resumeChapter !== undefined) extraProps.resumeChapter = bookOrPartial.resumeChapter;

    if (bookOrPartial.sale_price !== undefined && bookOrPartial.author && bookOrPartial.cover_image) {
      setSelectedBook(bookOrPartial);
      return;
    }

    const pool = catalogPool.length > 0 ? catalogPool : books;
    const foundLocal = pool.find((b) => Number(b.id) === Number(bookOrPartial.id));
    if (foundLocal) {
      setSelectedBook({ ...foundLocal, ...extraProps });
      return;
    }

    try {
      const res = await api.get(`/books/${bookOrPartial.id}`);
      const fullBook = res.data.book || res.data;
      setSelectedBook({ ...fullBook, ...extraProps });
    } catch {
      setSelectedBook(bookOrPartial);
    }
  };
  const [notificationCount, setNotificationCount] = useState(0);
  const [paymentInfo, setPaymentInfo] = useState(null);

  // Wishlist book IDs state
  const [wishlistBookIds, setWishlistBookIds] = useState([]);

  // Cart State (stored in localStorage)
  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem('cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Theme State (Sáng / Tối) persisted in localStorage
  const [theme, setTheme] = useState(() => {
    try {
      if (typeof window !== 'undefined') {
        return localStorage.getItem('library_theme') === 'light' ? 'light' : 'dark';
      }
    } catch {}
    return 'dark';
  });

  useEffect(() => {
    try {
      document.documentElement.setAttribute('data-theme', theme);
      document.documentElement.classList.toggle('theme-light', theme === 'light');
      document.documentElement.classList.toggle('theme-dark', theme === 'dark');
      localStorage.setItem('library_theme', theme);
      const meta = document.querySelector('meta[name="theme-color"]');
      if (meta) {
        meta.setAttribute('content', theme === 'light' ? '#F4F3F0' : '#0E1015');
      }
    } catch {}
  }, [theme]);

  const handleToggleTheme = () => {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      showToast(next === 'light' ? 'Đã chuyển sang giao diện Sáng' : 'Đã chuyển sang giao diện Tối');
      return next;
    });
  };

  // Notification Toast
  const [toast, setToast] = useState('');

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const openLoginModal = (message = '') => {
    setAuthPromptMessage(typeof message === 'string' ? message : '');
    setIsAuthModalOpen(true);
  };

  const requireLogin = (message, action) => {
    if (!user) {
      openLoginModal(message);
      return false;
    }
    if (action) action();
    return true;
  };

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cart));
  }, [cart]);

  const fetchNotificationCount = async () => {
    try {
      const res = await api.get('/notifications/unread-count');
      setNotificationCount(res.data?.count || 0);
    } catch {
      setNotificationCount(0);
    }
  };

  const clearSessionLocally = () => {
    localStorage.removeItem('token');
    setUser(null);
    setWishlistBookIds([]);
    setNotificationCount(0);
    setActiveTab('catalog');
    setSelectedBook(null);
    setFlipbookBook(null);
    setIsMyBorrowsOpen(false);
    setIsCartOpen(false);
    setIsProfileOpen(false);
    setIsWishlistOpen(false);
    setIsNotificationLogOpen(false);
    setIsDigitalCardOpen(false);
    setIsFindBookOpen(false);
    setIsAvatarFrameOpen(false);
    setIsVirtualCharacterOpen(false);
    setIsDailyCheckinOpen(false);
    setIsShopOpen(false);
    setIsLuckyWheelOpen(false);
    setIsLeaderboardOpen(false);
    setIsReleaseScheduleOpen(false);
    setIsChatGroupsOpen(false);
    setIsCategoryManageOpen(false);
    setIsAddBookOpen(false);
    setIsSendNotificationOpen(false);
    setIsBroadcastEmailOpen(false);
    setPaymentInfo(null);
  };

  // Global force-logout listener when Admin locks account or revokes token
  useEffect(() => {
    const handleSessionRevoked = (ev) => {
      const detail = ev?.detail || {};
      clearSessionLocally();
      const notice = detail.locked
        ? detail.message || 'Tài khoản của bạn đã bị khóa bởi Quản trị viên!'
        : detail.message || 'Phiên đăng nhập đã hết hạn hoặc bị thu hồi. Vui lòng đăng nhập lại.';
      showToast(notice);
      openLoginModal(notice);
    };

    const handleTokenStorageSync = (ev) => {
      if (ev.key === 'token' && !ev.newValue) {
        clearSessionLocally();
      }
    };

    window.addEventListener('auth-session-revoked', handleSessionRevoked);
    window.addEventListener('storage', handleTokenStorageSync);
    return () => {
      window.removeEventListener('auth-session-revoked', handleSessionRevoked);
      window.removeEventListener('storage', handleTokenStorageSync);
    };
  }, []);

  // Live session liveness check while logged in (kicks out locked users automatically!)
  useEffect(() => {
    if (!user?.id) return;

    let checking = false;
    const verifyActiveSession = async () => {
      if (checking || !localStorage.getItem('token')) return;
      checking = true;
      try {
        await api.get('/auth/me');
      } catch {
        // Response interceptor in api.js handles 403 ACCOUNT_LOCKED / 401 force-logout
      } finally {
        checking = false;
      }
    };

    const onFocus = () => verifyActiveSession();
    const onVisibility = () => {
      if (document.visibilityState === 'visible') verifyActiveSession();
    };

    const intervalId = setInterval(verifyActiveSession, 10000);
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      clearInterval(intervalId);
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [user?.id]);

  // Check auth user on mount
  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          const res = await api.get('/auth/me');
          const u = res.data.user || null;
          setUser(u);
          if (u) {
            fetchWishlistIds();
            fetchNotificationCount();
          }
        } catch {
          localStorage.removeItem('token');
          setUser(null);
        }
      }
      setAuthChecking(false);
    };
    checkAuth();
    fetchCategories();
    fetchCatalogPool();
  }, []);

  const fetchCatalogPool = async () => {
    try {
      const res = await api.get('/books', { params: { per_page: 100, page: 1, sort: 'newest' } });
      const rows = res.data?.data || res.data || [];
      if (Array.isArray(rows)) setCatalogPool(rows);
    } catch {
      // fallback to paginated books
    }
  };

  const fetchWishlistIds = async () => {
    try {
      const res = await api.get('/wishlist');
      const ids = (res.data.wishlists || []).map(w => w.book_id);
      setWishlistBookIds(ids);
    } catch {
      setWishlistBookIds([]);
    }
  };

  const wishlistPendingRef = useRef(new Set());

  const handleToggleWishlist = async (bookId) => {
    if (!requireLogin('Vui lòng đăng nhập để lưu truyện vào danh sách yêu thích!')) return;
    if (wishlistPendingRef.current.has(bookId)) return;
    wishlistPendingRef.current.add(bookId);
    try {
      const res = await api.post(`/wishlist/${bookId}/toggle`);
      if (res.data.is_wishlisted) {
        setWishlistBookIds((prev) => (prev.includes(bookId) ? prev : [...prev, bookId]));
        showToast('Đã thêm vào danh sách yêu thích!');
      } else {
        setWishlistBookIds((prev) => prev.filter((id) => id !== bookId));
        showToast('Đã xóa khỏi danh sách yêu thích');
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Không thể cập nhật yêu thích!');
    } finally {
      wishlistPendingRef.current.delete(bookId);
    }
  };

  const fetchBooks = async (pageToLoad = currentPage) => {
    setLoading(true);
    try {
      const params = {
        page: pageToLoad,
        per_page: 8,
        sort: sortBy,
      };
      if (debouncedKeyword) params.keyword = debouncedKeyword;
      if (selectedCategory) params.category_id = selectedCategory;
      if (availabilityFilter !== 'all') params.availability = availabilityFilter;
      if (priceRange !== 'all') params.price_range = priceRange;
      if (publisherFilter !== 'all') params.publisher = publisherFilter;

      const res = await api.get('/books', { params });
      const rawData = res.data?.data || res.data || [];
      setBooks(Array.isArray(rawData) ? rawData : []);
      setCurrentPage(Number(res.data?.current_page || pageToLoad));
      setLastPage(Number(res.data?.last_page || 1));
      setTotalBooks(Number(res.data?.total ?? (Array.isArray(rawData) ? rawData.length : 0)));
    } catch (err) {
      console.error(err);
      setBooks([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await api.get('/categories');
      const cats = res.data?.categories;
      if (Array.isArray(cats)) {
        setCategories(cats);
      } else if (cats && typeof cats === 'object') {
        setCategories(Object.values(cats));
      } else {
        setCategories([]);
      }
    } catch (err) {
      console.error(err);
      setCategories([]);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedKeyword(searchKeyword.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [searchKeyword]);

  // Global Escape key handler to close topmost open modal/drawer (uiux-designer keyboard-nav)
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key !== 'Escape') return;
      if (flipbookBook) { setFlipbookBook(null); return; }
      if (isVirtualCharacterOpen) { setIsVirtualCharacterOpen(false); return; }
      if (isChatGroupsOpen) { setIsChatGroupsOpen(false); return; }
      if (isLuckyWheelOpen) { setIsLuckyWheelOpen(false); return; }
      if (isLeaderboardOpen) { setIsLeaderboardOpen(false); return; }
      if (isShopOpen) { setIsShopOpen(false); return; }
      if (isAvatarFrameOpen) { setIsAvatarFrameOpen(false); return; }
      if (isDailyCheckinOpen) { setIsDailyCheckinOpen(false); return; }
      if (isReleaseScheduleOpen) { setIsReleaseScheduleOpen(false); return; }
      if (isBroadcastEmailOpen) { setIsBroadcastEmailOpen(false); return; }
      if (isFindBookOpen) { setIsFindBookOpen(false); return; }
      if (isSendNotificationOpen) { setIsSendNotificationOpen(false); return; }
      if (isNotificationLogOpen) { setIsNotificationLogOpen(false); return; }
      if (isWishlistOpen) { setIsWishlistOpen(false); return; }
      if (isAddBookOpen) { setIsAddBookOpen(false); return; }
      if (isCategoryManageOpen) { setIsCategoryManageOpen(false); return; }
      if (isProfileOpen) { setIsProfileOpen(false); return; }
      if (isTrackDeliveryOpen) { setIsTrackDeliveryOpen(false); return; }
      if (isCartOpen) { setIsCartOpen(false); return; }
      if (isDigitalCardOpen) { setIsDigitalCardOpen(false); return; }
      if (isMyBorrowsOpen) { setIsMyBorrowsOpen(false); return; }
      if (selectedBook) { setSelectedBook(null); return; }
      if (isAuthModalOpen) { setIsAuthModalOpen(false); }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    flipbookBook, isVirtualCharacterOpen, isChatGroupsOpen, isLuckyWheelOpen,
    isLeaderboardOpen, isShopOpen, isAvatarFrameOpen, isDailyCheckinOpen,
    isReleaseScheduleOpen, isBroadcastEmailOpen, isFindBookOpen, isSendNotificationOpen,
    isNotificationLogOpen, isWishlistOpen, isAddBookOpen, isCategoryManageOpen,
    isProfileOpen, isTrackDeliveryOpen, isCartOpen, isDigitalCardOpen,
    isMyBorrowsOpen, selectedBook, isAuthModalOpen,
  ]);

  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedKeyword, selectedCategory, availabilityFilter, priceRange, publisherFilter, sortBy]);

  useEffect(() => {
    if (activeTab === 'catalog') {
      fetchBooks(currentPage);
    }
  }, [debouncedKeyword, selectedCategory, availabilityFilter, priceRange, publisherFilter, sortBy, currentPage, activeTab]);

  const handleLogout = async () => {
    try {
      await api.post('/auth/logout');
    } catch {}
    clearSessionLocally();
    showToast('Đã đăng xuất thành công!');
  };

  const handleBorrowBook = async (book) => {
    if (!requireLogin('Vui lòng đăng nhập để mượn sách giấy!')) return false;
    try {
      const res = await api.post('/borrow-tickets', {
        book_ids: [book.id],
      });
      showToast('Đã gửi yêu cầu mượn sách thành công! Vui lòng đợi thủ thư duyệt.');
      fetchBooks();
      fetchCatalogPool();
      return true;
    } catch (err) {
      alert(err.response?.data?.message || 'Không thể mượn sách!');
      return false;
    }
  };

  // 5. Slide-out Mini Cart trigger immediately upon Add to Cart (Chỉ dành cho Độc giả)
  const handleAddToCart = (book) => {
    if (!requireLogin('Vui lòng đăng nhập để thêm sách vào giỏ hàng và đặt mua!')) return false;
    if (user.role !== 'reader') {
      showToast('Chỉ tài khoản Độc giả mới được mua sách! Thủ thư & Quản trị viên chỉ có quyền quản lý.');
      return false;
    }
    const existing = cart.find(item => item.id === book.id);
    if (existing) {
      setCart(cart.map(item => item.id === book.id ? { ...item, quantity: (item.quantity || 1) + 1 } : item));
    } else {
      setCart([...cart, { ...book, quantity: 1 }]);
    }
    showToast(`Đã thêm '${book.title}' vào giỏ hàng!`);
    setIsCartOpen(true); // Open Slide-out Mini Cart Drawer
    return true;
  };

  const handleUpdateCartQuantity = (bookId, newQty) => {
    if (newQty <= 0) {
      setCart(cart.filter(item => item.id !== bookId));
    } else {
      setCart(cart.map(item => item.id === bookId ? { ...item, quantity: newQty } : item));
    }
  };

  const handleRemoveFromCart = (bookId) => {
    setCart(cart.filter(item => item.id !== bookId));
  };

  const handleOpenPayment = async (type, id) => {
    if (!requireLogin('Vui lòng đăng nhập để thanh toán!')) return;
    try {
      const res = await api.post('/payments/create', {
        type,
        id,
        payment_method: 'bank_transfer',
      });
      setPaymentInfo(res.data);
    } catch (err) {
      alert(err.response?.data?.message || 'Không thể tạo yêu cầu thanh toán chuyển khoản!');
    }
  };

  const categoryList = Array.isArray(categories) ? categories : [];
  const bookList = Array.isArray(books) ? books : [];
  const allCatalogBooks = catalogPool.length > 0 ? catalogPool : bookList;
  const displayedBooks = bookList;

  const availablePublishers = useMemo(() => {
    const set = new Set();
    for (const b of allCatalogBooks) {
      if (b.publisher && String(b.publisher).trim()) {
        set.add(String(b.publisher).trim());
      }
    }
    return [...set].sort((a, b) => a.localeCompare(b, 'vi'));
  }, [allCatalogBooks]);

  const resetAllFilters = () => {
    setSelectedCategory(null);
    setSearchKeyword('');
    setAvailabilityFilter('all');
    setPriceRange('all');
    setPublisherFilter('all');
    setSortBy('newest');
  };

  if (authChecking) {
    return (
      <div className="min-h-screen bg-[#0E1015] flex flex-col items-center justify-center p-4">
        <div className="w-10 h-10 border-4 border-amber-500 border-t-transparent rounded-full animate-spin mb-3" />
        <p className="text-xs font-bold text-slate-300">Đang khởi tạo thư viện tri thức...</p>
      </div>
    );
  }

  return (
    <IconContext.Provider value={{ weight: 'regular' }}>
    <div className="min-h-screen flex flex-col justify-between bg-[#0E1015] text-slate-100 transition-colors duration-300">
      <div>
        {/* 2. Top Header with Central Smart Search & Mega Menu */}
        <Navbar
          user={user}
          theme={theme}
          onToggleTheme={handleToggleTheme}
          onOpenAuth={() => openLoginModal('')}
          onLogout={handleLogout}
          cartCount={user ? cart.reduce((sum, item) => sum + (item.quantity || 1), 0) : 0}
          notificationCount={notificationCount}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          onOpenCart={() => requireLogin('Vui lòng đăng nhập để xem giỏ hàng và đặt mua sách!', () => {
            if (user && user.role !== 'reader') {
              showToast('Chỉ tài khoản Độc giả mới có giỏ hàng mua sách!');
              return;
            }
            setIsCartOpen(true);
          })}
          onOpenMyBorrows={() =>
            requireLogin('Vui lòng đăng nhập để xem Tủ Truyện & Đơn Mua của bạn!', () => {
              setMyBorrowsInitialTab('tickets');
              setIsMyBorrowsOpen(true);
            })
          }
          onOpenTrackDelivery={() => setIsTrackDeliveryOpen(true)}
          onOpenProfile={() => requireLogin('Vui lòng đăng nhập để xem hồ sơ cá nhân!', () => setIsProfileOpen(true))}
          onOpenAddCategory={() => requireLogin('Vui lòng đăng nhập tài khoản quản trị để quản lý thể loại!', () => setIsCategoryManageOpen(true))}
          onOpenAddBook={() => requireLogin('Vui lòng đăng nhập tài khoản quản trị để thêm sách mới!', () => setIsAddBookOpen(true))}
          onOpenSendNotification={() => requireLogin('Vui lòng đăng nhập để gửi thông báo!', () => setIsSendNotificationOpen(true))}
          onOpenBookBroadcastEmail={() => requireLogin('Vui lòng đăng nhập để gửi thông báo giới thiệu sách!', () => handleOpenBroadcastEmail(null))}
          onOpenWishlist={() => requireLogin('Vui lòng đăng nhập để xem danh sách truyện yêu thích!', () => setIsWishlistOpen(true))}
          onOpenNotifications={() => requireLogin('Vui lòng đăng nhập để xem thông báo tài khoản!', () => {
            setIsNotificationLogOpen(true);
            setNotificationCount(0);
          })}
          onOpenDigitalCard={() => requireLogin('Vui lòng đăng nhập để xem Thẻ Thư Viện Số QR của bạn!', () => setIsDigitalCardOpen(true))}
          onOpenFindBook={() => requireLogin('Vui lòng đăng nhập để gửi yêu cầu nhờ Thủ thư tìm sách!', () => setIsFindBookOpen(true))}
          onOpenAvatarFrames={() => requireLogin('Vui lòng đăng nhập để mở Tủ Đồ Khung Viền & Danh Hiệu!', () => setIsAvatarFrameOpen(true))}
          onOpenVirtualCharacter={() =>
            requireLogin('Vui lòng đăng nhập để thay đồ & tùy biến Nhân Vật Ảo của bạn!', () =>
              setIsVirtualCharacterOpen(true)
            )
          }
          companionEnabled={companionEnabled}
          onToggleCompanion={handleToggleCompanion}
          onOpenDailyCheckin={() => requireLogin('Vui lòng đăng nhập để điểm danh hàng ngày nhận Linh Thạch!', () => {
            if (user && user.role !== 'reader') return;
            setIsDailyCheckinOpen(true);
          })}
          onOpenReleaseSchedule={() => setIsReleaseScheduleOpen(true)}
          onOpenShop={() => requireLogin('Vui lòng đăng nhập để vào Tiệm Linh Thạch đổi Khung Viền & Danh Hiệu!', () => {
            if (user && user.role !== 'reader') {
              setIsAvatarFrameOpen(true);
              showToast('Tài khoản Quản trị/Thủ thư đã mở khóa miễn phí 100% Khung & Danh Hiệu!');
              return;
            }
            setIsShopOpen(true);
          })}
          onOpenLeaderboard={() => setIsLeaderboardOpen(true)}
          onOpenLuckyWheel={() => requireLogin('Vui lòng đăng nhập để quay Vòng Quay Bảo Khố nhận Linh Thạch!', () => {
            if (user && user.role !== 'reader') return;
            setIsLuckyWheelOpen(true);
          })}
          onOpenChatGroups={() => requireLogin('Vui lòng đăng nhập để tham gia Nhóm Chat Cộng Đồng!', () => setIsChatGroupsOpen(true))}
          searchKeyword={searchKeyword}
          setSearchKeyword={setSearchKeyword}
          allBooks={allCatalogBooks}
          onSelectBook={handleSelectBook}
          categories={categoryList}
          onSelectCategory={(id) => setSelectedCategory(id)}
        />

        {/* Toast Notification */}
        {toast && (
          <div className="fixed top-20 right-6 z-50 bg-[#151821] text-white px-4 py-2.5 rounded-xl shadow-xl font-semibold text-xs sm:text-sm flex items-center gap-2 animate-fadeIn border border-[#252A36]">
            <CheckCircle className="w-5 h-5 text-emerald-400" /> {toast}
          </div>
        )}

        {/* Dynamic Views */}
        {activeTab === 'librarian' && user && (user.role === 'librarian' || user.role === 'admin') ? (
          <Suspense fallback={<div className="text-center py-20 text-slate-400">Đang tải phân hệ Thủ thư...</div>}>
            <LibrarianView
              user={user}
              onOpenBookBroadcastEmail={handleOpenBroadcastEmail}
              onSwitchToCatalog={() => setActiveTab('catalog')}
            />
          </Suspense>
        ) : activeTab === 'admin' && user && user.role === 'admin' ? (
          <Suspense fallback={<div className="text-center py-20 text-slate-400">Đang tải phân hệ Quản trị...</div>}>
            <AdminView
              user={user}
              onOpenBookBroadcastEmail={handleOpenBroadcastEmail}
              onSwitchTab={setActiveTab}
            />
          </Suspense>
        ) : (
          /* CATALOG VIEW */
          <main className="max-w-7xl mx-auto px-3 sm:px-4 pb-28 sm:pb-16 space-y-5 sm:space-y-6">
            
            {/* 1. Interactive Auto-Sliding Hero Banner (Images, Videos & Moving Cover Filmstrip) */}
            <HeroBannerCarousel
              catalogBooks={allCatalogBooks}
              theme={theme}
              user={user}
              onSelectBook={handleSelectBook}
              onOpenFlipbook={handleOpenFlipbook}
              onExploreCatalog={() => {
                const el = document.getElementById('catalog-books-section');
                if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
            />

            {/* 1.5. Flash Sale Countdown & Personalized Recommendations */}
            {!debouncedKeyword && !selectedCategory && currentPage === 1 && availabilityFilter === 'all' && priceRange === 'all' && publisherFilter === 'all' && (
              <HomepageHighlights
                catalogBooks={allCatalogBooks}
                wishlistBookIds={wishlistBookIds}
                user={user}
                onSelectBook={handleSelectBook}
                onOpenFlipbook={handleOpenFlipbook}
                onAddToCart={handleAddToCart}
              />
            )}

            {/* 2. Breadcrumbs Navigation (Thanh điều hướng phân cấp) */}
            <div id="catalog-books-section" className="flex flex-wrap items-center justify-between gap-2 px-1 py-1 text-xs scroll-mt-24">
              <nav className="flex items-center gap-1.5 text-slate-400 font-medium">
                <button 
                  onClick={resetAllFilters}
                  className="hover:text-blue-400 transition-colors flex items-center gap-1 cursor-pointer"
                >
                  <House className="w-3.5 h-3.5" /> Trang Chủ
                </button>
                <span>/</span>
                <button 
                  onClick={() => { setSelectedCategory(null); setSearchKeyword(''); }}
                  className={`hover:text-blue-400 transition-colors cursor-pointer ${!selectedCategory && !searchKeyword ? 'text-slate-100 font-bold' : ''}`}
                >
                  Kho Sách
                </button>
                {selectedCategory && (
                  <>
                    <span>/</span>
                    <span className="text-slate-100 font-bold">
                      {categoryList.find(c => c.id === selectedCategory)?.name || 'Thể loại'}
                    </span>
                  </>
                )}
                {searchKeyword && (
                  <>
                    <span>/</span>
                    <span className="text-blue-300 font-bold bg-blue-950/80 px-2 py-0.5 rounded-md border border-blue-700/60">
                      Từ khóa: "{searchKeyword}"
                    </span>
                  </>
                )}
              </nav>

              {(selectedCategory || searchKeyword || priceRange !== 'all' || publisherFilter !== 'all') && (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="text-xs font-bold text-rose-400 hover:text-rose-300 flex items-center gap-1 cursor-pointer"
                >
                  <ArrowCounterClockwise className="w-3 h-3" /> Đặt lại tất cả bộ lọc
                </button>
              )}
            </div>

            {/* Category Pills & Faceted Filter Toggle */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1 w-full max-w-full">
                <button
                  onClick={() => setSelectedCategory(null)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all shrink-0 cursor-pointer ${
                    selectedCategory === null 
                      ? 'bg-blue-600 text-white shadow-md shadow-blue-500/30' 
                      : 'bg-[#131B2E] text-slate-300 hover:text-white hover:bg-[#1E293B] border border-slate-700/80'
                  }`}
                >
                  Tất Cả Thể Loại
                </button>
                {categoryList.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all shrink-0 cursor-pointer ${
                      selectedCategory === cat.id 
                        ? 'bg-blue-600 text-white shadow-md shadow-blue-500/30' 
                        : 'bg-[#131B2E] text-slate-300 hover:text-white hover:bg-[#1E293B] border border-slate-700/80'
                    }`}
                  >
                    {cat.name} ({cat.books_count || 0})
                  </button>
                ))}

                {user && (user.role === 'librarian' || user.role === 'admin') && (
                  <button
                    onClick={() => setIsAddBookOpen(true)}
                    className="px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap bg-blue-600 hover:bg-blue-700 text-white shadow-sm transition-all flex items-center gap-1.5 shrink-0 cursor-pointer ml-auto"
                    title="Thêm đầu sách mới"
                  >
                    <Plus className="w-3.5 h-3.5" /> Thêm Sách Mới
                  </button>
                )}
              </div>

              {/* 2. Faceted Filters Toolbar & Toggler */}
              <div className="bg-[#131B2E] p-3 sm:p-3.5 rounded-2xl border border-slate-700/80 shadow-md space-y-2.5 sm:space-y-3 text-xs text-slate-200">
                <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-2.5 sm:gap-3">
                  
                  {/* Quick Availability Filters (Horizontal swipe on mobile) */}
                  <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar pb-0.5 sm:pb-0">
                    <span className="font-bold text-slate-200 flex items-center gap-1 shrink-0">
                      <Funnel className="w-3.5 h-3.5 text-blue-400" />
                      <span className="hidden sm:inline">Tình trạng:</span>
                    </span>
                    {[
                      { id: 'all', label: 'Tất cả sách', shortLabel: 'Tất cả' },
                      { id: 'borrowable', label: 'Còn bản sao mượn', shortLabel: 'Còn mượn' },
                      { id: 'salable', label: 'Còn hàng mua ngay', shortLabel: 'Còn mua' },
                    ].map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setAvailabilityFilter(f.id)}
                        className={`px-3 py-1.5 rounded-xl font-bold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                          availabilityFilter === f.id
                            ? 'bg-blue-600 text-white shadow-sm'
                            : 'bg-[#161F30] text-slate-300 hover:bg-[#1E293B] hover:text-white border border-slate-700/60'
                        }`}
                      >
                        <span className="sm:hidden">{f.shortLabel}</span>
                        <span className="hidden sm:inline">{f.label}</span>
                      </button>
                    ))}
                  </div>

                  {/* Toggle Faceted Button & Sorter & Ask Librarian */}
                  <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 sm:gap-3 sm:ml-auto">
                    <button
                      type="button"
                      onClick={() => requireLogin('Vui lòng đăng nhập để gửi yêu cầu nhờ Thủ thư tìm sách!', () => setIsFindBookOpen(true))}
                      className="px-2.5 sm:px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl font-extrabold flex items-center justify-center gap-1.5 shadow-sm transition-all cursor-pointer text-[11px] sm:text-xs"
                      title="Không tìm thấy sách bạn cần? Nhờ Thủ thư tìm giúp và báo khi có sách!"
                    >
                      <MagnifyingGlass className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">Nhờ Tìm Sách</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setShowFacetedFilters(!showFacetedFilters)}
                      className={`px-2.5 sm:px-3 py-1.5 rounded-xl font-bold flex items-center justify-center gap-1.5 border transition-all cursor-pointer text-[11px] sm:text-xs ${
                        showFacetedFilters
                          ? 'bg-amber-950/70 text-amber-300 border-amber-700/70'
                          : 'bg-[#161F30] text-slate-300 border-slate-700/60 hover:bg-slate-800 hover:text-white'
                      }`}
                    >
                      <SlidersHorizontal className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      <span className="truncate">Bộ Lọc Sâu</span>
                    </button>

                    <div className="col-span-2 sm:col-span-1 flex items-center justify-between sm:justify-start gap-2">
                      <div className="flex items-center gap-1.5 flex-1 sm:flex-initial">
                        <ArrowsDownUp className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                        <span className="font-bold text-slate-200 hidden sm:inline">Sắp xếp:</span>
                        <select
                          value={sortBy}
                          onChange={(e) => setSortBy(e.target.value)}
                          className="flex-1 sm:flex-initial px-2.5 py-1.5 rounded-xl border border-slate-700 bg-[#161F30] font-bold text-slate-200 focus:outline-none focus:border-blue-500 cursor-pointer text-xs"
                        >
                          <option value="newest">Mới cập nhật</option>
                          <option value="price_asc">Giá bán: Thấp → Cao</option>
                          <option value="price_desc">Giá bán: Cao → Thấp</option>
                          <option value="year_desc">Năm xuất bản mới nhất</option>
                          <option value="title_asc">Tên sách: A → Z</option>
                        </select>
                      </div>

                      <span className="px-2.5 py-1.5 bg-[#161F30] text-slate-300 border border-slate-700 rounded-xl font-bold whitespace-nowrap shrink-0 text-[11px] sm:text-xs">
                        {displayedBooks.length}/{totalBooks} sách
                      </span>
                    </div>
                  </div>
                </div>

                {/* 2. Server-side Faceted Filter Detailed Panel (SQL-filtered across entire catalog) */}
                {showFacetedFilters && (
                  <div className="pt-3 border-t border-slate-800 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 items-end animate-in fade-in">
                    
                    {/* Khoảng giá */}
                    <div className="space-y-1.5">
                      <label className="font-bold text-slate-200 block">Khoảng giá sách:</label>
                      <select
                        value={priceRange}
                        onChange={(e) => setPriceRange(e.target.value)}
                        className="w-full p-2 rounded-xl border border-slate-700 bg-[#161F30] font-medium text-slate-200"
                      >
                        <option value="all">Tất cả mức giá</option>
                        <option value="under100k">Dưới 100.000đ</option>
                        <option value="100kTo200k">100.000đ — 200.000đ</option>
                        <option value="above200k">Trên 200.000đ</option>
                      </select>
                    </div>

                    {/* Nhà xuất bản (Dữ liệu thật từ kho sách) */}
                    <div className="space-y-1.5">
                      <label className="font-bold text-slate-200 block">Nhà xuất bản:</label>
                      <select
                        value={publisherFilter}
                        onChange={(e) => setPublisherFilter(e.target.value)}
                        className="w-full p-2 rounded-xl border border-slate-700 bg-[#161F30] font-medium text-slate-200"
                      >
                        <option value="all">Tất cả NXB ({availablePublishers.length})</option>
                        {availablePublishers.map((pub) => (
                          <option key={pub} value={pub}>{pub}</option>
                        ))}
                      </select>
                    </div>

                    {/* Reset Filter Action */}
                    <div className="flex items-center justify-end">
                      <button
                        type="button"
                        onClick={resetAllFilters}
                        className="w-full sm:w-auto px-4 py-2 rounded-xl bg-[#161F30] hover:bg-[#1E293B] border border-slate-700 text-xs font-bold text-slate-200 flex items-center justify-center gap-1.5 cursor-pointer transition-all"
                      >
                        <ArrowCounterClockwise className="w-3.5 h-3.5 text-rose-400" /> Đặt lại bộ lọc
                      </button>
                    </div>

                  </div>
                )}
              </div>
            </div>

            {/* 1. Book Catalog Grid with 2:3 Aspect Ratio Product Cards */}
            {loading ? (
              <div className="text-center py-20 text-slate-400">Đang tải danh mục sách chuẩn biên tập...</div>
            ) : displayedBooks.length === 0 ? (
              <div className="text-center py-20 p-8 bg-[#131B2E] rounded-2xl border border-slate-700/80 space-y-4">
                <BookOpenText className="w-12 h-12 text-slate-400 mx-auto" />
                <div>
                  <h3 className="font-serif-book text-lg font-bold text-slate-100">Không tìm thấy đầu sách nào</h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Bạn chưa tìm thấy sách mình cần trong kho hiện tại? Hãy gửi yêu cầu để Thủ thư tìm giúp hoặc xóa bộ lọc tìm kiếm!
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => requireLogin('Vui lòng đăng nhập để gửi yêu cầu nhờ Thủ thư tìm sách!', () => setIsFindBookOpen(true))}
                    className="px-5 py-2.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white text-xs font-extrabold rounded-2xl shadow-md inline-flex items-center gap-2 cursor-pointer"
                  >
                    <MagnifyingGlass className="w-4 h-4" />
                    <span>Nhờ Thủ Thư Tìm Cuốn "{searchKeyword || 'Sách Này'}" Giúp Tôi</span>
                  </button>
                  <button
                    type="button"
                    onClick={resetAllFilters}
                    className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl text-xs font-bold cursor-pointer"
                  >
                    Xóa bộ lọc tìm kiếm
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6">
                  {displayedBooks.map((b) => (
                    <BookCard
                      key={b.id}
                      book={b}
                      onSelect={setSelectedBook}
                      onOpenFlipbook={handleOpenFlipbook}
                      onBorrow={handleBorrowBook}
                      onAddToCart={handleAddToCart}
                      user={user}
                      isWishlisted={wishlistBookIds.includes(b.id)}
                      onToggleWishlist={handleToggleWishlist}
                    />
                  ))}
                </div>

                {/* Pagination Controls */}
                {lastPage > 1 && (
                  <div className="flex flex-wrap items-center justify-center gap-2 pt-6">
                    <button
                      type="button"
                      disabled={currentPage <= 1}
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                      className="px-3.5 py-2 rounded-xl bg-[#161F30] border border-slate-700 text-xs font-bold text-slate-200 hover:bg-[#1E293B] hover:text-white disabled:opacity-30 disabled:hover:bg-[#161F30] flex items-center gap-1 shadow-xs cursor-pointer"
                    >
                      <CaretLeft className="w-4 h-4" /> Trước
                    </button>

                    {Array.from({ length: lastPage }, (_, idx) => idx + 1).map((pageNum) => (
                      <button
                        key={pageNum}
                        type="button"
                        onClick={() => setCurrentPage(pageNum)}
                        className={`w-9 h-9 rounded-xl text-xs font-extrabold transition-all shadow-xs cursor-pointer ${
                          currentPage === pageNum
                            ? 'bg-blue-600 text-white shadow-md shadow-blue-500/30'
                            : 'bg-[#161F30] text-slate-200 border border-slate-700 hover:bg-[#1E293B] hover:text-white'
                        }`}
                      >
                        {pageNum}
                      </button>
                    ))}

                    <button
                      type="button"
                      disabled={currentPage >= lastPage}
                      onClick={() => setCurrentPage((p) => Math.min(lastPage, p + 1))}
                      className="px-3.5 py-2 rounded-xl bg-[#161F30] border border-slate-700 text-xs font-bold text-slate-200 hover:bg-[#1E293B] hover:text-white disabled:opacity-30 disabled:hover:bg-[#161F30] flex items-center gap-1 shadow-xs cursor-pointer"
                    >
                      Sau <CaretRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </>
            )}

          </main>
        )}
      </div>

      {/* Editorial Footer (Extra bottom padding on mobile so ContinueReadingBar never covers footer copy) */}
      <footer className="border-t border-[#252A36] pt-6 pb-24 sm:py-8 bg-[#0E1015] text-center text-xs text-slate-400">
        <div className="max-w-7xl mx-auto px-4 space-y-1.5">
          <p className="font-serif-book font-bold text-sm text-slate-200">
            © 2026 Tri Thức Số — Thư viện trực tuyến & Cửa hàng sách Manga
          </p>
          <p className="text-slate-500">
            Hỗ trợ mượn trả sách, đặt trước ấn phẩm mới và giao hàng toàn quốc.
          </p>
        </div>
      </footer>

      {/* Lazy-Loaded Modals & Drawers (Only downloaded & mounted when opened) */}
      <Suspense fallback={null}>
        {selectedBook && (
          <BookDetailModal
            book={selectedBook}
            onClose={() => setSelectedBook(null)}
            onSelectBook={handleSelectBook}
            onOpenFlipbook={(b) => {
              setSelectedBook(null);
              handleOpenFlipbook(b);
            }}
            onBorrow={handleBorrowBook}
            onAddToCart={handleAddToCart}
            onRequireLogin={openLoginModal}
            user={user}
            onUpdateUser={setUser}
            isWishlisted={wishlistBookIds.includes(selectedBook.id)}
            onToggleWishlist={handleToggleWishlist}
            onFilterByAuthor={(author) => {
              setSearchKeyword(author);
              setSelectedCategory(null);
            }}
            allBooks={allCatalogBooks}
          />
        )}

        {flipbookBook && (
          <RealisticFlipbookModal
            isOpen={!!flipbookBook}
            onClose={() => setFlipbookBook(null)}
            book={flipbookBook}
            user={user}
            onUpdateUser={setUser}
            onBorrow={handleBorrowBook}
            onAddToCart={handleAddToCart}
          />
        )}

        {isMyBorrowsOpen && (
          <MyBorrowsModal
            isOpen={isMyBorrowsOpen}
            initialTab={myBorrowsInitialTab}
            onClose={() => setIsMyBorrowsOpen(false)}
            onOpenPayment={handleOpenPayment}
            user={user}
            onUpdateUser={(updatedUser) => {
              setUser(updatedUser);
              showToast('Đã nhận thưởng +25 EXP & +15 Linh Thạch!');
            }}
            onOpenFlipbook={(b) => {
              setIsMyBorrowsOpen(false);
              handleOpenFlipbook(b);
            }}
            onSelectBook={(b) => {
              setIsMyBorrowsOpen(false);
              handleSelectBook(b);
            }}
            onTrackDelivery={(code) => {
              setIsMyBorrowsOpen(false);
              setTrackingPrefill(code || '');
              setIsTrackDeliveryOpen(true);
            }}
          />
        )}

        {isCartOpen && (
          <CartModal
            isOpen={isCartOpen}
            onClose={() => setIsCartOpen(false)}
            cart={cart}
            onUpdateQuantity={handleUpdateCartQuantity}
            onRemoveFromCart={handleRemoveFromCart}
            onClearCart={() => setCart([])}
            onOpenPayment={handleOpenPayment}
            onOpenDraftPayment={(draftPaymentInfo) => setPaymentInfo(draftPaymentInfo)}
            user={user}
          />
        )}

        {isTrackDeliveryOpen && (
          <DeliveryModal
            isOpen={isTrackDeliveryOpen}
            onClose={() => {
              setIsTrackDeliveryOpen(false);
              setTrackingPrefill('');
            }}
            initialTrackingNumber={trackingPrefill}
            user={user}
          />
        )}

        {paymentInfo && (
          <BankPaymentModal
            isOpen={!!paymentInfo}
            onClose={() => setPaymentInfo(null)}
            paymentInfo={paymentInfo}
            onViewMyOrders={() => {
              setPaymentInfo(null);
              setMyBorrowsInitialTab('orders');
              setIsMyBorrowsOpen(true);
            }}
            onSuccess={(awaitingApproval, meta) => {
              if (meta?.clearCart) {
                setCart([]);
              }
              if (awaitingApproval) {
                showToast('Đã tạo đơn hàng & gửi xác nhận chuyển khoản! Vui lòng đợi thủ thư duyệt.');
              } else {
                showToast('Thanh toán đơn hàng/phí phạt thành công!');
                fetchNotificationCount();
              }
              fetchBooks();
              fetchCatalogPool();
            }}
          />
        )}

        {isProfileOpen && (
          <UserProfileModal
            isOpen={isProfileOpen}
            onClose={() => setIsProfileOpen(false)}
            user={user}
            characterRefreshKey={characterRefreshKey}
            companionEnabled={companionEnabled}
            onToggleCompanion={handleToggleCompanion}
            onOpenAvatarFrames={() => setIsAvatarFrameOpen(true)}
            onOpenVirtualCharacter={() => setIsVirtualCharacterOpen(true)}
            onOpenShop={() => {
              if (user && user.role !== 'reader') {
                setIsAvatarFrameOpen(true);
                return;
              }
              setIsShopOpen(true);
            }}
            onUpdateSuccess={(updatedUser) => {
              setUser(updatedUser);
              showToast('Đã cập nhật thông tin hồ sơ!');
            }}
          />
        )}

        {isAvatarFrameOpen && (
          <AvatarFrameModal
            isOpen={isAvatarFrameOpen}
            onClose={() => setIsAvatarFrameOpen(false)}
            user={user}
            onOpenShop={() => {
              if (user && user.role !== 'reader') return;
              setIsShopOpen(true);
            }}
            onUpdateUser={(updatedUser) => {
              setUser(updatedUser);
              showToast('Đã cập nhật trang bị bảo vật!');
            }}
          />
        )}

        {isLeaderboardOpen && (
          <LeaderboardModal
            isOpen={isLeaderboardOpen}
            onClose={() => setIsLeaderboardOpen(false)}
            onSelectBook={handleSelectBook}
            onOpenVirtualCharacter={() =>
              requireLogin('Vui lòng đăng nhập để tùy biến Nhân Vật Ảo và khoe đồ trên Bảng Phong Thần!', () =>
                setIsVirtualCharacterOpen(true)
              )
            }
          />
        )}

        {isShopOpen && (
          <LinhThachShopModal
            isOpen={isShopOpen}
            onClose={() => setIsShopOpen(false)}
            currentUser={user}
            onUpdateUser={(updatedUser) => {
              setUser(updatedUser);
            }}
            onOpenCheckin={() => {
              setIsShopOpen(false);
              setIsDailyCheckinOpen(true);
            }}
            onOpenLuckyWheel={() => {
              setIsShopOpen(false);
              setIsLuckyWheelOpen(true);
            }}
            onOpenVirtualCharacter={() => {
              setIsShopOpen(false);
              setIsVirtualCharacterOpen(true);
            }}
          />
        )}

        {isVirtualCharacterOpen && (
          <VirtualCharacterModal
            isOpen={isVirtualCharacterOpen}
            onClose={() => setIsVirtualCharacterOpen(false)}
            user={user}
            onUpdateUser={(updatedUser) => {
              setUser(updatedUser);
            }}
            onCharacterSaved={() => {
              setCharacterRefreshKey((k) => k + 1);
              showToast('Đã cập nhật Nhân Vật Ảo thành công!');
            }}
          />
        )}

        {isLuckyWheelOpen && (
          <LuckyWheelModal
            isOpen={isLuckyWheelOpen}
            onClose={() => setIsLuckyWheelOpen(false)}
            user={user}
            onUpdateUser={(updatedUser) => {
              setUser(updatedUser);
            }}
          />
        )}

        {isDailyCheckinOpen && (
          <DailyCheckinModal
            isOpen={isDailyCheckinOpen}
            onClose={() => setIsDailyCheckinOpen(false)}
            user={user}
            onUpdateUser={(updatedUser) => {
              setUser(updatedUser);
            }}
          />
        )}

        {isReleaseScheduleOpen && (
          <ReleaseScheduleModal
            isOpen={isReleaseScheduleOpen}
            onClose={() => setIsReleaseScheduleOpen(false)}
            onSelectBook={handleSelectBook}
            onRequireLogin={openLoginModal}
            user={user}
            allBooks={allCatalogBooks}
          />
        )}

        {isCategoryManageOpen && (
          <CategoryManageModal
            isOpen={isCategoryManageOpen}
            onClose={() => setIsCategoryManageOpen(false)}
            onCategoryCreated={(newCat) => {
              fetchCategories();
              showToast(`Đã thêm thể loại '${newCat.name}'!`);
            }}
          />
        )}

        {isAddBookOpen && (
          <AddBookModal
            isOpen={isAddBookOpen}
            onClose={() => setIsAddBookOpen(false)}
            categories={categoryList}
            onBookCreated={(newBook) => {
              setSelectedCategory(null);
              setSearchKeyword('');
              fetchBooks();
              fetchCatalogPool();
              fetchCategories();
              showToast(`Đã thêm sách '${newBook?.title || ''}' thành công!`);
            }}
          />
        )}

        {isWishlistOpen && (
          <WishlistModal
            isOpen={isWishlistOpen}
            onClose={() => setIsWishlistOpen(false)}
            onSelectBook={handleSelectBook}
            onBorrow={handleBorrowBook}
            onAddToCart={handleAddToCart}
            user={user}
          />
        )}

        {isNotificationLogOpen && (
          <NotificationLogModal
            isOpen={isNotificationLogOpen}
            onClose={() => setIsNotificationLogOpen(false)}
          />
        )}

        {isSendNotificationOpen && (
          <SendNotificationModal
            isOpen={isSendNotificationOpen}
            onClose={() => setIsSendNotificationOpen(false)}
            onSuccess={(data) => {
              showToast(data.message || 'Đã gửi thông báo thành công!');
              fetchNotificationCount();
            }}
          />
        )}

        {isDigitalCardOpen && (
          <DigitalLibraryCardModal
            isOpen={isDigitalCardOpen}
            onClose={() => setIsDigitalCardOpen(false)}
            user={user}
          />
        )}

        {isFindBookOpen && (
          <BookFindRequestModal
            isOpen={isFindBookOpen}
            onClose={() => setIsFindBookOpen(false)}
            user={user}
            initialKeyword={searchKeyword}
            onSelectBook={handleSelectBook}
            onSuccess={(message) => showToast(message)}
          />
        )}

        {isBroadcastEmailOpen && (
          <BookBroadcastEmailModal
            isOpen={isBroadcastEmailOpen}
            onClose={() => {
              setIsBroadcastEmailOpen(false);
              setBroadcastPreselectedBookId(null);
            }}
            preselectedBookId={broadcastPreselectedBookId}
            onBroadcastSuccess={(data) => {
              showToast(data.message);
              fetchNotificationCount();
            }}
          />
        )}

        {isChatGroupsOpen && (
          <ChatGroupsModal
            isOpen={isChatGroupsOpen}
            onClose={() => setIsChatGroupsOpen(false)}
            user={user}
            allBooks={allCatalogBooks}
            onUpdateUser={setUser}
            onSelectBook={(b) => {
              setIsChatGroupsOpen(false);
              handleSelectBook(b);
            }}
            onOpenFlipbook={(b) => {
              setIsChatGroupsOpen(false);
              handleOpenFlipbook(b);
            }}
          />
        )}
      </Suspense>

      <ContinueReadingBar onSelectBook={handleOpenFlipbook} user={user} />

      {/* Walking Virtual Chibi Companion (bottom-right patrol — pure interaction outside) */}
      <Suspense fallback={null}>
        <VirtualCompanionWalker
          user={user}
          characterRefreshKey={characterRefreshKey}
          isHidden={Boolean(!companionEnabled || flipbookBook || isVirtualCharacterOpen)}
        />
      </Suspense>

      {/* On-demand Login Modal when guest clicks a feature requiring authentication */}
      {isAuthModalOpen && !user && (
        <LoginGate
          isModal
          theme={theme}
          onToggleTheme={handleToggleTheme}
          promptMessage={authPromptMessage}
          onClose={() => {
            setIsAuthModalOpen(false);
            setAuthPromptMessage('');
          }}
          onLoginSuccess={(loggedUser) => {
            setUser(loggedUser);
            setIsAuthModalOpen(false);
            setAuthPromptMessage('');
            fetchWishlistIds();
            fetchNotificationCount();
            showToast(`Đăng nhập thành công với vai trò: ${loggedUser.role}`);
          }}
        />
      )}
    </div>
    </IconContext.Provider>
  );
}

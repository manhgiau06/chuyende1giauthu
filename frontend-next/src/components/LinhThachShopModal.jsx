'use client';
import React, { useState, useEffect } from 'react';
import { X, Diamond, Check, ShieldCheck, ShoppingBag, Flame, WarningCircle, ArrowsClockwise, Crown, MagicWand } from '@phosphor-icons/react';
import AvatarFrame from './AvatarFrame';
import api, { getImageUrl } from '../api';

export default function LinhThachShopModal({
  isOpen,
  onClose,
  currentUser,
  onUpdateUser,
  onOpenCheckin,
  onOpenLuckyWheel,
  onOpenVirtualCharacter,
}) {
  const [activeTab, setActiveTab] = useState('frames'); // 'frames' | 'titles'
  const [rarityFilter, setRarityFilter] = useState('all');
  const [loading, setLoading] = useState(false);
  const [buyingId, setBuyingId] = useState(null);
  const [equippingId, setEquippingId] = useState(null);
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);

  const [frames, setFrames] = useState([]);
  const [titles, setTitles] = useState([]);

  const [unlockedFrames, setUnlockedFrames] = useState([]);
  const [unlockedTitles, setUnlockedTitles] = useState([]);
  const [spiritStones, setSpiritStones] = useState(currentUser?.spirit_stones || 0);

  const isStaff = Boolean(currentUser && currentUser.role !== 'reader');

  // Live preview state
  const [previewFrameUrl, setPreviewFrameUrl] = useState(currentUser?.avatar_frame_url || null);
  const [previewTitle, setPreviewTitle] = useState(
    currentUser?.active_title_name
      ? {
          name: currentUser.active_title_name,
          icon: currentUser.active_title_icon || '',
          color_class: currentUser.active_title_color || 'bg-amber-950 text-amber-300 border-amber-500/40',
        }
      : null
  );

  useEffect(() => {
    if (isOpen && !isStaff) {
      fetchShopData();
      setPreviewFrameUrl(currentUser?.avatar_frame_url || null);
      setPreviewTitle(
        currentUser?.active_title_name
          ? {
              name: currentUser.active_title_name,
              icon: currentUser.active_title_icon || '',
              color_class: currentUser.active_title_color || 'bg-amber-950 text-amber-300 border-amber-500/40',
            }
          : null
      );
      setSpiritStones(currentUser?.spirit_stones || 0);
      setMessage(null);
      setError(null);
    }
  }, [isOpen, currentUser, isStaff]);

  const fetchShopData = async () => {
    setLoading(true);
    try {
      const res = await api.get('/shop/items');
      const data = res.data;
      setFrames(data.frames || []);
      setTitles(data.titles || []);
      setUnlockedFrames(data.unlocked_frame_ids || []);
      setUnlockedTitles(data.unlocked_title_ids || []);
      if (data.user_spirit_stones !== undefined) {
        setSpiritStones(data.user_spirit_stones);
      }
    } catch (err) {
      console.error('Error fetching shop data:', err);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  if (isStaff) {
    return (
      <div role="dialog" aria-modal="true" onClick={(e) => { if (e.target === e.currentTarget) onClose?.(); }} className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
        <div className="w-full max-w-md bg-slate-900 border border-amber-500/40 rounded-3xl p-6 text-center space-y-4 shadow-2xl">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
            <Crown className="w-7 h-7" />
          </div>
          <h3 className="text-lg font-extrabold text-amber-300">Đặc Quyền Quản Trị & Thủ Thư</h3>
          <p className="text-xs text-slate-300 leading-relaxed">
            Tài khoản <strong className="text-white">{currentUser?.role === 'admin' ? 'Quản trị viên' : 'Thủ thư'}</strong> đã được mở khóa miễn phí 100% toàn bộ Khung Viền & Danh Hiệu. Bạn không cần dùng Linh Thạch để mua vật phẩm — hãy mở mục <strong>Tủ Đồ Đặc Quyền</strong> để trang bị ngay!
          </p>
          <button
            onClick={onClose}
            className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs cursor-pointer"
          >
            Đã Hiểu
          </button>
        </div>
      </div>
    );
  }

  const handleBuy = async (itemType, itemId, price, itemName) => {
    if (spiritStones < price) {
      setError(`Linh Thạch không đủ! Cần ${price} LT mà bạn chỉ có ${spiritStones} LT. Hãy báo danh & làm nhiệm vụ mỗi ngày để nhận thêm!`);
      return;
    }

    setBuyingId(`${itemType}_${itemId}`);
    setError(null);
    setMessage(null);

    try {
      const res = await api.post('/shop/buy', { item_type: itemType, item_id: itemId });
      const data = res.data;

      setMessage(`Chúc mừng bạn đã sở hữu thành công [${itemName}]!`);
      setSpiritStones(data.spirit_stones);

      if (itemType === 'frame') setUnlockedFrames((prev) => [...prev, itemId]);
      else if (itemType === 'title') setUnlockedTitles((prev) => [...prev, itemId]);

      if (onUpdateUser) {
        onUpdateUser({ ...currentUser, spirit_stones: data.spirit_stones });
      }
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.error || err.message);
    } finally {
      setBuyingId(null);
    }
  };

  const handleEquipFrame = async (frameId, frameUrl) => {
    setEquippingId(`frame_${frameId}`);
    setError(null);
    setMessage(null);
    try {
      const res = await api.post('/auth/avatar-frame', { frame_id: frameId });
      setMessage(frameId ? 'Đã trang bị khung viền thành công!' : 'Đã tháo khung viền!');
      setPreviewFrameUrl(frameUrl);
      if (onUpdateUser && res.data.user) onUpdateUser(res.data.user);
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    } finally {
      setEquippingId(null);
    }
  };

  const handleEquipTitle = async (titleObj) => {
    const titleId = titleObj ? titleObj.id : null;
    setEquippingId(`title_${titleId}`);
    setError(null);
    setMessage(null);
    try {
      const res = await api.post('/user/equip-title', { title_id: titleId });
      setMessage(res.data.message);
      setPreviewTitle(titleObj ? { name: titleObj.name, icon: titleObj.icon, color_class: titleObj.color_class } : null);
      if (onUpdateUser && res.data.user) onUpdateUser(res.data.user);
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    } finally {
      setEquippingId(null);
    }
  };

  const getRarityBadge = (rarity) => {
    switch (rarity) {
      case 'mythic':
        return <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40">Thần Thoại</span>;
      case 'legendary':
        return <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-purple-500/20 text-purple-300 border border-purple-500/40">Huyền Thoại</span>;
      case 'epic':
        return <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/40">Cực Phẩm</span>;
      case 'rare':
        return <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-blue-500/20 text-blue-300 border border-blue-500/40">Hiếm</span>;
      default:
        return <span className="text-[10px] px-2 py-0.5 rounded-full font-medium bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">Phổ Thông</span>;
    }
  };

  return (
    <div role="dialog" aria-modal="true" onClick={(e) => { if (e.target === e.currentTarget) onClose?.(); }} className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-5xl h-[94dvh] sm:h-auto sm:max-h-[92vh] flex flex-col bg-slate-900 border-t sm:border border-amber-500/30 rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden text-slate-100">
        {/* Header (Mobile-first stacked rows, desktop single row) */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 px-4 sm:px-6 py-3 sm:py-4 border-b border-slate-800 bg-gradient-to-r from-slate-950 via-slate-900 to-amber-950/40 shrink-0">
          <div className="flex items-center justify-between gap-2.5 min-w-0">
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 shadow-lg shadow-amber-500/20 shrink-0">
                <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <div className="min-w-0">
                <h2 className="text-base sm:text-xl font-bold bg-gradient-to-r from-amber-200 via-yellow-300 to-amber-400 bg-clip-text text-transparent truncate">
                  Cát Duyên Các · Tiệm Linh Thạch
                </h2>
                <p className="text-[11px] sm:text-xs text-slate-400 truncate">
                  Đổi Linh Thạch lấy Khung Viền & Danh Hiệu Phát Sáng
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="sm:hidden w-9 h-9 shrink-0 flex items-center justify-center text-slate-400 hover:text-white rounded-xl bg-slate-800/70 hover:bg-slate-800 transition cursor-pointer"
              aria-label="Đóng"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-2 flex-wrap shrink-0">
            <div className="flex items-center gap-1.5 sm:gap-2 px-3 py-1.5 rounded-full bg-slate-950/80 border border-amber-500/40 shadow-inner shrink-0">
              <Diamond weight="fill" className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-400" />
              <span className="text-xs text-slate-400 hidden sm:inline">Số dư:</span>
              <span className="text-xs sm:text-sm font-extrabold text-amber-300 font-mono">{spiritStones.toLocaleString('vi-VN')}</span>
              <span className="text-[11px] sm:text-xs text-amber-400 font-semibold">LT</span>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2">
              {onOpenVirtualCharacter && (
                <button
                  type="button"
                  onClick={onOpenVirtualCharacter}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-extrabold bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white shadow-md transition-all cursor-pointer whitespace-nowrap"
                >
                  <MagicWand className="w-3.5 h-3.5 shrink-0" />
                  <span>Đồ Nhân Vật</span>
                </button>
              )}

              {onOpenLuckyWheel && (
                <button
                  type="button"
                  onClick={onOpenLuckyWheel}
                  className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-extrabold bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-500 hover:to-rose-500 text-white shadow-md transition-all cursor-pointer whitespace-nowrap"
                >
                  Vòng Quay Bảo Khố
                </button>
              )}

              {onOpenCheckin && (
                <button
                  type="button"
                  onClick={onOpenCheckin}
                  className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-gradient-to-r from-amber-600 to-yellow-600 hover:from-amber-500 hover:to-yellow-500 text-slate-950 shadow-md transition-all cursor-pointer whitespace-nowrap"
                >
                  <Flame className="w-3.5 h-3.5" />
                  Nhiệm Vụ Kiếm LT
                </button>
              )}

              <button
                type="button"
                onClick={onClose}
                className="hidden sm:flex w-9 h-9 items-center justify-center text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition cursor-pointer shrink-0"
                aria-label="Đóng"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Live Preview Strip */}
        <div className="px-4 sm:px-6 py-2.5 sm:py-3 bg-slate-950/60 border-b border-slate-800/80 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 sm:gap-4 min-w-0">
            <div className="relative flex items-center justify-center p-0.5 sm:p-1 shrink-0 scale-90 sm:scale-100">
              <AvatarFrame
                src={getImageUrl(currentUser?.avatar_url)}
                frameUrl={getImageUrl(previewFrameUrl)}
                alt={currentUser?.name || 'Độc Giả'}
                size="md"
              />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                <span className="text-xs sm:text-sm font-bold text-slate-100 truncate">{currentUser?.name || 'Độc Giả'}</span>
                {previewTitle && (
                  <span className={`text-[10px] px-2 py-0.5 rounded-full border font-bold inline-flex items-center gap-1 ${previewTitle.color_class}`}>
                    <span>{previewTitle.icon}</span>
                    <span>{previewTitle.name}</span>
                  </span>
                )}
                <span className="hidden sm:inline text-[10px] px-2 py-0.5 rounded bg-indigo-950/80 text-indigo-300 border border-indigo-500/30 font-medium">
                  Xem Trước Trực Tiếp
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-slate-400 mt-0.5 line-clamp-1">
                Chạm vào Khung Viền hoặc Danh Hiệu bên dưới để ướm thử ngay!
              </p>
            </div>
          </div>
        </div>

        {message && (
          <div className="mx-6 mt-3 px-4 py-2.5 rounded-xl bg-emerald-950/70 border border-emerald-500/40 text-emerald-300 text-xs sm:text-sm flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{message}</span>
            </div>
            <button onClick={() => setMessage(null)} className="text-xs text-emerald-400 hover:underline cursor-pointer">Đóng</button>
          </div>
        )}

        {error && (
          <div className="mx-6 mt-3 px-4 py-2.5 rounded-xl bg-rose-950/70 border border-rose-500/40 text-rose-300 text-xs sm:text-sm flex items-center justify-between">
            <div className="flex items-center gap-2">
              <WarningCircle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{error}</span>
            </div>
            <button onClick={() => setError(null)} className="text-xs text-rose-400 hover:underline cursor-pointer">Đóng</button>
          </div>
        )}

        {/* 2 Tabs + Rarity Filter */}
        <div className="flex flex-wrap items-center justify-between gap-1.5 sm:gap-2 border-b border-slate-800 px-3.5 sm:px-6 bg-slate-900/50 shrink-0">
          <div className="flex overflow-x-auto no-scrollbar">
            <button
              onClick={() => { setActiveTab('frames'); setRarityFilter('all'); }}
              className={`py-3 px-4 text-xs sm:text-sm font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-colors cursor-pointer ${
                activeTab === 'frames' ? 'border-amber-400 text-amber-300 bg-amber-500/10' : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
               Khung Viền ({frames.length})
            </button>
            <button
              onClick={() => { setActiveTab('titles'); setRarityFilter('all'); }}
              className={`py-3 px-4 text-xs sm:text-sm font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-colors cursor-pointer ${
                activeTab === 'titles' ? 'border-purple-400 text-purple-300 bg-purple-500/10' : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <Crown className="w-4 h-4 text-purple-400" /> Danh Hiệu Phát Sáng ({titles.length})
            </button>
          </div>
          <div className="flex items-center gap-1 py-2 overflow-x-auto no-scrollbar">
            {[
              { id: 'all', label: 'Tất cả' },
              { id: 'mythic', label: 'Thần Thoại' },
              { id: 'legendary', label: 'Huyền Thoại' },
              { id: 'epic', label: 'Cực Phẩm' },
              { id: 'rare', label: 'Hiếm' },
            ].map((rf) => (
              <button
                key={rf.id}
                onClick={() => setRarityFilter(rf.id)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer whitespace-nowrap ${
                  rarityFilter === rf.id
                    ? 'bg-amber-500 text-slate-950'
                    : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {rf.label}
              </button>
            ))}
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 min-h-0 overflow-y-auto relative z-0 p-3.5 sm:p-6">
          {loading ? (
            <div className="py-20 flex flex-col items-center justify-center text-slate-400 gap-3">
              <ArrowsClockwise className="w-8 h-8 text-amber-400 animate-spin" />
              <p className="text-sm">Đang mở kho báu Cát Duyên Các...</p>
            </div>
          ) : activeTab === 'frames' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {frames.filter((f) => rarityFilter === 'all' || f.rarity === rarityFilter).map((frame) => {
                const isOwned = unlockedFrames.includes(frame.id) || Number(frame.price_stones) === 0;
                const isCurrent = currentUser?.avatar_frame_id === frame.id;
                return (
                  <div
                    key={frame.id}
                    onClick={() => setPreviewFrameUrl(frame.image_url)}
                    className={`rounded-2xl p-4 bg-slate-950/70 border transition-all cursor-pointer flex flex-col justify-between ${
                      isCurrent ? 'border-emerald-500 shadow-lg shadow-emerald-950/40' : 'border-slate-800 hover:border-amber-400/60'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      {getRarityBadge(frame.rarity)}
                      {isCurrent && <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold">Đang đeo</span>}
                    </div>
                    <div className="flex items-center justify-center my-3 py-2">
                      <AvatarFrame
                        src={getImageUrl(currentUser?.avatar_url)}
                        frameUrl={getImageUrl(frame.image_url)}
                        alt={frame.name}
                        size="lg"
                      />
                    </div>
                    <div className="text-center mb-3">
                      <h3 className="font-bold text-slate-100 text-sm">{frame.name}</h3>
                      <p className="text-xs text-slate-400 mt-0.5 line-clamp-1">{frame.description}</p>
                    </div>
                    <div className="pt-2.5 border-t border-slate-800 flex items-center justify-between">
                      <span className="text-xs font-bold text-amber-300 font-mono">
                        {Number(frame.price_stones) === 0 ? 'Miễn phí' : `${frame.price_stones} LT`}
                      </span>
                      {isCurrent ? (
                        <button
                          onClick={(e) => { e.stopPropagation(); handleEquipFrame(null, null); }}
                          className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
                        >
                          Tháo khung
                        </button>
                      ) : isOwned ? (
                        <button
                          onClick={(e) => { e.stopPropagation(); handleEquipFrame(frame.id, frame.image_url); }}
                          className="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-amber-500 hover:bg-amber-400 text-slate-950 cursor-pointer"
                        >
                          Trang bị
                        </button>
                      ) : (
                        <button
                          disabled={buyingId === `frame_${frame.id}`}
                          onClick={(e) => { e.stopPropagation(); handleBuy('frame', frame.id, frame.price_stones, frame.name); }}
                          className="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-gradient-to-r from-amber-600 to-yellow-600 hover:from-amber-500 hover:to-yellow-500 text-slate-950 cursor-pointer"
                        >
                          {buyingId === `frame_${frame.id}` ? 'Đang mua...' : 'Mua ngay'}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            /* TAB 2: GLOWING TITLE BADGES */
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {titles.filter((t) => rarityFilter === 'all' || t.rarity === rarityFilter).map((t) => {
                const isOwned = unlockedTitles.includes(t.id) || Number(t.price_stones) === 0;
                const isCurrent = currentUser?.active_title_id === t.id || currentUser?.active_title_name === t.name;
                return (
                  <div
                    key={t.id}
                    onClick={() => setPreviewTitle({ name: t.name, icon: t.icon, color_class: t.color_class })}
                    className={`rounded-2xl p-4 bg-slate-950/80 border transition-all cursor-pointer flex flex-col justify-between ${
                      isCurrent ? 'border-emerald-500 shadow-lg' : 'border-slate-800 hover:border-purple-400/60'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-3">
                      {getRarityBadge(t.rarity)}
                      {isCurrent && <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold">Đang đeo</span>}
                    </div>

                    <div className="my-4 py-4 px-3 rounded-xl bg-slate-900/90 border border-slate-800 flex items-center justify-center">
                      <span className={`text-xs px-3.5 py-1 rounded-full border font-extrabold inline-flex items-center gap-1.5 ${t.color_class}`}>
                        <span>{t.icon}</span>
                        <span>{t.name}</span>
                      </span>
                    </div>

                    <p className="text-xs text-slate-400 text-center mb-3 line-clamp-2">{t.description}</p>

                    <div className="pt-2.5 border-t border-slate-800 flex items-center justify-between">
                      <span className="text-xs font-bold text-amber-300 font-mono">
                        {Number(t.price_stones) === 0 ? 'Miễn phí' : `${t.price_stones} LT`}
                      </span>

                      {isCurrent ? (
                        <button
                          onClick={(e) => { e.stopPropagation(); handleEquipTitle(null); }}
                          className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
                        >
                          Tháo
                        </button>
                      ) : isOwned ? (
                        <button
                          disabled={equippingId === `title_${t.id}`}
                          onClick={(e) => { e.stopPropagation(); handleEquipTitle(t); }}
                          className="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-purple-500 hover:bg-purple-400 text-white cursor-pointer"
                        >
                          Đeo danh hiệu
                        </button>
                      ) : (
                        <button
                          disabled={buyingId === `title_${t.id}`}
                          onClick={(e) => { e.stopPropagation(); handleBuy('title', t.id, t.price_stones, t.name); }}
                          className="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-gradient-to-r from-amber-600 to-yellow-600 hover:from-amber-500 hover:to-yellow-500 text-slate-950 cursor-pointer"
                        >
                          {buyingId === `title_${t.id}` ? '...' : 'Mua ngay'}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="relative z-20 px-4 sm:px-6 pt-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:py-3 border-t border-slate-800 bg-slate-950/80 flex items-center justify-between gap-3 text-xs text-slate-400 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="truncate sm:whitespace-normal">Làm Nhiệm Vụ Ngày & Đọc Truyện để nhận Linh Thạch miễn phí!</span>
          </div>
          <button
            type="button"
            data-testid="close-shop-btn"
            onClick={(e) => {
              e.stopPropagation();
              onClose?.();
            }}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold cursor-pointer whitespace-nowrap shrink-0"
          >
            Đóng Tiệm
          </button>
        </div>
      </div>
    </div>
  );
}

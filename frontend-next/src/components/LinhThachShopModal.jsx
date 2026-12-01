'use client';
import React, { useState, useEffect } from 'react';
import { X, Sparkles, Gem, Check, ShieldCheck, ShoppingBag, Award, Flame, AlertCircle, RefreshCw, Crown, Ticket } from 'lucide-react';
import AvatarFrame from './AvatarFrame';
import api, { getImageUrl } from '../api';

export default function LinhThachShopModal({
  isOpen,
  onClose,
  currentUser,
  onUpdateUser,
  onOpenCheckin,
  onOpenLuckyWheel,
}) {
  const [activeTab, setActiveTab] = useState('frames'); // 'frames' | 'avatars' | 'titles' | 'vouchers'
  const [loading, setLoading] = useState(false);
  const [buyingId, setBuyingId] = useState(null);
  const [equippingId, setEquippingId] = useState(null);
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);

  const [frames, setFrames] = useState([]);
  const [avatars, setAvatars] = useState([]);
  const [titles, setTitles] = useState([]);
  const [shopVouchers, setShopVouchers] = useState([]);
  const [myVouchers, setMyVouchers] = useState([]);

  const [unlockedFrames, setUnlockedFrames] = useState([]);
  const [unlockedAvatars, setUnlockedAvatars] = useState([]);
  const [unlockedTitles, setUnlockedTitles] = useState([]);
  const [spiritStones, setSpiritStones] = useState(currentUser?.spirit_stones || 0);

  // Live preview state
  const [previewAvatarUrl, setPreviewAvatarUrl] = useState(currentUser?.avatar_url || '');
  const [previewFrameUrl, setPreviewFrameUrl] = useState(currentUser?.avatar_frame_url || null);
  const [previewTitle, setPreviewTitle] = useState(
    currentUser?.active_title_name
      ? {
          name: currentUser.active_title_name,
          icon: currentUser.active_title_icon || '👑',
          color_class: currentUser.active_title_color || 'bg-amber-950 text-amber-300 border-amber-500/40',
        }
      : null
  );

  useEffect(() => {
    if (isOpen) {
      fetchShopData();
      setPreviewAvatarUrl(currentUser?.avatar_url || '');
      setPreviewFrameUrl(currentUser?.avatar_frame_url || null);
      setPreviewTitle(
        currentUser?.active_title_name
          ? {
              name: currentUser.active_title_name,
              icon: currentUser.active_title_icon || '👑',
              color_class: currentUser.active_title_color || 'bg-amber-950 text-amber-300 border-amber-500/40',
            }
          : null
      );
      setSpiritStones(currentUser?.spirit_stones || 0);
      setMessage(null);
      setError(null);
    }
  }, [isOpen, currentUser]);

  const fetchShopData = async () => {
    setLoading(true);
    try {
      const res = await api.get('/shop/items');
      const data = res.data;
      setFrames(data.frames || []);
      setAvatars(data.avatars || []);
      setTitles(data.titles || []);
      setShopVouchers(data.shop_vouchers || []);
      setMyVouchers(data.my_vouchers || []);
      setUnlockedFrames(data.unlocked_frame_ids || []);
      setUnlockedAvatars(data.unlocked_avatar_ids || []);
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

  const handleBuy = async (itemType, itemId, price, itemName) => {
    if (spiritStones < price) {
      setError(`Linh Thạch không đủ! Cần ${price} 💎 mà bạn chỉ có ${spiritStones} 💎. Hãy báo danh & làm nhiệm vụ mỗi ngày để nhận thêm!`);
      return;
    }

    setBuyingId(`${itemType}_${itemId}`);
    setError(null);
    setMessage(null);

    try {
      const res = await api.post('/shop/buy', { item_type: itemType, item_id: itemId });
      const data = res.data;

      setMessage(`🎉 Chúc mừng bạn đã sở hữu thành công [${itemName}]!`);
      setSpiritStones(data.spirit_stones);

      if (itemType === 'frame') setUnlockedFrames((prev) => [...prev, itemId]);
      else if (itemType === 'avatar') setUnlockedAvatars((prev) => [...prev, itemId]);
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
      setMessage(frameId ? '✨ Đã trang bị khung viền thành công!' : 'Đã tháo khung viền!');
      setPreviewFrameUrl(frameUrl);
      if (onUpdateUser && res.data.user) onUpdateUser(res.data.user);
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    } finally {
      setEquippingId(null);
    }
  };

  const handleEquipAvatar = async (avatarId, avatarUrl) => {
    setEquippingId(`avatar_${avatarId}`);
    setError(null);
    setMessage(null);
    try {
      const res = await api.post('/user/equip-avatar', { avatar_id: avatarId });
      setMessage('✨ Đã đổi Avatar thành công!');
      setPreviewAvatarUrl(avatarUrl);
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

  const handleRedeemVoucher = async (sv) => {
    if (spiritStones < sv.price_stones) {
      setError(`Linh Thạch không đủ! Cần ${sv.price_stones} 💎 mà bạn chỉ có ${spiritStones} 💎.`);
      return;
    }
    setBuyingId(`voucher_${sv.id}`);
    setError(null);
    setMessage(null);
    try {
      const res = await api.post('/user/vouchers', { action: 'redeem', voucher_id: sv.id });
      setMessage(res.data.message);
      setSpiritStones(res.data.spirit_stones);
      setMyVouchers(res.data.my_vouchers || []);
      if (onUpdateUser && res.data.user) onUpdateUser(res.data.user);
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    } finally {
      setBuyingId(null);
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-5xl max-h-[92vh] flex flex-col bg-slate-900 border border-amber-500/30 rounded-3xl shadow-2xl overflow-hidden text-slate-100">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-gradient-to-r from-slate-950 via-slate-900 to-amber-950/40">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 shadow-lg shadow-amber-500/20">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold bg-gradient-to-r from-amber-200 via-yellow-300 to-amber-400 bg-clip-text text-transparent flex items-center gap-2">
                Cát Duyên Các · Tiệm Linh Thạch & Đổi Thưởng
                <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" />
              </h2>
              <p className="text-xs text-slate-400">
                Đổi Linh Thạch lấy Khung Viền, Avatar Anime, Danh Hiệu Phát Sáng & Voucher Mua/Mượn Truyện
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-950/80 border border-amber-500/40 shadow-inner">
              <Gem className="w-4 h-4 text-cyan-400 animate-bounce" />
              <span className="text-xs text-slate-400 hidden sm:inline">Số dư:</span>
              <span className="text-sm font-extrabold text-amber-300 font-mono">{spiritStones.toLocaleString('vi-VN')}</span>
              <span className="text-xs text-amber-400 font-semibold">💎</span>
            </div>

            {onOpenLuckyWheel && (
              <button
                onClick={onOpenLuckyWheel}
                className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-extrabold bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-500 hover:to-rose-500 text-white shadow-md transition-all cursor-pointer"
              >
                🎡 Vòng Quay Bảo Khố
              </button>
            )}

            {onOpenCheckin && (
              <button
                onClick={onOpenCheckin}
                className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-gradient-to-r from-amber-600 to-yellow-600 hover:from-amber-500 hover:to-yellow-500 text-slate-950 shadow-md transition-all cursor-pointer"
              >
                <Flame className="w-3.5 h-3.5" />
                Nhiệm Vụ Kiếm 💎
              </button>
            )}

            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Live Preview Strip */}
        <div className="px-6 py-3 bg-slate-950/60 border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="relative flex items-center justify-center p-1">
              <AvatarFrame
                src={getImageUrl(previewAvatarUrl)}
                frameUrl={getImageUrl(previewFrameUrl)}
                alt={currentUser?.name || 'Độc Giả'}
                size="lg"
              />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm font-bold text-slate-100">{currentUser?.name || 'Độc Giả'}</span>
                {previewTitle && (
                  <span className={`text-[10px] px-2.5 py-0.5 rounded-full border font-bold inline-flex items-center gap-1 ${previewTitle.color_class}`}>
                    <span>{previewTitle.icon}</span>
                    <span>{previewTitle.name}</span>
                  </span>
                )}
                <span className="text-[10px] px-2 py-0.5 rounded bg-indigo-950/80 text-indigo-300 border border-indigo-500/30 font-medium">
                  Xem Trước Trực Tiếp
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Bấm vào bất kỳ Khung Viền, Avatar hoặc Danh Hiệu nào bên dưới để ướm thử ngay!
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
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{error}</span>
            </div>
            <button onClick={() => setError(null)} className="text-xs text-rose-400 hover:underline cursor-pointer">Đóng</button>
          </div>
        )}

        {/* 4 Tabs */}
        <div className="flex border-b border-slate-800 px-6 bg-slate-900/50 mt-1 overflow-x-auto no-scrollbar">
          <button
            onClick={() => setActiveTab('frames')}
            className={`py-3 px-4 text-xs sm:text-sm font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === 'frames' ? 'border-amber-400 text-amber-300 bg-amber-500/10' : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Sparkles className="w-4 h-4" /> Khung Viền ({frames.length})
          </button>
          <button
            onClick={() => setActiveTab('avatars')}
            className={`py-3 px-4 text-xs sm:text-sm font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === 'avatars' ? 'border-amber-400 text-amber-300 bg-amber-500/10' : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Award className="w-4 h-4" /> Avatar Anime ({avatars.length})
          </button>
          <button
            onClick={() => setActiveTab('titles')}
            className={`py-3 px-4 text-xs sm:text-sm font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === 'titles' ? 'border-purple-400 text-purple-300 bg-purple-500/10' : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Crown className="w-4 h-4 text-purple-400" /> Danh Hiệu Phát Sáng ({titles.length})
          </button>
          <button
            onClick={() => setActiveTab('vouchers')}
            className={`py-3 px-4 text-xs sm:text-sm font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === 'vouchers' ? 'border-emerald-400 text-emerald-300 bg-emerald-500/10' : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Ticket className="w-4 h-4 text-emerald-400" /> Đổi Voucher & Lệnh Bài ({shopVouchers.length})
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {loading ? (
            <div className="py-20 flex flex-col items-center justify-center text-slate-400 gap-3">
              <RefreshCw className="w-8 h-8 text-amber-400 animate-spin" />
              <p className="text-sm">Đang mở kho báu Cát Duyên Các...</p>
            </div>
          ) : activeTab === 'frames' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {frames.map((frame) => {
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
                      {isCurrent && <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold">✓ Đang đeo</span>}
                    </div>
                    <div className="flex items-center justify-center my-3 py-2">
                      <AvatarFrame
                        src={getImageUrl(previewAvatarUrl || currentUser?.avatar_url)}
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
                        {Number(frame.price_stones) === 0 ? 'Miễn phí' : `${frame.price_stones} 💎`}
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
          ) : activeTab === 'avatars' ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5">
              {avatars.map((avt) => {
                const isOwned = unlockedAvatars.includes(avt.id) || Number(avt.price_stones) === 0;
                const isCurrent = currentUser?.avatar_url && getImageUrl(currentUser.avatar_url) === getImageUrl(avt.image_url);
                return (
                  <div
                    key={avt.id}
                    onClick={() => setPreviewAvatarUrl(avt.image_url)}
                    className={`rounded-2xl p-3 bg-slate-950/70 border transition-all cursor-pointer flex flex-col justify-between ${
                      isCurrent ? 'border-emerald-500' : 'border-slate-800 hover:border-amber-400/60'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      {getRarityBadge(avt.rarity)}
                      {isCurrent && <span className="text-[10px] text-emerald-400 font-bold">✓ Dùng</span>}
                    </div>
                    <div className="flex items-center justify-center my-2">
                      <img
                        src={getImageUrl(avt.image_url)}
                        alt={avt.name}
                        className="w-16 h-16 rounded-full object-cover border-2 border-slate-700"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = 'https://api.dicebear.com/7.x/bottts/svg?seed=' + avt.id;
                        }}
                      />
                    </div>
                    <div className="text-center mb-2">
                      <h4 className="font-bold text-slate-100 text-xs truncate">{avt.name}</h4>
                      <p className="text-[10px] text-slate-400 truncate">{avt.description}</p>
                    </div>
                    <div className="pt-2 border-t border-slate-800 flex flex-col gap-1.5">
                      <div className="text-center text-[11px] font-bold text-amber-300 font-mono">
                        {Number(avt.price_stones) === 0 ? 'Khởi đầu' : `${avt.price_stones} 💎`}
                      </div>
                      {isCurrent ? (
                        <span className="w-full py-1 text-center rounded-md text-[11px] font-semibold bg-emerald-950/60 text-emerald-300">
                          ✓ Đang dùng
                        </span>
                      ) : isOwned ? (
                        <button
                          onClick={(e) => { e.stopPropagation(); handleEquipAvatar(avt.id, avt.image_url); }}
                          className="w-full py-1 rounded-md text-[11px] font-bold bg-amber-500 hover:bg-amber-400 text-slate-950 cursor-pointer"
                        >
                          Trang bị
                        </button>
                      ) : (
                        <button
                          disabled={buyingId === `avatar_${avt.id}`}
                          onClick={(e) => { e.stopPropagation(); handleBuy('avatar', avt.id, avt.price_stones, avt.name); }}
                          className="w-full py-1 rounded-md text-[11px] font-bold bg-gradient-to-r from-amber-600 to-yellow-600 text-slate-950 cursor-pointer"
                        >
                          Mua ngay
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : activeTab === 'titles' ? (
            /* TAB 3: GLOWING TITLE BADGES */
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {titles.map((t) => {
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
                      {isCurrent && <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold">✓ Đang đeo</span>}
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
                        {Number(t.price_stones) === 0 ? 'Miễn phí' : `${t.price_stones} 💎`}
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
          ) : (
            /* TAB 4: REDEEM VOUCHERS & BORROW EXTENSION TOKENS */
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {shopVouchers.map((sv) => (
                  <div
                    key={sv.id}
                    className="p-4 rounded-2xl bg-gradient-to-r from-slate-950 via-[#131B2E] to-emerald-950/30 border border-emerald-500/30 flex items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-bold">
                          {sv.voucher_type === 'extend_borrow' ? 'LỆNH BÀI MƯỢN SÁCH' : 'VOUCHER MUA TRUYỆN'}
                        </span>
                      </div>
                      <h4 className="font-extrabold text-sm text-white">{sv.name}</h4>
                      <p className="text-xs text-slate-400">{sv.description}</p>
                    </div>

                    <div className="text-right shrink-0 space-y-2">
                      <div className="font-black text-amber-300 text-sm font-mono">{sv.price_stones} 💎</div>
                      <button
                        disabled={buyingId === `voucher_${sv.id}`}
                        onClick={() => handleRedeemVoucher(sv)}
                        className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-extrabold text-xs shadow-md cursor-pointer active:scale-95"
                      >
                        {buyingId === `voucher_${sv.id}` ? 'Đang đổi...' : 'Đổi Ngay'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* User's Owned Vouchers Wallet */}
              <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                  <Ticket className="w-4 h-4 text-amber-400" /> Túi Voucher & Lệnh Bài Đã Đổi ({myVouchers.length})
                </h4>
                {myVouchers.length === 0 ? (
                  <p className="text-xs text-slate-500">Bạn chưa đổi Voucher nào. Hãy dùng Linh Thạch đổi ưu đãi phía trên!</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {myVouchers.map((uv) => (
                      <div
                        key={uv.id}
                        className={`p-3 rounded-xl border flex items-center justify-between text-xs ${
                          uv.is_used ? 'bg-slate-900/40 border-slate-800 opacity-50' : 'bg-[#131B2E] border-amber-500/40'
                        }`}
                      >
                        <div>
                          <div className="font-bold text-slate-100">{uv.name}</div>
                          <div className="font-mono text-[11px] text-amber-300 mt-0.5">Mã: {uv.code}</div>
                        </div>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          uv.is_used ? 'bg-slate-800 text-slate-400' : 'bg-emerald-500/20 text-emerald-300'
                        }`}>
                          {uv.is_used ? 'Đã dùng' : 'Chưa dùng'}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-slate-800 bg-slate-950/80 flex items-center justify-between text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Cày Nhiệm Vụ Ngày, Đọc Chương Mới & Bình Luận để nhận Linh Thạch miễn phí mỗi ngày!</span>
          </div>
          <button onClick={onClose} className="px-4 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer">
            Đóng Tiệm
          </button>
        </div>
      </div>
    </div>
  );
}

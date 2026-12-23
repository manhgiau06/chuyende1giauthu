'use client';
import React, { useState, useEffect } from 'react';
import { X, Sparkles, Check, ShoppingBag, Crown, RefreshCw } from 'lucide-react';
import api, { getImageUrl } from '../api';
import AvatarFrame from './AvatarFrame';

const RARITY_FILTERS = [
  { id: 'all', label: 'Tất cả' },
  { id: 'mythic', label: 'Thần Thoại' },
  { id: 'legendary', label: 'Huyền Thoại' },
  { id: 'epic', label: 'Cực Phẩm' },
  { id: 'rare', label: 'Hiếm' },
];

function getRarityPill(rarity) {
  switch (rarity) {
    case 'mythic':
      return <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40">Thần Thoại</span>;
    case 'legendary':
      return <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-purple-500/20 text-purple-300 border border-purple-500/40">Huyền Thoại</span>;
    case 'epic':
      return <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/40">Cực Phẩm</span>;
    case 'rare':
      return <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-sky-500/20 text-sky-300 border border-sky-500/40">Hiếm</span>;
    default:
      return <span className="text-[10px] px-2 py-0.5 rounded-full font-medium bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">Phổ Thông</span>;
  }
}

export default function AvatarFrameModal({ isOpen, onClose, user, onUpdateUser, onOpenShop }) {
  const [tab, setTab] = useState('frames'); // 'frames' | 'titles'
  const [rarityFilter, setRarityFilter] = useState('all');
  const [ownedFrames, setOwnedFrames] = useState([]);
  const [ownedTitles, setOwnedTitles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);

  const isStaff = Boolean(user && ['admin', 'librarian'].includes(user.role));

  useEffect(() => {
    if (isOpen && user) {
      fetchOwnedWardrobe();
      setMessage(null);
    }
  }, [isOpen, user]);

  const fetchOwnedWardrobe = async () => {
    try {
      setLoading(true);
      const res = await api.get('/shop/items');
      const allFrames = res.data.frames || [];
      const allTitles = res.data.titles || [];
      const unlockedF = res.data.unlocked_frame_ids || [];
      const unlockedT = res.data.unlocked_title_ids || [];

      if (isStaff || res.data.is_staff_unlocked_all) {
        setOwnedFrames(allFrames);
        setOwnedTitles(allTitles);
      } else {
        setOwnedFrames(allFrames.filter((f) => unlockedF.includes(f.id) || Number(f.price_stones) === 0));
        setOwnedTitles(allTitles.filter((t) => unlockedT.includes(t.id) || Number(t.price_stones) === 0));
      }
    } catch (err) {
      console.error('Error fetching wardrobe:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleEquipFrame = async (frameId) => {
    try {
      setSaving(true);
      const res = await api.post('/auth/avatar-frame', { frame_id: frameId });
      if (res.data.user && onUpdateUser) onUpdateUser(res.data.user);
      setMessage({ type: 'success', text: res.data.message || 'Đã cập nhật khung viền!' });
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Không thể đổi khung viền.' });
    } finally {
      setSaving(false);
    }
  };

  const handleEquipTitle = async (titleId) => {
    try {
      setSaving(true);
      const res = await api.post('/user/equip-title', { title_id: titleId });
      if (res.data.user && onUpdateUser) onUpdateUser(res.data.user);
      setMessage({ type: 'success', text: res.data.message || 'Đã cập nhật Danh Hiệu!' });
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Không thể đổi Danh Hiệu.' });
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  const filteredFrames = rarityFilter === 'all' ? ownedFrames : ownedFrames.filter((f) => f.rarity === rarityFilter);
  const filteredTitles = rarityFilter === 'all' ? ownedTitles : ownedTitles.filter((t) => t.rarity === rarityFilter);

  return (
    <div onClick={(e) => { if (e.target === e.currentTarget) onClose?.(); }} className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="w-full max-w-4xl max-h-[90vh] bg-[#0F172A] border border-amber-500/30 rounded-3xl shadow-2xl overflow-hidden flex flex-col text-slate-100">
        {/* Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-950/60 border-b border-slate-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <AvatarFrame
              src={getImageUrl(user?.avatar_url)}
              frameUrl={getImageUrl(user?.avatar_frame_url)}
              alt={user?.name}
              size="md"
            />
            <div className="min-w-0">
              <h3 className="font-bold text-white text-base flex items-center gap-2 flex-wrap">
                {isStaff ? 'Tủ Đồ Đặc Quyền (Mở Khóa 100%)' : 'Tủ Đồ Bảo Vật Đã Sở Hữu'}
                <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
              </h3>
              <p className="text-xs text-slate-400">
                {isStaff
                  ? `Tài khoản ${user.role === 'admin' ? 'Quản trị viên' : 'Thủ thư'} được sử dụng miễn phí toàn bộ Khung Viền & Danh Hiệu`
                  : 'Thay nhanh các Khung Viền & Danh Hiệu Phát Sáng bạn đã mở khóa'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {!isStaff && onOpenShop && (
              <button
                onClick={() => {
                  onClose();
                  onOpenShop();
                }}
                className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-600 to-yellow-600 hover:from-amber-500 hover:to-yellow-500 text-slate-950 text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
              >
                <ShoppingBag className="w-3.5 h-3.5" /> Mua Thêm Ở Shop
              </button>
            )}
            <button onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {message && (
          <div
            className={`mx-6 mt-3 px-4 py-2 rounded-xl text-xs font-semibold border ${
              message.type === 'success'
                ? 'bg-emerald-950/70 border-emerald-500/40 text-emerald-300'
                : 'bg-rose-950/70 border-rose-500/40 text-rose-300'
            }`}
          >
            {message.text}
          </div>
        )}

        {/* Subtabs + Rarity Filters */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 px-6 bg-[#131B2E]">
          <div className="flex">
            <button
              onClick={() => { setTab('frames'); setRarityFilter('all'); }}
              className={`py-3 px-4 text-xs font-bold border-b-2 flex items-center gap-1.5 cursor-pointer ${
                tab === 'frames' ? 'border-amber-400 text-amber-300' : 'border-transparent text-slate-400 hover:text-white'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" /> Khung Viền ({ownedFrames.length})
            </button>
            <button
              onClick={() => { setTab('titles'); setRarityFilter('all'); }}
              className={`py-3 px-4 text-xs font-bold border-b-2 flex items-center gap-1.5 cursor-pointer ${
                tab === 'titles' ? 'border-purple-400 text-purple-300' : 'border-transparent text-slate-400 hover:text-white'
              }`}
            >
              <Crown className="w-3.5 h-3.5" /> Danh Hiệu Phát Sáng ({ownedTitles.length})
            </button>
          </div>
          <div className="flex items-center gap-1 py-2 overflow-x-auto no-scrollbar">
            {RARITY_FILTERS.map((rf) => (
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

        {/* Content */}
        <div className="p-6 overflow-y-auto flex-1">
          {loading ? (
            <div className="py-12 flex flex-col items-center justify-center text-slate-400 gap-2">
              <RefreshCw className="w-6 h-6 text-amber-400 animate-spin" />
              <span className="text-xs">Đang mở tủ đồ...</span>
            </div>
          ) : tab === 'frames' ? (
            <div className="space-y-4">
              {user?.avatar_frame_id && (
                <div className="flex justify-end">
                  <button
                    disabled={saving}
                    onClick={() => handleEquipFrame(null)}
                    className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 border border-slate-700 cursor-pointer"
                  >
                    Tháo khung viền hiện tại
                  </button>
                </div>
              )}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
                {filteredFrames.map((f) => {
                  const isCurrent = user?.avatar_frame_id === f.id;
                  return (
                    <div
                      key={f.id}
                      className={`p-3.5 rounded-2xl bg-[#131B2E] border flex flex-col items-center text-center gap-2 ${
                        isCurrent ? 'border-emerald-500 shadow-lg shadow-emerald-950/40' : 'border-slate-700/80 hover:border-amber-400/50 transition-colors'
                      }`}
                    >
                      <div className="w-full flex items-center justify-between">
                        {getRarityPill(f.rarity)}
                        {isCurrent && <span className="text-[10px] text-emerald-400 font-bold">✓</span>}
                      </div>
                      <div className="my-2">
                        <AvatarFrame
                          src={getImageUrl(user?.avatar_url)}
                          frameUrl={getImageUrl(f.image_url)}
                          alt={f.name}
                          size="lg"
                        />
                      </div>
                      <div className="font-bold text-xs text-white line-clamp-1">{f.name}</div>
                      {f.description && <p className="text-[10px] text-slate-400 line-clamp-1">{f.description}</p>}
                      {isCurrent ? (
                        <span className="px-3 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 text-[11px] font-bold flex items-center gap-1 mt-auto">
                          <Check className="w-3 h-3" /> Đang đeo
                        </span>
                      ) : (
                        <button
                          disabled={saving}
                          onClick={() => handleEquipFrame(f.id)}
                          className="px-3.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-[11px] font-bold cursor-pointer mt-auto"
                        >
                          Đeo khung
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {user?.active_title_id && (
                <div className="flex justify-end">
                  <button
                    disabled={saving}
                    onClick={() => handleEquipTitle(null)}
                    className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 border border-slate-700 cursor-pointer"
                  >
                    Tháo danh hiệu hiện tại
                  </button>
                </div>
              )}
              {filteredTitles.length === 0 ? (
                <div className="text-center py-10 text-slate-400 text-xs">
                  Không có Danh Hiệu nào thuộc nhóm này.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {filteredTitles.map((t) => {
                    const isCurrent = user?.active_title_id === t.id;
                    return (
                      <div
                        key={t.id}
                        className={`p-4 rounded-2xl bg-[#131B2E] border flex items-center justify-between gap-3 ${
                          isCurrent ? 'border-emerald-500 shadow-lg shadow-emerald-950/30' : 'border-slate-700/80 hover:border-purple-400/50 transition-colors'
                        }`}
                      >
                        <div className="space-y-1.5 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span
                              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-xs font-extrabold ${
                                t.color_class || 'bg-amber-950 text-amber-300 border-amber-500/40'
                              }`}
                            >
                              <span>{t.icon || '👑'}</span>
                              <span className="truncate">{t.name}</span>
                            </span>
                            {getRarityPill(t.rarity)}
                          </div>
                          {t.description && <p className="text-[11px] text-slate-400 line-clamp-1">{t.description}</p>}
                        </div>
                        {isCurrent ? (
                          <span className="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 text-[11px] font-bold shrink-0 flex items-center gap-1">
                            <Check className="w-3 h-3" /> Đang đeo
                          </span>
                        ) : (
                          <button
                            disabled={saving}
                            onClick={() => handleEquipTitle(t.id)}
                            className="px-3 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-[11px] font-bold shrink-0 cursor-pointer"
                          >
                            Đeo ngay
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

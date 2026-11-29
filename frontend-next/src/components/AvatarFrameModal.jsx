'use client';
import React, { useState, useEffect } from 'react';
import { X, Sparkles, Check, ShoppingBag, Award, RefreshCw } from 'lucide-react';
import api, { getImageUrl } from '../api';
import AvatarFrame from './AvatarFrame';

export default function AvatarFrameModal({ isOpen, onClose, user, onUpdateUser, onOpenShop }) {
  const [tab, setTab] = useState('frames'); // 'frames' | 'avatars'
  const [ownedFrames, setOwnedFrames] = useState([]);
  const [ownedAvatars, setOwnedAvatars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);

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
      const allAvatars = res.data.avatars || [];
      const unlockedF = res.data.unlocked_frame_ids || [];
      const unlockedA = res.data.unlocked_avatar_ids || [];

      setOwnedFrames(allFrames.filter((f) => unlockedF.includes(f.id) || Number(f.price_stones) === 0));
      setOwnedAvatars(allAvatars.filter((a) => unlockedA.includes(a.id) || Number(a.price_stones) === 0));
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

  const handleEquipAvatar = async (avatarId) => {
    try {
      setSaving(true);
      const res = await api.post('/user/equip-avatar', { avatar_id: avatarId });
      if (res.data.user && onUpdateUser) onUpdateUser(res.data.user);
      setMessage({ type: 'success', text: res.data.message || 'Đã trang bị Avatar!' });
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Không thể đổi Avatar.' });
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="w-full max-w-2xl max-h-[88vh] bg-[#0F172A] border border-amber-500/30 rounded-3xl shadow-2xl overflow-hidden flex flex-col text-slate-100">
        {/* Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-950/60 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <AvatarFrame
              src={getImageUrl(user?.avatar_url)}
              frameUrl={getImageUrl(user?.avatar_frame_url)}
              alt={user?.name}
              size="md"
            />
            <div>
              <h3 className="font-bold text-white text-base flex items-center gap-2">
                Tủ Đồ Bảo Vật Đã Sở Hữu <Sparkles className="w-4 h-4 text-amber-400" />
              </h3>
              <p className="text-xs text-slate-400">
                Thay nhanh các Khung Viền & Avatar bạn đã mở khóa
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {onOpenShop && (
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
          <div className={`mx-6 mt-3 px-4 py-2 rounded-xl text-xs font-semibold border ${
            message.type === 'success'
              ? 'bg-emerald-950/70 border-emerald-500/40 text-emerald-300'
              : 'bg-rose-950/70 border-rose-500/40 text-rose-300'
          }`}>
            {message.text}
          </div>
        )}

        {/* Subtabs */}
        <div className="flex border-b border-slate-800 px-6 bg-[#131B2E]">
          <button
            onClick={() => setTab('frames')}
            className={`py-3 px-4 text-xs font-bold border-b-2 flex items-center gap-1.5 cursor-pointer ${
              tab === 'frames' ? 'border-amber-400 text-amber-300' : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" /> Khung Đã Mở Khóa ({ownedFrames.length})
          </button>
          <button
            onClick={() => setTab('avatars')}
            className={`py-3 px-4 text-xs font-bold border-b-2 flex items-center gap-1.5 cursor-pointer ${
              tab === 'avatars' ? 'border-amber-400 text-amber-300' : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <Award className="w-3.5 h-3.5" /> Avatar Đã Mở Khóa ({ownedAvatars.length})
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto flex-1">
          {loading ? (
            <div className="py-12 flex flex-col items-center justify-center text-slate-400 gap-2">
              <RefreshCw className="w-6 h-6 text-amber-400 animate-spin" />
              <span className="text-xs">Đang mở tủ đồ cá nhân...</span>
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
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
                {ownedFrames.map((f) => {
                  const isCurrent = user?.avatar_frame_id === f.id;
                  return (
                    <div
                      key={f.id}
                      className={`p-3.5 rounded-2xl bg-[#131B2E] border flex flex-col items-center text-center gap-2 ${
                        isCurrent ? 'border-emerald-500 shadow-lg shadow-emerald-950/40' : 'border-slate-700/80'
                      }`}
                    >
                      <AvatarFrame
                        src={getImageUrl(user?.avatar_url)}
                        frameUrl={getImageUrl(f.image_url)}
                        alt={f.name}
                        size="lg"
                      />
                      <div className="font-bold text-xs text-white line-clamp-1">{f.name}</div>
                      {isCurrent ? (
                        <span className="px-3 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 text-[11px] font-bold flex items-center gap-1">
                          <Check className="w-3 h-3" /> Đang đeo
                        </span>
                      ) : (
                        <button
                          disabled={saving}
                          onClick={() => handleEquipFrame(f.id)}
                          className="px-3.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-[11px] font-bold cursor-pointer"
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
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
              {ownedAvatars.map((avt) => {
                const isCurrent = user?.avatar_url && getImageUrl(user.avatar_url) === getImageUrl(avt.image_url);
                return (
                  <div
                    key={avt.id}
                    className={`p-3 rounded-2xl bg-[#131B2E] border flex flex-col items-center text-center gap-2 ${
                      isCurrent ? 'border-emerald-500' : 'border-slate-700/80'
                    }`}
                  >
                    <img
                      src={getImageUrl(avt.image_url)}
                      alt={avt.name}
                      className="w-16 h-16 rounded-full object-cover border-2 border-slate-700"
                    />
                    <div className="font-bold text-xs text-white line-clamp-1">{avt.name}</div>
                    {isCurrent ? (
                      <span className="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 text-[11px] font-bold">
                        ✓ Đang dùng
                      </span>
                    ) : (
                      <button
                        disabled={saving}
                        onClick={() => handleEquipAvatar(avt.id)}
                        className="px-3 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-[11px] font-bold cursor-pointer"
                      >
                        Trang bị
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

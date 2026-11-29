'use client';
import React, { useState, useEffect } from 'react';
import { X, User, Phone, MapPin, CheckCircle, Sparkles, Gem, Shield, ShoppingBag } from 'lucide-react';
import api, { getImageUrl } from '../api';
import AvatarFrame from './AvatarFrame';
import { calculateLevelProgress } from '../utils/gamification';

export default function UserProfileModal({
  isOpen,
  onClose,
  user,
  onUpdateSuccess,
  onOpenAvatarFrames,
  onOpenShop
}) {
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [address, setAddress] = useState(user?.address || '');
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (user && isOpen) {
      setName(user.name || '');
      setPhone(user.phone || '');
      setAddress(user.address || '');
      setError('');
      setMsg('');
    }
  }, [user, isOpen]);

  if (!isOpen || !user) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMsg('');
    setError('');

    try {
      const res = await api.post('/auth/profile', {
        name,
        phone,
        address
      });

      setMsg('Cập nhật hồ sơ cá nhân thành công!');
      if (onUpdateSuccess) {
        onUpdateSuccess(res.data.user);
      }
      setTimeout(() => {
        setMsg('');
        onClose();
      }, 1200);
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.error || 'Có lỗi xảy ra khi cập nhật hồ sơ!');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="glass-panel w-full max-w-md p-6 relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-white">
          <X className="w-6 h-6" />
        </button>

        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold text-white">Hồ Sơ Tu Sĩ</h2>
          <p className="text-xs text-slate-400">Thông tin cá nhân & Quản lý bảo vật</p>
        </div>

        {msg && (
          <div className="mb-4 p-3 bg-teal-500/20 border border-teal-500/30 text-teal-300 text-sm font-semibold rounded-xl flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-teal-400" /> {msg}
          </div>
        )}

        {error && (
          <div className="mb-4 p-3 bg-red-500/20 border border-red-500/30 text-red-300 text-sm rounded-xl">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Avatar Preview with Frame (Strict Policy: No arbitrary uploads) */}
          <div className="flex flex-col items-center justify-center gap-2.5">
            <div className="relative p-2 flex items-center justify-center">
              <AvatarFrame
                src={getImageUrl(user?.avatar_url)}
                frameUrl={getImageUrl(user?.avatar_frame_url)}
                size="xl"
                alt={name || 'Avatar'}
              />
            </div>

            {/* Quy định: Không cho tự ý đổi avatar từ máy tính */}
            <div className="flex items-center gap-1.5 text-[11px] text-amber-400/90 bg-amber-950/40 px-3 py-1 rounded-full border border-amber-500/30">
              <Shield className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>Quy chế: Không tự ý tải ảnh lạ · Chỉ dùng Avatar từ Shop</span>
            </div>

            {/* Quick Access to Shop / Frame buttons */}
            <div className="flex items-center gap-2 mt-1">
              {onOpenShop && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenShop();
                  }}
                  className="px-3 py-1.5 bg-gradient-to-r from-amber-600 to-yellow-600 hover:from-amber-500 hover:to-yellow-500 text-slate-950 rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-md transition-transform active:scale-95 cursor-pointer"
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  Tiệm Linh Thạch (Đổi Avatar & Khung)
                </button>
              )}

              {onOpenAvatarFrames && !onOpenShop && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenAvatarFrames();
                  }}
                  className="px-2.5 py-1 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 rounded-lg text-[11px] font-bold flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <Sparkles className="w-3 h-3 text-amber-400" />
                  Đổi Khung Avatar
                </button>
              )}
            </div>

            {/* Cultivation & Leveling Card */}
            {(() => {
              const prog = calculateLevelProgress(user?.exp || 0, user?.level || 1);
              return (
                <div className="w-full p-3 bg-slate-900/90 rounded-xl border border-slate-700/80 space-y-1.5 mt-1">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5">
                      <span>{prog.icon}</span>
                      <span className="font-bold text-white">Cấp {user?.level || 1}:</span>
                      <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded-full border ${prog.badgeClass}`}>
                        {prog.title}
                      </span>
                    </div>
                    <span className="text-[11px] font-mono text-amber-400 font-bold flex items-center gap-1">
                      <Gem className="w-3 h-3 text-cyan-400" />
                      {(user?.spirit_stones || 0).toLocaleString('vi-VN')} Linh Thạch
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                    <div
                      className="h-full bg-gradient-to-r from-amber-500 to-indigo-500 rounded-full transition-all duration-500"
                      style={{ width: `${prog.percent}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                    <span>{prog.currentExp} XP</span>
                    <span>{prog.nextLevelExp} XP (để đột phá)</span>
                  </div>
                </div>
              );
            })()}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Họ và tên</label>
            <div className="relative">
              <User className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="input-field pl-9 text-sm"
                placeholder="Nhập tên của bạn"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Số điện thoại</label>
            <div className="relative">
              <Phone className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="input-field pl-9 text-sm"
                placeholder="Nhập số điện thoại"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Địa chỉ nhận sách</label>
            <div className="relative">
              <MapPin className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="input-field pl-9 text-sm"
                placeholder="Số nhà, đường, phường/xã..."
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Email đăng nhập (Cố định)</label>
            <input
              type="email"
              disabled
              value={user.email || ''}
              className="input-field text-sm bg-slate-900/50 text-slate-500 cursor-not-allowed border-slate-800"
            />
          </div>

          <div className="pt-2 flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-sm transition"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm transition shadow-lg shadow-blue-500/20 disabled:opacity-50"
            >
              {loading ? 'Đang lưu...' : 'Lưu Thay Đổi'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

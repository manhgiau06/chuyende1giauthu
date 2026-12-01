'use client';
import React, { useState, useEffect } from 'react';
import {
  X, User, Phone, MapPin, CheckCircle, Sparkles, Gem, Shield, ShoppingBag,
  Lock, KeyRound, Eye, EyeOff, ShieldCheck
} from 'lucide-react';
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
  const [activeTab, setActiveTab] = useState('profile'); // 'profile' | 'security'
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [address, setAddress] = useState(user?.address || '');
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  // Change password state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);

  useEffect(() => {
    if (user && isOpen) {
      setName(user.name || '');
      setPhone(user.phone || '');
      setAddress(user.address || '');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setActiveTab('profile');
      setError('');
      setMsg('');
    }
  }, [user, isOpen]);

  if (!isOpen || !user) return null;

  const getPasswordStrength = (pwd) => {
    if (!pwd) return { score: 0, label: '', color: 'bg-slate-700' };
    let score = 0;
    if (pwd.length >= 6) score++;
    if (pwd.length >= 10) score++;
    if (/[A-Z]/.test(pwd) && /[0-9]/.test(pwd)) score++;
    if (/[^A-Za-z0-9]/.test(pwd)) score++;
    if (score <= 1) return { score: 25, label: 'Yếu', color: 'bg-rose-500' };
    if (score === 2) return { score: 55, label: 'Trung bình', color: 'bg-amber-500' };
    if (score === 3) return { score: 80, label: 'Khá mạnh', color: 'bg-sky-500' };
    return { score: 100, label: 'Rất mạnh', color: 'bg-emerald-500' };
  };

  const pwdStrength = getPasswordStrength(newPassword);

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

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setMsg('');
    setError('');

    if (newPassword.length < 6) {
      setError('Mật khẩu mới phải có tối thiểu 6 ký tự.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Xác nhận mật khẩu mới không khớp!');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/auth/change-password', {
        current_password: currentPassword,
        new_password: newPassword,
        confirm_password: confirmPassword,
      });
      setMsg(res.data.message || 'Đổi mật khẩu thành công!');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setError(err.response?.data?.message || 'Không thể đổi mật khẩu!');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="glass-panel w-full max-w-md p-6 relative max-h-[90vh] overflow-y-auto">
        <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-white cursor-pointer">
          <X className="w-6 h-6" />
        </button>

        <div className="text-center mb-4">
          <h2 className="text-2xl font-bold text-white">Hồ Sơ & Bảo Mật</h2>
          <p className="text-xs text-slate-400">Thông tin cá nhân, bảo vật & mật khẩu tài khoản</p>
        </div>

        {/* Mode Switch Tabs */}
        <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-900/80 rounded-xl border border-white/10 mb-5">
          <button
            type="button"
            onClick={() => { setActiveTab('profile'); setMsg(''); setError(''); }}
            className={`py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'profile'
                ? 'bg-blue-600 text-white shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <User className="w-3.5 h-3.5" /> Hồ Sơ Cá Nhân
          </button>
          <button
            type="button"
            onClick={() => { setActiveTab('security'); setMsg(''); setError(''); }}
            className={`py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'security'
                ? 'bg-indigo-600 text-white shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <KeyRound className="w-3.5 h-3.5" /> Đổi Mật Khẩu
          </button>
        </div>

        {msg && (
          <div className="mb-4 p-3 bg-teal-500/20 border border-teal-500/30 text-teal-300 text-sm font-semibold rounded-xl flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-teal-400 shrink-0" /> {msg}
          </div>
        )}

        {error && (
          <div className="mb-4 p-3 bg-red-500/20 border border-red-500/30 text-red-300 text-sm rounded-xl">
            {error}
          </div>
        )}

        {activeTab === 'profile' ? (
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
                className="flex-1 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-sm transition cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm transition shadow-lg shadow-blue-500/20 disabled:opacity-50 cursor-pointer"
              >
                {loading ? 'Đang lưu...' : 'Lưu Thay Đổi'}
              </button>
            </div>
          </form>
        ) : (
          /* CHANGE PASSWORD TAB */
          <form onSubmit={handleChangePassword} className="space-y-4">
            <div className="p-3 bg-indigo-500/10 border border-indigo-500/25 rounded-xl flex items-start gap-2.5 text-xs text-indigo-200">
              <ShieldCheck className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
              <div>
                Để bảo vệ tài khoản và kho Linh Thạch của bạn, hãy sử dụng mật khẩu mạnh tối thiểu 6 ký tự kết hợp chữ hoa và số.
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Mật khẩu hiện tại</label>
              <div className="relative">
                <Lock className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                <input
                  type={showPwd ? 'text' : 'password'}
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="input-field pl-9 pr-10 text-sm"
                  placeholder="Nhập mật khẩu đang sử dụng"
                />
                <button
                  type="button"
                  onClick={() => setShowPwd((v) => !v)}
                  className="absolute right-3 top-2.5 text-slate-400 hover:text-white cursor-pointer"
                >
                  {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Mật khẩu mới</label>
              <div className="relative">
                <KeyRound className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                <input
                  type={showPwd ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="input-field pl-9 text-sm"
                  placeholder="Tối thiểu 6 ký tự"
                />
              </div>
              {newPassword && (
                <div className="mt-1.5 space-y-1">
                  <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all duration-300 ${pwdStrength.color}`}
                      style={{ width: `${pwdStrength.score}%` }}
                    />
                  </div>
                  <div className="text-[10px] text-slate-400 text-right">
                    Độ mạnh: <strong className="text-slate-200">{pwdStrength.label}</strong>
                  </div>
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Xác nhận mật khẩu mới</label>
              <div className="relative">
                <Lock className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                <input
                  type={showPwd ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="input-field pl-9 text-sm"
                  placeholder="Nhập lại mật khẩu mới"
                />
              </div>
            </div>

            <div className="pt-2 flex gap-3">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-sm transition cursor-pointer"
              >
                Đóng
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white font-bold text-sm transition shadow-lg shadow-indigo-500/20 disabled:opacity-50 cursor-pointer"
              >
                {loading ? 'Đang cập nhật...' : 'Cập Nhật Mật Khẩu'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

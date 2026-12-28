'use client';
import React, { useState, useEffect, useRef } from 'react';
import { X, User, Phone, MapPin, CheckCircle, Diamond, ShoppingBag, Lock, Key, Eye, EyeSlash, ShieldCheck, Camera, LinkSimple, Trash, Crown, MagicWand, Package, Trophy, Medal, ChartPieSlice, Users, Gift, Books, BookOpenText } from '@phosphor-icons/react';
import api, { getImageUrl } from '../api';
import AvatarFrame from './AvatarFrame';
import VirtualCharacterStage from './VirtualCharacterStage';
import { calculateLevelProgress } from '../utils/gamification';

const ACH_RARITY_META = {
  legendary: { label: 'Huyền Thoại', cls: 'bg-amber-500/20 text-amber-300 border-amber-400/50' },
  epic: { label: 'Sử Thi', cls: 'bg-purple-500/20 text-purple-300 border-purple-400/50' },
  rare: { label: 'Hiếm', cls: 'bg-sky-500/20 text-sky-300 border-sky-400/50' },
  common: { label: 'Khởi Đầu', cls: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/50' },
};

export default function UserProfileModal({
  isOpen,
  onClose,
  user,
  onUpdateSuccess,
  onOpenAvatarFrames,
  onOpenShop,
  onOpenVirtualCharacter,
  characterRefreshKey = 0,
  companionEnabled = true,
  onToggleCompanion,
}) {
  const [activeTab, setActiveTab] = useState('profile'); // 'profile' | 'achievements' | 'security'
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [address, setAddress] = useState(user?.address || '');
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  // C2: Achievements, Reading Analytics & Friends summary
  const [achData, setAchData] = useState(null);
  const [achLoading, setAchLoading] = useState(false);
  const [claimingKey, setClaimingKey] = useState(null);
  const [friendsData, setFriendsData] = useState(null);

  // Custom Avatar Edit States
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState('');
  const [avatarUrlInput, setAvatarUrlInput] = useState('');
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [removeAvatar, setRemoveAvatar] = useState(false);
  const fileInputRef = useRef(null);

  // Change password state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [virtualChar, setVirtualChar] = useState(null);

  const fetchAchievementsAndFriends = async () => {
    setAchLoading(true);
    try {
      const [resAch, resFriends] = await Promise.all([
        api.get('/user/achievements').catch(() => ({ data: null })),
        api.get('/social/friends').catch(() => ({ data: null })),
      ]);
      if (resAch.data) setAchData(resAch.data);
      if (resFriends.data) setFriendsData(resFriends.data);
    } finally {
      setAchLoading(false);
    }
  };

  useEffect(() => {
    if (user && isOpen) {
      api
        .get('/character')
        .then((res) => {
          if (res.data?.character) setVirtualChar(res.data.character);
        })
        .catch(() => {});
      fetchAchievementsAndFriends();
    }
  }, [user?.id, isOpen, characterRefreshKey]);

  useEffect(() => {
    if (user && isOpen) {
      setName(user.name || '');
      setPhone(user.phone || '');
      setAddress(user.address || '');
      setAvatarFile(null);
      setAvatarPreview(user.avatar_url ? getImageUrl(user.avatar_url) : '');
      setAvatarUrlInput('');
      setShowUrlInput(false);
      setRemoveAvatar(false);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setActiveTab('profile');
      setError('');
      setMsg('');
    }
  }, [user?.id, isOpen]);

  useEffect(() => {
    return () => {
      if (avatarPreview && avatarPreview.startsWith('blob:')) {
        URL.revokeObjectURL(avatarPreview);
      }
    };
  }, [avatarPreview]);

  if (!isOpen || !user) return null;

  const isReader = user.role === 'reader';

  const handleSelectAvatarFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError('Ảnh đại diện tối đa 5MB. Vui lòng chọn ảnh nhẹ hơn!');
      return;
    }
    setError('');
    setAvatarFile(file);
    setRemoveAvatar(false);
    setAvatarUrlInput('');
    setAvatarPreview(URL.createObjectURL(file));
  };

  const handleApplyAvatarUrl = () => {
    const clean = avatarUrlInput.trim();
    if (!clean) return;
    setAvatarFile(null);
    setRemoveAvatar(false);
    setAvatarPreview(clean);
    setShowUrlInput(false);
  };

  const handleClearAvatar = () => {
    setAvatarFile(null);
    setAvatarUrlInput('');
    setRemoveAvatar(true);
    setAvatarPreview('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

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
      let res;
      if (avatarFile) {
        const fd = new FormData();
        fd.append('name', name);
        fd.append('phone', phone || '');
        fd.append('address', address || '');
        fd.append('avatar', avatarFile);
        res = await api.post('/auth/profile', fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      } else {
        const payload = { name, phone, address };
        if (removeAvatar) {
          payload.remove_avatar = true;
        } else if (avatarPreview && avatarPreview !== (user.avatar_url ? getImageUrl(user.avatar_url) : '')) {
          payload.avatar_url = avatarPreview;
        }
        res = await api.post('/auth/profile', payload);
      }

      setMsg(res.data.message || 'Cập nhật hồ sơ và ảnh đại diện thành công!');
      if (onUpdateSuccess) {
        onUpdateSuccess(res.data.user);
      }
      setTimeout(() => {
        setMsg('');
        onClose();
      }, 1100);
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

  const handleClaimAchievement = async (achKey) => {
    if (!achKey || claimingKey) return;
    setClaimingKey(achKey);
    setMsg('');
    setError('');
    try {
      const res = await api.post('/user/achievements', { achievement_key: achKey });
      setMsg(res.data.message || 'Đã nhận thưởng thành tựu!');
      setAchData({
        is_reader: isReader,
        metrics: res.data.metrics,
        summary: res.data.summary,
        top_genres: res.data.top_genres,
        achievements: res.data.achievements,
      });
      if (res.data.user && onUpdateSuccess) {
        onUpdateSuccess(res.data.user);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Không thể nhận thưởng thành tựu!');
    } finally {
      setClaimingKey(null);
    }
  };

  const unclaimedCount = Number(achData?.summary?.unclaimed_count || 0);

  return (
    <div role="dialog" aria-modal="true" onClick={(e) => { if (e.target === e.currentTarget) onClose?.(); }} className="modal-overlay">
      <div className={`glass-panel w-full ${activeTab === 'achievements' ? 'max-w-2xl' : 'max-w-md'} p-5 sm:p-6 relative max-h-[90vh] overflow-y-auto transition-all`}>
        <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-white cursor-pointer" aria-label="Đóng">
          <X className="w-6 h-6" />
        </button>

        <div className="text-center mb-4">
          <h2 className="text-2xl font-bold text-white">Hồ Sơ, Thành Tựu & Bảo Mật</h2>
          <p className="text-xs text-slate-400">Chỉnh sửa ảnh đại diện, huy hiệu thành tựu, gu đọc & mật khẩu</p>
          {(user?.google_id || user?.auth_provider === 'google' || user?.auth_provider === 'both') && (
            <div className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 text-[11px] font-bold">
              <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/>
                <path fill="#34A853" d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96h-3.98v3.09C3.515 21.3 7.565 24 12.255 24z"/>
                <path fill="#FBBC05" d="M5.525 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62h-3.98a11.86 11.86 0 0 0 0 10.76l3.98-3.09z"/>
                <path fill="#EA4335" d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.69 0-8.74 2.7-10.71 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/>
              </svg>
              <span>Đã liên kết tài khoản Google</span>
            </div>
          )}
        </div>

        {/* Mode Switch Tabs */}
        <div className="grid grid-cols-3 gap-1 p-1 bg-slate-900/80 rounded-xl border border-white/10 mb-5">
          <button
            type="button"
            onClick={() => { setActiveTab('profile'); setMsg(''); setError(''); }}
            className={`py-2 px-2 rounded-lg text-[11px] sm:text-xs font-bold flex items-center justify-center gap-1 transition-all cursor-pointer ${
              activeTab === 'profile'
                ? 'bg-blue-600 text-white shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <User className="w-3.5 h-3.5 shrink-0" /> <span className="truncate">Hồ Sơ</span>
          </button>
          <button
            type="button"
            data-testid="profile-tab-achievements"
            onClick={() => {
              setActiveTab('achievements');
              setMsg('');
              setError('');
              fetchAchievementsAndFriends();
            }}
            className={`py-2 px-2 rounded-lg text-[11px] sm:text-xs font-bold flex items-center justify-center gap-1 transition-all cursor-pointer relative ${
              activeTab === 'achievements'
                ? 'bg-amber-500 text-slate-950 shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Trophy weight="fill" className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Thành Tựu</span>
            {unclaimedCount > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-rose-500 text-white text-[9px] font-black">
                {unclaimedCount}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => { setActiveTab('security'); setMsg(''); setError(''); }}
            className={`py-2 px-2 rounded-lg text-[11px] sm:text-xs font-bold flex items-center justify-center gap-1 transition-all cursor-pointer ${
              activeTab === 'security'
                ? 'bg-indigo-600 text-white shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Key className="w-3.5 h-3.5 shrink-0" /> <span className="truncate">Mật Khẩu</span>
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
            {/* Editable Avatar with Frame */}
            <div className="flex flex-col items-center justify-center gap-2.5">
              <div
                className="relative p-2 flex items-center justify-center group cursor-pointer"
                onClick={() => fileInputRef.current?.click()}
                title="Bấm để chọn ảnh đại diện mới từ máy tính"
              >
                <AvatarFrame
                  src={avatarPreview}
                  frameUrl={getImageUrl(user?.avatar_frame_url)}
                  size="xl"
                  alt={name || 'Avatar'}
                />
                <span className="absolute bottom-1 right-1 z-20 w-8 h-8 rounded-full bg-blue-600 hover:bg-blue-500 text-white border-2 border-slate-900 shadow-lg flex items-center justify-center transition-transform group-hover:scale-110">
                  <Camera className="w-4 h-4" />
                </span>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                onChange={handleSelectAvatarFile}
                className="hidden"
              />

              {/* Avatar Edit Action Pills */}
              <div className="flex items-center flex-wrap justify-center gap-1.5">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3 py-1.5 rounded-lg bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 border border-blue-500/40 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Camera className="w-3.5 h-3.5" /> Tải Ảnh Từ Máy
                </button>
                <button
                  type="button"
                  onClick={() => setShowUrlInput((v) => !v)}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                >
                  <LinkSimple className="w-3.5 h-3.5" /> Dán Link Ảnh
                </button>
                {avatarPreview && (
                  <button
                    type="button"
                    onClick={handleClearAvatar}
                    className="px-2.5 py-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                    title="Gỡ ảnh đại diện"
                  >
                    <Trash className="w-3.5 h-3.5" /> Gỡ
                  </button>
                )}
              </div>

              {showUrlInput && (
                <div className="w-full flex gap-1.5">
                  <input
                    type="url"
                    value={avatarUrlInput}
                    onChange={(e) => setAvatarUrlInput(e.target.value)}
                    placeholder="https://example.com/my-avatar.jpg"
                    className="input-field text-xs py-1.5 flex-1"
                  />
                  <button
                    type="button"
                    onClick={handleApplyAvatarUrl}
                    className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer"
                  >
                    Áp dụng
                  </button>
                </div>
              )}

              {/* Quick Access to Frames/Titles (Staff = Unlocked 100%, Reader = Shop + Wardrobe) */}
              <div className="flex items-center gap-2 mt-0.5 flex-wrap justify-center">
                {isReader && onOpenShop && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenShop();
                    }}
                    className="px-3 py-1.5 bg-gradient-to-r from-amber-600 to-yellow-600 hover:from-amber-500 hover:to-yellow-500 text-slate-950 rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-md transition-transform active:scale-95 cursor-pointer"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    Tiệm Linh Thạch (Khung & Danh Hiệu)
                  </button>
                )}

                {onOpenAvatarFrames && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenAvatarFrames();
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                      isReader
                        ? 'bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-300 border border-indigo-500/40'
                        : 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                    }`}
                  >
                    {isReader ? <Package className="w-3.5 h-3.5" /> : <Crown className="w-3.5 h-3.5" />}
                    {isReader ? 'Tủ Đồ Đã Sở Hữu' : 'Đổi Khung & Danh Hiệu (Mở Khóa 100%)'}
                  </button>
                )}
              </div>

              {/* Cultivation Card (Linh Thạch chỉ hiển thị với Độc giả) */}
              {(() => {
                const prog = calculateLevelProgress(user?.exp || 0, user?.level || 1);
                return (
                  <div className="w-full p-3 bg-slate-900/90 rounded-xl border border-slate-700/80 space-y-1.5 mt-1">
                    <div className="flex items-center justify-between text-xs gap-2 flex-wrap">
                      <div className="flex items-center gap-1.5">
                        {prog.icon && <span>{prog.icon}</span>}
                        <span className="font-bold text-white">Cấp {user?.level || 1}:</span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${prog.badgeClass}`}>
                          {prog.title}
                        </span>
                      </div>
                      {isReader ? (
                        <span className="text-[11px] font-mono text-amber-400 font-bold flex items-center gap-1">
                          <Diamond weight="fill" className="w-3 h-3 text-amber-400" />
                          {(user?.spirit_stones || 0).toLocaleString('vi-VN')} Linh Thạch
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40">
                          Đặc Quyền Mở Khóa Toàn Bộ
                        </span>
                      )}
                    </div>
                    <div className="w-full h-1.5 bg-[#0E1015] rounded-full overflow-hidden border border-[#252A36]">
                      <div
                        className="h-full bg-amber-500 rounded-full transition-all duration-300"
                        style={{ width: `${prog.percent}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                      <span>{prog.currentExp.toLocaleString('vi-VN')} XP</span>
                      <span>{prog.nextExp.toLocaleString('vi-VN')} XP (để đột phá)</span>
                    </div>
                  </div>
                );
              })()}

              {/* Virtual Character Showcase Card inside Profile */}
              <div className="w-full p-3.5 bg-slate-900/90 rounded-2xl border border-violet-500/35 flex flex-col sm:flex-row items-center gap-4 mt-1">
                <VirtualCharacterStage
                  character={virtualChar || { nickname: user?.name || 'Hộ Pháp Tri Thức', base_model: 'male' }}
                  size="sm"
                  interactive={true}
                  showNameplate={true}
                  className="shrink-0"
                />
                <div className="flex-1 text-center sm:text-left space-y-1.5 min-w-0">
                  <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-violet-500/20 text-violet-300 border border-violet-400/35 text-[10px] font-extrabold">
                    <MagicWand className="w-3 h-3" /> Nhân Vật Ảo Chibi 7 Lớp
                  </div>
                  <div className="text-sm font-extrabold text-white truncate">
                    {virtualChar?.nickname || user?.name || 'Hộ Pháp Tri Thức'}
                  </div>
                  <p className="text-[11px] text-slate-300 leading-relaxed">
                    Phối đồ tóc, trang phục, mũ, vũ khí, thú cưng, hào quang & nền trưng bày trên Hồ Sơ và Bục Top 1–2–3 Bảng Phong Thần!
                  </p>
                  <div className="mt-1.5 flex items-center justify-center sm:justify-start gap-2 flex-wrap">
                    {onOpenVirtualCharacter && (
                      <button
                        type="button"
                        onClick={() => {
                          onClose?.();
                          onOpenVirtualCharacter();
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold transition-colors cursor-pointer"
                      >
                        <MagicWand className="w-3.5 h-3.5" />
                        <span>{isReader ? 'Thay Đồ & Mua Đồ' : 'Thay Đồ Nhân Vật (Mở Khóa 100%)'}</span>
                      </button>
                    )}
                    {onToggleCompanion && (
                      <button
                        type="button"
                        onClick={onToggleCompanion}
                        className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-bold transition-colors cursor-pointer ${
                          companionEnabled
                            ? 'bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border-emerald-500/40'
                            : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
                        }`}
                      >
                        {companionEnabled ? <Eye className="w-3.5 h-3.5" /> : <EyeSlash className="w-3.5 h-3.5" />}
                        <span>{companionEnabled ? 'Hiện ngoài trang: Bật' : 'Hiện ngoài trang: Tắt'}</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Họ và tên</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="input-field pl-10 pr-3.5 py-2.5 text-sm"
                  placeholder="Nhập tên của bạn"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Số điện thoại</label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="input-field pl-10 pr-3.5 py-2.5 text-sm"
                  placeholder="Nhập số điện thoại"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Địa chỉ nhận sách</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="input-field pl-10 pr-3.5 py-2.5 text-sm"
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
                className="input-field px-3.5 py-2.5 text-sm bg-[#12151E] text-slate-500 cursor-not-allowed border-[#252A36]"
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
        ) : activeTab === 'achievements' ? (
          /* ACHIEVEMENTS, READING TASTE ANALYTICS & FRIENDS TAB (C2 + B1) */
          <div data-testid="achievements-tab-panel" className="space-y-5">
            {achLoading && !achData ? (
              <div className="py-10 text-center text-xs text-slate-400">Đang phân tích hành trình đọc & thành tựu...</div>
            ) : (
              <>
                {/* 4 KPI Summary Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-700/80">
                    <div className="text-[10px] font-bold text-slate-400 flex items-center gap-1">
                      <BookOpenText className="w-3.5 h-3.5 text-sky-400" /> Truyện Đã Đọc
                    </div>
                    <div className="text-xl font-black text-white mt-0.5 font-mono">
                      {achData?.summary?.books_read || 0}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-700/80">
                    <div className="text-[10px] font-bold text-slate-400 flex items-center gap-1">
                      <Books className="w-3.5 h-3.5 text-emerald-400" /> Kệ Cá Nhân
                    </div>
                    <div className="text-xl font-black text-emerald-300 mt-0.5 font-mono">
                      {achData?.summary?.shelf_count || 0}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-700/80">
                    <div className="text-[10px] font-bold text-slate-400 flex items-center gap-1">
                      <ShoppingBag className="w-3.5 h-3.5 text-pink-400" /> Mượn / Mua
                    </div>
                    <div className="text-xl font-black text-pink-300 mt-0.5 font-mono">
                      {(achData?.summary?.borrows_count || 0) + (achData?.summary?.orders_count || 0)}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-900/80 border border-amber-500/40">
                    <div className="text-[10px] font-bold text-amber-300 flex items-center gap-1">
                      <Trophy weight="fill" className="w-3.5 h-3.5 text-amber-400" /> Thành Tựu
                    </div>
                    <div className="text-xl font-black text-amber-300 mt-0.5 font-mono">
                      {achData?.summary?.unlocked_count || 0}/{achData?.summary?.total_achievements || 12}
                    </div>
                  </div>
                </div>

                {/* SVG Donut Chart: Reading Taste Analytics */}
                <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-700/80 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xs sm:text-sm font-extrabold text-white flex items-center gap-1.5">
                      <ChartPieSlice weight="fill" className="w-4 h-4 text-violet-400" /> Biểu Đồ Gu Đọc Cá Nhân
                    </h3>
                    <span className="text-[10px] text-slate-400">Tổng hợp từ lịch sử đọc, kệ, mượn & mua</span>
                  </div>

                  {achData?.top_genres && achData.top_genres.length > 0 ? (
                    <div className="flex flex-col sm:flex-row items-center gap-4">
                      {(() => {
                        const genres = achData.top_genres;
                        const total = genres.reduce((s, g) => s + Number(g.count || 0), 0) || 1;
                        const radius = 38;
                        const circumference = 2 * Math.PI * radius;
                        let offset = 0;
                        return (
                          <div className="relative w-28 h-28 shrink-0">
                            <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90" data-testid="genre-donut-svg">
                              <circle cx="50" cy="50" r={radius} fill="none" stroke="rgba(148,163,184,0.18)" strokeWidth="14" />
                              {genres.map((g, idx) => {
                                const frac = Number(g.count || 0) / total;
                                const dash = frac * circumference;
                                const seg = (
                                  <circle
                                    key={g.name || idx}
                                    cx="50"
                                    cy="50"
                                    r={radius}
                                    fill="none"
                                    stroke={g.color || '#38bdf8'}
                                    strokeWidth="14"
                                    strokeDasharray={`${dash} ${circumference - dash}`}
                                    strokeDashoffset={-offset}
                                  />
                                );
                                offset += dash;
                                return seg;
                              })}
                            </svg>
                            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                              <span className="text-base font-black text-white leading-none">{genres.length}</span>
                              <span className="text-[9px] text-slate-400 font-bold">Thể loại</span>
                            </div>
                          </div>
                        );
                      })()}

                      <div className="flex-1 w-full space-y-2">
                        {achData.top_genres.map((g) => (
                          <div key={g.name} className="space-y-1">
                            <div className="flex items-center justify-between text-[11px] gap-2">
                              <span className="font-bold text-slate-200 flex items-center gap-1.5 truncate">
                                <span
                                  className="w-2.5 h-2.5 rounded-full shrink-0"
                                  style={{ backgroundColor: g.color || '#38bdf8' }}
                                />
                                <span className="truncate">{g.name}</span>
                              </span>
                              <span className="font-mono text-slate-400 shrink-0">
                                {g.percent}% ({g.count})
                              </span>
                            </div>
                            <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                              <div
                                className="h-full rounded-full transition-all"
                                style={{ width: `${g.percent}%`, backgroundColor: g.color || '#38bdf8' }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="py-5 text-center text-xs text-slate-400 bg-slate-950/40 rounded-xl border border-white/5">
                      Chưa có đủ dữ liệu gu đọc. Hãy đọc thử truyện, xếp vào kệ hoặc mượn sách để mở biểu đồ!
                    </div>
                  )}
                </div>

                {/* Social Friends Summary Strip (B1) */}
                {friendsData && (
                  <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-700/80 space-y-2">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="text-xs font-extrabold text-white flex items-center gap-1.5">
                        <Users className="w-4 h-4 text-sky-400" /> Kết Nối Cộng Đồng
                      </span>
                      <div className="flex items-center gap-3 text-[11px] text-slate-300">
                        <span>Bạn bè: <strong className="text-emerald-300">{friendsData.counts?.mutual_friends || 0}</strong></span>
                        <span>Đang theo dõi: <strong className="text-sky-300">{friendsData.counts?.following || 0}</strong></span>
                        <span>Người theo dõi: <strong className="text-violet-300">{friendsData.counts?.followers || 0}</strong></span>
                      </div>
                    </div>
                    {friendsData.following && friendsData.following.length > 0 && (
                      <div className="flex items-center gap-1.5 flex-wrap pt-1">
                        {friendsData.following.slice(0, 6).map((f) => (
                          <span
                            key={f.id}
                            className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full bg-slate-800/90 border border-slate-700 text-[11px] text-slate-200 font-semibold"
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                            {f.name}
                            {f.is_mutual_friend && (
                              <span className="text-[9px] font-bold text-emerald-300">(Bạn bè)</span>
                            )}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* 12 Achievements Grid */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xs sm:text-sm font-extrabold text-white flex items-center gap-1.5">
                      <Medal weight="fill" className="w-4 h-4 text-amber-400" /> Danh Sách 12 Huy Hiệu Thành Tựu
                    </h3>
                    {!isReader && (
                      <span className="text-[10px] font-bold text-amber-300">Staff: Trưng bày thành tựu</span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {(achData?.achievements || []).map((ach) => {
                      const rMeta = ACH_RARITY_META[ach.rarity] || ACH_RARITY_META.common;
                      return (
                        <div
                          key={ach.key}
                          data-testid={`ach-card-${ach.key}`}
                          className={`p-3 rounded-xl border flex flex-col justify-between gap-2 transition ${
                            ach.unlocked
                              ? 'bg-slate-900/90 border-amber-500/45 shadow-sm'
                              : 'bg-slate-950/60 border-slate-800 opacity-85'
                          }`}
                        >
                          <div className="space-y-1">
                            <div className="flex items-start justify-between gap-2">
                              <span className="text-xs font-extrabold text-white leading-snug">{ach.title}</span>
                              <span className={`px-1.5 py-0.5 rounded-md text-[9px] font-black border shrink-0 ${rMeta.cls}`}>
                                {rMeta.label}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-400 leading-snug">{ach.description}</p>
                          </div>

                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                              <span>Tiến độ: {ach.current}/{ach.target}</span>
                              <span className={ach.unlocked ? 'text-emerald-400 font-bold' : ''}>{ach.percent}%</span>
                            </div>
                            <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all ${
                                  ach.unlocked ? 'bg-gradient-to-r from-amber-400 to-emerald-400' : 'bg-blue-500/70'
                                }`}
                                style={{ width: `${ach.percent}%` }}
                              />
                            </div>

                            <div className="flex items-center justify-between gap-2 pt-0.5">
                              {isReader ? (
                                <span className="text-[10px] font-bold text-amber-300 font-mono">
                                  +{ach.reward_stones} LT · +{ach.reward_exp} EXP
                                </span>
                              ) : (
                                <span className="text-[10px] text-slate-400">Huy hiệu danh dự</span>
                              )}

                              {ach.unlocked ? (
                                isReader && !ach.reward_claimed ? (
                                  <button
                                    type="button"
                                    data-testid={`claim-ach-${ach.key}`}
                                    disabled={claimingKey === ach.key}
                                    onClick={() => handleClaimAchievement(ach.key)}
                                    className="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 text-[10px] font-black flex items-center gap-1 cursor-pointer shadow"
                                  >
                                    <Gift className="w-3 h-3" />
                                    {claimingKey === ach.key ? 'Đang nhận...' : `Nhận +${ach.reward_stones} LT`}
                                  </button>
                                ) : (
                                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-400">
                                    <CheckCircle weight="fill" className="w-3.5 h-3.5" />
                                    {isReader ? 'Đã nhận thưởng' : 'Đã mở khóa'}
                                  </span>
                                )
                              ) : (
                                <span className="text-[10px] font-semibold text-slate-500">Chưa đạt</span>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </>
            )}
          </div>
        ) : (
          /* CHANGE PASSWORD TAB */
          <form onSubmit={handleChangePassword} className="space-y-4">
            <div className="p-3 bg-indigo-500/10 border border-indigo-500/25 rounded-xl flex items-start gap-2.5 text-xs text-indigo-200">
              <ShieldCheck className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
              <div>
                Để bảo vệ tài khoản của bạn, hãy sử dụng mật khẩu mạnh tối thiểu 6 ký tự kết hợp chữ hoa và số.
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Mật khẩu hiện tại</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                <input
                  type={showPwd ? 'text' : 'password'}
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="input-field pl-10 pr-10 py-2.5 text-sm"
                  placeholder="Nhập mật khẩu đang sử dụng"
                />
                <button
                  type="button"
                  onClick={() => setShowPwd((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                >
                  {showPwd ? <EyeSlash className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Mật khẩu mới</label>
              <div className="relative">
                <Key className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                <input
                  type={showPwd ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="input-field pl-10 pr-3.5 py-2.5 text-sm"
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
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                <input
                  type={showPwd ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="input-field pl-10 pr-3.5 py-2.5 text-sm"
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
                className="flex-1 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm transition-colors disabled:opacity-50 cursor-pointer"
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

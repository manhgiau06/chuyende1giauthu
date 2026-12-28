'use client';
import React, { useState, useEffect } from 'react';
import { X, ChatCircle, Flame, Diamond, Star, BookOpenText, CalendarBlank, Shield, Crown, SpinnerGap, WarningCircle, UserPlus, UserCheck, Users, Gift, Trophy, Medal } from '@phosphor-icons/react';
import api, { getImageUrl } from '../api';
import AvatarFrame from './AvatarFrame';
import VirtualCharacterStage from './VirtualCharacterStage';
import { getCultivationRealm } from '../utils/gamification';

const RARITY_BADGE_CLS = {
  legendary: 'bg-amber-500/20 text-amber-200 border-amber-400/50',
  epic: 'bg-purple-500/20 text-purple-200 border-purple-400/50',
  rare: 'bg-sky-500/20 text-sky-200 border-sky-400/50',
  common: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/50',
};

export default function PublicUserProfileModal({
  userId,
  onClose,
  onStartDirectMessage,
  onUpdateUser,
  startingDm = false,
}) {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [followBusy, setFollowBusy] = useState(false);
  const [giftOpen, setGiftOpen] = useState(false);
  const [giftAmount, setGiftAmount] = useState(10);
  const [giftMessage, setGiftMessage] = useState('');
  const [giftBusy, setGiftBusy] = useState(false);
  const [actionToast, setActionToast] = useState(null); // { type: 'success'|'error', text }

  useEffect(() => {
    if (!userId) {
      setProfile(null);
      setError('');
      setGiftOpen(false);
      setActionToast(null);
      return;
    }

    let active = true;
    setLoading(true);
    setError('');
    setGiftOpen(false);
    setActionToast(null);

    api
      .get(`/chat/users/${userId}/profile`)
      .then((res) => {
        if (!active) return;
        setProfile(res.data?.profile || null);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.response?.data?.message || 'Không thể tải thông tin trang cá nhân.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [userId]);

  const handleToggleFollow = async () => {
    if (!profile || profile.is_self || followBusy) return;
    setFollowBusy(true);
    setActionToast(null);
    try {
      const res = await api.post('/social/friends', { target_user_id: profile.id });
      setProfile((prev) =>
        prev
          ? {
              ...prev,
              is_following: Boolean(res.data.is_following),
              is_mutual_friend: Boolean(res.data.is_mutual_friend),
              followers_count: Number(res.data.followers_count ?? prev.followers_count),
            }
          : prev
      );
      setActionToast({ type: 'success', text: res.data.message || 'Đã cập nhật theo dõi!' });
    } catch (err) {
      setActionToast({ type: 'error', text: err.response?.data?.message || 'Không thể cập nhật theo dõi.' });
    } finally {
      setFollowBusy(false);
    }
  };

  const handleSendGift = async (e) => {
    e.preventDefault();
    if (!profile || !profile.can_gift_stones || giftBusy) return;
    setGiftBusy(true);
    setActionToast(null);
    try {
      const res = await api.post('/social/gift-stones', {
        recipient_id: profile.id,
        amount: giftAmount,
        message: giftMessage.trim(),
      });
      if (res.data?.user && onUpdateUser) {
        onUpdateUser(res.data.user);
      }
      setGiftMessage('');
      setGiftOpen(false);
      setActionToast({ type: 'success', text: res.data.message || `Đã tặng ${giftAmount} Linh Thạch!` });
    } catch (err) {
      setActionToast({ type: 'error', text: err.response?.data?.message || 'Không thể gửi tặng Linh Thạch.' });
    } finally {
      setGiftBusy(false);
    }
  };

  if (!userId) return null;

  const realm = getCultivationRealm(profile?.level || 1);

  const roleBadge = (role) => {
    if (role === 'admin') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black bg-rose-500/25 text-rose-200 border border-rose-400/50">
          <Crown className="w-3 h-3" /> QUẢN TRỊ VIÊN
        </span>
      );
    }
    if (role === 'librarian') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black bg-indigo-500/30 text-indigo-200 border border-indigo-400/50">
          <Shield className="w-3 h-3" /> THỦ THƯ
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-sky-500/20 text-sky-200 border border-sky-400/40">
        ĐỘC GIẢ
      </span>
    );
  };

  const joinDateText = profile?.created_at
    ? new Date(profile.created_at).toLocaleDateString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      })
    : null;

  return (
    <div role="dialog" aria-modal="true"
      data-testid="public-user-profile-modal"
      className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center p-2 sm:p-4 bg-black/75 backdrop-blur-sm animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg max-h-[92dvh] bg-[#0F172A] border border-violet-500/40 rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col text-slate-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Gradient Banner (Always vibrant dark banner in both Light & Dark Mode) */}
        <div
          data-keep-dark="true"
          className="relative px-4 sm:px-6 pt-5 pb-4 bg-gradient-to-r from-indigo-950 via-violet-950 to-slate-950 border-b border-slate-800 shrink-0"
        >
          <button
            type="button"
            onClick={onClose}
            className="absolute top-3 right-3 p-1.5 rounded-xl text-slate-300 hover:text-white hover:bg-white/10 transition cursor-pointer"
            title="Đóng trang cá nhân"
           aria-label="Đóng trang cá nhân">
            <X className="w-5 h-5" />
          </button>

          {loading ? (
            <div className="py-8 flex flex-col items-center justify-center gap-2 text-slate-300">
              <SpinnerGap className="w-7 h-7 animate-spin text-violet-400" />
              <span className="text-xs font-bold">Đang mở hồ sơ thành viên...</span>
            </div>
          ) : error ? (
            <div className="py-6 flex flex-col items-center text-center gap-2 text-rose-300">
              <WarningCircle className="w-7 h-7" />
              <p className="text-xs font-bold">{error}</p>
            </div>
          ) : profile ? (
            <div className="flex items-center gap-3.5 sm:gap-4 pr-7">
              <div className="shrink-0">
                <AvatarFrame
                  src={getImageUrl(profile.avatar_url)}
                  frameUrl={getImageUrl(profile.avatar_frame_url)}
                  alt={profile.name}
                  size="lg"
                />
              </div>
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-base sm:text-lg font-black text-white truncate">
                    {profile.name}
                  </h3>
                  {profile.is_self && (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/25 text-emerald-200 border border-emerald-400/40 font-bold">
                      Bạn
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1.5 flex-wrap">
                  {roleBadge(profile.role)}
                  {profile.active_title_name && (
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full border font-bold inline-flex items-center gap-1 ${
                        profile.active_title_color || 'bg-amber-950 text-amber-300 border-amber-500/40'
                      }`}
                    >
                      {profile.active_title_icon && <span>{profile.active_title_icon}</span>}
                      <span>{profile.active_title_name}</span>
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2 flex-wrap text-[11px] text-slate-300">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${realm.badgeClass}`}>
                    {realm.icon ? `${realm.icon} ` : ''}Lv.{profile.level} · {realm.title}
                  </span>
                  {joinDateText && (
                    <span className="inline-flex items-center gap-1 text-[10px] text-slate-300">
                      <CalendarBlank className="w-3 h-3 text-violet-300" />
                      Tham gia {joinDateText}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ) : null}
        </div>

        {/* Body */}
        {!loading && !error && profile && (
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
            {/* Social Strip: Followers / Following + Follow & Gift Stones Actions (B1) */}
            <div className="flex flex-wrap items-center justify-between gap-2.5 p-3 rounded-2xl bg-[#131B2E] border border-slate-800">
              <div className="flex items-center gap-3 text-xs">
                <div className="flex items-center gap-1 text-slate-300">
                  <Users className="w-3.5 h-3.5 text-violet-400" />
                  <strong className="text-white">{profile.followers_count || 0}</strong>
                  <span className="text-slate-400">người theo dõi</span>
                </div>
                <span className="text-slate-600">•</span>
                <div className="text-slate-300">
                  <strong className="text-white">{profile.following_count || 0}</strong>{' '}
                  <span className="text-slate-400">đang theo dõi</span>
                </div>
              </div>

              {!profile.is_self && (
                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    data-testid="toggle-follow-btn"
                    disabled={followBusy}
                    onClick={handleToggleFollow}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition cursor-pointer disabled:opacity-50 ${
                      profile.is_mutual_friend
                        ? 'bg-emerald-600/20 text-emerald-300 border-emerald-500/50 hover:bg-emerald-600/30'
                        : profile.is_following
                        ? 'bg-slate-800 text-slate-200 border-slate-600 hover:border-rose-400 hover:text-rose-300'
                        : 'bg-violet-600 hover:bg-violet-500 text-white border-violet-400/60'
                    }`}
                  >
                    {profile.is_mutual_friend ? (
                      <>
                        <Users className="w-3.5 h-3.5" /> Bạn bè
                      </>
                    ) : profile.is_following ? (
                      <>
                        <UserCheck className="w-3.5 h-3.5" /> Đang theo dõi
                      </>
                    ) : (
                      <>
                        <UserPlus className="w-3.5 h-3.5" /> Theo dõi
                      </>
                    )}
                  </button>

                  {profile.can_gift_stones && (
                    <button
                      type="button"
                      data-testid="open-gift-stones-btn"
                      onClick={() => setGiftOpen((v) => !v)}
                      className="px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-400/50 transition cursor-pointer"
                    >
                      <Gift className="w-3.5 h-3.5" /> Tặng Linh Thạch
                    </button>
                  )}
                </div>
              )}
            </div>

            {actionToast && (
              <div
                data-testid="public-profile-toast"
                className={`px-3 py-2 rounded-xl text-xs font-semibold border ${
                  actionToast.type === 'error'
                    ? 'bg-rose-500/15 border-rose-500/40 text-rose-200'
                    : 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200'
                }`}
              >
                {actionToast.text}
              </div>
            )}

            {/* Gift Spirit Stones Form (Reader -> Reader only) */}
            {giftOpen && profile.can_gift_stones && (
              <form
                onSubmit={handleSendGift}
                data-testid="gift-stones-form"
                className="p-3.5 rounded-2xl bg-amber-950/30 border border-amber-500/40 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-amber-300 flex items-center gap-1.5">
                    <Diamond className="w-4 h-4" /> Gửi Tặng Linh Thạch Cho {profile.name}
                  </span>
                  <span className="text-[10px] text-slate-400">Tối đa 3 lần · 100 LT/ngày</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {[10, 25, 50].map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => setGiftAmount(amt)}
                      className={`py-1.5 rounded-xl text-xs font-black border transition cursor-pointer ${
                        giftAmount === amt
                          ? 'bg-amber-500 text-slate-950 border-amber-300 shadow'
                          : 'bg-slate-900/70 text-amber-200 border-amber-500/30 hover:border-amber-400'
                      }`}
                    >
                      {amt} LT
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={giftMessage}
                  onChange={(e) => setGiftMessage(e.target.value)}
                  maxLength={120}
                  placeholder="Lời nhắn chúc đọc truyện vui vẻ (tùy chọn)..."
                  className="w-full px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                />
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setGiftOpen(false)}
                    className="px-3 py-1.5 rounded-xl bg-slate-800 text-slate-300 text-xs font-bold cursor-pointer"
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    data-testid="confirm-gift-stones-btn"
                    disabled={giftBusy}
                    className="px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 text-xs font-extrabold cursor-pointer flex items-center gap-1"
                  >
                    <Gift className="w-3.5 h-3.5" /> {giftBusy ? 'Đang gửi...' : `Xác nhận tặng ${giftAmount} LT`}
                  </button>
                </div>
              </form>
            )}

            {/* Character Stage + Key Stats */}
            <div className="flex flex-col sm:flex-row items-center gap-4 bg-[#131B2E] border border-slate-800 rounded-2xl p-3.5">
              {profile.virtual_character && (
                <div className="shrink-0">
                  <VirtualCharacterStage
                    character={profile.virtual_character}
                    size="sm"
                    interactive={true}
                    showNameplate={true}
                    className="ring-2 ring-violet-500/40 shadow-lg"
                  />
                </div>
              )}

              <div className="flex-1 w-full grid grid-cols-2 gap-2.5">
                <div className="p-2.5 rounded-xl bg-[#161F30] border border-slate-700/70">
                  <div className="text-[10px] text-slate-400 flex items-center gap-1 font-semibold">
                     Tu Vi Tích Lũy
                  </div>
                  <div className="text-sm font-black text-amber-300 font-mono mt-0.5">
                    {(profile.exp || 0).toLocaleString('vi-VN')} EXP
                  </div>
                </div>

                <div className="p-2.5 rounded-xl bg-[#161F30] border border-slate-700/70">
                  <div className="text-[10px] text-slate-400 flex items-center gap-1 font-semibold">
                    <Flame className="w-3 h-3 text-orange-400" /> Chuỗi Điểm Danh
                  </div>
                  <div className="text-sm font-black text-orange-300 font-mono mt-0.5">
                    {profile.streak_days || 0} ngày
                  </div>
                </div>

                <div className="p-2.5 rounded-xl bg-[#161F30] border border-slate-700/70">
                  <div className="text-[10px] text-slate-400 flex items-center gap-1 font-semibold">
                    <Diamond className="w-3 h-3 text-cyan-400" /> Bảo Vật & Khung
                  </div>
                  <div className="text-sm font-black text-cyan-300 font-mono mt-0.5">
                    {profile.treasures_count || 0} món
                  </div>
                </div>

                <div className="p-2.5 rounded-xl bg-[#161F30] border border-slate-700/70">
                  <div className="text-[10px] text-slate-400 flex items-center gap-1 font-semibold">
                    <BookOpenText className="w-3 h-3 text-emerald-400" /> Đánh Giá Truyện
                  </div>
                  <div className="text-sm font-black text-emerald-300 font-mono mt-0.5">
                    {profile.reviews_count || 0} bài
                  </div>
                </div>
              </div>
            </div>

            {/* Unlocked Achievements Showcase (C2) */}
            {profile.unlocked_achievements && profile.unlocked_achievements.length > 0 && (
              <div className="space-y-2">
                <div className="text-xs font-extrabold text-slate-300 flex items-center justify-between gap-1.5">
                  <span className="inline-flex items-center gap-1.5">
                    <Trophy weight="fill" className="w-3.5 h-3.5 text-amber-400" />
                    Huy Hiệu Thành Tựu ({profile.unlocked_achievements_count || profile.unlocked_achievements.length}/12)
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {profile.unlocked_achievements.map((ach) => (
                    <span
                      key={ach.key}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                        RARITY_BADGE_CLS[ach.rarity] || RARITY_BADGE_CLS.common
                      }`}
                    >
                      <Medal weight="fill" className="w-3 h-3 shrink-0" />
                      <span>{ach.title}</span>
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Recent Book Reviews */}
            {profile.recent_reviews && profile.recent_reviews.length > 0 && (
              <div className="space-y-2">
                <div className="text-xs font-extrabold text-slate-300 flex items-center gap-1.5">
                  <Star weight="fill" className="w-3.5 h-3.5 text-amber-400" />
                  Nhận Xét Truyện Gần Đây
                </div>
                <div className="space-y-2">
                  {profile.recent_reviews.map((rv) => (
                    <div
                      key={rv.id}
                      className="p-2.5 rounded-xl bg-[#131B2E] border border-slate-800 flex items-start gap-2.5"
                    >
                      {rv.book_cover && (
                        <img
                          src={getImageUrl(rv.book_cover)}
                          alt={rv.book_title}
                          className="w-9 h-12 rounded-lg object-cover border border-slate-700 shrink-0"
                        />
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-white truncate">{rv.book_title}</span>
                          <span className="text-[10px] font-bold text-amber-400 shrink-0 inline-flex items-center gap-0.5">
                            <Star weight="fill" className="w-3 h-3" /> {rv.rating}/5
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 line-clamp-2 mt-0.5">
                          {rv.comment}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Action Footer */}
            <div className="flex items-center gap-2 pt-1">
              {profile.can_direct_message && onStartDirectMessage && (
                <button
                  type="button"
                  data-testid="start-direct-message-btn"
                  disabled={startingDm}
                  onClick={() => onStartDirectMessage(profile.id, profile.name)}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors"
                >
                  {startingDm ? (
                    <SpinnerGap className="w-4 h-4 animate-spin" />
                  ) : (
                    <ChatCircle className="w-4 h-4" />
                  )}
                  <span>{startingDm ? 'Đang mở hộp thư...' : `Nhắn Tin Riêng Với ${profile.name}`}</span>
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-700 cursor-pointer"
              >
                Đóng
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

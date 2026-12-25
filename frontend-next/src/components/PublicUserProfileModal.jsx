'use client';
import React, { useState, useEffect } from 'react';
import { X, ChatCircle, Flame, Diamond, Star, BookOpenText, CalendarBlank, Shield, Crown, SpinnerGap, WarningCircle } from '@phosphor-icons/react';
import api, { getImageUrl } from '../api';
import AvatarFrame from './AvatarFrame';
import VirtualCharacterStage from './VirtualCharacterStage';
import { getCultivationRealm } from '../utils/gamification';

export default function PublicUserProfileModal({
  userId,
  onClose,
  onStartDirectMessage,
  startingDm = false,
}) {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!userId) {
      setProfile(null);
      setError('');
      return;
    }

    let active = true;
    setLoading(true);
    setError('');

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

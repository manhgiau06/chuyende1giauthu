'use client';
import React, { useState, useEffect } from 'react';
import { X, Trophy, Crown, Diamond, Flame, Star, Eye, Heart, BookOpenText, ArrowsClockwise, MagicWand } from '@phosphor-icons/react';
import api, { getImageUrl } from '../api';
import AvatarFrame from './AvatarFrame';
import VirtualCharacterStage from './VirtualCharacterStage';
import { getCultivationRealm } from '../utils/gamification';

export default function LeaderboardModal({ isOpen, onClose, onSelectBook, onOpenVirtualCharacter }) {
  const [tab, setTab] = useState('cultivators'); // 'cultivators' | 'wealthy' | 'mangas'
  const [data, setData] = useState({ top_cultivators: [], top_wealthy: [], top_mangas: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isOpen) {
      fetchLeaderboard();
    }
  }, [isOpen]);

  const fetchLeaderboard = async () => {
    try {
      setLoading(true);
      const res = await api.get('/leaderboard');
      setData({
        top_cultivators: res.data.top_cultivators || [],
        top_wealthy: res.data.top_wealthy || [],
        top_mangas: res.data.top_mangas || [],
      });
    } catch (err) {
      console.error('Error fetching leaderboard:', err);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const activeUsers = tab === 'cultivators' ? data.top_cultivators : data.top_wealthy;
  const top3 = activeUsers.slice(0, 3);
  const restUsers = activeUsers.slice(3);

  const podiumStyles = {
    1: {
      card: 'bg-gradient-to-b from-amber-500/20 via-slate-900 to-slate-950 border-amber-400/70 shadow-xl shadow-amber-500/15 sm:-translate-y-2',
      medal: 'Hạng 1 · Chí Tôn',
      medalBadge: 'bg-gradient-to-r from-amber-400 to-yellow-500 text-slate-950 font-black',
    },
    2: {
      card: 'bg-gradient-to-b from-slate-400/15 via-slate-900 to-slate-950 border-slate-400/50',
      medal: 'Hạng 2 · Tinh Quân',
      medalBadge: 'bg-slate-300 text-slate-950 font-extrabold',
    },
    3: {
      card: 'bg-gradient-to-b from-orange-600/15 via-slate-900 to-slate-950 border-orange-500/50',
      medal: 'Hạng 3 · Hộ Pháp',
      medalBadge: 'bg-gradient-to-r from-orange-400 to-amber-600 text-slate-950 font-extrabold',
    },
  };

  return (
    <div role="dialog" aria-modal="true" onClick={(e) => { if (e.target === e.currentTarget) onClose?.(); }} className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-1.5 sm:p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
      <div className="w-full max-w-4xl max-h-[95dvh] sm:max-h-[92vh] bg-[#0F172A] border border-amber-500/40 rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col text-slate-100">
        {/* Header */}
        <div
          data-keep-dark="true"
          className="px-3.5 sm:px-6 py-3 sm:py-4 bg-gradient-to-r from-slate-950 via-amber-950/40 to-indigo-950/60 border-b border-slate-800 flex items-center justify-between gap-2"
        >
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl bg-gradient-to-br from-amber-500/30 to-yellow-600/20 border border-amber-400/50 flex items-center justify-center text-amber-300 shadow-lg shadow-amber-500/20 shrink-0">
              <Trophy className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-xl font-black bg-gradient-to-r from-amber-200 via-yellow-300 to-amber-400 bg-clip-text text-transparent flex items-center gap-1.5 sm:gap-2 truncate">
                <span className="truncate">Bảng Phong Thần</span>
                
              </h2>
              <p className="hidden sm:block text-xs text-slate-400">
                Vinh danh Top Cao Thủ Tu Vi, Phú Hộ Linh Thạch & Siêu Phẩm Manga Thịnh Hành
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {onOpenVirtualCharacter && (
              <button
                type="button"
                onClick={() => {
                  onClose?.();
                  onOpenVirtualCharacter();
                }}
                className="inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white text-[11px] sm:text-xs font-extrabold shadow cursor-pointer whitespace-nowrap"
              >
                <MagicWand className="w-3.5 h-3.5" /> Nhân Vật<span className="hidden sm:inline"> Của Tôi</span>
              </button>
            )}
            <button
              onClick={onClose}
              className="p-1.5 sm:p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
             aria-label="Đóng">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="px-3 sm:px-6 pt-1.5 sm:pt-2 bg-[#131B2E] border-b border-slate-800 flex gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar shrink-0">
          <button
            onClick={() => setTab('cultivators')}
            className={`py-2.5 sm:py-3 px-3 sm:px-4 text-xs sm:text-sm font-bold border-b-2 flex items-center gap-1.5 sm:gap-2 whitespace-nowrap transition-colors cursor-pointer ${
              tab === 'cultivators'
                ? 'border-amber-400 text-amber-300 bg-amber-500/10 rounded-t-xl'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <Crown className="w-4 h-4 text-amber-400" />
            Top Cao Thủ Tu Vi
          </button>
          <button
            onClick={() => setTab('wealthy')}
            className={`py-2.5 sm:py-3 px-3 sm:px-4 text-xs sm:text-sm font-bold border-b-2 flex items-center gap-1.5 sm:gap-2 whitespace-nowrap transition-colors cursor-pointer ${
              tab === 'wealthy'
                ? 'border-cyan-400 text-cyan-300 bg-cyan-500/10 rounded-t-xl'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <Diamond className="w-4 h-4 text-cyan-400" />
            Top Phú Hộ Bảo Các
          </button>
          <button
            onClick={() => setTab('mangas')}
            className={`py-2.5 sm:py-3 px-3 sm:px-4 text-xs sm:text-sm font-bold border-b-2 flex items-center gap-1.5 sm:gap-2 whitespace-nowrap transition-colors cursor-pointer ${
              tab === 'mangas'
                ? 'border-rose-400 text-rose-300 bg-rose-500/10 rounded-t-xl'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <Flame className="w-4 h-4 text-rose-400" />
            Top Truyện Thịnh Hành
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-6 space-y-4 sm:space-y-6">
          {loading ? (
            <div className="py-20 flex flex-col items-center justify-center text-slate-400 gap-3">
              <ArrowsClockwise className="w-8 h-8 text-amber-400 animate-spin" />
              <p className="text-sm">Đang triệu hồi Thiên Bảng...</p>
            </div>
          ) : tab !== 'mangas' ? (
            <>
              {/* Top 3 Podium: Mobile shows Rank #1 full-width on top & #2/#3 side-by-side below; Desktop shows classic [2][1][3] */}
              {top3.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-4 pt-1 sm:pt-2">
                  {top3.map((u) => {
                    const st = podiumStyles[u.rank] || podiumStyles[3];
                    const realm = getCultivationRealm(u.level || 1);
                    const podiumOrderClass =
                      u.rank === 1
                        ? 'col-span-2 sm:col-span-1 order-1 sm:order-2'
                        : u.rank === 2
                          ? 'order-2 sm:order-1'
                          : 'order-3 sm:order-3';
                    return (
                      <div
                        key={u.id}
                        className={`rounded-2xl p-3 sm:p-5 border flex flex-col items-center text-center relative transition-transform ${podiumOrderClass} ${st.card}`}
                      >
                        <span className={`text-[10px] sm:text-[11px] px-2.5 sm:px-3 py-0.5 rounded-full mb-2 sm:mb-3 shadow ${st.medalBadge}`}>
                          {st.medal}
                        </span>

                        <div className="my-1.5 sm:my-2 flex flex-col items-center">
                          {u.virtual_character ? (
                            <VirtualCharacterStage
                              character={u.virtual_character}
                              size="sm"
                              interactive={true}
                              showNameplate={false}
                              className={`ring-2 ring-amber-400/50 shadow-xl ${
                                u.rank === 1 ? '!w-28 !h-36' : '!w-24 !h-32 sm:!w-28 sm:!h-36'
                              }`}
                            />
                          ) : (
                            <AvatarFrame
                              src={getImageUrl(u.avatar_url)}
                              frameUrl={getImageUrl(u.avatar_frame_url)}
                              alt={u.name}
                              size="xl"
                            />
                          )}
                        </div>

                        <h3 className="font-extrabold text-sm text-white mt-2 truncate max-w-full">
                          {u.name}
                        </h3>

                        {/* Active Glowing Title Badge */}
                        {u.active_title_name && (
                          <span className={`mt-1 text-[10px] px-2.5 py-0.5 rounded-full border font-bold inline-flex items-center gap-1 ${u.active_title_color || 'bg-amber-950 text-amber-300 border-amber-500/40'}`}>
                            {u.active_title_icon && <span>{u.active_title_icon}</span>}
                            <span>{u.active_title_name}</span>
                          </span>
                        )}

                        <span className={`mt-1.5 text-[10px] font-bold px-2 py-0.5 rounded-full border ${realm.badgeClass}`}>
                          {realm.icon} Lv.{u.level || 1} · {realm.title}
                        </span>

                        <div className="mt-3 pt-3 border-t border-slate-800/90 w-full flex items-center justify-around text-xs">
                          {tab === 'cultivators' ? (
                            <>
                              <div>
                                <div className="text-[10px] text-slate-400">Tu Vi Tích Lũy</div>
                                <div className="font-black text-amber-300 font-mono">{(u.exp || 0).toLocaleString('vi-VN')} EXP</div>
                              </div>
                              <div>
                                <div className="text-[10px] text-slate-400">Bảo Vật</div>
                                <div className="font-bold text-cyan-300">{u.treasures_count || 0} món</div>
                              </div>
                            </>
                          ) : (
                            <>
                              <div>
                                <div className="text-[10px] text-slate-400">Tổng Phú Quý</div>
                                <div className="font-black text-cyan-300 font-mono">{(u.total_wealth || 0).toLocaleString('vi-VN')} LT</div>
                              </div>
                              <div>
                                <div className="text-[10px] text-slate-400">Hiện Có</div>
                                <div className="font-bold text-amber-300 font-mono">{(u.spirit_stones || 0).toLocaleString('vi-VN')} LT</div>
                              </div>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Ranks 4 - 10 */}
              {restUsers.length > 0 && (
                <div className="space-y-2.5">
                  {restUsers.map((u) => {
                    const realm = getCultivationRealm(u.level || 1);
                    return (
                      <div
                        key={u.id}
                        className="px-4 py-3 rounded-2xl bg-[#131B2E] border border-slate-800 hover:border-slate-700 flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <span className="w-7 h-7 rounded-lg bg-slate-800 text-slate-300 font-mono text-xs font-black flex items-center justify-center shrink-0">
                            #{u.rank}
                          </span>
                          <AvatarFrame
                            src={getImageUrl(u.avatar_url)}
                            frameUrl={getImageUrl(u.avatar_frame_url)}
                            alt={u.name}
                            size="sm"
                          />
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-bold text-xs sm:text-sm text-white truncate">{u.name}</span>
                              {u.active_title_name && (
                                <span className={`text-[9px] px-2 py-0.2 rounded-full border font-bold ${u.active_title_color || 'bg-slate-800 text-amber-300 border-slate-700'}`}>
                                  {u.active_title_icon} {u.active_title_name}
                                </span>
                              )}
                            </div>
                            <span className={`text-[10px] font-semibold px-1.5 py-0.2 rounded border inline-block mt-0.5 ${realm.badgeClass}`}>
                              {realm.icon} Lv.{u.level || 1} · {realm.title}
                            </span>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          {tab === 'cultivators' ? (
                            <div className="font-black text-xs sm:text-sm text-amber-300 font-mono">
                              {(u.exp || 0).toLocaleString('vi-VN')} EXP
                            </div>
                          ) : (
                            <div className="font-black text-xs sm:text-sm text-cyan-300 font-mono">
                              {(u.total_wealth || 0).toLocaleString('vi-VN')} LT
                            </div>
                          )}
                          <div className="text-[10px] text-slate-400">
                            {u.treasures_count || 0} bảo vật mở khóa
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          ) : (
            /* TAB 3: TOP MANGAS */
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {data.top_mangas.map((b) => (
                <div
                  key={b.id}
                  onClick={() => {
                    onClose();
                    if (onSelectBook) onSelectBook(b);
                  }}
                  className="p-3.5 rounded-2xl bg-[#131B2E] border border-slate-800 hover:border-amber-500/50 transition-all flex items-center gap-3.5 cursor-pointer group"
                >
                  <div className={`w-8 h-8 rounded-xl font-black text-xs flex items-center justify-center shrink-0 ${
                    b.rank === 1
                      ? 'bg-gradient-to-br from-amber-400 to-yellow-600 text-slate-950 shadow-lg'
                      : b.rank === 2
                      ? 'bg-slate-300 text-slate-950'
                      : b.rank === 3
                      ? 'bg-orange-400 text-slate-950'
                      : 'bg-slate-800 text-slate-300'
                  }`}>
                    #{b.rank}
                  </div>

                  <img
                    src={getImageUrl(b.cover_image)}
                    alt={b.title}
                    className="w-12 h-16 object-cover rounded-lg border border-slate-700 shrink-0"
                  />

                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-xs sm:text-sm text-white group-hover:text-amber-300 truncate transition-colors">
                      {b.title}
                    </h4>
                    <p className="text-[11px] text-slate-400 truncate">
                      {b.author} • {b.category_name || 'Manga'}
                    </p>
                    <div className="flex items-center gap-3 mt-1.5 text-[11px] text-slate-300">
                      <span className="flex items-center gap-1 text-cyan-400">
                        <Eye className="w-3 h-3" /> {b.views_count} đọc
                      </span>
                      <span className="flex items-center gap-1 text-rose-400">
                        <Heart className="w-3 h-3" /> {b.wishlist_count} thích
                      </span>
                      <span className="flex items-center gap-1 text-amber-400">
                        <Star weight="fill" className="w-3 h-3" /> {b.avg_rating}
                      </span>
                    </div>
                  </div>

                  <span className="px-2.5 py-1.5 rounded-xl bg-blue-600/20 group-hover:bg-blue-600 text-blue-300 group-hover:text-white border border-blue-500/30 text-[11px] font-bold shrink-0 flex items-center gap-1 transition-colors">
                    <BookOpenText className="w-3 h-3" /> Xem
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

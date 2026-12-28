'use client';
import React, { useState, useEffect } from 'react';
import { X, Check, Flame, Gift, Scroll, Diamond, ArrowsClockwise } from '@phosphor-icons/react';
import api from '../api';
import { calculateLevelProgress } from '../utils/gamification';

const STREAK_REWARDS = [
  { day: 1, exp: 65, stones: 25, label: 'Ngày 1' },
  { day: 2, exp: 80, stones: 30, label: 'Ngày 2' },
  { day: 3, exp: 95, stones: 35, label: 'Ngày 3' },
  { day: 4, exp: 110, stones: 40, label: 'Ngày 4' },
  { day: 5, exp: 125, stones: 45, label: 'Ngày 5' },
  { day: 6, exp: 140, stones: 50, label: 'Ngày 6' },
  { day: 7, exp: 200, stones: 100, label: 'Ngày 7 (Đại Lễ)', special: true },
];

export default function DailyCheckinModal({ isOpen, onClose, user, onUpdateUser }) {
  const [activeTab, setActiveTab] = useState('checkin'); // 'checkin' | 'quests'
  const [submitting, setSubmitting] = useState(false);
  const [claimingKey, setClaimingKey] = useState(null);
  const [quests, setQuests] = useState([]);
  const [loadingQuests, setLoadingQuests] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (isOpen && user) {
      setResult(null);
      fetchQuests();
    }
  }, [isOpen, user]);

  const fetchQuests = async () => {
    try {
      setLoadingQuests(true);
      const res = await api.get('/user/quests');
      setQuests(res.data.quests || []);
    } catch (err) {
      console.error('Error fetching quests:', err);
    } finally {
      setLoadingQuests(false);
    }
  };

  if (!isOpen) return null;

  const streakDays = Number(user?.streak_days) || 1;
  const progress = calculateLevelProgress(user?.exp || 0, user?.level || 1);

  const todayStr = new Date().toISOString().slice(0, 10);
  const lastCheckinStr = user?.last_checkin_at
    ? new Date(user.last_checkin_at).toISOString().slice(0, 10)
    : null;
  const isCheckedInToday = lastCheckinStr === todayStr;

  const handleCheckin = async () => {
    try {
      setSubmitting(true);
      setResult(null);
      const res = await api.post('/user/checkin');
      if (res.data.user) {
        if (onUpdateUser) onUpdateUser(res.data.user);
        setResult({
          type: res.data.already_checked ? 'info' : 'success',
          text: res.data.message,
        });
        fetchQuests();
      }
    } catch (err) {
      setResult({
        type: 'error',
        text: err.response?.data?.message || 'Lỗi khi điểm danh.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleClaimQuest = async (questKey) => {
    try {
      setClaimingKey(questKey);
      setResult(null);
      const res = await api.post('/user/quests', { quest_key: questKey });
      if (res.data.user && onUpdateUser) {
        onUpdateUser(res.data.user);
      }
      if (res.data.quests) {
        setQuests(res.data.quests);
      }
      setResult({
        type: 'success',
        text: res.data.message || 'Nhận thưởng nhiệm vụ thành công!',
      });
    } catch (err) {
      setResult({
        type: 'error',
        text: err.response?.data?.message || 'Không thể nhận thưởng nhiệm vụ.',
      });
    } finally {
      setClaimingKey(null);
    }
  };

  const claimableCount = quests.filter((q) => q.completed && !q.claimed).length;

  return (
    <div role="dialog" aria-modal="true" onClick={(e) => { if (e.target === e.currentTarget) onClose?.(); }} className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-2 sm:p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-xl bg-[#0F172A] border border-amber-500/40 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92dvh] sm:max-h-[90vh]">
        {/* Header */}
        <div className="px-4 sm:px-6 py-3.5 sm:py-4 bg-gradient-to-r from-amber-600/30 via-slate-900 to-indigo-950/60 border-b border-slate-800 flex items-start sm:items-center justify-between gap-2.5 shrink-0">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-gradient-to-br from-amber-400 to-yellow-600 flex items-center justify-center text-slate-950 font-black shadow-lg shadow-amber-500/30 shrink-0">
              <Flame weight="fill" className="w-5 h-5" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 flex-wrap">
                <h3 className="font-bold text-white text-sm sm:text-base leading-snug">Tu Luyện Đường · Báo Danh</h3>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border whitespace-nowrap ${progress.badgeClass}`}>
                  {progress.title}
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-slate-400 mt-0.5 line-clamp-1">
                Báo danh & hoàn thành nhiệm vụ mỗi ngày để nhận Tu Vi & Linh Thạch
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-xl text-slate-400 hover:text-white bg-slate-800/70 sm:bg-transparent hover:bg-slate-800 flex items-center justify-center transition-colors cursor-pointer shrink-0"
            aria-label="Đóng"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Subtabs */}
        <div className="flex px-4 sm:px-6 bg-[#131B2E] border-b border-slate-800 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('checkin')}
            className={`py-2.5 sm:py-3 px-3 sm:px-4 text-xs font-bold border-b-2 flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              activeTab === 'checkin' ? 'border-amber-400 text-amber-300' : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <Flame className="w-3.5 h-3.5 text-orange-400" /> Điểm Danh 7 Ngày
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('quests')}
            className={`py-2.5 sm:py-3 px-3 sm:px-4 text-xs font-bold border-b-2 flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              activeTab === 'quests' ? 'border-cyan-400 text-cyan-300' : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <Scroll className="w-3.5 h-3.5 text-cyan-400" /> Nhiệm Vụ Ngày
            {claimableCount > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-rose-500 text-white text-[10px] font-black">
                {claimableCount}
              </span>
            )}
          </button>
        </div>

        <div className="p-4 sm:p-6 space-y-4 sm:space-y-5 overflow-y-auto flex-1">
          {/* User Cultivation Status Card */}
          <div className="p-4 bg-[#131B2E] rounded-2xl border border-slate-700/80 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <span className="text-lg">{progress.icon}</span>
                <span className="font-bold text-white">Cấp Độ {user?.level || 1}</span>
                <span className="text-slate-400">({progress.title})</span>
              </div>
              <div className="flex items-center gap-1.5 font-mono text-xs text-amber-300 font-bold">
                <Diamond className="w-3.5 h-3.5 text-cyan-400" />
                <span>{(user?.spirit_stones || 0).toLocaleString('vi-VN')} LT</span>
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono">
                <span>Tu Vi: {progress.currentExp} EXP</span>
                <span>Đột phá kế tiếp: {progress.nextExp || progress.nextLevelExp} EXP ({progress.percent}%)</span>
              </div>
              <div className="w-full h-2.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800 p-0.5">
                <div
                  className="h-full bg-gradient-to-r from-amber-500 via-yellow-400 to-indigo-500 rounded-full transition-all duration-500"
                  style={{ width: `${progress.percent}%` }}
                />
              </div>
            </div>
          </div>

          {result && (
            <div
              className={`p-3.5 rounded-xl text-xs font-semibold border ${
                result.type === 'success'
                  ? 'bg-emerald-950/80 text-emerald-300 border-emerald-500/40'
                  : result.type === 'info'
                  ? 'bg-blue-950/80 text-blue-300 border-blue-500/40'
                  : 'bg-rose-950/80 text-rose-300 border-rose-500/40'
              }`}
            >
              {result.text}
            </div>
          )}

          {activeTab === 'checkin' ? (
            <>
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-1 text-xs font-bold text-slate-300">
                  <span className="flex items-center gap-1.5 whitespace-nowrap">
                    <Flame className="w-4 h-4 text-orange-400 shrink-0" />
                    Chuỗi Báo Danh: <span className="text-amber-400">{streakDays} ngày</span>
                  </span>
                  <span className="text-[11px] text-slate-400 font-medium">Giữ chuỗi nhận Đại Lễ</span>
                </div>

                <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
                  {STREAK_REWARDS.map((item) => {
                    const activeDayIndex = ((streakDays - 1) % 7) + 1;
                    const isClaimed = isCheckedInToday ? item.day <= activeDayIndex : item.day < activeDayIndex;
                    const isCurrentTarget = !isCheckedInToday && item.day === activeDayIndex;

                    return (
                      <div
                        key={item.day}
                        className={`p-2 rounded-xl border text-center flex flex-col items-center justify-between gap-1 transition-all ${
                          item.special ? 'col-span-2 sm:col-span-1 ' : ''
                        }${
                          isClaimed
                            ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-300'
                            : isCurrentTarget
                            ? 'bg-amber-500/20 border-amber-400 text-amber-200 shadow-lg shadow-amber-500/10 scale-105'
                            : 'bg-slate-900/60 border-slate-800 text-slate-400'
                        }`}
                      >
                        <span className="text-[10px] font-bold">{item.label}</span>
                        <div className="my-1">
                          {isClaimed ? (
                            <Check className="w-4 h-4 text-emerald-400" />
                          ) : (
                            <Gift className={`w-4 h-4 ${item.special ? 'text-rose-400' : 'text-amber-400'}`} />
                          )}
                        </div>
                        <span className="text-[9px] font-mono font-bold text-amber-300">+{item.stones} LT</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                disabled={submitting || isCheckedInToday}
                onClick={handleCheckin}
                className={`w-full py-3.5 rounded-2xl font-black text-sm flex items-center justify-center gap-2 transition-all shadow-lg cursor-pointer ${
                  isCheckedInToday
                    ? 'bg-slate-800 text-emerald-400 border border-emerald-500/30 cursor-default'
                    : 'bg-gradient-to-r from-amber-500 via-yellow-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 shadow-amber-500/25 active:scale-98'
                }`}
              >
                {submitting ? (
                  'Đang hấp thụ linh khí...'
                ) : isCheckedInToday ? (
                  <>
                    <Check className="w-5 h-5" /> Đã Báo Danh Hôm Nay — Xem Tab Nhiệm Vụ Để Nhận Thêm LT!
                  </>
                ) : (
                  <>
                     Báo Danh Nhận Tu Vi & Linh Thạch Ngay
                  </>
                )}
              </button>
            </>
          ) : (
            /* DAILY QUESTS TAB */
            <div className="space-y-2.5">
              {loadingQuests ? (
                <div className="py-10 flex flex-col items-center justify-center text-slate-400 gap-2">
                  <ArrowsClockwise className="w-6 h-6 text-cyan-400 animate-spin" />
                  <span className="text-xs">Đang kiểm tra tiến độ tu luyện...</span>
                </div>
              ) : (
                quests.map((q) => (
                  <div
                    key={q.key}
                    className={`p-3 sm:p-3.5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 transition-all ${
                      q.claimed
                        ? 'bg-slate-900/50 border-slate-800 opacity-75'
                        : q.completed
                        ? 'bg-gradient-to-r from-amber-950/40 to-slate-900 border-amber-500/50 shadow-md'
                        : 'bg-[#131B2E] border-slate-800'
                    }`}
                  >
                    <div className="flex items-start sm:items-center gap-2.5 sm:gap-3 min-w-0">
                      <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-slate-900 border border-slate-700 flex items-center justify-center text-base sm:text-lg shrink-0">
                        {q.icon}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="font-bold text-xs sm:text-sm text-white leading-snug">{q.title}</div>
                        <p className="text-[11px] text-slate-400 line-clamp-2 mt-0.5">{q.desc}</p>
                        <div className="flex items-center gap-2 mt-1 text-[10px] font-mono font-bold">
                          <span className="text-amber-300">+{q.reward_stones} LT</span>
                          <span className="text-indigo-300">+{q.reward_exp} EXP</span>
                        </div>
                      </div>
                    </div>

                    <div className="shrink-0 flex justify-end sm:block">
                      {q.claimed ? (
                        <span className="px-3 py-1.5 rounded-xl bg-emerald-950/60 border border-emerald-500/30 text-emerald-400 text-[11px] font-bold flex items-center gap-1">
                          <Check className="w-3.5 h-3.5" /> Đã nhận
                        </span>
                      ) : q.completed ? (
                        <button
                          disabled={claimingKey === q.key}
                          onClick={() => handleClaimQuest(q.key)}
                          className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-extrabold text-xs shadow-md cursor-pointer active:scale-95"
                        >
                          {claimingKey === q.key ? '...' : 'Nhận Thưởng'}
                        </button>
                      ) : (
                        <span className="px-3 py-1.5 rounded-xl bg-slate-800 text-slate-400 text-[11px] font-semibold">
                          Chưa đạt
                        </span>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

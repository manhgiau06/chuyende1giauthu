'use client';
import React, { useState, useEffect, useRef } from 'react';
import {
  X, Sparkles, Gem, Volume2, VolumeX, History, Gift, Trophy, RefreshCw
} from 'lucide-react';
import api from '../api';

const DEFAULT_SEGMENTS = [
  { key: 'stones_15', label: '+15 💎 Linh Thạch', shortLabel: '+15 💎', icon: '💎', weight: 25, color: '#0284c7', accent: '#38bdf8' },
  { key: 'exp_80', label: '+80 Tu Vi EXP', shortLabel: '+80 EXP', icon: '⚡', weight: 20, color: '#4f46e5', accent: '#818cf8' },
  { key: 'stones_50', label: '+50 💎 Linh Thạch', shortLabel: '+50 💎', icon: '💠', weight: 14, color: '#0d9488', accent: '#2dd4bf' },
  { key: 'extend_7d', label: 'Lệnh Bài Gia Hạn +7 Ngày', shortLabel: 'Gia Hạn +7N', icon: '📜', weight: 11, color: '#d97706', accent: '#fbbf24' },
  { key: 'stones_25', label: '+25 💎 Linh Thạch', shortLabel: '+25 💎', icon: '✨', weight: 12, color: '#7c3aed', accent: '#a78bfa' },
  { key: 'voucher_15k', label: 'Voucher Giảm 15.000đ', shortLabel: 'Voucher 15K', icon: '🎫', weight: 9, color: '#db2777', accent: '#f472b6' },
  { key: 'exp_150', label: '+150 Tu Vi EXP', shortLabel: '+150 EXP', icon: '🔥', weight: 6, color: '#059669', accent: '#34d399' },
  { key: 'jackpot_200', label: 'GIẢI ĐẶC BIỆT +200 💎', shortLabel: '👑 +200 💎', icon: '👑', weight: 3, color: '#b45309', accent: '#fde047' },
];

function polarToCartesian(cx, cy, r, deg) {
  const rad = ((deg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function createSlicePath(cx, cy, r, startDeg, endDeg) {
  const start = polarToCartesian(cx, cy, r, endDeg);
  const end = polarToCartesian(cx, cy, r, startDeg);
  const largeArc = endDeg - startDeg <= 180 ? '0' : '1';
  return `M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 0 ${end.x} ${end.y} Z`;
}

export default function LuckyWheelModal({ isOpen, onClose, user, onUpdateUser }) {
  const [segments, setSegments] = useState(DEFAULT_SEGMENTS);
  const [freeSpinsLeft, setFreeSpinsLeft] = useState(0);
  const [paidCost, setPaidCost] = useState(30);
  const [stones, setStones] = useState(Number(user?.spirit_stones || 0));
  const [recentSpins, setRecentSpins] = useState([]);
  const [loading, setLoading] = useState(false);

  const [spinning, setSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [winResult, setWinResult] = useState(null);
  const [error, setError] = useState('');
  const [soundEnabled, setSoundEnabled] = useState(true);

  const spinTimerRef = useRef(null);
  const audioCtxRef = useRef(null);

  const playTone = (freq = 660, duration = 0.06, type = 'triangle', volume = 0.08) => {
    if (!soundEnabled) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtxRef.current) audioCtxRef.current = new Ctx();
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') ctx.resume();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(volume, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch {}
  };

  const playWinFanfare = (isJackpot = false) => {
    if (!soundEnabled) return;
    const notes = isJackpot ? [523, 659, 784, 1046, 1318] : [523, 659, 784, 1046];
    notes.forEach((n, idx) => {
      setTimeout(() => playTone(n, 0.22, 'sine', 0.12), idx * 95);
    });
  };

  const fetchWheelStatus = async () => {
    setLoading(true);
    try {
      const res = await api.get('/user/wheel');
      if (res.data.segments?.length) setSegments(res.data.segments);
      setFreeSpinsLeft(Number(res.data.free_spins_left || 0));
      setPaidCost(Number(res.data.paid_spin_cost || 30));
      setStones(Number(res.data.user_spirit_stones ?? user?.spirit_stones ?? 0));
      setRecentSpins(res.data.recent_spins || []);
    } catch (e) {
      setError(e.response?.data?.message || 'Không thể tải trạng thái vòng quay.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && user) {
      setError('');
      setWinResult(null);
      fetchWheelStatus();
    }
    return () => {
      if (spinTimerRef.current) clearTimeout(spinTimerRef.current);
    };
  }, [isOpen, user]);

  if (!isOpen) return null;

  const handleSpin = async () => {
    if (spinning) return;
    setError('');
    setWinResult(null);

    if (freeSpinsLeft <= 0 && stones < paidCost) {
      setError(`Bạn cần tối thiểu ${paidCost} 💎 Linh Thạch cho lượt quay thêm (hiện có ${stones} 💎).`);
      return;
    }

    setSpinning(true);
    try {
      const res = await api.post('/user/wheel');
      const { prize_index, prize, message, voucher_code, user: updatedUser, recent_spins } = res.data;

      // Calculate exact target angle so segment center aligns under 12 o'clock pointer
      const count = segments.length || 8;
      const sliceDeg = 360 / count;
      const centerAngle = prize_index * sliceDeg + sliceDeg / 2;
      const jitter = (Math.random() - 0.5) * (sliceDeg * 0.45);
      const targetMod = (360 - centerAngle + jitter + 360) % 360;
      const currentMod = ((rotation % 360) + 360) % 360;
      const delta = (targetMod - currentMod + 360) % 360;
      const nextRotation = rotation + 6 * 360 + delta;

      setRotation(nextRotation);

      // Simulate decelerating peg tick clicks
      const tickDelays = [120, 240, 380, 540, 720, 940, 1200, 1520, 1900, 2350, 2900, 3550, 4150];
      tickDelays.forEach((ms) => {
        setTimeout(() => playTone(880, 0.03, 'square', 0.035), ms);
      });

      spinTimerRef.current = setTimeout(() => {
        setSpinning(false);
        setFreeSpinsLeft(0);
        setWinResult({ prize, message, voucher_code });
        if (updatedUser) {
          setStones(Number(updatedUser.spirit_stones || 0));
          if (onUpdateUser) onUpdateUser(updatedUser);
        }
        if (recent_spins) setRecentSpins(recent_spins);
        playWinFanfare(prize?.key === 'jackpot_200');
      }, 4600);
    } catch (e) {
      setSpinning(false);
      setError(e.response?.data?.message || 'Không thể quay thưởng lúc này!');
    }
  };

  const count = segments.length;
  const sliceDeg = 360 / count;

  return (
    <div onClick={(e) => { if (e.target === e.currentTarget) onClose?.(); }} className="modal-overlay">
      <div className="glass-panel w-full max-w-4xl p-6 relative bg-[#0B1221] border border-amber-500/35 shadow-[0_0_60px_rgba(245,158,11,0.18)] max-h-[92vh] overflow-y-auto">
        <div className="absolute top-4 right-4 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSoundEnabled((s) => !s)}
            title={soundEnabled ? 'Tắt âm thanh' : 'Bật âm thanh'}
            className="p-2 rounded-full bg-slate-800/90 hover:bg-slate-700 text-slate-300 cursor-pointer"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 text-amber-400" /> : <VolumeX className="w-4 h-4 text-slate-500" />}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full bg-slate-800/90 hover:bg-slate-700 text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Header */}
        <div className="flex flex-wrap items-center gap-3 mb-5 pr-20">
          <div className="p-3 rounded-2xl bg-gradient-to-br from-amber-500/25 to-pink-500/25 border border-amber-400/40 text-amber-300 shadow-inner">
            <Gift className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-2xl font-black bg-gradient-to-r from-amber-200 via-yellow-300 to-pink-300 bg-clip-text text-transparent">
              Vòng Quay Bảo Khố Linh Thạch
            </h2>
            <p className="text-xs text-slate-400">
              Mỗi ngày tặng 1 lượt quay MIỄN PHÍ · Cơ hội nổ hũ +200 💎, Voucher 15K & Lệnh Bài Gia Hạn!
            </p>
          </div>
          <div className="ml-auto px-3.5 py-1.5 rounded-xl bg-slate-900 border border-cyan-500/30 flex items-center gap-1.5 text-sm font-black text-cyan-300">
            <Gem className="w-4 h-4 text-cyan-400" />
            {stones.toLocaleString('vi-VN')} 💎
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-200 text-xs font-semibold">
            {error}
          </div>
        )}

        {winResult && (
          <div className="mb-5 p-4 rounded-2xl bg-gradient-to-r from-amber-500/20 via-yellow-500/15 to-emerald-500/20 border border-amber-400/50 flex flex-col sm:flex-row items-center justify-between gap-3 animate-in fade-in zoom-in-95 duration-300">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-amber-400/20 border border-amber-300/50 flex items-center justify-center text-2xl">
                {winResult.prize?.icon || '🎉'}
              </div>
              <div>
                <div className="text-sm font-black text-amber-200">{winResult.message}</div>
                {winResult.voucher_code && (
                  <div className="text-xs text-emerald-300 font-mono mt-0.5">
                    Mã ưu đãi đã thêm vào túi: <strong>{winResult.voucher_code}</strong>
                  </div>
                )}
              </div>
            </div>
            <span className="px-3 py-1 rounded-full bg-amber-400 text-slate-950 font-black text-xs shrink-0">
              ĐÃ NHẬN THƯỞNG
            </span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* LEFT: 8-SEGMENT ANIMATED SVG WHEEL */}
          <div className="lg:col-span-7 flex flex-col items-center">
            <div className="relative w-[310px] h-[310px] sm:w-[360px] sm:h-[360px] flex items-center justify-center">
              {/* Ambient Glow */}
              <div className="absolute inset-4 rounded-full bg-amber-500/15 blur-2xl pointer-events-none" />

              {/* Top Pointer Arrow (12 o'clock) */}
              <div className="absolute -top-2 left-1/2 -translate-x-1/2 z-30 drop-shadow-[0_4px_10px_rgba(0,0,0,0.85)]">
                <svg width="36" height="42" viewBox="0 0 36 42">
                  <polygon
                    points="18,40 3,8 33,8"
                    fill="#fbbf24"
                    stroke="#78350f"
                    strokeWidth="2.5"
                  />
                  <circle cx="18" cy="11" r="4.5" fill="#fef3c7" />
                </svg>
              </div>

              {/* Rotating Wheel SVG */}
              <div
                data-keep-dark="true"
                className="w-full h-full rounded-full p-2.5 bg-gradient-to-br from-amber-300 via-yellow-600 to-amber-900 shadow-[0_0_40px_rgba(251,191,36,0.3)] relative"
              >
                {/* 16 Pulsing Rim Lights */}
                {Array.from({ length: 16 }).map((_, i) => {
                  const angle = (i * 360) / 16;
                  const rad = ((angle - 90) * Math.PI) / 180;
                  const left = 50 + 48 * Math.cos(rad);
                  const top = 50 + 48 * Math.sin(rad);
                  return (
                    <span
                      key={i}
                      className={`absolute w-2 h-2 rounded-full -translate-x-1/2 -translate-y-1/2 z-20 ${
                        i % 2 === 0
                          ? 'bg-amber-100 shadow-[0_0_8px_#fef08a] animate-pulse'
                          : 'bg-pink-300 shadow-[0_0_8px_#f9a8d4]'
                      }`}
                      style={{ left: `${left}%`, top: `${top}%` }}
                    />
                  );
                })}

                <svg
                  viewBox="0 0 400 400"
                  className="w-full h-full rounded-full drop-shadow-2xl"
                  style={{
                    transform: `rotate(${rotation}deg)`,
                    transition: spinning ? 'transform 4.6s cubic-bezier(0.12, 0.86, 0.16, 1)' : 'none',
                  }}
                >
                  <defs>
                    {segments.map((seg, idx) => (
                      <radialGradient key={seg.key} id={`wg-${idx}`} cx="50%" cy="50%" r="65%">
                        <stop offset="15%" stopColor={seg.accent} />
                        <stop offset="100%" stopColor={seg.color} />
                      </radialGradient>
                    ))}
                  </defs>

                  {segments.map((seg, idx) => {
                    const start = idx * sliceDeg;
                    const end = start + sliceDeg;
                    const mid = start + sliceDeg / 2;
                    const textPos = polarToCartesian(200, 200, 126, mid);
                    const iconPos = polarToCartesian(200, 200, 160, mid);

                    return (
                      <g key={seg.key}>
                        <path
                          d={createSlicePath(200, 200, 196, start, end)}
                          fill={`url(#wg-${idx})`}
                          stroke="#fde68a"
                          strokeWidth="2"
                        />
                        <text
                          x={iconPos.x}
                          y={iconPos.y}
                          textAnchor="middle"
                          dominantBaseline="central"
                          fontSize="22"
                          transform={`rotate(${mid}, ${iconPos.x}, ${iconPos.y})`}
                        >
                          {seg.icon}
                        </text>
                        <text
                          x={textPos.x}
                          y={textPos.y}
                          textAnchor="middle"
                          dominantBaseline="central"
                          fill="#ffffff"
                          fontWeight="900"
                          fontSize="13.5"
                          style={{ textShadow: '0 1px 4px rgba(0,0,0,0.85)' }}
                          transform={`rotate(${mid}, ${textPos.x}, ${textPos.y})`}
                        >
                          {seg.shortLabel}
                        </text>
                      </g>
                    );
                  })}
                  <circle cx="200" cy="200" r="196" fill="none" stroke="#fef08a" strokeWidth="4" />
                </svg>

                {/* Center Spin Button */}
                <button
                  type="button"
                  onClick={handleSpin}
                  disabled={spinning || loading}
                  className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-30 w-20 h-20 rounded-full bg-gradient-to-br from-amber-300 via-yellow-500 to-orange-600 border-4 border-amber-100 shadow-[0_0_25px_rgba(251,191,36,0.75)] hover:scale-105 active:scale-95 transition-transform flex flex-col items-center justify-center text-slate-950 font-black cursor-pointer disabled:opacity-70"
                >
                  <span className="text-sm leading-none">{spinning ? '...' : 'QUAY'}</span>
                  <span className="text-[10px] font-extrabold mt-0.5">
                    {freeSpinsLeft > 0 ? 'MIỄN PHÍ' : `${paidCost} 💎`}
                  </span>
                </button>
              </div>
            </div>

            {/* Big CTA Button Under Wheel */}
            <div className="mt-5 w-full max-w-xs">
              <button
                type="button"
                onClick={handleSpin}
                disabled={spinning || loading}
                className={`w-full py-3 px-6 rounded-2xl font-black text-sm shadow-xl flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60 ${
                  freeSpinsLeft > 0
                    ? 'bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 shadow-emerald-500/25'
                    : 'bg-gradient-to-r from-amber-500 via-yellow-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 shadow-amber-500/25'
                }`}
              >
                <Sparkles className={`w-4 h-4 ${spinning ? 'animate-spin' : ''}`} />
                {spinning
                  ? 'Đang quay bảo khố...'
                  : freeSpinsLeft > 0
                  ? '🎁 Quay Miễn Phí Hôm Nay (Còn 1 lượt)'
                  : `Quay Tiếp (${paidCost} 💎 Linh Thạch)`}
              </button>
            </div>
          </div>

          {/* RIGHT: PRIZE RATES & HISTORY */}
          <div className="lg:col-span-5 space-y-4">
            {/* Prize Rates Table */}
            <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-700/80 space-y-2.5">
              <div className="text-xs font-extrabold text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                <Trophy className="w-4 h-4" /> Cơ Cấu Giải Thưởng & Tỉ Lệ Rơi
              </div>
              <div className="grid grid-cols-1 gap-1.5 text-xs">
                {segments.map((s) => (
                  <div
                    key={s.key}
                    className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg border ${
                      s.key === 'jackpot_200'
                        ? 'bg-amber-500/15 border-amber-400/40 text-amber-200 font-bold'
                        : 'bg-slate-950/60 border-white/5 text-slate-200'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span>{s.icon}</span>
                      <span>{s.label}</span>
                    </span>
                    <span className="font-mono text-[11px] font-bold text-slate-400">{s.weight}%</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Spin History */}
            <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-700/80 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-cyan-300 uppercase tracking-wider flex items-center gap-1.5">
                  <History className="w-4 h-4" /> Lịch Sử Quay Gần Đây
                </span>
                <button
                  type="button"
                  onClick={fetchWheelStatus}
                  className="text-slate-400 hover:text-white cursor-pointer"
                  title="Tải lại"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>
              </div>
              {recentSpins.length === 0 ? (
                <div className="text-xs text-slate-500 py-3 text-center">
                  Bạn chưa quay lần nào. Thử vận may với lượt miễn phí ngay!
                </div>
              ) : (
                <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                  {recentSpins.map((sp) => (
                    <div
                      key={sp.id}
                      className="flex items-center justify-between text-[11px] px-2.5 py-1.5 rounded-lg bg-slate-950/70 border border-white/5"
                    >
                      <span className="font-semibold text-slate-200 truncate pr-2">{sp.prize_label}</span>
                      <span className="text-slate-500 shrink-0 font-mono">
                        {sp.is_free ? 'Miễn phí' : `-${sp.cost_stones}💎`}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

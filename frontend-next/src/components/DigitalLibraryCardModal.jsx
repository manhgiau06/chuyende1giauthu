'use client';
import React, { useState } from 'react';
import { X, Printer, Copy, Check, ShieldCheck, BookOpenText, ArrowClockwise, Diamond, WifiHigh, Medal, QrCode } from '@phosphor-icons/react';
import { QRCodeSVG } from 'qrcode.react';
import { getImageUrl } from '../api';
import AvatarFrame from './AvatarFrame';
import { calculateLevelProgress } from '../utils/gamification';

function getVipCardTier(user) {
  const lvl = Number(user?.level || 1);
  if (lvl >= 50 || user?.role === 'admin') {
    return {
      key: 'supreme',
      name: 'CHÍ TÔN',
      engName: 'SUPREME VIP',
      icon: '',
      borrowLimit: '10 cuốn / 30 ngày',
      renewLimit: '03 lần (+7 ngày/lần)',
      perk: 'Ưu tiên giữ sách 72h & Freeship toàn quốc',
      frontBg: 'from-[#1a1305] via-[#3b290a] to-[#0c0a09]',
      backBg: 'from-[#0f0c05] via-[#261b08] to-[#0a0a0c]',
      borderClass: 'border-amber-400/70 shadow-[0_0_40px_rgba(251,191,36,0.28)]',
      badgeClass: 'bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-400 text-slate-950',
      accentText: 'text-amber-300',
    };
  }
  if (lvl >= 20 || user?.role === 'librarian') {
    return {
      key: 'gold',
      name: 'HOÀNG KIM',
      engName: 'GOLD MEMBER',
      icon: '',
      borrowLimit: '7 cuốn / 21 ngày',
      renewLimit: '02 lần (+7 ngày/lần)',
      perk: 'Ưu tiên đặt trước sách hot & Quà sinh nhật LT',
      frontBg: 'from-[#422006] via-[#854d0e] to-[#713f12]',
      backBg: 'from-[#2e1705] via-[#5c360a] to-[#1c1004]',
      borderClass: 'border-yellow-400/60 shadow-[0_0_35px_rgba(234,179,8,0.25)]',
      badgeClass: 'bg-gradient-to-r from-yellow-300 to-amber-400 text-slate-950',
      accentText: 'text-yellow-300',
    };
  }
  if (lvl >= 8) {
    return {
      key: 'silver',
      name: 'BẠC',
      engName: 'SILVER ELITE',
      icon: '',
      borrowLimit: '5 cuốn / 14 ngày',
      renewLimit: '02 lần (+7 ngày/lần)',
      perk: 'Tích điểm +10% EXP khi đọc thử & đánh giá',
      frontBg: 'from-[#1e293b] via-[#334155] to-[#1e1b4b]',
      backBg: 'from-[#0f172a] via-[#1e293b] to-[#171738]',
      borderClass: 'border-slate-300/50 shadow-[0_0_30px_rgba(148,163,184,0.22)]',
      badgeClass: 'bg-gradient-to-r from-slate-200 to-indigo-200 text-slate-900',
      accentText: 'text-sky-300',
    };
  }
  return {
    key: 'bronze',
    name: 'ĐỒNG',
    engName: 'BRONZE READER',
    icon: '',
    borrowLimit: '3 cuốn / 14 ngày',
    renewLimit: '01 lần (+7 ngày)',
    perk: 'Mượn miễn phí & Đọc thử Sách Lật 3D không giới hạn',
    frontBg: 'from-[#172554] via-[#1e3a8a] to-[#0f766e]',
    backBg: 'from-[#0f172a] via-[#172554] to-[#134e4a]',
    borderClass: 'border-cyan-400/50 shadow-[0_0_30px_rgba(56,189,248,0.22)]',
    badgeClass: 'bg-gradient-to-r from-cyan-300 to-teal-300 text-slate-950',
    accentText: 'text-cyan-300',
  };
}

export default function DigitalLibraryCardModal({ isOpen, onClose, user }) {
  const [copied, setCopied] = useState(false);
  const [isFlipped, setIsFlipped] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50 });

  if (!isOpen || !user) return null;

  const memberCode = `LIB-${String(user.id).padStart(6, '0')}`;
  const realm = calculateLevelProgress(user.exp || 0, user.level || 1);
  const tier = getVipCardTier(user);

  const qrData = JSON.stringify({
    type: 'LIBRARY_READER_CARD',
    reader_id: user.id,
    name: user.name,
    email: user.email,
    code: memberCode,
    tier: tier.engName,
    level: user.level || 1,
  });

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const ry = (px - 0.5) * 16;
    const rx = (0.5 - py) * 14;
    setTilt({ rx, ry, gx: Math.round(px * 100), gy: Math.round(py * 100) });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50 });
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(memberCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div role="dialog" aria-modal="true" onClick={(e) => { if (e.target === e.currentTarget) onClose?.(); }} className="modal-overlay">
      <div className="glass-panel w-full max-w-xl p-6 relative bg-[#0F172A] border border-slate-700/80 shadow-2xl text-slate-100 max-h-[92vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white bg-[#161F30] hover:bg-slate-800 p-1.5 rounded-full transition-all cursor-pointer print:hidden"
         aria-label="Đóng">
          <X className="w-5 h-5" />
        </button>

        {/* Modal Title */}
        <div className="text-center mb-5">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-950/80 text-indigo-300 border border-indigo-600/50 rounded-full text-xs font-bold mb-2">
             THẺ TỪ 3D HOLOGRAM VIP
          </div>
          <h2 className="text-2xl font-black text-white tracking-tight">Thẻ Thư Viện Số 4.0</h2>
          <p className="text-xs text-slate-400">Di chuột để nghiêng ánh hologram · Bấm trực tiếp vào thẻ để lật 2 mặt</p>
        </div>

        {/* 3D INTERACTIVE FLIP CARD STAGE */}
        <div
          data-keep-dark="true"
          className="w-full mx-auto cursor-pointer select-none"
          style={{ perspective: '1400px' }}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          onClick={() => setIsFlipped((f) => !f)}
        >
          <div
            className="relative w-full transition-transform duration-700"
            style={{
              height: '286px',
              transformStyle: 'preserve-3d',
              transform: `rotateX(${tilt.rx}deg) rotateY(${(isFlipped ? 180 : 0) + tilt.ry}deg)`,
              transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            {/* ================= FRONT FACE ================= */}
            <div
              className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${tier.frontBg} p-5 text-white border ${tier.borderClass} overflow-hidden flex flex-col justify-between`}
              style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}
            >
              {/* Dynamic Rainbow Hologram Foil Glare */}
              <div
                className="absolute inset-0 pointer-events-none opacity-45 mix-blend-overlay transition-opacity"
                style={{
                  background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.85) 0%, rgba(56,189,248,0.4) 24%, rgba(244,114,182,0.35) 48%, rgba(250,204,21,0.25) 70%, transparent 100%)`,
                }}
              />
              {/* Subtle geometric grid watermark */}
              <div
                className="absolute inset-0 pointer-events-none opacity-[0.07]"
                style={{
                  backgroundImage:
                    'linear-gradient(rgba(255,255,255,.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.5) 1px, transparent 1px)',
                  backgroundSize: '24px 24px',
                }}
              />

              {/* Top Bar: Brand + Tier Badge + Chip */}
              <div className="relative z-10 flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-white/15 backdrop-blur-md flex items-center justify-center border border-white/30 shadow-inner">
                    <BookOpenText className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <div className="text-[11px] font-black tracking-wider uppercase text-white">
                      TRI THỨC SỐ MANGA 4.0
                    </div>
                    <div className="text-[9px] text-white/70 tracking-[0.2em] font-mono">
                      HOLOGRAM SMART CARD
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider shadow ${tier.badgeClass}`}
                  >
                    {tier.icon} HẠNG {tier.name}
                  </span>
                  <WifiHigh className="w-4 h-4 text-white/60 rotate-90" />
                </div>
              </div>

              {/* Middle Row: AvatarFrame + Identity + Title Badge + Realm */}
              <div className="relative z-10 flex items-center gap-4 my-1">
                <div className="pl-1.5 pt-1 shrink-0">
                  <AvatarFrame
                    src={getImageUrl(user.avatar_url)}
                    frameUrl={getImageUrl(user.avatar_frame_url)}
                    size="lg"
                    alt={user.name}
                  />
                </div>

                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-base sm:text-lg font-black tracking-wide truncate text-white uppercase drop-shadow">
                      {user.name}
                    </span>
                  </div>

                  {/* Active Glowing Title Badge */}
                  {user.active_title_name ? (
                    <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-black/45 border border-amber-400/50 text-amber-200 shadow-[0_0_12px_rgba(251,191,36,0.3)]">
                      {user.active_title_icon && <span>{user.active_title_icon}</span>}
                      <span className={user.active_title_color || 'text-amber-300'}>{user.active_title_name}</span>
                    </div>
                  ) : (
                    <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-white/15 border border-white/20 text-white/90">
                      <ShieldCheck className="w-3 h-3 text-emerald-300" /> Thành viên chính thức
                    </div>
                  )}

                  {/* Cultivation Realm & Level */}
                  <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-black/35 border border-white/15 text-white/95">
                      {realm.icon} Cấp {user.level || 1} · {realm.title}
                    </span>
                  </div>

                  <div className="text-[11px] font-mono text-white/75 truncate">{user.email}</div>
                </div>

                {/* EMV Gold Chip */}
                <div className="hidden sm:flex w-11 h-8 rounded-md bg-gradient-to-br from-amber-200 via-yellow-300 to-amber-500 border border-amber-300 shadow-md items-center justify-center shrink-0">
                  <div className="w-8 h-5 border border-amber-700/40 rounded grid grid-cols-3 gap-0.5 p-0.5">
                    <div className="border-r border-amber-700/35" />
                    <div className="border-r border-amber-700/35" />
                    <div />
                  </div>
                </div>
              </div>

              {/* Bottom Embossed Row */}
              <div className="relative z-10 pt-2.5 border-t border-white/20 flex items-end justify-between">
                <div>
                  <div className="text-[9px] uppercase tracking-widest text-white/60 font-mono">MÃ THẺ ĐỊNH DANH</div>
                  <div className={`text-base font-black font-mono tracking-[0.18em] ${tier.accentText} drop-shadow`}>
                    {memberCode}
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {user.role === 'reader' ? (
                    <div className="text-right">
                      <div className="text-[9px] uppercase text-white/60 font-mono">LINH THẠCH</div>
                      <div className="text-xs font-black text-cyan-300 flex items-center justify-end gap-1">
                        <Diamond className="w-3 h-3" /> {(user.spirit_stones || 0).toLocaleString('vi-VN')}
                      </div>
                    </div>
                  ) : (
                    <div className="text-right">
                      <div className="text-[9px] uppercase text-white/60 font-mono">ĐẶC QUYỀN</div>
                      <div className="text-xs font-black text-amber-300">
                        {user.role === 'admin' ? 'QUẢN TRỊ VIÊN' : 'THỦ THƯ'}
                      </div>
                    </div>
                  )}
                  <div className="text-right border-l border-white/20 pl-3">
                    <div className="text-[9px] uppercase text-white/60 font-mono">HIỆU LỰC</div>
                    <div className="text-xs font-extrabold text-white">VĨNH VIỄN</div>
                  </div>
                </div>
              </div>
            </div>

            {/* ================= BACK FACE ================= */}
            <div
              className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${tier.backBg} text-white border ${tier.borderClass} overflow-hidden flex flex-col justify-between`}
              style={{
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
                transform: 'rotateY(180deg)',
              }}
            >
              {/* Magnetic Stripe */}
              <div className="w-full h-10 bg-gradient-to-r from-slate-950 via-black to-slate-950 mt-4 border-y border-white/10 flex items-center justify-between px-5">
                <span className="text-[9px] font-mono tracking-[0.25em] text-slate-500">AUTHORIZED DIGITAL PASS</span>
                <span className="text-[10px] font-mono font-bold text-amber-300">{tier.engName}</span>
              </div>

              {/* Center: QR Code + Privileges & Rules */}
              <div className="px-5 py-3 flex items-center gap-4 flex-1">
                <div className="p-2 bg-white rounded-xl shadow-lg border-2 border-white/40 shrink-0 flex flex-col items-center">
                  <QRCodeSVG
                    value={qrData}
                    size={108}
                    level="M"
                    bgColor="#ffffff"
                    fgColor="#0f172a"
                  />
                  <span className="text-[8px] font-mono font-bold text-slate-700 mt-1">{memberCode}</span>
                </div>

                <div className="flex-1 min-w-0 space-y-2 text-[11px]">
                  <div className="font-extrabold text-amber-300 uppercase tracking-wider flex items-center gap-1 text-xs">
                    <Medal className="w-3.5 h-3.5" /> Đặc Quyền Hạng {tier.name}
                  </div>
                  <ul className="space-y-1 text-slate-200 leading-snug">
                    <li>• Hạn mức mượn: <strong className="text-white">{tier.borrowLimit}</strong></li>
                    <li>• Gia hạn online: <strong className="text-white">{tier.renewLimit}</strong></li>
                    <li>• Ưu đãi: <strong className="text-emerald-300">{tier.perk}</strong></li>
                    <li className="text-[10px] text-slate-400">
                      • Quét mã QR này tại quầy để mượn/trả nhanh không cần thẻ giấy.
                    </li>
                  </ul>
                </div>
              </div>

              {/* Bottom Barcode Strip */}
              <div className="px-5 pb-3.5 pt-2 border-t border-white/10 flex items-center justify-between">
                <div className="text-[9px] text-slate-400 font-mono">
                  HOTLINE: 1900-MANGA · THUVIENONLINE.VN
                </div>
                <div className="flex items-end gap-[2px] bg-white/95 px-2 py-1 rounded">
                  {[3, 1, 2, 4, 1, 3, 2, 1, 4, 2, 1, 3, 1, 2, 4, 1, 2, 3, 2, 1].map((h, idx) => (
                    <div key={idx} className="bg-slate-900 w-[2px]" style={{ height: `${h * 3 + 4}px` }} />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Flip Toggle Indicator Bar */}
        <div className="mt-4 flex items-center justify-center print:hidden">
          <button
            type="button"
            onClick={() => setIsFlipped((f) => !f)}
            className="px-4 py-1.5 rounded-full bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-400/40 text-indigo-300 text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
          >
            <ArrowClockwise className={`w-3.5 h-3.5 transition-transform duration-500 ${isFlipped ? 'rotate-180' : ''}`} />
            {isFlipped ? 'Lật Về Mặt Trước (Avatar & Hạng VIP)' : 'Lật Mặt Sau (Mã QR Quét Quầy & Đặc Quyền)'}
          </button>
        </div>

        {/* Tier Summary Strip */}
        <div className="mt-4 p-3.5 bg-[#161F30] border border-slate-700/80 rounded-xl text-xs text-slate-300 space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-slate-400">Hạng thẻ hiện tại:</span>
            <span className={`font-extrabold ${tier.accentText}`}>
              {tier.icon} Hạng {tier.name} (Cấp {user.level || 1})
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="font-semibold text-slate-400">Trạng thái thẻ:</span>
            <span className="text-emerald-400 font-bold flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500" /> Đang hoạt động
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="font-semibold text-slate-400">Hạn mức mượn ưu đãi:</span>
            <span className="text-sky-300 font-bold">{tier.borrowLimit}</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-4 flex gap-3 print:hidden">
          <button
            onClick={handleCopyCode}
            className="flex-1 btn-secondary py-2.5 justify-center text-xs flex items-center gap-2 cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Đã sao chép mã!' : 'Sao Chép Mã Thẻ'}
          </button>

          <button
            onClick={handlePrint}
            className="flex-1 btn-primary py-2.5 justify-center text-xs flex items-center gap-2 cursor-pointer"
          >
            <Printer className="w-4 h-4" /> In / Tải Thẻ
          </button>
        </div>
      </div>
    </div>
  );
}

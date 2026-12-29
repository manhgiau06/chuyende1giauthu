'use client';
import React, { useState, useId } from 'react';
import { getImageUrl } from '../api';

const EMOTE_LINES = [
  'Hôm nay đọc thêm 20 trang truyện nhé!',
  'Bộ đồ này trông rất hợp đấy!',
  'Điểm danh nhận Linh Thạch nào!',
  'Mình sẽ đồng hành cùng bạn leo Thiên Bảng!',
  'Đừng quên xem siêu phẩm mới lên kệ nhé!',
];

function darkenHex(hex, amount = 28) {
  try {
    const clean = (hex || '#FDE2C8').replace('#', '');
    const r = Math.max(0, parseInt(clean.slice(0, 2), 16) - amount);
    const g = Math.max(0, parseInt(clean.slice(2, 4), 16) - amount);
    const b = Math.max(0, parseInt(clean.slice(4, 6), 16) - amount);
    return `rgb(${r},${g},${b})`;
  } catch {
    return '#E5B89B';
  }
}

/* ============================================================================
   LAYER 1: BACKGROUNDS (5 Handcrafted Scenes)
   ============================================================================ */
function renderBackgroundLayer(item, uid) {
  const key = item?.asset_key || 'bg_library_warm';
  if (item?.image_url) {
    return (
      <image
        href={getImageUrl(item.image_url)}
        x="0"
        y="0"
        width="320"
        height="400"
        preserveAspectRatio="xMidYMid slice"
      />
    );
  }

  switch (key) {
    case 'bg_konoha_sunset':
      return (
        <g>
          <defs>
            <linearGradient id={`${uid}-bg`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#7C2D12" />
              <stop offset="48%" stopColor="#EA580C" />
              <stop offset="80%" stopColor="#FBBF24" />
              <stop offset="100%" stopColor="#451A03" />
            </linearGradient>
          </defs>
          <rect width="320" height="400" fill={`url(#${uid}-bg)`} />
          <circle cx="160" cy="205" r="76" fill="#FEF08A" opacity="0.88" />
          <path d="M0 300 Q80 250 165 288 T320 278 L320 400 L0 400 Z" fill="#431407" opacity="0.72" />
          <path d="M0 340 Q100 315 210 342 T320 330 L320 400 L0 400 Z" fill="#270D04" />
          {/* Drifting leaves */}
          <ellipse cx="62" cy="95" rx="9" ry="4" transform="rotate(-25 62 95)" fill="#FDE047" opacity="0.85" />
          <ellipse cx="256" cy="128" rx="8" ry="3.5" transform="rotate(32 256 128)" fill="#FED7AA" opacity="0.8" />
          <ellipse cx="220" cy="70" rx="7" ry="3" transform="rotate(-18 220 70)" fill="#FB923C" opacity="0.9" />
        </g>
      );

    case 'bg_grand_line':
      return (
        <g>
          <defs>
            <linearGradient id={`${uid}-bg`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0369A1" />
              <stop offset="55%" stopColor="#38BDF8" />
              <stop offset="72%" stopColor="#BAE6FD" />
              <stop offset="100%" stopColor="#0C4A6E" />
            </linearGradient>
          </defs>
          <rect width="320" height="400" fill={`url(#${uid}-bg)`} />
          <circle cx="258" cy="72" r="32" fill="#FEF9C3" opacity="0.92" />
          {/* Fluffy clouds */}
          <g fill="#FFFFFF" opacity="0.85">
            <circle cx="58" cy="84" r="22" />
            <circle cx="82" cy="78" r="26" />
            <circle cx="108" cy="86" r="20" />
            <circle cx="225" cy="128" r="18" />
            <circle cx="246" cy="124" r="22" />
            <circle cx="268" cy="130" r="16" />
          </g>
          {/* Ocean waves */}
          <rect x="0" y="285" width="320" height="115" fill="#0284C7" />
          <path d="M0 305 Q40 290 80 305 T160 305 T240 305 T320 305 L320 400 L0 400 Z" fill="#0369A1" />
          <path d="M0 338 Q40 326 80 338 T160 338 T240 338 T320 338 L320 400 L0 400 Z" fill="#0C4A6E" />
        </g>
      );

    case 'bg_purple_moon':
      return (
        <g>
          <defs>
            <linearGradient id={`${uid}-bg`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1E103C" />
              <stop offset="52%" stopColor="#4C1D95" />
              <stop offset="100%" stopColor="#0F0724" />
            </linearGradient>
          </defs>
          <rect width="320" height="400" fill={`url(#${uid}-bg)`} />
          <circle cx="160" cy="145" r="76" fill="#E9D5FF" opacity="0.22" />
          <circle cx="160" cy="145" r="56" fill="#F5D0FE" opacity="0.92" />
          {/* Stars */}
          <g fill="#FFFFFF">
            <circle cx="44" cy="54" r="2.2" />
            <circle cx="88" cy="96" r="1.6" />
            <circle cx="262" cy="60" r="2.5" />
            <circle cx="282" cy="130" r="1.8" />
            <circle cx="38" cy="175" r="2" />
            <circle cx="240" cy="195" r="1.6" />
          </g>
          {/* Palace spires silhouette */}
          <path d="M0 340 L28 340 L40 282 L52 340 L95 340 L105 315 L115 340 L215 340 L228 296 L240 340 L272 340 L284 268 L296 340 L320 340 L320 400 L0 400 Z" fill="#170B33" />
        </g>
      );

    case 'bg_eclipse_citadel':
      return (
        <g>
          <defs>
            <linearGradient id={`${uid}-bg`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#18040C" />
              <stop offset="48%" stopColor="#7F1D1D" />
              <stop offset="100%" stopColor="#09090B" />
            </linearGradient>
          </defs>
          <rect width="320" height="400" fill={`url(#${uid}-bg)`} />
          {/* Crimson Eclipse */}
          <circle cx="160" cy="150" r="74" fill="#F43F5E" opacity="0.28" />
          <circle cx="160" cy="150" r="58" fill="#FB7185" />
          <circle cx="160" cy="150" r="50" fill="#120308" />
          {/* Jagged rocks & citadel */}
          <path d="M0 318 L48 272 L86 322 L160 306 L236 320 L274 266 L320 318 L320 400 L0 400 Z" fill="#18070B" />
          <circle cx="62" cy="108" r="2.5" fill="#FBBF24" />
          <circle cx="268" cy="96" r="2.2" fill="#FDA4AF" />
          <circle cx="250" cy="212" r="2" fill="#FBBF24" />
        </g>
      );

    case 'bg_sakura_shrine':
      return (
        <g>
          <defs>
            <linearGradient id={`${uid}-bg`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#831843" />
              <stop offset="50%" stopColor="#F472B6" />
              <stop offset="100%" stopColor="#FCE7F3" />
            </linearGradient>
          </defs>
          <rect width="320" height="400" fill={`url(#${uid}-bg)`} />
          {/* Torii Gate */}
          <path d="M52 146 Q160 124 268 146 L262 162 Q160 144 58 162 Z" fill="#DC2626" />
          <rect x="74" y="174" width="172" height="12" rx="4" fill="#B91C1C" />
          <rect x="92" y="156" width="18" height="184" fill="#DC2626" />
          <rect x="210" y="156" width="18" height="184" fill="#DC2626" />
          <rect x="148" y="152" width="24" height="28" rx="3" fill="#1E293B" stroke="#FBBF24" strokeWidth="2" />
          {/* Sakura hills & petals */}
          <path d="M0 328 Q90 296 180 326 T320 318 L320 400 L0 400 Z" fill="#9D174D" opacity="0.72" />
          <g fill="#FDF2F8" opacity="0.9">
            <ellipse cx="46" cy="84" rx="7" ry="4" transform="rotate(-24 46 84)" />
            <ellipse cx="268" cy="96" rx="8" ry="4" transform="rotate(28 268 96)" />
            <ellipse cx="242" cy="220" rx="6" ry="3.5" transform="rotate(-15 242 220)" />
            <ellipse cx="64" cy="240" rx="7" ry="3.5" transform="rotate(20 64 240)" />
          </g>
        </g>
      );

    case 'bg_cyber_tokyo':
      return (
        <g>
          <defs>
            <linearGradient id={`${uid}-bg`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#09061A" />
              <stop offset="55%" stopColor="#1E1B4B" />
              <stop offset="100%" stopColor="#0F172A" />
            </linearGradient>
          </defs>
          <rect width="320" height="400" fill={`url(#${uid}-bg)`} />
          {/* Skyline buildings */}
          <rect x="14" y="150" width="52" height="200" fill="#111827" stroke="#22D3EE" strokeWidth="1.5" />
          <rect x="74" y="110" width="58" height="240" fill="#1E1B4B" stroke="#EC4899" strokeWidth="1.5" />
          <rect x="196" y="122" width="56" height="228" fill="#111827" stroke="#A855F7" strokeWidth="1.5" />
          <rect x="260" y="164" width="48" height="186" fill="#0F172A" stroke="#22D3EE" strokeWidth="1.5" />
          {/* Neon signs & grid floor */}
          <rect x="24" y="182" width="32" height="10" rx="3" fill="#EC4899" />
          <rect x="86" y="140" width="34" height="10" rx="3" fill="#22D3EE" />
          <rect x="208" y="156" width="32" height="10" rx="3" fill="#FDE047" />
          <rect x="0" y="324" width="320" height="76" fill="#090D16" />
          <line x1="0" y1="344" x2="320" y2="344" stroke="#EC4899" strokeWidth="1.5" opacity="0.6" />
          <line x1="0" y1="368" x2="320" y2="368" stroke="#22D3EE" strokeWidth="1.5" opacity="0.6" />
        </g>
      );

    case 'bg_sky_island':
      return (
        <g>
          <defs>
            <linearGradient id={`${uid}-bg`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0284C7" />
              <stop offset="60%" stopColor="#7DD3FC" />
              <stop offset="100%" stopColor="#FEF3C7" />
            </linearGradient>
          </defs>
          <rect width="320" height="400" fill={`url(#${uid}-bg)`} />
          {/* Rainbow arch */}
          <path d="M24 270 A145 145 0 0 1 296 270" fill="none" stroke="#F472B6" strokeWidth="7" opacity="0.55" />
          <path d="M32 270 A137 137 0 0 1 288 270" fill="none" stroke="#FACC15" strokeWidth="7" opacity="0.55" />
          <path d="M40 270 A129 129 0 0 1 280 270" fill="none" stroke="#34D399" strokeWidth="7" opacity="0.55" />
          {/* Sea of golden clouds */}
          <g fill="#FFFFFF" opacity="0.92">
            <circle cx="40" cy="340" r="44" />
            <circle cx="110" cy="348" r="52" />
            <circle cx="190" cy="342" r="50" />
            <circle cx="275" cy="348" r="48" />
          </g>
        </g>
      );

    case 'bg_frozen_palace':
      return (
        <g>
          <defs>
            <linearGradient id={`${uid}-bg`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#082F49" />
              <stop offset="48%" stopColor="#0E7490" />
              <stop offset="100%" stopColor="#164E63" />
            </linearGradient>
          </defs>
          <rect width="320" height="400" fill={`url(#${uid}-bg)`} />
          {/* Aurora ribbons */}
          <path d="M0 112 Q86 64 176 116 T320 88 L320 144 Q220 176 140 132 T0 156 Z" fill="#34D399" opacity="0.28" />
          <path d="M0 144 Q100 100 198 148 T320 120 L320 166 Q210 196 120 160 T0 184 Z" fill="#38BDF8" opacity="0.24" />
          {/* Crystal ice peaks */}
          <polygon points="0,360 54,230 116,360" fill="#A5F3FC" opacity="0.5" />
          <polygon points="204,360 264,218 320,360" fill="#67E8F9" opacity="0.5" />
          <rect x="0" y="336" width="320" height="64" fill="#CFFAFE" opacity="0.35" />
        </g>
      );

    case 'bg_cosmos_throne':
      return (
        <g>
          <defs>
            <radialGradient id={`${uid}-bg`} cx="50%" cy="42%" r="65%">
              <stop offset="0%" stopColor="#4338CA" />
              <stop offset="50%" stopColor="#1E1B4B" />
              <stop offset="100%" stopColor="#030712" />
            </radialGradient>
          </defs>
          <rect width="320" height="400" fill={`url(#${uid}-bg)`} />
          <ellipse cx="160" cy="170" rx="132" ry="44" transform="rotate(-18 160 170)" fill="none" stroke="#F472B6" strokeWidth="6" opacity="0.32" />
          <ellipse cx="160" cy="170" rx="108" ry="34" transform="rotate(14 160 170)" fill="none" stroke="#38BDF8" strokeWidth="4" opacity="0.4" />
          {/* Ringed planet */}
          <circle cx="258" cy="84" r="24" fill="#C084FC" />
          <ellipse cx="258" cy="84" rx="40" ry="9" transform="rotate(-20 258 84)" fill="none" stroke="#FDE047" strokeWidth="3" />
          <g fill="#FFFFFF">
            <circle cx="42" cy="56" r="2.4" />
            <circle cx="88" cy="96" r="1.8" />
            <circle cx="62" cy="272" r="2.2" />
            <circle cx="272" cy="238" r="2.6" />
            <circle cx="190" cy="54" r="2" />
          </g>
        </g>
      );

    case 'bg_autumn_torii':
      return (
        <g>
          <defs>
            <linearGradient id={`${uid}-bg`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#7C2D12" />
              <stop offset="52%" stopColor="#EA580C" />
              <stop offset="100%" stopColor="#431407" />
            </linearGradient>
          </defs>
          <rect width="320" height="400" fill={`url(#${uid}-bg)`} />
          <circle cx="160" cy="126" r="54" fill="#FDE047" opacity="0.82" />
          {/* Grand Autumn Torii Gate */}
          <path d="M52 152 Q160 132 268 152 L262 168 Q160 152 58 168 Z" fill="#DC2626" stroke="#7F1D1D" strokeWidth="2" />
          <rect x="74" y="182" width="172" height="12" rx="3" fill="#B91C1C" />
          <rect x="92" y="160" width="16" height="186" fill="#DC2626" />
          <rect x="212" y="160" width="16" height="186" fill="#DC2626" />
          {/* Falling maple leaves */}
          <circle cx="52" cy="86" r="6" fill="#F97316" />
          <circle cx="268" cy="108" r="5" fill="#FBBF24" />
          <circle cx="64" cy="240" r="5" fill="#EF4444" />
          <circle cx="256" cy="252" r="6" fill="#FB923C" />
          <rect x="0" y="336" width="320" height="64" fill="#451A03" opacity="0.9" />
        </g>
      );

    case 'bg_shibuya_neon':
      return (
        <g>
          <defs>
            <linearGradient id={`${uid}-bg`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#09071A" />
              <stop offset="50%" stopColor="#1E1038" />
              <stop offset="100%" stopColor="#081229" />
            </linearGradient>
          </defs>
          <rect width="320" height="400" fill={`url(#${uid}-bg)`} />
          {/* Shibuya billboards */}
          <rect x="14" y="62" width="66" height="150" rx="6" fill="#172554" stroke="#EC4899" strokeWidth="2.5" />
          <rect x="24" y="80" width="46" height="22" rx="4" fill="#EC4899" opacity="0.85" />
          <rect x="24" y="114" width="46" height="14" rx="3" fill="#22D3EE" opacity="0.85" />
          <rect x="240" y="54" width="66" height="162" rx="6" fill="#1E1B4B" stroke="#22D3EE" strokeWidth="2.5" />
          <rect x="250" y="72" width="46" height="26" rx="4" fill="#FACC15" opacity="0.85" />
          <rect x="250" y="108" width="46" height="16" rx="3" fill="#A855F7" opacity="0.85" />
          {/* Crosswalk perspective stripes */}
          <rect x="0" y="328" width="320" height="72" fill="#0F172A" />
          <polygon points="36,396 82,340 106,340 72,396" fill="#E2E8F0" opacity="0.5" />
          <polygon points="134,396 146,340 174,340 186,396" fill="#E2E8F0" opacity="0.5" />
          <polygon points="248,396 214,340 238,340 284,396" fill="#E2E8F0" opacity="0.5" />
        </g>
      );

    case 'bg_starlight_observatory':
      return (
        <g>
          <defs>
            <linearGradient id={`${uid}-bg`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#020617" />
              <stop offset="55%" stopColor="#172554" />
              <stop offset="100%" stopColor="#0F172A" />
            </linearGradient>
          </defs>
          <rect width="320" height="400" fill={`url(#${uid}-bg)`} />
          {/* Glass Observatory Dome Arches */}
          <path d="M24 334 L24 140 A136 136 0 0 1 296 140 L296 334 Z" fill="#1E3A8A" opacity="0.28" stroke="#60A5FA" strokeWidth="2.5" />
          <path d="M88 334 L88 140 A72 136 0 0 1 232 140 L232 334" fill="none" stroke="#93C5FD" strokeWidth="1.5" opacity="0.45" />
          <circle cx="160" cy="112" r="24" fill="#FEF08A" opacity="0.9" />
          <circle cx="169" cy="106" r="21" fill="#172554" />
          {/* Sparkling stars */}
          <g fill="#FEF9C3">
            <circle cx="62" cy="82" r="2.6" />
            <circle cx="246" cy="78" r="3" />
            <circle cx="96" cy="152" r="2" />
            <circle cx="228" cy="166" r="2.2" />
            <circle cx="160" cy="54" r="2.8" />
          </g>
          <rect x="0" y="334" width="320" height="66" fill="#0B1120" />
        </g>
      );

    case 'bg_crystal_cavern':
      return (
        <g>
          <defs>
            <linearGradient id={`${uid}-bg`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#042F2E" />
              <stop offset="55%" stopColor="#0F766E" />
              <stop offset="100%" stopColor="#022C22" />
            </linearGradient>
          </defs>
          <rect width="320" height="400" fill={`url(#${uid}-bg)`} />
          <circle cx="160" cy="190" r="110" fill="#2DD4BF" opacity="0.16" />
          {/* Glowing crystal clusters */}
          <polygon points="10,340 42,160 72,340" fill="#14B8A6" stroke="#99F6E4" strokeWidth="2" />
          <polygon points="48,348 76,220 100,348" fill="#0D9488" stroke="#5EEAD4" strokeWidth="2" />
          <polygon points="248,340 278,154 312,340" fill="#14B8A6" stroke="#99F6E4" strokeWidth="2" />
          <polygon points="218,348 244,218 272,348" fill="#0D9488" stroke="#5EEAD4" strokeWidth="2" />
          <polygon points="130,360 160,295 190,360" fill="#2DD4BF" opacity="0.35" />
          <ellipse cx="160" cy="356" rx="126" ry="22" fill="#022C22" opacity="0.72" />
        </g>
      );

    case 'bg_valhalla_throne':
      return (
        <g>
          <defs>
            <linearGradient id={`${uid}-bg`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#451A03" />
              <stop offset="50%" stopColor="#B45309" />
              <stop offset="100%" stopColor="#1C1917" />
            </linearGradient>
          </defs>
          <rect width="320" height="400" fill={`url(#${uid}-bg)`} />
          {/* Radiant Golden Sun Rays */}
          <circle cx="160" cy="148" r="92" fill="#FEF08A" opacity="0.24" />
          <circle cx="160" cy="148" r="56" fill="#FDE047" opacity="0.4" />
          {/* Golden marble pillars */}
          <rect x="26" y="72" width="28" height="270" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="2.5" />
          <rect x="18" y="64" width="44" height="14" rx="4" fill="#F59E0B" />
          <rect x="266" y="72" width="28" height="270" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="2.5" />
          <rect x="258" y="64" width="44" height="14" rx="4" fill="#F59E0B" />
          {/* Cloud & Marble Floor */}
          <rect x="0" y="336" width="320" height="64" fill="#78350F" />
          <rect x="0" y="336" width="320" height="8" fill="#FACC15" />
        </g>
      );

    case 'bg_library_warm':
    default:
      return (
        <g>
          <defs>
            <linearGradient id={`${uid}-bg`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2E2252" />
              <stop offset="55%" stopColor="#433273" />
              <stop offset="100%" stopColor="#1F163B" />
            </linearGradient>
          </defs>
          <rect width="320" height="400" fill={`url(#${uid}-bg)`} />
          {/* Warm library arch window & shelves */}
          <path d="M90 320 L90 120 A70 70 0 0 1 230 120 L230 320 Z" fill="#6D57A8" opacity="0.32" />
          <g opacity="0.28">
            <rect x="16" y="75" width="56" height="230" rx="6" fill="#1E1436" />
            <rect x="248" y="75" width="56" height="230" rx="6" fill="#1E1436" />
            <rect x="22" y="92" width="12" height="32" rx="2" fill="#F59E0B" />
            <rect x="37" y="96" width="10" height="28" rx="2" fill="#38BDF8" />
            <rect x="50" y="90" width="14" height="34" rx="2" fill="#F472B6" />
            <rect x="256" y="92" width="12" height="32" rx="2" fill="#34D399" />
            <rect x="271" y="95" width="14" height="29" rx="2" fill="#FBBF24" />
            <rect x="288" y="90" width="10" height="34" rx="2" fill="#A78BFA" />
          </g>
          <ellipse cx="160" cy="356" rx="115" ry="20" fill="#0F0921" opacity="0.55" />
        </g>
      );
  }
}

/* ============================================================================
   LAYER 2: AURAS (5 Animated Luminous Effects Behind Character)
   ============================================================================ */
function renderAuraLayer(item) {
  if (!item) return null;
  if (item.image_url) {
    return (
      <image
        href={getImageUrl(item.image_url)}
        x="15"
        y="35"
        width="290"
        height="310"
        preserveAspectRatio="xMidYMid meet"
      />
    );
  }

  switch (item.asset_key) {
    case 'aura_sakura_petals':
      return (
        <g className="char-aura-spin">
          <circle cx="160" cy="205" r="108" fill="none" stroke="#F472B6" strokeWidth="2" strokeDasharray="8 14" opacity="0.55" />
          {[0, 52, 104, 156, 208, 260, 312].map((deg) => (
            <g key={deg} transform={`rotate(${deg} 160 205)`}>
              <ellipse cx="160" cy="92" rx="9" ry="5" fill="#F9A8D4" opacity="0.9" />
              <ellipse cx="166" cy="94" rx="5" ry="3" fill="#FDF2F8" opacity="0.85" />
            </g>
          ))}
        </g>
      );

    case 'aura_magic_circle':
      return (
        <g className="char-aura-spin" opacity="0.92">
          <circle cx="160" cy="205" r="112" fill="none" stroke="#FBBF24" strokeWidth="3.5" />
          <circle cx="160" cy="205" r="98" fill="none" stroke="#FDE047" strokeWidth="1.5" strokeDasharray="6 6" />
          <polygon points="160,96 254,258 66,258" fill="none" stroke="#F59E0B" strokeWidth="2" opacity="0.85" />
          <polygon points="160,314 254,152 66,152" fill="none" stroke="#FDE047" strokeWidth="2" opacity="0.85" />
          {[0, 60, 120, 180, 240, 300].map((deg) => (
            <circle key={deg} cx="160" cy="93" r="5" fill="#FEF08A" transform={`rotate(${deg} 160 205)`} />
          ))}
        </g>
      );

    case 'aura_angel_wings':
      return (
        <g>
          {/* Left Wing */}
          <path
            d="M148 215 C95 165 44 132 30 164 C22 184 52 204 78 214 C46 214 34 236 52 250 C68 262 96 252 114 246 C86 258 76 278 96 286 C116 292 138 268 150 245 Z"
            fill="#E0F2FE"
            stroke="#38BDF8"
            strokeWidth="2.5"
            opacity="0.94"
          />
          {/* Right Wing */}
          <path
            d="M172 215 C225 165 276 132 290 164 C298 184 268 204 242 214 C274 214 286 236 268 250 C252 262 224 252 206 246 C234 258 244 278 224 286 C204 292 182 268 170 245 Z"
            fill="#E0F2FE"
            stroke="#38BDF8"
            strokeWidth="2.5"
            opacity="0.94"
          />
          <circle cx="160" cy="205" r="88" fill="#38BDF8" opacity="0.14" />
        </g>
      );

    case 'aura_thunder_dragon':
      return (
        <g>
          <circle cx="160" cy="208" r="118" fill="#F43F5E" opacity="0.18" />
          <g className="char-aura-spin">
            <circle cx="160" cy="208" r="112" fill="none" stroke="#FB7185" strokeWidth="4" strokeDasharray="24 12 8 12" />
            <circle cx="160" cy="208" r="96" fill="none" stroke="#FBBF24" strokeWidth="2.5" strokeDasharray="14 10" />
          </g>
          {/* Crackling lightning bolts */}
          <polyline points="54,132 76,162 64,168 88,202" fill="none" stroke="#FDE047" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          <polyline points="266,128 244,160 258,168 232,204" fill="none" stroke="#FDE047" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M58 292 Q105 245 92 210 Q114 240 120 282 Z" fill="#F97316" opacity="0.72" />
          <path d="M262 292 Q215 245 228 210 Q206 240 200 282 Z" fill="#EF4444" opacity="0.72" />
        </g>
      );

    case 'aura_emerald_wind':
      return (
        <g className="char-aura-spin">
          <circle cx="160" cy="208" r="108" fill="none" stroke="#10B981" strokeWidth="4" strokeDasharray="36 18" opacity="0.8" />
          <circle cx="160" cy="208" r="90" fill="none" stroke="#6EE7B7" strokeWidth="2.5" strokeDasharray="20 14" opacity="0.75" />
          {[0, 90, 180, 270].map((deg) => (
            <ellipse key={deg} cx="160" cy="98" rx="11" ry="5" fill="#34D399" transform={`rotate(${deg} 160 208)`} />
          ))}
        </g>
      );

    case 'aura_frost_crystals':
      return (
        <g className="char-aura-spin">
          <circle cx="160" cy="208" r="108" fill="#38BDF8" opacity="0.12" />
          <circle cx="160" cy="208" r="104" fill="none" stroke="#7DD3FC" strokeWidth="2" strokeDasharray="10 10" />
          {[0, 60, 120, 180, 240, 300].map((deg) => (
            <polygon
              key={deg}
              points="160,88 168,102 160,116 152,102"
              fill="#E0F2FE"
              stroke="#38BDF8"
              strokeWidth="1.5"
              transform={`rotate(${deg} 160 208)`}
            />
          ))}
        </g>
      );

    case 'aura_shadow_flames':
      return (
        <g>
          <circle cx="160" cy="210" r="112" fill="#581C87" opacity="0.28" />
          <path d="M72 304 Q60 230 98 176 Q84 224 114 256 Q104 196 146 130 Q144 198 164 226 Q180 156 218 134 Q202 198 228 242 Q254 198 246 304 Z" fill="#7C3AED" opacity="0.6" />
          <path d="M90 304 Q88 248 118 206 Q118 250 154 188 Q166 238 206 196 Q216 250 230 304 Z" fill="#38BDF8" opacity="0.45" />
        </g>
      );

    case 'aura_demon_wings':
      return (
        <g>
          <path
            d="M148 214 C96 154 40 132 24 176 C48 178 62 192 52 214 C74 206 86 220 78 242 C100 234 118 246 132 264 L152 242 Z"
            fill="#1F1024"
            stroke="#FB7185"
            strokeWidth="3"
          />
          <path
            d="M172 214 C224 154 280 132 296 176 C272 178 258 192 268 214 C246 206 234 220 242 242 C220 234 202 246 188 264 L168 242 Z"
            fill="#1F1024"
            stroke="#FB7185"
            strokeWidth="3"
          />
          <circle cx="160" cy="208" r="82" fill="#E11D48" opacity="0.16" />
        </g>
      );

    case 'aura_celestial_halo':
      return (
        <g>
          <circle cx="160" cy="204" r="118" fill="#FDE047" opacity="0.16" />
          <g className="char-aura-spin">
            <circle cx="160" cy="204" r="110" fill="none" stroke="#FBBF24" strokeWidth="4" strokeDasharray="18 8" />
            <circle cx="160" cy="204" r="94" fill="none" stroke="#FEF9C3" strokeWidth="2" />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <polygon
                key={deg}
                points="160,82 165,98 155,98"
                fill="#FDE047"
                transform={`rotate(${deg} 160 204)`}
              />
            ))}
          </g>
          <path d="M148 218 C100 174 52 152 40 180 C34 202 68 220 96 226 C70 232 62 254 84 264 C112 274 138 254 150 238 Z" fill="#FEF08A" stroke="#F59E0B" strokeWidth="2.5" opacity="0.9" />
          <path d="M172 218 C220 174 268 152 280 180 C286 202 252 220 224 226 C250 232 258 254 236 264 C208 274 182 254 170 238 Z" fill="#FEF08A" stroke="#F59E0B" strokeWidth="2.5" opacity="0.9" />
        </g>
      );

    case 'aura_butterfly_dream':
      return (
        <g>
          <circle cx="160" cy="208" r="102" fill="#60A5FA" opacity="0.14" />
          {[
            { x: 64, y: 144, r: -18, c: '#60A5FA' },
            { x: 254, y: 152, r: 20, c: '#C084FC' },
            { x: 76, y: 266, r: 14, c: '#38BDF8' },
            { x: 244, y: 258, r: -16, c: '#F472B6' },
          ].map((b, i) => (
            <g key={i} transform={`translate(${b.x}, ${b.y}) rotate(${b.r})`}>
              <ellipse cx="-8" cy="-4" rx="9" ry="6" fill={b.c} opacity="0.9" />
              <ellipse cx="8" cy="-4" rx="9" ry="6" fill={b.c} opacity="0.9" />
              <ellipse cx="-6" cy="5" rx="6" ry="4" fill="#E0F2FE" opacity="0.8" />
              <ellipse cx="6" cy="5" rx="6" ry="4" fill="#E0F2FE" opacity="0.8" />
            </g>
          ))}
        </g>
      );

    case 'aura_sakura_storm':
      return (
        <g className="char-aura-spin">
          <circle cx="160" cy="208" r="110" fill="none" stroke="#F472B6" strokeWidth="3.5" strokeDasharray="24 14" opacity="0.8" />
          <circle cx="160" cy="208" r="92" fill="none" stroke="#FBCFE8" strokeWidth="2.5" strokeDasharray="16 12" opacity="0.7" />
          {[0, 40, 80, 120, 160, 200, 240, 280, 320].map((deg) => (
            <ellipse
              key={deg}
              cx="160"
              cy="94"
              rx="10"
              ry="5"
              fill={deg % 80 === 0 ? '#F472B6' : '#FBCFE8'}
              transform={`rotate(${deg} 160 208)`}
            />
          ))}
        </g>
      );

    case 'aura_arcane_runes':
      return (
        <g className="char-aura-spin">
          <circle cx="160" cy="208" r="112" fill="none" stroke="#8B5CF6" strokeWidth="3.5" />
          <circle cx="160" cy="208" r="96" fill="none" stroke="#38BDF8" strokeWidth="2" strokeDasharray="8 6" />
          <polygon points="160,96 257,264 63,264" fill="none" stroke="#C084FC" strokeWidth="2.5" opacity="0.8" />
          <polygon points="160,320 257,152 63,152" fill="none" stroke="#38BDF8" strokeWidth="2.5" opacity="0.8" />
        </g>
      );

    case 'aura_solar_flare':
      return (
        <g>
          <circle cx="160" cy="204" r="114" fill="#F59E0B" opacity="0.2" />
          <g className="char-aura-spin">
            <circle cx="160" cy="204" r="98" fill="none" stroke="#FDE047" strokeWidth="4" />
            {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
              <polygon
                key={deg}
                points="160,74 168,104 152,104"
                fill={deg % 60 === 0 ? '#F97316' : '#FDE047'}
                transform={`rotate(${deg} 160 204)`}
              />
            ))}
          </g>
        </g>
      );

    case 'aura_rainbow_nebula':
      return (
        <g className="char-aura-spin">
          <circle cx="160" cy="208" r="116" fill="none" stroke="#EC4899" strokeWidth="4" strokeDasharray="32 16" opacity="0.85" />
          <circle cx="160" cy="208" r="102" fill="none" stroke="#22D3EE" strokeWidth="3.5" strokeDasharray="24 14" opacity="0.85" />
          <circle cx="160" cy="208" r="88" fill="none" stroke="#FACC15" strokeWidth="3" strokeDasharray="18 12" opacity="0.85" />
          {[0, 60, 120, 180, 240, 300].map((deg, idx) => (
            <circle
              key={deg}
              cx="160"
              cy="88"
              r="6"
              fill={['#F43F5E', '#F59E0B', '#10B981', '#06B6D4', '#8B5CF6', '#EC4899'][idx]}
              transform={`rotate(${deg} 160 208)`}
            />
          ))}
        </g>
      );

    case 'aura_soft_spark':
    default:
      return (
        <g opacity="0.85">
          <circle cx="160" cy="210" r="94" fill="#93C5FD" opacity="0.14" />
          <circle cx="72" cy="145" r="4" fill="#E0E7FF" />
          <circle cx="248" cy="136" r="3.5" fill="#FDE68A" />
          <circle cx="256" cy="252" r="4.5" fill="#BAE6FD" />
          <circle cx="64" cy="264" r="3" fill="#DDD6FE" />
        </g>
      );
  }
}

/* ============================================================================
   LAYER 3A: BACK HAIR (Drawn Behind Head/Neck)
   ============================================================================ */
function renderBackHair(item, baseModel = 'male') {
  if (item?.image_url) return null;
  if (!item) {
    // Built-in default starter hair (never leaves the character bald when unequipped!)
    if (baseModel === 'female') {
      return (
        <g data-default-layer="back-hair">
          {/* Flowing layered shoulder-length anime hair for Female Chibi */}
          <path
            d="M94 148 C80 194 78 248 96 290 Q114 278 124 294 Q142 282 160 296 Q178 282 196 294 Q206 278 224 290 C242 248 240 194 226 148 C221 96 196 80 160 80 C124 80 99 96 94 148 Z"
            fill="#3B2838"
            stroke="#241622"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Subtle inner hair depth */}
          <path
            d="M110 210 Q160 226 210 210 L216 274 Q160 286 104 274 Z"
            fill="#281926"
            opacity="0.55"
          />
        </g>
      );
    }
    return (
      <g data-default-layer="back-hair">
        <ellipse cx="160" cy="148" rx="62" ry="56" fill="#2E2B44" stroke="#1E1B2E" strokeWidth="2" />
      </g>
    );
  }
  const p = item.color_primary || '#6B4226';
  const s = item.color_secondary || '#9C6644';

  switch (item.asset_key) {
    case 'hair_frieren_silver':
      return (
        <g>
          {/* Twin-tails */}
          <path d="M104 148 C76 168 68 228 84 268 C94 252 106 226 112 192 Z" fill={p} stroke="#94A3B8" strokeWidth="2" />
          <path d="M216 148 C244 168 252 228 236 268 C226 252 214 226 208 192 Z" fill={p} stroke="#94A3B8" strokeWidth="2" />
          <circle cx="100" cy="154" r="7" fill="#38BDF8" />
          <circle cx="220" cy="154" r="7" fill="#38BDF8" />
          <ellipse cx="160" cy="148" rx="64" ry="58" fill={p} />
        </g>
      );

    case 'hair_imperial_violet':
      return (
        <g>
          <path d="M94 142 C82 204 84 274 108 312 L212 312 C236 274 238 204 226 142 Z" fill={p} />
          <path d="M106 160 C98 214 102 270 120 302 L200 302 C218 270 222 214 214 160 Z" fill={s} opacity="0.35" />
          <circle cx="102" cy="245" r="2.5" fill="#FEF08A" />
          <circle cx="218" cy="230" r="2.2" fill="#FFFFFF" />
          <circle cx="206" cy="276" r="2.5" fill="#FDE047" />
        </g>
      );

    case 'hair_swordsman_black':
      return (
        <g>
          <path d="M96 148 C84 188 90 232 108 248 L212 248 C230 232 236 188 224 148 Z" fill={p} />
        </g>
      );

    case 'hair_shonen_gold':
      return (
        <g>
          <path d="M94 150 L74 128 L100 122 L84 94 L118 102 L134 74 L160 96 L186 72 L202 102 L236 92 L220 122 L246 130 L226 152 Z" fill={p} />
        </g>
      );

    case 'hair_sakura_pink':
      return (
        <g>
          <path d="M94 146 C86 184 94 218 114 224 L206 224 C226 218 234 184 226 146 Z" fill="#F472B6" />
        </g>
      );

    case 'hair_crimson_flame':
      return (
        <g>
          <path d="M92 156 L70 124 L98 118 L86 86 L122 96 L142 66 L160 90 L178 66 L198 96 L234 86 L222 118 L250 124 L228 156 L216 232 L104 232 Z" fill="#DC2626" />
        </g>
      );

    case 'hair_ocean_twin':
      return (
        <g>
          <path d="M102 144 C64 176 58 258 84 306 C98 286 108 242 112 192 Z" fill="#06B6D4" stroke="#0891B2" strokeWidth="2" />
          <path d="M218 144 C256 176 262 258 236 306 C222 286 212 242 208 192 Z" fill="#06B6D4" stroke="#0891B2" strokeWidth="2" />
          <rect x="92" y="144" width="16" height="10" rx="4" fill="#F43F5E" />
          <rect x="212" y="144" width="16" height="10" rx="4" fill="#F43F5E" />
          <ellipse cx="160" cy="148" rx="63" ry="56" fill="#06B6D4" />
        </g>
      );

    case 'hair_snow_long':
      return (
        <g>
          <path d="M92 146 C82 214 86 286 110 320 L210 320 C234 286 238 214 228 146 Z" fill="#F1F5F9" stroke="#BAE6FD" strokeWidth="2" />
        </g>
      );

    case 'hair_gold_super':
      return (
        <g>
          <path d="M94 152 L66 112 L100 106 L84 62 L124 84 L144 42 L160 76 L176 42 L196 84 L236 62 L220 106 L254 112 L226 152 Z" fill="#FACC15" stroke="#EAB308" strokeWidth="2.5" />
        </g>
      );

    case 'hair_emerald_bob':
      return (
        <g>
          <path d="M96 148 C88 186 92 222 114 238 L206 238 C228 222 232 186 224 148 Z" fill="#10B981" stroke="#047857" strokeWidth="2" />
        </g>
      );

    case 'hair_ruby_ponytail':
      return (
        <g>
          <path d="M188 104 C244 102 268 176 244 268 C224 240 218 190 198 148 Z" fill="#E11D48" stroke="#9F1239" strokeWidth="2" />
          <circle cx="204" cy="112" r="9" fill="#FACC15" stroke="#B45309" strokeWidth="2" />
          <ellipse cx="160" cy="148" rx="62" ry="56" fill="#E11D48" />
        </g>
      );

    case 'hair_mint_idol':
      return (
        <g>
          <path d="M90 148 C80 212 86 276 112 310 L208 310 C234 276 240 212 230 148 Z" fill="#2DD4BF" stroke="#0D9488" strokeWidth="2" />
        </g>
      );

    case 'hair_kitsune_white':
      return (
        <g>
          <path d="M88 146 C76 218 82 290 112 326 L208 326 C238 290 244 218 232 146 Z" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
          <path d="M104 294 L112 326 L208 326 L216 294 Z" fill="#FB7185" opacity="0.72" />
        </g>
      );

    case 'hair_void_emperor':
      return (
        <g>
          <path d="M86 144 C72 204 82 276 106 318 L214 318 C238 276 248 204 234 144 Z" fill="#1E1B4B" stroke="#A855F7" strokeWidth="2.5" />
          <path d="M106 270 L122 316 L198 316 L214 270 Z" fill="#7C3AED" opacity="0.55" />
        </g>
      );

    case 'hair_academy_brown':
    default:
      return <ellipse cx="160" cy="148" rx="62" ry="56" fill={p} />;
  }
}

/* ============================================================================
   LAYER 4: OUTFITS (5 Detailed Chibi Outfits)
   ============================================================================ */
function renderOutfitLayer(item, baseModel = 'male') {
  if (!item) {
    // Built-in Default Starter Outfit (when new user logs in or unequips all clothes)
    return (
      <g data-default-layer="outfit">
        {/* Soft white/cream casual T-shirt sleeves & torso */}
        <path
          d="M116 226 L102 254 L120 262 L124 246 L120 296 L200 296 L196 246 L200 262 L218 254 L204 226 Z"
          fill="#F8FAFC"
          stroke="#CBD5E1"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        {/* Pastel indigo ringer collar & sleeve trims */}
        <path d="M138 225 Q160 242 182 225" fill="none" stroke="#6366F1" strokeWidth="5" strokeLinecap="round" />
        <line x1="104" y1="252" x2="119" y2="259" stroke="#6366F1" strokeWidth="3.5" strokeLinecap="round" />
        <line x1="216" y1="252" x2="201" y2="259" stroke="#6366F1" strokeWidth="3.5" strokeLinecap="round" />
        {/* Cute mini open-book emblem on chest */}
        <path d="M150 256 L160 259 L170 256 L170 270 L160 273 L150 270 Z" fill="#6366F1" opacity="0.9" />
        <line x1="160" y1="259" x2="160" y2="273" stroke="#F8FAFC" strokeWidth="1.6" />
        <circle cx="160" cy="252" r="2.2" fill="#F59E0B" />
        {/* Waistband */}
        <rect x="118" y="292" width="84" height="8" rx="3" fill="#1E293B" />
        <rect x="155" y="293" width="10" height="6" rx="1.5" fill="#FBBF24" />
        {/* Lower garment tailored to baseModel: Pleated skirt (female) vs Denim shorts (male/cat) */}
        {baseModel === 'female' ? (
          <g>
            <path
              d="M118 299 L202 299 L214 326 L106 326 Z"
              fill="#334155"
              stroke="#1E293B"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <line x1="136" y1="300" x2="130" y2="325" stroke="#475569" strokeWidth="2" />
            <line x1="160" y1="300" x2="160" y2="325" stroke="#475569" strokeWidth="2" />
            <line x1="184" y1="300" x2="190" y2="325" stroke="#475569" strokeWidth="2" />
            <line x1="109" y1="322" x2="211" y2="322" stroke="#93C5FD" strokeWidth="2.5" opacity="0.85" />
          </g>
        ) : (
          <g>
            <path
              d="M118 299 L202 299 L206 325 L164 325 L160 314 L156 325 L114 325 Z"
              fill="#334155"
              stroke="#1E293B"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <line x1="116" y1="320" x2="155" y2="320" stroke="#64748B" strokeWidth="2" />
            <line x1="165" y1="320" x2="204" y2="320" stroke="#64748B" strokeWidth="2" />
          </g>
        )}
      </g>
    );
  }

  const key = item.asset_key || 'outfit_library_uniform';
  if (item?.image_url) {
    return (
      <image
        href={getImageUrl(item.image_url)}
        x="85"
        y="212"
        width="150"
        height="135"
        preserveAspectRatio="xMidYMid meet"
      />
    );
  }

  switch (key) {
    case 'outfit_demon_haori':
      return (
        <g>
          {/* Inner dark uniform */}
          <path d="M122 224 L198 224 L208 324 L112 324 Z" fill="#1E293B" />
          <rect x="148" y="224" width="24" height="96" fill="#0F172A" />
          <rect x="120" y="286" width="80" height="10" fill="#F8FAFC" />
          {/* Iconic green-black checkered Haori */}
          <path d="M114 226 L146 226 L142 326 L104 322 Z" fill="#10B981" stroke="#064E3B" strokeWidth="2" />
          <path d="M174 226 L206 226 L216 322 L178 326 Z" fill="#10B981" stroke="#064E3B" strokeWidth="2" />
          {/* Checker squares */}
          <g fill="#0F172A">
            <rect x="115" y="238" width="14" height="14" />
            <rect x="129" y="252" width="14" height="14" />
            <rect x="113" y="266" width="14" height="14" />
            <rect x="127" y="280" width="14" height="14" />
            <rect x="111" y="294" width="14" height="14" />
            <rect x="176" y="238" width="14" height="14" />
            <rect x="190" y="252" width="14" height="14" />
            <rect x="178" y="266" width="14" height="14" />
            <rect x="192" y="280" width="14" height="14" />
            <rect x="180" y="294" width="14" height="14" />
          </g>
        </g>
      );

    case 'outfit_pirate_coat':
      return (
        <g>
          {/* Red Pirate Vest/Coat */}
          <path d="M112 224 L208 224 L218 324 L102 324 Z" fill="#DC2626" stroke="#991B1B" strokeWidth="2.5" />
          <path d="M144 224 L160 258 L176 224 Z" fill="#FEF3C7" />
          {/* Yellow Captain Sash */}
          <rect x="108" y="284" width="104" height="16" rx="4" fill="#FACC15" stroke="#CA8A04" strokeWidth="2" />
          {/* Gold Buttons */}
          <circle cx="144" cy="264" r="4" fill="#FDE047" />
          <circle cx="176" cy="264" r="4" fill="#FDE047" />
          <circle cx="144" cy="278" r="4" fill="#FDE047" />
          <circle cx="176" cy="278" r="4" fill="#FDE047" />
          {/* Blue shorts */}
          <rect x="118" y="302" width="84" height="24" rx="4" fill="#1D4ED8" />
        </g>
      );

    case 'outfit_hokage_cloak':
      return (
        <g>
          {/* Inner orange ninja suit */}
          <path d="M126 226 L194 226 L202 324 L118 324 Z" fill="#F97316" />
          {/* Iconic White Hokage Cloak with Red Flames */}
          <path d="M110 222 L210 222 L228 328 L92 328 Z" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2.5" />
          <path d="M142 222 L160 250 L178 222" fill="none" stroke="#EF4444" strokeWidth="4" />
          {/* Flame hem */}
          <path
            d="M93 328 L106 300 L120 320 L136 294 L152 320 L168 294 L184 320 L200 296 L214 318 L227 328 Z"
            fill="#EF4444"
          />
          <rect x="148" y="232" width="24" height="8" rx="4" fill="#EF4444" />
        </g>
      );

    case 'outfit_berserk_armor':
      return (
        <g>
          {/* Dark Knight Cape + Plated Armor */}
          <path d="M104 226 L216 226 L232 332 L88 332 Z" fill="#18181B" stroke="#52525B" strokeWidth="2" />
          <path d="M122 224 L198 224 L204 316 L116 316 Z" fill="#27272A" stroke="#71717A" strokeWidth="2" />
          {/* Shoulder pauldrons */}
          <path d="M98 232 Q118 214 138 232 L130 254 L104 252 Z" fill="#3F3F46" stroke="#A855F7" strokeWidth="2" />
          <path d="M222 232 Q202 214 182 232 L190 254 L216 252 Z" fill="#3F3F46" stroke="#A855F7" strokeWidth="2" />
          {/* Glowing chest core & runes */}
          <polygon points="160,240 174,258 160,276 146,258" fill="#A855F7" stroke="#E9D5FF" strokeWidth="2" />
          <path d="M132 288 L188 288" stroke="#C084FC" strokeWidth="3" strokeLinecap="round" />
        </g>
      );

    case 'outfit_sailor_school':
      return (
        <g>
          <path d="M116 224 L204 224 L212 316 L108 316 Z" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
          {/* Blue sailor collar */}
          <path d="M116 224 L160 264 L204 224 L208 248 L160 276 L112 248 Z" fill="#1D4ED8" />
          <path d="M122 232 L160 266 L198 232" fill="none" stroke="#FFFFFF" strokeWidth="2.5" />
          {/* Cute red ribbon */}
          <polygon points="160,262 146,274 160,280 174,274" fill="#F43F5E" />
          <circle cx="160" cy="268" r="5" fill="#E11D48" />
          {/* Pleated navy skirt */}
          <path d="M114 294 L206 294 L216 326 L104 326 Z" fill="#1E3A8A" />
        </g>
      );

    case 'outfit_ninja_akatsuki':
      return (
        <g>
          <path d="M108 214 L212 214 L228 330 L92 330 Z" fill="#0F172A" stroke="#334155" strokeWidth="2" />
          {/* High collar */}
          <path d="M128 214 L136 234 L184 234 L192 214 Z" fill="#991B1B" />
          {/* Iconic Red Clouds */}
          <g fill="#EF4444" stroke="#FFFFFF" strokeWidth="1.5">
            <ellipse cx="132" cy="264" rx="14" ry="8" />
            <ellipse cx="188" cy="282" rx="14" ry="8" />
            <ellipse cx="134" cy="306" rx="13" ry="7" />
          </g>
        </g>
      );

    case 'outfit_mage_robe':
      return (
        <g>
          <path d="M112 222 L208 222 L222 328 L98 328 Z" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
          {/* Gold-trimmed mantle */}
          <path d="M110 222 L210 222 L218 262 Q160 278 102 262 Z" fill="#FFFFFF" stroke="#F59E0B" strokeWidth="3" />
          <rect x="114" y="286" width="92" height="10" rx="3" fill="#1E293B" />
          <rect x="152" y="284" width="16" height="14" rx="3" fill="#FBBF24" />
          <line x1="102" y1="322" x2="218" y2="322" stroke="#F59E0B" strokeWidth="4" />
        </g>
      );

    case 'outfit_samurai_crimson':
      return (
        <g>
          <path d="M112 224 L208 224 L220 326 L100 326 Z" fill="#991B1B" stroke="#FBBF24" strokeWidth="2.5" />
          {/* Layered armor plates */}
          <rect x="118" y="246" width="84" height="14" rx="4" fill="#B91C1C" stroke="#FBBF24" strokeWidth="2" />
          <rect x="116" y="266" width="88" height="14" rx="4" fill="#991B1B" stroke="#FBBF24" strokeWidth="2" />
          <rect x="114" y="286" width="92" height="14" rx="4" fill="#7F1D1D" stroke="#FBBF24" strokeWidth="2" />
          <circle cx="160" cy="238" r="8" fill="#FACC15" />
        </g>
      );

    case 'outfit_cyber_mech':
      return (
        <g>
          <path d="M110 224 L210 224 L218 326 L102 326 Z" fill="#0F172A" stroke="#22D3EE" strokeWidth="2.5" />
          <path d="M126 226 L160 256 L194 226" fill="none" stroke="#EC4899" strokeWidth="3.5" />
          <circle cx="160" cy="264" r="12" fill="#06B6D4" stroke="#E0F2FE" strokeWidth="2.5" />
          <line x1="118" y1="292" x2="202" y2="292" stroke="#22D3EE" strokeWidth="3" />
          <line x1="124" y1="306" x2="196" y2="306" stroke="#EC4899" strokeWidth="2.5" />
        </g>
      );

    case 'outfit_streetwear_hoodie':
      return (
        <g>
          <path d="M106 224 L214 224 L216 322 L104 322 Z" fill="#0F172A" stroke="#38BDF8" strokeWidth="2.2" />
          <path d="M132 224 Q160 248 188 224" fill="#1E293B" stroke="#38BDF8" strokeWidth="2" />
          <line x1="150" y1="238" x2="148" y2="264" stroke="#E2E8F0" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="170" y1="238" x2="172" y2="264" stroke="#E2E8F0" strokeWidth="2.5" strokeLinecap="round" />
          <rect x="128" y="274" width="64" height="24" rx="6" fill="#1E293B" stroke="#38BDF8" strokeWidth="1.5" />
          <rect x="114" y="302" width="92" height="20" rx="4" fill="#1E3A8A" />
        </g>
      );

    case 'outfit_detective_trench':
      return (
        <g>
          <path d="M110 224 L210 224 L222 326 L98 326 Z" fill="#D97706" stroke="#92400E" strokeWidth="2" />
          <polygon points="140,224 160,264 180,224" fill="#FEF3C7" />
          <polygon points="157,232 163,232 165,256 160,264 155,256" fill="#991B1B" />
          <rect x="108" y="282" width="104" height="10" rx="3" fill="#78350F" />
          <rect x="154" y="281" width="12" height="12" rx="2" fill="#FDE047" />
          <circle cx="140" cy="264" r="3" fill="#78350F" />
          <circle cx="180" cy="264" r="3" fill="#78350F" />
        </g>
      );

    case 'outfit_shrine_miko':
      return (
        <g>
          {/* Crisp white kimono top + wide sleeves */}
          <path d="M98 224 L222 224 L226 286 L94 286 Z" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
          <path d="M138 224 L160 256 L182 224" fill="none" stroke="#DC2626" strokeWidth="4" />
          {/* Crimson Hakama pleated skirt */}
          <path d="M114 278 L206 278 L218 328 L102 328 Z" fill="#DC2626" stroke="#991B1B" strokeWidth="2" />
          <rect x="112" y="274" width="96" height="10" rx="3" fill="#B91C1C" />
          <circle cx="160" cy="279" r="6" fill="#FDE047" />
        </g>
      );

    case 'outfit_magical_idol':
      return (
        <g>
          <path d="M118 224 L202 224 L196 280 L124 280 Z" fill="#EC4899" stroke="#FBCFE8" strokeWidth="2" />
          {/* Frilly star skirt */}
          <path d="M122 278 L198 278 L218 326 L102 326 Z" fill="#F472B6" stroke="#FDF2F8" strokeWidth="2" />
          <path d="M104 316 Q132 328 160 316 Q188 328 216 316" fill="none" stroke="#FEF08A" strokeWidth="3.5" />
          {/* Golden star bow */}
          <polygon points="160,236 164,246 175,246 166,252 169,262 160,256 151,262 154,252 145,246 156,246" fill="#FDE047" stroke="#D97706" strokeWidth="1.2" />
        </g>
      );

    case 'outfit_dragon_hanfu':
      return (
        <g>
          <path d="M102 224 L218 224 L228 328 L92 328 Z" fill="#991B1B" stroke="#FACC15" strokeWidth="2.5" />
          <path d="M134 224 L172 282 L192 224" fill="none" stroke="#FDE047" strokeWidth="4.5" />
          {/* Imperial golden sash & jade pendant */}
          <rect x="108" y="276" width="104" height="12" rx="4" fill="#F59E0B" stroke="#FEF08A" strokeWidth="1.5" />
          <circle cx="160" cy="282" r="7" fill="#10B981" stroke="#FEF08A" strokeWidth="2" />
          <path d="M122 308 Q160 296 198 308" fill="none" stroke="#FDE047" strokeWidth="3" />
        </g>
      );

    case 'outfit_library_uniform':
    default:
      return (
        <g>
          {/* Crisp Academy Uniform: White shirt + Navy Vest + Red Tie */}
          <path d="M116 224 L204 224 L212 322 L108 322 Z" fill="#1E3A8A" stroke="#1E40AF" strokeWidth="2" />
          {/* White shirt V-neck */}
          <polygon points="136,224 160,260 184,224" fill="#FFFFFF" />
          {/* Red Tie */}
          <polygon points="156,232 164,232 167,264 160,274 153,264" fill="#EF4444" />
          {/* Gold academy crest */}
          <circle cx="182" cy="256" r="6" fill="#FBBF24" />
          {/* Skirt / Trousers hem */}
          <rect x="114" y="298" width="92" height="24" rx="4" fill="#0F172A" />
        </g>
      );
  }
}

/* ============================================================================
   LAYER 5: FRONT HAIR (Bangs & Crown Drawn Over Forehead)
   ============================================================================ */
function renderFrontHair(item, baseModel = 'male') {
  if (!item) {
    // Built-in default starter bangs + soft anime sheen (never bald when hair is unequipped!)
    if (baseModel === 'female') {
      return (
        <g data-default-layer="front-hair">
          {/* Cute curved ahoge strand on crown */}
          <path
            d="M158 84 Q166 64 182 72 Q170 76 164 85 Z"
            fill="#3B2838"
            stroke="#241622"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          {/* Soft voluminous crown & airy feathered anime bangs */}
          <path
            d="M94 156 C94 98 122 81 160 81 C198 81 226 98 226 156 C216 136 208 128 198 144 C190 126 182 122 174 146 C167 128 163 124 160 148 C156 124 152 128 146 146 C138 122 130 126 122 144 C112 128 104 136 94 156 Z"
            fill="#3B2838"
            stroke="#241622"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          {/* Graceful cheek-framing Hime side locks gently covering ears */}
          <path
            d="M95 142 C87 174 91 212 108 236 C116 214 114 178 112 146 Z"
            fill="#3B2838"
            stroke="#241622"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M225 142 C233 174 229 212 212 236 C204 214 206 178 208 146 Z"
            fill="#3B2838"
            stroke="#241622"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          {/* Twin soft anime hair-shine arcs */}
          <path d="M120 112 Q138 101 154 107" fill="none" stroke="#F472B6" strokeWidth="3.2" strokeLinecap="round" opacity="0.55" />
          <path d="M168 107 Q184 101 200 112" fill="none" stroke="#C084FC" strokeWidth="3.2" strokeLinecap="round" opacity="0.55" />
        </g>
      );
    }

    return (
      <g data-default-layer="front-hair">
        <path
          d="M99 156 C99 100 124 85 160 85 C196 85 221 100 221 156 C210 132 198 124 186 144 C178 126 168 122 160 146 C152 122 142 126 134 144 C122 124 110 132 99 156 Z"
          fill="#2E2B44"
          stroke="#1E1B2E"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path d="M132 108 Q160 96 188 108" fill="none" stroke="#6366F1" strokeWidth="3" strokeLinecap="round" opacity="0.45" />
      </g>
    );
  }
  if (item.image_url) {
    return (
      <image
        href={getImageUrl(item.image_url)}
        x="80"
        y="64"
        width="160"
        height="135"
        preserveAspectRatio="xMidYMid meet"
      />
    );
  }

  const p = item.color_primary || '#6B4226';
  const s = item.color_secondary || '#9C6644';

  switch (item.asset_key) {
    case 'hair_shonen_gold':
      return (
        <g>
          <path
            d="M96 142 C96 98 124 84 160 84 C196 84 224 98 224 142 L212 126 L198 148 L184 120 L162 152 L144 120 L124 148 L112 126 Z"
            fill={p}
            stroke="#D97706"
            strokeWidth="2"
          />
          <path d="M126 104 Q160 94 194 104" fill="none" stroke={s} strokeWidth="4" strokeLinecap="round" opacity="0.7" />
        </g>
      );

    case 'hair_frieren_silver':
      return (
        <g>
          <path
            d="M98 150 C98 100 124 84 160 84 C196 84 222 100 222 150 L214 142 C208 118 196 114 186 138 L174 118 L160 144 L146 118 L134 138 C124 114 112 118 106 142 Z"
            fill={p}
            stroke="#94A3B8"
            strokeWidth="2"
          />
          <path d="M126 102 Q160 92 194 102" fill="none" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" opacity="0.85" />
        </g>
      );

    case 'hair_swordsman_black':
      return (
        <g>
          <path
            d="M96 154 C94 98 126 82 160 82 C194 82 226 98 224 154 L212 132 L198 158 L182 124 L158 156 L140 124 L120 154 L108 130 Z"
            fill={p}
          />
          <path d="M124 104 Q158 94 192 106" fill="none" stroke={s} strokeWidth="4" strokeLinecap="round" opacity="0.65" />
        </g>
      );

    case 'hair_imperial_violet':
      return (
        <g>
          <path
            d="M96 154 C96 98 124 82 160 82 C196 82 224 98 224 154 L214 138 C202 120 186 122 174 146 L160 120 L144 146 C134 122 118 120 106 138 Z"
            fill={p}
          />
          <path d="M124 102 Q160 90 196 102" fill="none" stroke={s} strokeWidth="5" strokeLinecap="round" opacity="0.75" />
          <circle cx="136" cy="108" r="2.2" fill="#FEF08A" />
          <circle cx="186" cy="106" r="2" fill="#FFFFFF" />
        </g>
      );

    case 'hair_sakura_pink':
      return (
        <g>
          <path
            d="M96 150 C96 98 124 84 160 84 C196 84 224 98 224 150 L212 138 C200 120 186 122 174 142 L160 120 L146 142 C134 122 120 120 108 138 Z"
            fill="#F472B6"
          />
          <path d="M126 102 Q160 92 194 102" fill="none" stroke="#FDF2F8" strokeWidth="4.5" strokeLinecap="round" opacity="0.8" />
        </g>
      );

    case 'hair_crimson_flame':
      return (
        <g>
          <path
            d="M94 146 C94 94 124 80 160 80 C196 80 226 94 226 146 L212 126 L196 152 L180 118 L160 154 L140 118 L124 152 L108 126 Z"
            fill="#DC2626"
          />
          <path d="M124 102 Q160 90 196 102" fill="none" stroke="#FB923C" strokeWidth="5" strokeLinecap="round" opacity="0.85" />
        </g>
      );

    case 'hair_ocean_twin':
      return (
        <g>
          <path
            d="M96 150 C96 98 124 84 160 84 C196 84 224 98 224 150 L214 136 L194 144 L176 118 L160 144 L144 118 L126 144 L106 136 Z"
            fill="#06B6D4"
          />
          <path d="M126 102 Q160 92 194 102" fill="none" stroke="#A5F3FC" strokeWidth="4.5" strokeLinecap="round" opacity="0.85" />
        </g>
      );

    case 'hair_snow_long':
      return (
        <g>
          <path
            d="M96 154 C96 98 124 82 160 82 C196 82 224 98 224 154 L214 138 C202 118 186 120 174 146 L160 122 L146 146 C134 120 118 118 106 138 Z"
            fill="#F1F5F9"
            stroke="#CBD5E1"
            strokeWidth="1.5"
          />
          <path d="M124 102 Q160 90 196 102" fill="none" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" />
        </g>
      );

    case 'hair_gold_super':
      return (
        <g>
          <path
            d="M96 142 C96 92 126 78 160 78 C194 78 224 92 224 142 L208 118 L192 152 L176 114 L160 156 L144 114 L128 152 L112 118 Z"
            fill="#FACC15"
            stroke="#EAB308"
            strokeWidth="2"
          />
          <path d="M124 98 Q160 86 196 98" fill="none" stroke="#FEF9C3" strokeWidth="5" strokeLinecap="round" />
        </g>
      );

    case 'hair_emerald_bob':
      return (
        <g>
          <path d="M98 152 C98 98 126 84 160 84 C194 84 222 98 222 152 L208 134 L190 148 L174 128 L160 146 L146 128 L130 148 L112 134 Z" fill="#10B981" />
          <path d="M126 106 Q160 96 194 106" fill="none" stroke="#6EE7B7" strokeWidth="4" strokeLinecap="round" opacity="0.7" />
        </g>
      );

    case 'hair_ruby_ponytail':
      return (
        <g>
          <path d="M98 150 C98 98 126 84 160 84 C194 84 222 98 222 150 L210 132 L192 146 L176 124 L160 148 L142 124 L126 146 L110 132 Z" fill="#E11D48" />
          <path d="M126 105 Q160 95 194 105" fill="none" stroke="#FDA4AF" strokeWidth="4" strokeLinecap="round" opacity="0.7" />
        </g>
      );

    case 'hair_mint_idol':
      return (
        <g>
          <path d="M98 154 C98 98 124 84 160 84 C196 84 222 98 222 154 L208 134 L192 148 L174 126 L160 146 L144 126 L128 148 L110 134 Z" fill="#2DD4BF" />
          <polygon points="118,118 121,126 129,126 123,130 125,138 118,133 111,138 113,130 107,126 115,126" fill="#FDE047" />
        </g>
      );

    case 'hair_kitsune_white':
      return (
        <g>
          <path d="M96 156 C96 98 124 82 160 82 C196 82 224 98 224 156 L210 132 L192 150 L174 124 L160 148 L146 124 L128 150 L110 132 Z" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />
          <path d="M100 150 Q94 188 108 210 Q116 186 112 154 Z" fill="#FCA5A5" opacity="0.85" />
          <path d="M220 150 Q226 188 212 210 Q204 186 208 154 Z" fill="#FCA5A5" opacity="0.85" />
        </g>
      );

    case 'hair_void_emperor':
      return (
        <g>
          <path d="M96 154 C96 96 124 80 160 80 C196 80 224 96 224 154 L212 128 L194 152 L176 122 L160 152 L144 122 L126 152 L108 128 Z" fill="#1E1B4B" stroke="#A855F7" strokeWidth="1.8" />
          <path d="M124 104 Q160 92 196 104" fill="none" stroke="#C084FC" strokeWidth="4" strokeLinecap="round" opacity="0.8" />
        </g>
      );

    case 'hair_academy_brown':
    default:
      return (
        <g>
          <path
            d="M98 148 C98 100 126 86 160 86 C194 86 222 100 222 148 L210 132 L194 146 L176 124 L160 144 L142 124 L126 146 L110 132 Z"
            fill={p}
          />
          <path d="M126 105 Q160 96 194 105" fill="none" stroke={s} strokeWidth="4" strokeLinecap="round" opacity="0.65" />
        </g>
      );
  }
}

/* ============================================================================
   LAYER 6: ACCESSORIES (Glasses, Straw Hat, Kitsune Mask, Neon Cat Ears, Crown)
   ============================================================================ */
function renderAccessoryLayer(item) {
  if (!item) return null;
  if (item.image_url) {
    return (
      <image
        href={getImageUrl(item.image_url)}
        x="85"
        y="42"
        width="150"
        height="130"
        preserveAspectRatio="xMidYMid meet"
      />
    );
  }

  switch (item.asset_key) {
    case 'acc_scholar_glasses':
      return (
        <g>
          <circle cx="137" cy="166" r="16" fill="#E0F2FE" fillOpacity="0.22" stroke="#475569" strokeWidth="3" />
          <circle cx="183" cy="166" r="16" fill="#E0F2FE" fillOpacity="0.22" stroke="#475569" strokeWidth="3" />
          <line x1="153" y1="166" x2="167" y2="166" stroke="#475569" strokeWidth="3" />
          <line x1="112" y1="162" x2="121" y2="165" stroke="#475569" strokeWidth="2.5" />
          <line x1="199" y1="165" x2="208" y2="162" stroke="#475569" strokeWidth="2.5" />
        </g>
      );

    case 'acc_straw_hat':
      return (
        <g>
          <ellipse cx="160" cy="102" rx="84" ry="18" fill="#FACC15" stroke="#CA8A04" strokeWidth="2.5" />
          <path d="M112 100 C114 58 206 58 208 100 Z" fill="#FDE047" stroke="#CA8A04" strokeWidth="2.5" />
          <path d="M113 94 Q160 104 207 94 L208 102 Q160 112 112 102 Z" fill="#DC2626" />
        </g>
      );

    case 'acc_kitsune_mask':
      return (
        <g transform="translate(178, 72) rotate(18)">
          <path d="M0 16 L8 0 L18 14 L32 14 L42 0 L50 16 C52 34 38 48 25 52 C12 48 -2 34 0 16 Z" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
          <path d="M10 24 Q16 20 21 26" fill="none" stroke="#DC2626" strokeWidth="3" strokeLinecap="round" />
          <path d="M40 24 Q34 20 29 26" fill="none" stroke="#DC2626" strokeWidth="3" strokeLinecap="round" />
          <circle cx="25" cy="18" r="3" fill="#EF4444" />
          <path d="M14 34 L20 38 M36 34 L30 38" stroke="#EF4444" strokeWidth="2" strokeLinecap="round" />
        </g>
      );

    case 'acc_neon_cat_ears':
      return (
        <g>
          <path d="M106 106 Q160 76 214 106" fill="none" stroke="#312E81" strokeWidth="5" strokeLinecap="round" />
          <polygon points="104,104 114,62 142,88" fill="#1E1B4B" stroke="#C084FC" strokeWidth="3" strokeLinejoin="round" />
          <polygon points="113,95 118,74 133,89" fill="#F472B6" />
          <polygon points="216,104 206,62 178,88" fill="#1E1B4B" stroke="#C084FC" strokeWidth="3" strokeLinejoin="round" />
          <polygon points="207,95 202,74 187,89" fill="#F472B6" />
        </g>
      );

    case 'acc_supreme_crown':
      return (
        <g>
          <path
            d="M122 96 L116 62 L140 78 L160 50 L180 78 L204 62 L198 96 Z"
            fill="#FBBF24"
            stroke="#D97706"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <rect x="122" y="92" width="76" height="10" rx="4" fill="#F59E0B" stroke="#B45309" strokeWidth="2" />
          <circle cx="160" cy="78" r="6" fill="#F43F5E" stroke="#FEF08A" strokeWidth="2" />
          <circle cx="136" cy="84" r="4" fill="#38BDF8" />
          <circle cx="184" cy="84" r="4" fill="#38BDF8" />
        </g>
      );

    case 'acc_ninja_headband':
      return (
        <g>
          <path d="M100 120 Q160 108 220 120 L220 134 Q160 122 100 134 Z" fill="#1E3A8A" />
          <rect x="132" y="114" width="56" height="18" rx="4" fill="#CBD5E1" stroke="#475569" strokeWidth="2" />
          <path d="M150 123 Q160 116 168 124 Q160 129 154 125" fill="none" stroke="#334155" strokeWidth="2" strokeLinecap="round" />
        </g>
      );

    case 'acc_cyber_visor':
      return (
        <g>
          <rect x="114" y="152" width="92" height="24" rx="10" fill="#06B6D4" fillOpacity="0.65" stroke="#EC4899" strokeWidth="3" />
          <line x1="126" y1="164" x2="194" y2="164" stroke="#E0F2FE" strokeWidth="2.5" strokeLinecap="round" opacity="0.9" />
        </g>
      );

    case 'acc_angel_halo':
      return (
        <g>
          <ellipse cx="160" cy="68" rx="44" ry="11" fill="none" stroke="#FDE047" strokeWidth="6" />
          <ellipse cx="160" cy="68" rx="44" ry="11" fill="none" stroke="#FFFFFF" strokeWidth="2" />
        </g>
      );

    case 'acc_witch_hat':
      return (
        <g>
          <ellipse cx="160" cy="102" rx="86" ry="18" fill="#4C1D95" stroke="#A855F7" strokeWidth="2.5" />
          <path d="M114 98 L164 32 L206 98 Z" fill="#5B21B6" stroke="#A855F7" strokeWidth="2" strokeLinejoin="round" />
          <path d="M118 92 Q160 100 202 92 L205 100 Q160 108 115 100 Z" fill="#F59E0B" />
          <rect x="152" y="88" width="16" height="14" rx="3" fill="#FDE047" stroke="#B45309" strokeWidth="2" />
        </g>
      );

    case 'acc_oni_horns':
      return (
        <g>
          <path d="M118 106 Q102 74 114 50 Q128 74 134 98 Z" fill="#DC2626" stroke="#FDE047" strokeWidth="2.5" />
          <path d="M202 106 Q218 74 206 50 Q192 74 186 98 Z" fill="#DC2626" stroke="#FDE047" strokeWidth="2.5" />
        </g>
      );

    case 'acc_flower_crown':
      return (
        <g>
          <path d="M106 114 Q160 94 214 114" fill="none" stroke="#22C55E" strokeWidth="6" strokeLinecap="round" />
          {[
            { cx: 116, cy: 112, c: '#F472B6' },
            { cx: 138, cy: 104, c: '#FBCFE8' },
            { cx: 160, cy: 100, c: '#F472B6' },
            { cx: 182, cy: 104, c: '#FBCFE8' },
            { cx: 204, cy: 112, c: '#F472B6' },
          ].map((fl, i) => (
            <g key={i}>
              <circle cx={fl.cx} cy={fl.cy} r="9" fill={fl.c} stroke="#BE185D" strokeWidth="1.2" />
              <circle cx={fl.cx} cy={fl.cy} r="3" fill="#FDE047" />
            </g>
          ))}
        </g>
      );

    case 'acc_gaming_headset':
      return (
        <g>
          <path d="M96 156 C96 86 224 86 224 156" fill="none" stroke="#1E293B" strokeWidth="9" strokeLinecap="round" />
          <path d="M100 154 C100 92 220 92 220 154" fill="none" stroke="#22D3EE" strokeWidth="2.5" strokeLinecap="round" />
          <rect x="82" y="144" width="18" height="36" rx="8" fill="#0F172A" stroke="#22D3EE" strokeWidth="2.5" />
          <rect x="220" y="144" width="18" height="36" rx="8" fill="#0F172A" stroke="#EC4899" strokeWidth="2.5" />
        </g>
      );

    case 'acc_butterfly_hairpin':
      return (
        <g transform="translate(198, 100) rotate(18)">
          <ellipse cx="-10" cy="-6" rx="12" ry="8" fill="#38BDF8" stroke="#E0F2FE" strokeWidth="1.5" />
          <ellipse cx="10" cy="-6" rx="12" ry="8" fill="#A855F7" stroke="#F5D0FE" strokeWidth="1.5" />
          <ellipse cx="-8" cy="6" rx="8" ry="6" fill="#0EA5E9" />
          <ellipse cx="8" cy="6" rx="8" ry="6" fill="#7C3AED" />
          <circle cx="0" cy="0" r="3" fill="#FEF08A" />
        </g>
      );

    case 'acc_kitsune_ears':
      return (
        <g>
          <polygon points="104,118 112,62 146,98" fill="#F97316" stroke="#EA580C" strokeWidth="2.5" strokeLinejoin="round" />
          <polygon points="114,108 118,78 138,100" fill="#FEF3C7" />
          <polygon points="216,118 208,62 174,98" fill="#F97316" stroke="#EA580C" strokeWidth="2.5" strokeLinejoin="round" />
          <polygon points="206,108 202,78 182,100" fill="#FEF3C7" />
          <circle cx="114" cy="112" r="5" fill="#FACC15" stroke="#B45309" strokeWidth="1.5" />
          <circle cx="206" cy="112" r="5" fill="#FACC15" stroke="#B45309" strokeWidth="1.5" />
        </g>
      );

    case 'acc_emperor_crown_flame':
      return (
        <g>
          <path d="M114 98 L120 56 L142 78 L160 40 L178 78 L200 56 L206 98 Z" fill="#F59E0B" stroke="#FEF08A" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M148 56 Q160 22 172 56 Q160 46 148 56 Z" fill="#EF4444" />
          <circle cx="160" cy="80" r="7" fill="#DC2626" stroke="#FEF08A" strokeWidth="2" />
          <circle cx="132" cy="84" r="4.5" fill="#FDE047" />
          <circle cx="188" cy="84" r="4.5" fill="#FDE047" />
        </g>
      );

    default:
      return null;
  }
}

/* ============================================================================
   LAYER 7A: WEAPON (Right Side Floating / Held)
   ============================================================================ */
function renderWeaponLayer(item) {
  if (!item) return null;
  if (item.image_url) {
    return (
      <image
        href={getImageUrl(item.image_url)}
        x="212"
        y="175"
        width="96"
        height="140"
        preserveAspectRatio="xMidYMid meet"
      />
    );
  }

  switch (item.asset_key) {
    case 'weapon_magic_book':
      return (
        <g transform="translate(226, 232) rotate(-10)">
          <rect x="0" y="0" width="46" height="58" rx="6" fill="#4F46E5" stroke="#C7D2FE" strokeWidth="2.5" />
          <rect x="6" y="6" width="34" height="46" rx="3" fill="#312E81" />
          <polygon points="23,14 27,24 37,24 29,30 32,40 23,34 14,40 17,30 9,24 19,24" fill="#FDE047" />
        </g>
      );

    case 'weapon_katana_nichirin':
      return (
        <g transform="translate(234, 152) rotate(18)">
          <path d="M16 0 L24 12 L22 132 L12 132 L12 12 Z" fill="#E0F2FE" stroke="#38BDF8" strokeWidth="2" />
          <rect x="6" y="130" width="22" height="8" rx="3" fill="#F59E0B" />
          <rect x="13" y="138" width="8" height="36" rx="3" fill="#0F172A" stroke="#38BDF8" strokeWidth="1.5" />
        </g>
      );

    case 'weapon_star_staff':
      return (
        <g transform="translate(236, 146) rotate(10)">
          <rect x="17" y="44" width="7" height="145" rx="3.5" fill="#7C3AED" stroke="#DDD6FE" strokeWidth="1.5" />
          <circle cx="20.5" cy="28" r="22" fill="#A855F7" opacity="0.25" />
          <path d="M28 12 A16 16 0 1 0 28 44 A12 12 0 1 1 28 12 Z" fill="#FDE047" stroke="#F59E0B" strokeWidth="2" />
          <circle cx="25" cy="28" r="5" fill="#38BDF8" />
        </g>
      );

    case 'weapon_dragon_slayer':
      return (
        <g transform="translate(230, 134) rotate(14)">
          <polygon points="22,0 38,24 34,146 10,146 6,24" fill="#64748B" stroke="#E2E8F0" strokeWidth="2.5" />
          <line x1="22" y1="8" x2="22" y2="144" stroke="#CBD5E1" strokeWidth="2.5" />
          <rect x="4" y="144" width="36" height="10" rx="3" fill="#1E293B" stroke="#EF4444" strokeWidth="2" />
          <rect x="17" y="154" width="10" height="36" rx="3" fill="#7F1D1D" />
        </g>
      );

    case 'weapon_phoenix_fan':
      return (
        <g transform="translate(222, 206) rotate(12)">
          <path d="M30 82 L0 26 Q30 -4 62 26 Z" fill="#F97316" stroke="#FDE047" strokeWidth="2.5" />
          <path d="M30 82 L12 30 Q30 10 50 30 Z" fill="#EF4444" />
          <path d="M30 82 L22 40 Q30 28 38 40 Z" fill="#FACC15" />
          <rect x="27" y="78" width="6" height="22" rx="3" fill="#7C2D12" />
        </g>
      );

    case 'weapon_scroll_ninja':
      return (
        <g transform="translate(226, 212) rotate(14)">
          <rect x="4" y="8" width="44" height="66" rx="8" fill="#FEF3C7" stroke="#DC2626" strokeWidth="3" />
          <rect x="0" y="6" width="52" height="10" rx="5" fill="#991B1B" />
          <rect x="0" y="66" width="52" height="10" rx="5" fill="#991B1B" />
          <rect x="4" y="36" width="44" height="8" fill="#EF4444" />
        </g>
      );

    case 'weapon_scythe_reaper':
      return (
        <g transform="translate(218, 134) rotate(8)">
          <rect x="34" y="28" width="7" height="162" rx="3.5" fill="#1E1B4B" stroke="#A855F7" strokeWidth="1.5" />
          <path d="M40 24 Q-10 18 -6 66 Q18 44 40 44 Z" fill="#C084FC" stroke="#F5D0FE" strokeWidth="2" />
        </g>
      );

    case 'weapon_holy_bow':
      return (
        <g transform="translate(224, 166) rotate(8)">
          <path d="M16 0 Q64 62 16 124" fill="none" stroke="#38BDF8" strokeWidth="6" strokeLinecap="round" />
          <line x1="16" y1="4" x2="16" y2="120" stroke="#E0F2FE" strokeWidth="2" />
          <line x1="2" y1="62" x2="56" y2="62" stroke="#FDE047" strokeWidth="3.5" strokeLinecap="round" />
          <polygon points="58,62 46,55 46,69" fill="#FDE047" />
        </g>
      );

    case 'weapon_trident_sea':
      return (
        <g transform="translate(226, 136) rotate(10)">
          <rect x="24" y="42" width="7" height="148" rx="3.5" fill="#F59E0B" />
          <path d="M6 12 L6 42 Q27.5 52 49 42 L49 12" fill="none" stroke="#FBBF24" strokeWidth="6" strokeLinecap="round" />
          <line x1="27.5" y1="2" x2="27.5" y2="48" stroke="#FDE047" strokeWidth="6" strokeLinecap="round" />
          <circle cx="27.5" cy="48" r="6" fill="#06B6D4" />
        </g>
      );

    case 'weapon_excalibur_gold':
      return (
        <g transform="translate(230, 132) rotate(14)">
          <polygon points="22,0 32,20 29,138 15,138 12,20" fill="#FEF9C3" stroke="#F59E0B" strokeWidth="2.5" />
          <line x1="22" y1="8" x2="22" y2="136" stroke="#FBBF24" strokeWidth="3" />
          <path d="M4 138 L40 138 L34 150 L10 150 Z" fill="#F59E0B" stroke="#FEF08A" strokeWidth="2" />
          <circle cx="22" cy="144" r="4" fill="#38BDF8" />
          <rect x="18" y="150" width="8" height="34" rx="3" fill="#1D4ED8" />
        </g>
      );

    case 'weapon_electric_guitar':
      return (
        <g transform="translate(226, 152) rotate(18)">
          <rect x="18" y="0" width="8" height="84" rx="3" fill="#1E293B" stroke="#94A3B8" strokeWidth="1.5" />
          <path d="M8 82 L36 82 L44 124 L24 148 L4 128 Z" fill="#EF4444" stroke="#F8FAFC" strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="14" y="96" width="16" height="8" rx="2" fill="#F8FAFC" />
          <rect x="14" y="110" width="16" height="8" rx="2" fill="#0F172A" />
        </g>
      );

    case 'weapon_star_wand':
      return (
        <g transform="translate(230, 148) rotate(14)">
          <rect x="18" y="42" width="7" height="126" rx="3.5" fill="#EC4899" stroke="#FBCFE8" strokeWidth="1.8" />
          <polygon points="21,4 27,20 44,20 30,30 35,46 21,36 7,46 12,30 -2,20 15,20" fill="#FDE047" stroke="#F59E0B" strokeWidth="2" />
          <circle cx="21" cy="26" r="5" fill="#EC4899" />
        </g>
      );

    case 'weapon_dragon_spear':
      return (
        <g transform="translate(234, 126) rotate(14)">
          <rect x="17" y="46" width="7" height="146" rx="3" fill="#0F172A" stroke="#38BDF8" strokeWidth="1.5" />
          <polygon points="20,0 32,38 20,52 8,38" fill="#E0F2FE" stroke="#0EA5E9" strokeWidth="2.5" />
          <path d="M12 48 Q20 66 28 48" fill="#EF4444" />
        </g>
      );

    case 'weapon_twin_daggers':
      return (
        <g transform="translate(222, 186) rotate(16)">
          <polygon points="10,0 22,14 16,96 6,96" fill="#22D3EE" stroke="#7C3AED" strokeWidth="2" />
          <rect x="4" y="96" width="16" height="24" rx="3" fill="#1E1B4B" />
          <g transform="translate(26, 12) rotate(14)">
            <polygon points="10,0 22,14 16,92 6,92" fill="#C084FC" stroke="#22D3EE" strokeWidth="2" />
            <rect x="4" y="92" width="16" height="24" rx="3" fill="#1E1B4B" />
          </g>
        </g>
      );

    case 'weapon_crystal_scythe':
      return (
        <g transform="translate(226, 130) rotate(12)">
          <rect x="24" y="22" width="8" height="164" rx="3.5" fill="#312E81" stroke="#C084FC" strokeWidth="1.8" />
          <path d="M28 24 C-22 18 -34 62 -10 88 C-8 62 12 46 34 44 Z" fill="#A855F7" stroke="#38BDF8" strokeWidth="2.5" />
          <circle cx="28" cy="30" r="8" fill="#38BDF8" stroke="#E0F2FE" strokeWidth="2" />
        </g>
      );

    default:
      return null;
  }
}

/* ============================================================================
   LAYER 7B: PET COMPANION (Left Side Gently Bobbing)
   ============================================================================ */
function renderPetLayer(item) {
  if (!item) return null;
  if (item.image_url) {
    return (
      <g className="char-pet-bob">
        <image
          href={getImageUrl(item.image_url)}
          x="16"
          y="225"
          width="84"
          height="84"
          preserveAspectRatio="xMidYMid meet"
        />
      </g>
    );
  }

  switch (item.asset_key) {
    case 'pet_book_bird':
      return (
        <g transform="translate(22, 238)">
          <g className="char-pet-bob">
            <ellipse cx="28" cy="30" rx="20" ry="16" fill="#38BDF8" stroke="#0284C7" strokeWidth="2" />
            <ellipse cx="24" cy="34" rx="12" ry="9" fill="#E0F2FE" />
            <path d="M44 26 L56 20 L52 34 Z" fill="#0284C7" />
            <polygon points="8,28 16,24 16,32" fill="#F59E0B" />
            <circle cx="20" cy="24" r="3" fill="#0F172A" />
            <circle cx="19" cy="23" r="1" fill="#FFFFFF" />
          </g>
        </g>
      );

    case 'pet_library_cat':
      return (
        <g transform="translate(18, 232)">
          <g className="char-pet-bob">
            <ellipse cx="32" cy="40" rx="22" ry="18" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
            <polygon points="14,28 18,12 28,24" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
            <polygon points="50,28 46,12 36,24" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
            <polygon points="17,25 19,17 25,24" fill="#FBCFE8" />
            <polygon points="47,25 45,17 39,24" fill="#FBCFE8" />
            <circle cx="24" cy="36" r="3" fill="#1E293B" />
            <circle cx="40" cy="36" r="3" fill="#1E293B" />
            <path d="M29 41 Q32 44 35 41" fill="none" stroke="#F472B6" strokeWidth="2" strokeLinecap="round" />
            {/* Golden collar & bell */}
            <path d="M18 51 Q32 56 46 51" fill="none" stroke="#EF4444" strokeWidth="4" strokeLinecap="round" />
            <circle cx="32" cy="56" r="5" fill="#FBBF24" stroke="#B45309" strokeWidth="1.5" />
          </g>
        </g>
      );

    case 'pet_mini_kitsune':
      return (
        <g transform="translate(14, 230)">
          <g className="char-pet-bob">
            {/* Fluffy tails */}
            <ellipse cx="14" cy="42" rx="14" ry="8" transform="rotate(-28 14 42)" fill="#FB923C" />
            <ellipse cx="18" cy="52" rx="14" ry="8" transform="rotate(14 18 52)" fill="#FDBA74" />
            <circle cx="40" cy="38" r="19" fill="#F97316" stroke="#EA580C" strokeWidth="2" />
            <polygon points="24,26 26,8 37,22" fill="#F97316" />
            <polygon points="56,26 54,8 43,22" fill="#F97316" />
            <ellipse cx="40" cy="44" rx="12" ry="9" fill="#FEF3C7" />
            <circle cx="33" cy="36" r="3" fill="#1E293B" />
            <circle cx="47" cy="36" r="3" fill="#1E293B" />
            <circle cx="40" cy="42" r="2.2" fill="#7C2D12" />
          </g>
        </g>
      );

    case 'pet_baby_dragon':
      return (
        <g transform="translate(16, 226)">
          <g className="char-pet-bob">
            {/* Little wings */}
            <path d="M16 38 L2 20 L22 28 Z" fill="#F59E0B" stroke="#B45309" strokeWidth="1.5" />
            <path d="M52 38 L66 20 L46 28 Z" fill="#F59E0B" stroke="#B45309" strokeWidth="1.5" />
            <ellipse cx="34" cy="42" rx="20" ry="18" fill="#EF4444" stroke="#991B1B" strokeWidth="2" />
            <ellipse cx="34" cy="46" rx="11" ry="10" fill="#FEF08A" />
            <polygon points="22,26 18,14 28,24" fill="#FBBF24" />
            <polygon points="46,26 50,14 40,24" fill="#FBBF24" />
            <circle cx="27" cy="37" r="3.2" fill="#FEF08A" />
            <circle cx="41" cy="37" r="3.2" fill="#FEF08A" />
            <circle cx="27" cy="37" r="1.6" fill="#0F172A" />
            <circle cx="41" cy="37" r="1.6" fill="#0F172A" />
          </g>
        </g>
      );

    case 'pet_galaxy_spirit':
      return (
        <g transform="translate(16, 228)">
          <g className="char-pet-bob">
            <ellipse cx="34" cy="34" rx="28" ry="10" transform="rotate(-22 34 34)" fill="none" stroke="#38BDF8" strokeWidth="2.5" opacity="0.9" />
            <circle cx="34" cy="34" r="18" fill="#C084FC" stroke="#F5D0FE" strokeWidth="2.5" />
            <circle cx="28" cy="32" r="2.6" fill="#FFFFFF" />
            <circle cx="40" cy="32" r="2.6" fill="#FFFFFF" />
            <path d="M30 39 Q34 42 38 39" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
            <circle cx="56" cy="18" r="3.5" fill="#FDE047" />
            <circle cx="12" cy="46" r="2.5" fill="#7DD3FC" />
          </g>
        </g>
      );

    case 'pet_shiba_inu':
      return (
        <g transform="translate(18, 232)">
          <g className="char-pet-bob">
            <ellipse cx="32" cy="40" rx="22" ry="18" fill="#F59E0B" stroke="#D97706" strokeWidth="2" />
            <polygon points="14,28 16,10 28,24" fill="#F59E0B" />
            <polygon points="50,28 48,10 36,24" fill="#F59E0B" />
            <ellipse cx="32" cy="45" rx="15" ry="11" fill="#FEF3C7" />
            <circle cx="24" cy="36" r="3" fill="#1E293B" />
            <circle cx="40" cy="36" r="3" fill="#1E293B" />
            <circle cx="32" cy="42" r="2.6" fill="#1E293B" />
            {/* Cute red scarf */}
            <path d="M16 52 Q32 58 48 52" fill="none" stroke="#EF4444" strokeWidth="6" strokeLinecap="round" />
          </g>
        </g>
      );

    case 'pet_snow_owl':
      return (
        <g transform="translate(18, 230)">
          <g className="char-pet-bob">
            <ellipse cx="32" cy="40" rx="20" ry="22" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
            <ellipse cx="24" cy="34" rx="7" ry="7" fill="#FEF08A" stroke="#F59E0B" strokeWidth="1.5" />
            <ellipse cx="40" cy="34" rx="7" ry="7" fill="#FEF08A" stroke="#F59E0B" strokeWidth="1.5" />
            <circle cx="24" cy="34" r="3" fill="#0F172A" />
            <circle cx="40" cy="34" r="3" fill="#0F172A" />
            <polygon points="29,39 35,39 32,45" fill="#F59E0B" />
            {/* Tiny letter held */}
            <rect x="22" y="50" width="20" height="12" rx="2" fill="#FFFFFF" stroke="#EF4444" strokeWidth="1.5" />
          </g>
        </g>
      );

    case 'pet_slime_king':
      return (
        <g transform="translate(16, 232)">
          <g className="char-pet-bob">
            <path d="M12 48 C12 24 56 24 56 48 C56 58 12 58 12 48 Z" fill="#38BDF8" stroke="#0284C7" strokeWidth="2" />
            <ellipse cx="26" cy="36" rx="5" ry="3" fill="#FFFFFF" opacity="0.65" />
            {/* Tiny crown */}
            <polygon points="24,26 22,14 30,20 34,12 38,20 46,14 44,26" fill="#FACC15" stroke="#CA8A04" strokeWidth="1.5" />
            <circle cx="26" cy="43" r="2.8" fill="#0F172A" />
            <circle cx="42" cy="43" r="2.8" fill="#0F172A" />
            <path d="M31 47 Q34 50 37 47" fill="none" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" />
          </g>
        </g>
      );

    case 'pet_phoenix_chick':
      return (
        <g transform="translate(16, 228)">
          <g className="char-pet-bob">
            <path d="M14 40 L0 22 L20 30 Z" fill="#FACC15" />
            <path d="M54 40 L68 22 L48 30 Z" fill="#FACC15" />
            <circle cx="34" cy="40" r="18" fill="#F97316" stroke="#EA580C" strokeWidth="2" />
            <path d="M28 24 L34 10 L40 24 Z" fill="#FDE047" />
            <circle cx="27" cy="38" r="3" fill="#0F172A" />
            <circle cx="41" cy="38" r="3" fill="#0F172A" />
            <polygon points="31,42 37,42 34,47" fill="#FEF08A" />
          </g>
        </g>
      );

    case 'pet_shadow_wolf':
      return (
        <g transform="translate(16, 230)">
          <g className="char-pet-bob">
            <ellipse cx="34" cy="42" rx="22" ry="18" fill="#1E1B4B" stroke="#7C3AED" strokeWidth="2" />
            <polygon points="16,28 18,10 30,24" fill="#312E81" stroke="#7C3AED" strokeWidth="1.5" />
            <polygon points="52,28 50,10 38,24" fill="#312E81" stroke="#7C3AED" strokeWidth="1.5" />
            {/* Glowing cyan wolf eyes */}
            <ellipse cx="26" cy="38" rx="4" ry="2.5" fill="#22D3EE" />
            <ellipse cx="42" cy="38" rx="4" ry="2.5" fill="#22D3EE" />
            <polygon points="31,45 37,45 34,49" fill="#C084FC" />
          </g>
        </g>
      );

    case 'pet_corgi_royal':
      return (
        <g transform="translate(18, 234)">
          <g className="char-pet-bob">
            <ellipse cx="32" cy="40" rx="22" ry="17" fill="#F59E0B" stroke="#D97706" strokeWidth="2" />
            <ellipse cx="18" cy="20" rx="8" ry="13" transform="rotate(-18 18 20)" fill="#F59E0B" />
            <ellipse cx="46" cy="20" rx="8" ry="13" transform="rotate(18 46 20)" fill="#F59E0B" />
            <ellipse cx="32" cy="44" rx="14" ry="11" fill="#FFFFFF" />
            <circle cx="24" cy="35" r="3" fill="#0F172A" />
            <circle cx="40" cy="35" r="3" fill="#0F172A" />
            <circle cx="32" cy="41" r="2.5" fill="#0F172A" />
            <polygon points="24,52 32,56 40,52 32,60" fill="#2563EB" />
          </g>
        </g>
      );

    case 'pet_frost_penguin':
      return (
        <g transform="translate(18, 230)">
          <g className="char-pet-bob">
            <ellipse cx="32" cy="42" rx="19" ry="22" fill="#1E293B" stroke="#0F172A" strokeWidth="2" />
            <ellipse cx="32" cy="46" rx="13" ry="15" fill="#F8FAFC" />
            <circle cx="25" cy="34" r="3" fill="#FFFFFF" />
            <circle cx="39" cy="34" r="3" fill="#FFFFFF" />
            <circle cx="25" cy="34" r="1.6" fill="#0F172A" />
            <circle cx="39" cy="34" r="1.6" fill="#0F172A" />
            <polygon points="28,39 36,39 32,44" fill="#F59E0B" />
            <path d="M16 49 Q32 55 48 49" fill="none" stroke="#38BDF8" strokeWidth="6" strokeLinecap="round" />
          </g>
        </g>
      );

    case 'pet_mini_mecha_bot':
      return (
        <g transform="translate(18, 232)">
          <g className="char-pet-bob">
            <line x1="32" y1="12" x2="32" y2="22" stroke="#38BDF8" strokeWidth="3" />
            <circle cx="32" cy="10" r="4" fill="#22D3EE" />
            <rect x="12" y="22" width="40" height="32" rx="10" fill="#F8FAFC" stroke="#38BDF8" strokeWidth="2.5" />
            <rect x="18" y="29" width="28" height="16" rx="5" fill="#0F172A" />
            <circle cx="26" cy="37" r="3" fill="#22D3EE" />
            <circle cx="38" cy="37" r="3" fill="#22D3EE" />
            <path d="M29 41 Q32 43 35 41" fill="none" stroke="#22D3EE" strokeWidth="1.8" strokeLinecap="round" />
          </g>
        </g>
      );

    case 'pet_star_whale':
      return (
        <g transform="translate(14, 232)">
          <g className="char-pet-bob">
            <path d="M10 42 C10 20 52 18 58 38 C64 32 70 28 72 34 C66 40 66 46 72 52 C64 52 58 46 54 44 C46 56 10 56 10 42 Z" fill="#6366F1" stroke="#A5B4FC" strokeWidth="2" />
            <ellipse cx="32" cy="47" rx="16" ry="6" fill="#E0E7FF" opacity="0.85" />
            <circle cx="22" cy="37" r="2.8" fill="#FFFFFF" />
            <circle cx="36" cy="31" r="2.2" fill="#FDE047" />
            <circle cx="46" cy="35" r="1.8" fill="#FDE047" />
            <circle cx="26" cy="14" r="3.5" fill="#38BDF8" opacity="0.8" />
          </g>
        </g>
      );

    case 'pet_nine_tail_fox':
      return (
        <g transform="translate(12, 228)">
          <g className="char-pet-bob">
            {/* Multiple glowing fan tails */}
            <ellipse cx="14" cy="32" rx="14" ry="7" transform="rotate(-40 14 32)" fill="#F8FAFC" stroke="#FB7185" strokeWidth="1.5" />
            <ellipse cx="10" cy="44" rx="15" ry="7" transform="rotate(-10 10 44)" fill="#F8FAFC" stroke="#FB7185" strokeWidth="1.5" />
            <ellipse cx="16" cy="54" rx="14" ry="7" transform="rotate(24 16 54)" fill="#F8FAFC" stroke="#FB7185" strokeWidth="1.5" />
            <circle cx="42" cy="38" r="19" fill="#F8FAFC" stroke="#F43F5E" strokeWidth="2" />
            <polygon points="26,26 28,8 39,22" fill="#F8FAFC" stroke="#F43F5E" strokeWidth="1.5" />
            <polygon points="58,26 56,8 45,22" fill="#F8FAFC" stroke="#F43F5E" strokeWidth="1.5" />
            <circle cx="35" cy="36" r="3" fill="#E11D48" />
            <circle cx="49" cy="36" r="3" fill="#E11D48" />
            <circle cx="42" cy="43" r="2.5" fill="#F43F5E" />
          </g>
        </g>
      );

    default:
      return null;
  }
}

/* ============================================================================
   MAIN STAGE COMPONENT (Reusable in Shop, Profile, Leaderboard)
   ============================================================================ */
export default function VirtualCharacterStage({
  character,
  size = 'lg', // 'sm' | 'md' | 'lg'
  interactive = true,
  showNameplate = true,
  transparent = false,
  walking = false,
  mood = 'normal', // 'normal' | 'happy' | 'picked' | 'dizzy'
  landing = false,
  liftHeight = 0,
  className = '',
}) {
  const uid = useId().replace(/:/g, '');
  const [hopping, setHopping] = useState(false);
  const [speech, setSpeech] = useState('');

  const equipped = character?.equipped || {};
  const baseModel = character?.base_model === 'female' ? 'female' : 'male';
  const skinTone = character?.skin_tone || '#FDE2C8';
  const skinShade = darkenHex(skinTone, 24);
  const nickname = character?.nickname || 'Hộ Pháp Tri Thức';

  const isPickedUp = mood === 'picked' || mood === 'dizzy';
  const shadowScale = Math.max(0.25, 1 - Math.min(liftHeight, 260) / 340);

  const sizeClass =
    size === 'sm'
      ? 'w-28 h-36 rounded-2xl'
      : size === 'md'
        ? 'w-44 h-56 sm:w-48 sm:h-60 rounded-2xl'
        : 'w-full max-w-[300px] aspect-[4/5] rounded-3xl';

  const handleInteract = () => {
    if (!interactive) return;
    setHopping(true);
    const line = EMOTE_LINES[Math.floor(Math.random() * EMOTE_LINES.length)];
    setSpeech(line);
    setTimeout(() => setHopping(false), 580);
    setTimeout(() => setSpeech(''), 2800);
  };

  const bodyMotionClass = landing
    ? 'char-land-squish'
    : hopping
      ? 'char-happy-hop'
      : isPickedUp
        ? undefined
        : walking
          ? 'char-walk-bob'
          : 'char-idle-float';

  const legLClass = isPickedUp ? 'char-dangle-leg-l' : walking ? 'char-walk-leg-l' : undefined;
  const legRClass = isPickedUp ? 'char-dangle-leg-r' : walking ? 'char-walk-leg-r' : undefined;
  const armLClass = isPickedUp ? 'char-dangle-arm-l' : walking ? 'char-walk-arm-l' : undefined;
  const armRClass = isPickedUp ? 'char-dangle-arm-r' : walking ? 'char-walk-arm-r' : undefined;

  return (
    <div
      data-keep-dark={transparent ? undefined : 'true'}
      onClick={handleInteract}
      className={`relative select-none ${
        transparent
          ? 'overflow-visible bg-transparent border-0 shadow-none'
          : `overflow-hidden border border-white/20 shadow-xl bg-slate-950 ${sizeClass}`
      } ${interactive ? 'cursor-pointer group' : ''} ${className}`}
      title={interactive ? 'Bấm vào nhân vật để tương tác!' : nickname}
    >
      <svg viewBox="0 0 320 400" className="w-full h-full block overflow-visible" role="img" aria-label={nickname}>
        {/* 1. Background Scene (skipped when transparent floating companion) */}
        {!transparent && renderBackgroundLayer(equipped.background, uid)}

        {/* 2. Aura / Wings / Magic Circle */}
        {renderAuraLayer(equipped.aura)}

        {/* Ground soft shadow (shrinks & fades when lifted into the air!) */}
        {liftHeight < 140 && (
          <ellipse
            cx="160"
            cy="356"
            rx={54 * shadowScale}
            ry={10 * shadowScale}
            fill="#090D16"
            opacity={transparent ? String((0.32 * shadowScale).toFixed(2)) : '0.45'}
          />
        )}

        {/* Animated Chibi Character Group */}
        <g className={bodyMotionClass}>
          {/* 3A. Back Hair */}
          {renderBackHair(equipped.hair, baseModel)}

          {/* 3B. Chibi Legs & Shoes (swing when walking, kick rapidly when picked up!) */}
          <g className={legLClass}>
            <rect x="132" y="314" width="20" height="30" rx="10" fill={skinTone} />
            <ellipse cx="141" cy="346" rx="16" ry="9" fill="#1E293B" />
          </g>
          <g className={legRClass}>
            <rect x="168" y="314" width="20" height="30" rx="10" fill={skinTone} />
            <ellipse cx="179" cy="346" rx="16" ry="9" fill="#1E293B" />
          </g>

          {/* Chibi Arms (wave up in panic when picked up!) */}
          <g className={armLClass}>
            <ellipse cx="108" cy="264" rx="13" ry="26" transform="rotate(18 108 264)" fill={skinTone} />
          </g>
          <g className={armRClass}>
            <ellipse cx="212" cy="264" rx="13" ry="26" transform="rotate(-18 212 264)" fill={skinTone} />
          </g>

          {/* 4. Outfit Torso */}
          {renderOutfitLayer(equipped.outfit, baseModel)}

          {/* Neck */}
          <rect x="150" y="206" width="20" height="22" rx="8" fill={skinShade} />

          {/* Chibi Head & Ears */}
          <circle cx="100" cy="168" r="11" fill={skinTone} />
          <circle cx="220" cy="168" r="11" fill={skinTone} />
          <ellipse cx="160" cy="158" rx="58" ry="56" fill={skinTone} />
          {/* Soft chin shade */}
          <path d="M122 198 Q160 218 198 198 Q160 210 122 198 Z" fill={skinShade} opacity="0.45" />

          {/* Expressive Anime Eyes (Normal / Happy ^ ^ / Picked Up > < / Dizzy @ @) */}
          {mood === 'happy' ? (
            <g stroke="#0F172A" strokeWidth="3.8" strokeLinecap="round" fill="none">
              <path d="M126 168 Q137 154 148 168" />
              <path d="M172 168 Q183 154 194 168" />
            </g>
          ) : mood === 'picked' ? (
            <g stroke="#0F172A" strokeWidth="3.6" strokeLinecap="round" fill="none">
              {/* Cute panicked > < eyes like Linh Bảo when lifted! */}
              <path d="M128 158 L146 166 L128 174" />
              <path d="M192 158 L174 166 L192 174" />
              {/* Little anime sweat drop */}
              <path d="M206 138 Q214 149 206 155 Q198 149 206 138 Z" fill="#38BDF8" stroke="#0284C7" strokeWidth="1.5" />
            </g>
          ) : mood === 'dizzy' ? (
            <g stroke="#0F172A" strokeWidth="3" strokeLinecap="round" fill="none">
              {/* Swirly dizzy eyes when shaken in mid-air */}
              <circle cx="137" cy="166" r="11" stroke="#334155" />
              <path d="M137 166 m-5 0 a5 5 0 1 0 10 0 a3 3 0 1 0 -6 0" stroke="#0F172A" />
              <circle cx="183" cy="166" r="11" stroke="#334155" />
              <path d="M183 166 m-5 0 a5 5 0 1 0 10 0 a3 3 0 1 0 -6 0" stroke="#0F172A" />
            </g>
          ) : (
            <g className="char-blink-eyes">
              {/* Left Eye */}
              <ellipse cx="137" cy="165" rx="10.5" ry="13" fill="#0F172A" />
              <ellipse cx="137" cy="169" rx="7.5" ry="7" fill={baseModel === 'female' ? '#8B5CF6' : '#3B82F6'} />
              <circle cx="133.5" cy="160" r="4" fill="#FFFFFF" />
              <circle cx="141" cy="171" r="2" fill="#FFFFFF" />

              {/* Right Eye */}
              <ellipse cx="183" cy="165" rx="10.5" ry="13" fill="#0F172A" />
              <ellipse cx="183" cy="169" rx="7.5" ry="7" fill={baseModel === 'female' ? '#8B5CF6' : '#3B82F6'} />
              <circle cx="179.5" cy="160" r="4" fill="#FFFFFF" />
              <circle cx="187" cy="171" r="2" fill="#FFFFFF" />

              {/* Eyelashes for female */}
              {baseModel === 'female' && (
                <g stroke="#0F172A" strokeWidth="2.4" strokeLinecap="round">
                  <line x1="125" y1="156" x2="120" y2="152" />
                  <line x1="195" y1="156" x2="200" y2="152" />
                </g>
              )}
            </g>
          )}

          {/* Rosy Blush */}
          <ellipse cx="119" cy="180" rx="9" ry="4.5" fill="#FB7185" opacity={mood === 'happy' || mood === 'picked' ? '0.65' : '0.42'} />
          <ellipse cx="201" cy="180" rx="9" ry="4.5" fill="#FB7185" opacity={mood === 'happy' || mood === 'picked' ? '0.65' : '0.42'} />

          {/* Expressive Mouth */}
          {mood === 'picked' ? (
            <ellipse cx="160" cy="191" rx="6" ry="7.5" fill="#F43F5E" stroke="#9F1239" strokeWidth="2" />
          ) : mood === 'dizzy' ? (
            <path d="M148 191 Q154 186 160 191 T172 191" fill="none" stroke="#9F1239" strokeWidth="2.8" strokeLinecap="round" />
          ) : mood === 'happy' ? (
            <path d="M149 187 Q160 202 171 187 Z" fill="#FB7185" stroke="#9F1239" strokeWidth="2.2" />
          ) : (
            <path d="M151 188 Q160 197 169 188" fill="none" stroke="#9F1239" strokeWidth="2.8" strokeLinecap="round" />
          )}

          {/* 5. Front Hair */}
          {renderFrontHair(equipped.hair, baseModel)}

          {/* 6. Head / Face Accessory */}
          {renderAccessoryLayer(equipped.accessory)}

          {/* 7A. Weapon */}
          {renderWeaponLayer(equipped.weapon)}
        </g>

        {/* 7B. Floating Pet Companion */}
        {renderPetLayer(equipped.pet)}
      </svg>

      {/* Interactive Speech Bubble */}
      {speech && (
        <div
          data-keep-dark="true"
          className="absolute top-2.5 inset-x-2.5 z-20 px-3 py-1.5 rounded-2xl bg-[#0F172A]/95 text-white text-[11px] font-bold text-center border border-amber-400/60 shadow-lg animate-fadeIn"
        >
          {speech}
        </div>
      )}

      {/* Nameplate */}
      {showNameplate && (
        <div
          data-keep-dark="true"
          className="absolute inset-x-0 bottom-0 z-10 px-2.5 py-2 bg-gradient-to-t from-slate-950/95 via-slate-950/70 to-transparent text-center"
        >
          <div className="text-[11px] sm:text-xs font-extrabold text-white truncate drop-shadow">
            {nickname}
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   MINI SVG THUMBNAIL FOR SHOP & ADMIN ITEM CARDS
   ============================================================================ */
export function CharacterItemThumb({ item, className = 'w-16 h-16' }) {
  const uid = useId().replace(/:/g, '');
  if (!item) return null;

  if (item.image_url) {
    return (
      <div className={`rounded-xl overflow-hidden bg-slate-900 border border-slate-700/80 flex items-center justify-center ${className}`}>
        <img src={getImageUrl(item.image_url)} alt={item.name} className="w-full h-full object-contain p-1" />
      </div>
    );
  }

  let viewBox = '0 0 320 400';
  if (item.slot === 'hair') viewBox = '68 62 184 184';
  else if (item.slot === 'outfit') viewBox = '82 210 156 130';
  else if (item.slot === 'accessory') viewBox = '72 44 176 150';
  else if (item.slot === 'weapon') {
    viewBox = item.asset_key === 'weapon_magic_book'
      ? '212 214 82 86'
      : item.asset_key === 'weapon_scroll_ninja'
        ? '210 202 84 96'
        : item.asset_key === 'weapon_phoenix_fan'
          ? '202 198 96 112'
          : item.asset_key === 'weapon_holy_bow'
            ? '206 160 98 136'
            : '198 124 114 190';
  } else if (item.slot === 'pet') viewBox = '6 220 88 86';
  else if (item.slot === 'aura') viewBox = '20 75 280 260';

  return (
    <div
      data-keep-dark="true"
      className={`rounded-xl overflow-hidden bg-slate-900 border border-white/15 shrink-0 ${className}`}
    >
      <svg viewBox={viewBox} className="w-full h-full block">
        {item.slot === 'background' && renderBackgroundLayer(item, uid)}
        {item.slot === 'aura' && (
          <>
            <rect width="320" height="400" fill="#131B2E" />
            {renderAuraLayer(item)}
          </>
        )}
        {item.slot === 'hair' && (
          <>
            <rect width="320" height="400" fill="#1E293B" />
            {renderBackHair(item)}
            <ellipse cx="160" cy="158" rx="54" ry="52" fill="#FDE2C8" opacity="0.32" />
            {renderFrontHair(item)}
          </>
        )}
        {item.slot === 'outfit' && (
          <>
            <rect width="320" height="400" fill="#1E293B" />
            {renderOutfitLayer(item)}
          </>
        )}
        {item.slot === 'accessory' && (
          <>
            <rect width="320" height="400" fill="#1E293B" />
            <ellipse cx="160" cy="158" rx="52" ry="50" fill="#FDE2C8" opacity="0.25" />
            {renderAccessoryLayer(item)}
          </>
        )}
        {item.slot === 'weapon' && (
          <>
            <rect width="320" height="400" fill="#1E293B" />
            {renderWeaponLayer(item)}
          </>
        )}
        {item.slot === 'pet' && (
          <>
            <rect width="320" height="400" fill="#1E293B" />
            {renderPetLayer(item)}
          </>
        )}
      </svg>
    </div>
  );
}

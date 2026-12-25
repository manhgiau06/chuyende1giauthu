'use client';
import React, { useState, useEffect, useRef } from 'react';
import { Wand2, Pause, Play, EyeOff, Sparkles } from 'lucide-react';
import api from '../api';
import VirtualCharacterStage from './VirtualCharacterStage';

const GUEST_MASCOT = {
  nickname: 'Bé Tri Thức',
  base_model: 'female',
  skin_tone: '#FFF1E6',
  equipped: {
    aura: { asset_key: 'aura_sakura_petals' },
    hair: { asset_key: 'hair_sakura_pink' },
    outfit: { asset_key: 'outfit_sailor_school' },
    accessory: { asset_key: 'acc_neon_cat_ears' },
    weapon: { asset_key: 'weapon_magic_book' },
    pet: { asset_key: 'pet_library_cat' },
  },
};

const TAP_BUBBLES = [
  'Hehe nhột quá! Kéo mình lên trời chơi đi~ 💖',
  'Tiệm vừa cập nhật tới 105 món đồ mới nè! ✨',
  'Đọc thử 20 trang miễn phí chưa bạn ơi? 📖',
  'Điểm danh mỗi ngày nhận Linh Thạch 💎',
  'Thích được bạn vuốt ve lắm luôn! 🥰',
];

const PICKED_BUBBLES = [
  'Á á á! Thả mình xuống coi!! ><',
  'Cao quá đi mất!! Mình sợ độ cao mà~ 🥺',
  'Ê ê kéo mình đi đâu thế?! 😆',
  'Bay lên trời rồi nè!! Weee~ ✨',
];

const DIZZY_BUBBLES = [
  'Chóng mặt quá trời ơi!! Đừng lắc nữa~ 😵‍💫',
  'Áaa quay cuồng hết cả thư viện rồi!! 🌀',
];

const LAND_BUBBLES = [
  'Úi chà! Hạ cánh chuẩn 10 điểm! ✨',
  'Phù~ May mà tiếp đất êm ru! 😆',
  'Chóng mặt xíu nhưng vui ghê! 🌟',
  'Lại đây kéo mình bay tiếp nào! 💫',
];

const pickRandom = (arr) => arr[Math.floor(Math.random() * arr.length)];

export default function VirtualCompanionWalker({
  user,
  characterRefreshKey = 0,
  isHidden = false,
  onOpenVirtualCharacter,
}) {
  const [character, setCharacter] = useState(GUEST_MASCOT);
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem('virtual_companion_collapsed') === '1';
    } catch {
      return false;
    }
  });
  const [walkPaused, setWalkPaused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [showControls, setShowControls] = useState(false);
  const [hasContinueBar, setHasContinueBar] = useState(false);

  // Lift Linh Bảo cleanly above ContinueReadingBar on mobile (< sm) so they NEVER collide!
  useEffect(() => {
    const syncContinueBar = () => {
      try {
        const raw = localStorage.getItem('manga_reading_history');
        const parsed = raw ? JSON.parse(raw) : null;
        setHasContinueBar(Boolean(parsed && parsed.bookId));
      } catch {
        setHasContinueBar(false);
      }
    };
    syncContinueBar();
    window.addEventListener('reading-history-updated', syncContinueBar);
    window.addEventListener('storage', syncContinueBar);
    window.addEventListener('focus', syncContinueBar);
    return () => {
      window.removeEventListener('reading-history-updated', syncContinueBar);
      window.removeEventListener('storage', syncContinueBar);
      window.removeEventListener('focus', syncContinueBar);
    };
  }, []);

  // Interactive Linh Bảo state (position relative to bottom-right anchor: x <= 0, y <= 0 where negative Y = up in the air!)
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [facingRight, setFacingRight] = useState(false);
  const [tiltDeg, setTiltDeg] = useState(0);
  const [mood, setMood] = useState('normal'); // 'normal' | 'happy' | 'picked' | 'dizzy'
  const [isDragging, setIsDragging] = useState(false);
  const [isFalling, setIsFalling] = useState(false);
  const [isResting, setIsResting] = useState(false);
  const [landingSquish, setLandingSquish] = useState(false);
  const [speech, setSpeech] = useState('');
  const [particles, setParticles] = useState([]);

  // Mutable physics refs for silky 60fps RAF without React re-render stutter
  const posRef = useRef({ x: 0, y: 0 });
  const velRef = useRef({ x: 0, y: 0 });
  const dirRef = useRef(-1); // -1 walking left, +1 walking right
  const restUntilRef = useRef(0);
  const dragRef = useRef({
    active: false,
    moved: false,
    startClientX: 0,
    startClientY: 0,
    startPosX: 0,
    startPosY: 0,
    lastClientX: 0,
    lastClientY: 0,
    lastTime: 0,
    shakeEnergy: 0,
    lastDxSign: 0,
    maxLiftY: 0,
  });
  const speechTimerRef = useRef(null);
  const moodTimerRef = useRef(null);
  const squishTimerRef = useRef(null);

  const say = (text, durationMs = 2800) => {
    setSpeech(text);
    if (speechTimerRef.current) clearTimeout(speechTimerRef.current);
    speechTimerRef.current = setTimeout(() => setSpeech(''), durationMs);
  };

  const spawnBurst = (icons = ['💖', '✨', '⭐']) => {
    const now = Date.now();
    const created = icons.map((emoji, idx) => ({
      id: `${now}_${idx}`,
      emoji,
      left: 26 + idx * 24 + (Math.random() * 10 - 5),
      delay: idx * 70,
    }));
    setParticles((prev) => [...prev.slice(-6), ...created]);
    setTimeout(() => {
      setParticles((prev) => prev.filter((p) => !created.some((c) => c.id === p.id)));
    }, 1100);
  };

  // Load user's real customized character
  useEffect(() => {
    if (!user) {
      setCharacter(GUEST_MASCOT);
      return;
    }
    let active = true;
    api
      .get('/character')
      .then((res) => {
        if (active && res.data?.character) {
          setCharacter(res.data.character);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [user?.id, characterRefreshKey]);

  // Unified 60fps Physics + Patrol Loop (handles gravity falling/bouncing AND back-and-forth walking)
  useEffect(() => {
    if (collapsed || isHidden) return;

    let rafId = null;
    let lastTs = performance.now();

    const getPatrolWidth = () => (typeof window !== 'undefined' && window.innerWidth < 640 ? 54 : 170);
    const getMaxLeftScreen = () => {
      const vw = typeof window !== 'undefined' ? window.innerWidth : 1024;
      return -(Math.max(180, vw - (vw < 640 ? 96 : 140)));
    };
    const walkSpeed = 36;
    const gravity = 1950; // px/s^2 downward

    const tick = (now) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;

      if (!document.hidden && !dragRef.current.active) {
        // 1. Gravity drop & elastic bounce when released in mid-air
        if (posRef.current.y < -0.5 || Math.abs(velRef.current.y) > 8 || Math.abs(velRef.current.x) > 15) {
          velRef.current.y += gravity * dt;
          let nextX = posRef.current.x + velRef.current.x * dt;
          let nextY = posRef.current.y + velRef.current.y * dt;

          // Keep horizontally inside screen bounds (bounce off screen walls gently)
          const minX = getMaxLeftScreen();
          if (nextX < minX) {
            nextX = minX;
            velRef.current.x = Math.abs(velRef.current.x) * 0.45;
          } else if (nextX > 0) {
            nextX = 0;
            velRef.current.x = -Math.abs(velRef.current.x) * 0.45;
          }

          // Floor collision at y = 0
          if (nextY >= 0) {
            nextY = 0;
            if (Math.abs(velRef.current.y) > 240) {
              // Elastic mini bounce!
              velRef.current.y = -velRef.current.y * 0.32;
              velRef.current.x *= 0.65;
              setLandingSquish(true);
              if (squishTimerRef.current) clearTimeout(squishTimerRef.current);
              squishTimerRef.current = setTimeout(() => setLandingSquish(false), 430);
            } else {
              // Settled cleanly on ground
              velRef.current.y = 0;
              velRef.current.x = 0;
              setIsFalling(false);
              setTiltDeg(0);
              setLandingSquish(true);
              if (squishTimerRef.current) clearTimeout(squishTimerRef.current);
              squishTimerRef.current = setTimeout(() => setLandingSquish(false), 430);

              if (dragRef.current.maxLiftY > 45) {
                spawnBurst(['✨', '⭐', '💫']);
                say(pickRandom(LAND_BUBBLES), 2800);
                setMood('happy');
                if (moodTimerRef.current) clearTimeout(moodTimerRef.current);
                moodTimerRef.current = setTimeout(() => setMood('normal'), 1600);
              } else {
                setMood('normal');
              }
              dragRef.current.maxLiftY = 0;
              restUntilRef.current = now + 900;
            }
          } else {
            // Gentle air tilt while falling
            setTiltDeg(Math.max(-18, Math.min(18, velRef.current.x * 0.03)));
          }

          posRef.current = { x: nextX, y: nextY };
          setPos({ x: nextX, y: nextY });
        } else if (!walkPaused && !isHovered) {
          // 2. Ground Patrol: Walk smoothly back and forth in bottom-right corner
          if (now < restUntilRef.current) {
            setIsResting(true);
          } else {
            setIsResting(false);
            const maxLeftPatrol = -getPatrolWidth();
            let nextX = posRef.current.x;

            // If user dropped the character far to the left, walk briskly back toward bottom-right patrol zone
            if (nextX < maxLeftPatrol - 8) {
              dirRef.current = 1;
              setFacingRight(true);
              nextX += walkSpeed * 1.9 * dt;
            } else {
              nextX += dirRef.current * walkSpeed * dt;
              if (nextX <= maxLeftPatrol) {
                nextX = maxLeftPatrol;
                dirRef.current = 1;
                setFacingRight(true);
                restUntilRef.current = now + 1300;
                setIsResting(true);
              } else if (nextX >= 0) {
                nextX = 0;
                dirRef.current = -1;
                setFacingRight(false);
                restUntilRef.current = now + 1300;
                setIsResting(true);
              }
            }

            posRef.current = { x: nextX, y: 0 };
            setPos({ x: nextX, y: 0 });
          }
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [collapsed, walkPaused, isHovered, isHidden]);

  // Global Pointer Move / Up listeners while dragging (Linh Bảo Pick-Up & Toss!)
  useEffect(() => {
    if (!isDragging) return;

    const handlePointerMove = (e) => {
      if (!dragRef.current.active) return;
      const now = performance.now();
      const dt = Math.max(0.008, (now - dragRef.current.lastTime) / 1000);
      const totalDx = e.clientX - dragRef.current.startClientX;
      const totalDy = e.clientY - dragRef.current.startClientY;

      if (!dragRef.current.moved && Math.hypot(totalDx, totalDy) > 6) {
        dragRef.current.moved = true;
        setMood('picked');
        say(pickRandom(PICKED_BUBBLES), 2600);
      }

      if (dragRef.current.moved) {
        const minX = -Math.max(200, window.innerWidth - 130);
        const minY = -Math.max(220, window.innerHeight - 175);
        const clampedX = Math.max(minX, Math.min(0, dragRef.current.startPosX + totalDx));
        const clampedY = Math.max(minY, Math.min(0, dragRef.current.startPosY + totalDy));

        const stepDx = e.clientX - dragRef.current.lastClientX;
        const stepDy = e.clientY - dragRef.current.lastClientY;
        const vx = Math.max(-750, Math.min(750, stepDx / dt));
        const vy = Math.max(-650, Math.min(650, stepDy / dt));
        velRef.current = { x: vx * 0.55, y: vy * 0.45 };

        // Track maximum lift height for landing reaction
        dragRef.current.maxLiftY = Math.max(dragRef.current.maxLiftY, -clampedY);

        // Tilt playfully in direction of drag velocity
        setTiltDeg(Math.max(-24, Math.min(24, stepDx * 1.4)));
        if (Math.abs(stepDx) > 2) {
          setFacingRight(stepDx > 0);
        }

        // Detect rapid side-to-side shaking -> dizzy reaction!
        const sign = stepDx > 3 ? 1 : stepDx < -3 ? -1 : 0;
        if (sign !== 0 && dragRef.current.lastDxSign !== 0 && sign !== dragRef.current.lastDxSign) {
          dragRef.current.shakeEnergy += 1;
          if (dragRef.current.shakeEnergy >= 4) {
            setMood('dizzy');
            say(pickRandom(DIZZY_BUBBLES), 2600);
            dragRef.current.shakeEnergy = 0;
          }
        }
        if (sign !== 0) dragRef.current.lastDxSign = sign;

        posRef.current = { x: clampedX, y: clampedY };
        setPos({ x: clampedX, y: clampedY });
      }

      dragRef.current.lastClientX = e.clientX;
      dragRef.current.lastClientY = e.clientY;
      dragRef.current.lastTime = now;
    };

    const handlePointerUp = () => {
      if (!dragRef.current.active) return;
      const wasDragged = dragRef.current.moved;
      dragRef.current.active = false;
      setIsDragging(false);

      if (!wasDragged) {
        // Quick Tap / Pat Head Interaction!
        setShowControls(true);
        setMood('happy');
        spawnBurst(['💖', '✨', '💕']);
        say(pickRandom(TAP_BUBBLES), 3000);
        // Cute playful mini jump on tap
        velRef.current = { x: 0, y: -320 };
        posRef.current = { x: posRef.current.x, y: -2 };
        setIsFalling(true);
        if (moodTimerRef.current) clearTimeout(moodTimerRef.current);
        moodTimerRef.current = setTimeout(() => setMood('normal'), 1700);
      } else {
        // Released from drag -> let gravity pull Linh Bảo back down with bounce!
        if (posRef.current.y < -4) {
          setIsFalling(true);
        } else {
          setTiltDeg(0);
          setMood('normal');
          velRef.current = { x: 0, y: 0 };
        }
      }
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [isDragging]);

  useEffect(() => {
    return () => {
      if (speechTimerRef.current) clearTimeout(speechTimerRef.current);
      if (moodTimerRef.current) clearTimeout(moodTimerRef.current);
      if (squishTimerRef.current) clearTimeout(squishTimerRef.current);
    };
  }, []);

  if (isHidden) return null;

  const toggleCollapse = (next) => {
    setCollapsed(next);
    try {
      localStorage.setItem('virtual_companion_collapsed', next ? '1' : '0');
    } catch {}
  };

  const handlePointerDown = (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    e.preventDefault();
    dragRef.current = {
      active: true,
      moved: false,
      startClientX: e.clientX,
      startClientY: e.clientY,
      startPosX: posRef.current.x,
      startPosY: posRef.current.y,
      lastClientX: e.clientX,
      lastClientY: e.clientY,
      lastTime: performance.now(),
      shakeEnergy: 0,
      lastDxSign: 0,
      maxLiftY: 0,
    };
    velRef.current = { x: 0, y: 0 };
    setIsFalling(false);
    setIsDragging(true);
  };

  if (collapsed) {
    return (
      <div
        className={`fixed right-2.5 sm:bottom-4 sm:right-4 z-40 transition-[bottom] duration-300 ${
          hasContinueBar ? 'bottom-[78px]' : 'bottom-[max(0.75rem,env(safe-area-inset-bottom))]'
        }`}
      >
        <button
          type="button"
          onClick={() => toggleCollapse(false)}
          className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white text-[11px] sm:text-xs font-extrabold shadow-xl shadow-violet-600/30 border border-white/25 transition-transform hover:scale-105 cursor-pointer"
          title="Hiện nhân vật ảo Linh Bảo"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span><span className="hidden sm:inline">Hiện </span>Nhân Vật</span>
        </button>
      </div>
    );
  }

  const isWalkingNow = !walkPaused && !isHovered && !isResting && !isDragging && !isFalling;
  const liftHeight = Math.max(0, -pos.y);

  return (
    <div
      data-testid="virtual-companion-walker"
      className={`fixed right-2 sm:bottom-3 sm:right-5 z-40 pointer-events-none select-none transition-[bottom] duration-300 ${
        hasContinueBar ? 'bottom-[78px]' : 'bottom-[max(0.5rem,env(safe-area-inset-bottom))]'
      }`}
      style={{ width: '1px', height: '1px' }}
    >
      {/* Free-Moving Linh Bảo Anchor (can be dragged anywhere across screen!) */}
      <div
        className="absolute bottom-0 right-0 flex flex-col items-end sm:items-center pointer-events-auto"
        style={{
          transform: `translate3d(${pos.x.toFixed(1)}px, ${pos.y.toFixed(1)}px, 0)`,
          willChange: 'transform',
        }}
        onMouseEnter={() => {
          setIsHovered(true);
          setShowControls(true);
        }}
        onMouseLeave={() => {
          setIsHovered(false);
          if (!isDragging) setShowControls(false);
        }}
      >
        {/* Floating Hearts / Stars Burst Particles */}
        {particles.map((pt) => (
          <span
            key={pt.id}
            className="absolute -top-2 z-30 text-base pointer-events-none char-particle-rise"
            style={{ left: `${pt.left}%`, animationDelay: `${pt.delay}ms` }}
          >
            {pt.emoji}
          </span>
        ))}

        {/* Speech Bubble (never mirrored, right-aligned on mobile so it never clips off-screen!) */}
        {speech && (
          <div
            data-keep-dark="true"
            className="mb-1 min-w-[128px] max-w-[180px] sm:max-w-[215px] px-2.5 sm:px-3 py-1.5 rounded-2xl bg-slate-950/92 text-white text-[10px] sm:text-[11px] font-bold text-center border border-violet-400/60 shadow-xl animate-fadeIn leading-snug pointer-events-none"
          >
            {speech}
          </div>
        )}

        {/* Draggable Chibi Figure (hold & drag up like Linh Bảo!) */}
        <div
          onPointerDown={handlePointerDown}
          onDoubleClick={(e) => {
            e.stopPropagation();
            onOpenVirtualCharacter?.();
          }}
          className={`w-[80px] h-[98px] sm:w-[116px] sm:h-[142px] touch-none drop-shadow-[0_12px_16px_rgba(15,23,42,0.45)] transition-transform ${
            isDragging ? 'cursor-grabbing duration-75 scale-105' : 'cursor-grab duration-200 hover:scale-105'
          }`}
          style={{
            transform: `rotate(${tiltDeg.toFixed(1)}deg) scaleX(${facingRight ? -1 : 1})`,
          }}
          title="Chạm để vuốt ve • Giữ & kéo lên không trung như Linh Bảo • Nhấp đúp để thay đồ"
        >
          <VirtualCharacterStage
            character={character}
            size="sm"
            transparent={true}
            walking={isWalkingNow}
            mood={mood}
            landing={landingSquish}
            liftHeight={liftHeight}
            interactive={false}
            showNameplate={false}
            className="w-full h-full"
          />
        </div>

        {/* Compact Action Pill Bar (Hidden while mid-air dragging so it feels weightless!) */}
        {!isDragging && !isFalling && (
          <div
            data-keep-dark="true"
            className={`-mt-2 flex items-center gap-1 px-1.5 py-1 rounded-full bg-slate-950/90 border border-violet-400/50 shadow-xl backdrop-blur-md transition-all duration-200 ${
              showControls ? 'opacity-100 translate-y-0' : 'opacity-80 sm:opacity-0 sm:translate-y-1'
            }`}
          >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpenVirtualCharacter?.();
              }}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white text-[10px] font-extrabold cursor-pointer whitespace-nowrap"
              title="Mở Phòng Thử Đồ & Mua Đồ Nhân Vật (105 món)"
            >
              <Wand2 className="w-2.5 h-2.5" />
              <span>Thay đồ</span>
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setWalkPaused((p) => !p);
              }}
              className="p-1 rounded-full bg-slate-800 hover:bg-slate-700 text-amber-300 cursor-pointer"
              title={walkPaused ? 'Tiếp tục đi qua đi lại' : 'Cho nhân vật đứng yên'}
            >
              {walkPaused ? <Play className="w-2.5 h-2.5" /> : <Pause className="w-2.5 h-2.5" />}
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                toggleCollapse(true);
              }}
              className="p-1 rounded-full bg-slate-800 hover:bg-rose-600 text-slate-300 hover:text-white cursor-pointer"
              title="Thu gọn nhân vật vào góc"
            >
              <EyeOff className="w-2.5 h-2.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

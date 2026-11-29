'use client';
import React from 'react';
import { User } from 'lucide-react';

const SIZE_MAP = {
  xs: { box: 'w-7 h-7', text: 'text-[10px]', frameScale: 'scale-[1.38]' },
  sm: { box: 'w-9 h-9', text: 'text-xs', frameScale: 'scale-[1.38]' },
  md: { box: 'w-11 h-11', text: 'text-sm', frameScale: 'scale-[1.38]' },
  lg: { box: 'w-16 h-16', text: 'text-lg', frameScale: 'scale-[1.38]' },
  xl: { box: 'w-24 h-24', text: 'text-2xl', frameScale: 'scale-[1.38]' },
  '2xl': { box: 'w-32 h-32', text: 'text-3xl', frameScale: 'scale-[1.38]' },
};

export default function AvatarFrame({
  src,
  frameUrl,
  alt = 'Avatar',
  size = 'md',
  className = '',
  onClick = null,
}) {
  const sizeConfig = SIZE_MAP[size] || SIZE_MAP.md;

  return (
    <div
      onClick={onClick}
      className={`relative inline-flex items-center justify-center flex-shrink-0 select-none overflow-visible ${sizeConfig.box} ${className} ${
        onClick ? 'cursor-pointer hover:opacity-90 transition-opacity' : ''
      }`}
    >
      {/* 1. Inner Circle Avatar */}
      <div className="w-full h-full rounded-full overflow-hidden bg-slate-800 border border-slate-700/80 shadow-inner flex items-center justify-center relative z-0">
        {src ? (
          <img
            src={src}
            alt={alt}
            className="w-full h-full object-cover"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
              e.currentTarget.parentElement.classList.add('avatar-fallback');
            }}
          />
        ) : (
          <User className="w-1/2 h-1/2 text-slate-400" />
        )}
      </div>

      {/* 2. Avatar Frame Overlay */}
      {frameUrl && (
        <img
          src={frameUrl}
          alt="Avatar Frame"
          className={`absolute inset-0 w-full h-full pointer-events-none object-contain z-10 transform ${sizeConfig.frameScale} filter drop-shadow-[0_2px_8px_rgba(0,0,0,0.5)]`}
        />
      )}
    </div>
  );
}

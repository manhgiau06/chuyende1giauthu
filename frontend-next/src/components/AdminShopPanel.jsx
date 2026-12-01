'use client';
import React, { useState } from 'react';
import { ShoppingBag, Sparkles, Award, Crown, Ticket } from 'lucide-react';
import AdminAvatarsPanel from './AdminAvatarsPanel';
import AdminAvatarFramesPanel from './AdminAvatarFramesPanel';
import AdminTitlesPanel from './AdminTitlesPanel';
import AdminVouchersPanel from './AdminVouchersPanel';

export default function AdminShopPanel({ defaultTab = 'avatars' }) {
  const [shopSubTab, setShopSubTab] = useState(defaultTab); // 'avatars' | 'frames' | 'titles' | 'vouchers'

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Top Banner Navigation */}
      <div className="bg-[#131B2E] border border-slate-700/80 rounded-2xl p-5 shadow-xl flex flex-col xl:flex-row items-start xl:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-500/30 to-cyan-500/30 border border-amber-500/40 flex items-center justify-center text-amber-300">
              <ShoppingBag className="w-4 h-4" />
            </div>
            <h2 className="text-xl font-black bg-gradient-to-r from-amber-200 via-yellow-300 to-amber-400 bg-clip-text text-transparent">
              Quản Trị Tiệm Linh Thạch (Shop Cát Duyên Các)
            </h2>
          </div>
          <p className="text-xs text-slate-400">
            Trung tâm quản trị toàn diện 4 phân khu: Thêm, Sửa, Xóa & định giá Linh Thạch (💎) cho Avatar, Khung Viền, Danh Hiệu & Voucher.
          </p>
        </div>

        {/* 4 Subtabs Switcher */}
        <div className="flex items-center flex-wrap gap-1 p-1 bg-slate-900/90 border border-slate-700/80 rounded-xl">
          <button
            onClick={() => setShopSubTab('avatars')}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              shopSubTab === 'avatars'
                ? 'bg-gradient-to-r from-amber-600 to-yellow-600 text-slate-950 shadow-md'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            <Award className="w-3.5 h-3.5" />
            Avatar Anime
          </button>

          <button
            onClick={() => setShopSubTab('frames')}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              shopSubTab === 'frames'
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            Khung Viền
          </button>

          <button
            onClick={() => setShopSubTab('titles')}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              shopSubTab === 'titles'
                ? 'bg-gradient-to-r from-fuchsia-600 to-purple-600 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            <Crown className="w-3.5 h-3.5" />
            Danh Hiệu
          </button>

          <button
            onClick={() => setShopSubTab('vouchers')}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              shopSubTab === 'vouchers'
                ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            <Ticket className="w-3.5 h-3.5" />
            Kho Voucher
          </button>
        </div>
      </div>

      {/* Tab Panels */}
      <div>
        {shopSubTab === 'avatars' && <AdminAvatarsPanel />}
        {shopSubTab === 'frames' && <AdminAvatarFramesPanel />}
        {shopSubTab === 'titles' && <AdminTitlesPanel />}
        {shopSubTab === 'vouchers' && <AdminVouchersPanel />}
      </div>
    </div>
  );
}

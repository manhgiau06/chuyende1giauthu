'use client';
import React, { useState } from 'react';
import { ShoppingBag, Gem, Sparkles, Award } from 'lucide-react';
import AdminAvatarsPanel from './AdminAvatarsPanel';
import AdminAvatarFramesPanel from './AdminAvatarFramesPanel';

export default function AdminShopPanel({ defaultTab = 'avatars' }) {
  const [shopSubTab, setShopSubTab] = useState(defaultTab); // 'avatars' | 'frames'

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Top Banner Navigation */}
      <div className="bg-[#131B2E] border border-slate-700/80 rounded-2xl p-5 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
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
            Trung tâm quản lý toàn diện: Thêm mới, Xóa, Sửa Avatar & Khung Viền, cập nhật giá Linh Thạch (💎) và bật/tắt mở bán.
          </p>
        </div>

        {/* Subtabs Switcher */}
        <div className="flex items-center p-1 bg-slate-900/90 border border-slate-700/80 rounded-xl">
          <button
            onClick={() => setShopSubTab('avatars')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              shopSubTab === 'avatars'
                ? 'bg-gradient-to-r from-amber-600 to-yellow-600 text-slate-950 shadow-md'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            <Award className="w-4 h-4" />
            Avatar Anime / Manga
          </button>

          <button
            onClick={() => setShopSubTab('frames')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              shopSubTab === 'frames'
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            Khung Viền Avatar
          </button>
        </div>
      </div>

      {/* Tab Panels */}
      <div>
        {shopSubTab === 'avatars' ? (
          <AdminAvatarsPanel />
        ) : (
          <AdminAvatarFramesPanel />
        )}
      </div>
    </div>
  );
}

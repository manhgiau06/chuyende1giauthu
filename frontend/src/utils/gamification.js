export function getCultivationRealm(level = 1, exp = 0) {
  const lvl = Number(level) || 1;

  if (lvl >= 90) {
    return {
      title: 'Vua Hải Tặc Huyền Thoại',
      tag: 'Tối Thượng',
      icon: '👑',
      badgeClass: 'bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500 text-slate-950 font-black border border-amber-200 shadow-[0_0_12px_rgba(251,191,36,0.5)]',
      textClass: 'text-yellow-300',
      minExp: 10000,
      nextExp: 20000,
    };
  }
  if (lvl >= 70) {
    return {
      title: 'Đội Trưởng Gotei 13 (Tử Thần)',
      tag: 'Cực Hiếm',
      icon: '⚔️',
      badgeClass: 'bg-amber-950/90 text-amber-300 border border-amber-500/60 shadow-[0_0_10px_rgba(245,158,11,0.3)]',
      textClass: 'text-amber-400',
      minExp: 7000,
      nextExp: 10000,
    };
  }
  if (lvl >= 50) {
    return {
      title: 'Trụ Cột Sát Quỷ Đội (Hashira)',
      tag: 'Sử Thi',
      icon: '🔥',
      badgeClass: 'bg-rose-950/90 text-rose-300 border border-rose-500/60 shadow-[0_0_10px_rgba(244,63,94,0.3)]',
      textClass: 'text-rose-400',
      minExp: 4500,
      nextExp: 7000,
    };
  }
  if (lvl >= 30) {
    return {
      title: 'Thợ Săn Hunter 2 Sao',
      tag: 'Tinh Anh',
      icon: '🎯',
      badgeClass: 'bg-purple-950/90 text-purple-300 border border-purple-500/60 shadow-[0_0_10px_rgba(168,85,247,0.3)]',
      textClass: 'text-purple-400',
      minExp: 2500,
      nextExp: 4500,
    };
  }
  if (lvl >= 15) {
    return {
      title: 'Hải Tặc Siêu Tân Tinh',
      tag: 'Đột Phá',
      icon: '⚡',
      badgeClass: 'bg-blue-950/90 text-blue-300 border border-blue-500/60 shadow-[0_0_10px_rgba(59,130,246,0.3)]',
      textClass: 'text-blue-400',
      minExp: 1200,
      nextExp: 2500,
    };
  }
  if (lvl >= 5) {
    return {
      title: 'Hạ Nhẫn Làng Lá (Genin)',
      tag: 'Chính Thức',
      icon: '🍃',
      badgeClass: 'bg-emerald-950/90 text-emerald-300 border border-emerald-500/60',
      textClass: 'text-emerald-400',
      minExp: 400,
      nextExp: 1200,
    };
  }
  return {
    title: 'Tân Binh Học Viện Manga',
    tag: 'Nhập Môn',
    icon: '🌱',
    badgeClass: 'bg-slate-800 text-slate-300 border border-slate-700',
    textClass: 'text-slate-300',
    minExp: 0,
    nextExp: 400,
  };
}

export function calculateLevelProgress(exp = 0, level = 1) {
  const currentExp = Number(exp) || 0;
  const realm = getCultivationRealm(level, currentExp);
  const range = realm.nextExp - realm.minExp;
  const progressInLevel = Math.max(0, currentExp - realm.minExp);
  const percent = Math.min(100, Math.max(5, Math.round((progressInLevel / (range || 1)) * 100)));

  return {
    ...realm,
    currentExp,
    percent,
    neededExp: Math.max(0, realm.nextExp - currentExp),
  };
}

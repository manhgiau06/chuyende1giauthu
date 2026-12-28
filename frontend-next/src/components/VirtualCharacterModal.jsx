'use client';
import React, { useState, useEffect, useMemo } from 'react';
import { X, Diamond, Check, ShoppingBag, ShieldCheck, FloppyDisk, ArrowCounterClockwise, SpinnerGap, WarningCircle, CheckCircle, User, MagicWand, Eye, MagnifyingGlass, TShirt } from '@phosphor-icons/react';
import api from '../api';
import VirtualCharacterStage, { CharacterItemThumb } from './VirtualCharacterStage';

const SLOT_META = [
  { key: 'all', label: 'Tất cả', icon: '' },
  { key: 'outfit', label: 'Trang Phục', icon: '' },
  { key: 'hair', label: 'Kiểu Tóc', icon: '' },
  { key: 'accessory', label: 'Phụ Kiện', icon: '' },
  { key: 'weapon', label: 'Vũ Khí', icon: '' },
  { key: 'pet', label: 'Thú Cưng', icon: '' },
  { key: 'aura', label: 'Hào Quang', icon: '' },
  { key: 'background', label: 'Nền Cảnh', icon: '' },
];

const RARITY_STYLES = {
  common: { label: 'Thường', badge: 'bg-slate-700 text-slate-200 border-slate-600' },
  rare: { label: 'Hiếm', badge: 'bg-sky-500/20 text-sky-300 border-sky-400/40' },
  epic: { label: 'Sử Thi', badge: 'bg-purple-500/20 text-purple-300 border-purple-400/45' },
  legendary: { label: 'Huyền Thoại', badge: 'bg-amber-500/20 text-amber-300 border-amber-400/50' },
  mythic: { label: 'Thần Thoại', badge: 'bg-rose-500/25 text-rose-300 border-rose-400/60' },
};

const SKIN_TONES = [
  { hex: '#FFF1E6', name: 'Trắng Sứ' },
  { hex: '#FDE2C8', name: 'Sáng Ấm' },
  { hex: '#F4C6A0', name: 'Mật Ong' },
  { hex: '#D99B6C', name: 'Nắng Khỏe' },
  { hex: '#9E6844', name: 'Nâu Trầm' },
];

const BASE_MODELS = [
  { key: 'male', label: 'Nam Chibi', icon: User },
  { key: 'female', label: 'Nữ Chibi', icon: User },
];

export default function VirtualCharacterModal({
  isOpen,
  onClose,
  user,
  onUpdateUser,
  onCharacterSaved,
}) {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [buyingId, setBuyingId] = useState(null);
  const [viewMode, setViewMode] = useState('shop'); // 'shop' | 'wardrobe'
  const [activeSlot, setActiveSlot] = useState('all');
  const [rarityFilter, setRarityFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const [items, setItems] = useState([]);
  const [unlockedIds, setUnlockedIds] = useState([]);
  const [spiritStones, setSpiritStones] = useState(user?.spirit_stones || 0);
  const [isStaffUnlockedAll, setIsStaffUnlockedAll] = useState(false);

  // Saved server character vs live draft preview
  const [savedChar, setSavedChar] = useState(null);
  const [draftNickname, setDraftNickname] = useState('');
  const [draftModel, setDraftModel] = useState('male');
  const [draftSkin, setDraftSkin] = useState('#FDE2C8');
  const [draftEquipped, setDraftEquipped] = useState({});
  const [showMobileCustomize, setShowMobileCustomize] = useState(false);

  const fetchCharacterData = async () => {
    setLoading(true);
    setFeedback({ type: '', text: '' });
    try {
      const res = await api.get('/character');
      const data = res.data;
      setItems(data.items || []);
      setUnlockedIds(data.unlocked_item_ids || []);
      setIsStaffUnlockedAll(Boolean(data.is_staff_unlocked_all));
      if (data.user_spirit_stones !== undefined) {
        setSpiritStones(Number(data.user_spirit_stones || 0));
      }
      if (data.character) {
        setSavedChar(data.character);
        setDraftNickname(data.character.nickname || user?.name || 'Hộ Pháp Tri Thức');
        setDraftModel(data.character.base_model === 'female' ? 'female' : 'male');
        setDraftSkin(data.character.skin_tone || '#FDE2C8');
        setDraftEquipped(data.character.equipped || {});
      }
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Không thể tải dữ liệu nhân vật ảo!' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && user) {
      fetchCharacterData();
    }
  }, [isOpen, user?.id]);

  const unlockedSet = useMemo(() => new Set(unlockedIds.map(Number)), [unlockedIds]);

  const isOwned = (item) => {
    if (!item) return true;
    return isStaffUnlockedAll || Number(item.price_stones || 0) === 0 || unlockedSet.has(Number(item.id));
  };

  // Unowned items currently being tried on in live preview
  const unownedPreviewItems = useMemo(() => {
    return Object.values(draftEquipped).filter((it) => it && !isOwned(it));
  }, [draftEquipped, unlockedSet, isStaffUnlockedAll]);

  const filteredItems = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return items.filter((it) => {
      if (viewMode === 'wardrobe' && !isOwned(it)) return false;
      if (activeSlot !== 'all' && it.slot !== activeSlot) return false;
      if (rarityFilter !== 'all' && it.rarity !== rarityFilter) return false;
      if (q && !(it.name || '').toLowerCase().includes(q) && !(it.description || '').toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [items, viewMode, activeSlot, rarityFilter, searchTerm, unlockedSet, isStaffUnlockedAll]);

  if (!isOpen || !user) return null;

  const previewCharacter = {
    nickname: draftNickname || user.name || 'Hộ Pháp Tri Thức',
    base_model: draftModel,
    skin_tone: draftSkin,
    equipped: draftEquipped,
  };

  const handleToggleEquipPreview = (item) => {
    setFeedback({ type: '', text: '' });
    setDraftEquipped((prev) => {
      const currentInSlot = prev[item.slot];
      if (currentInSlot && Number(currentInSlot.id) === Number(item.id)) {
        return { ...prev, [item.slot]: null };
      }
      return { ...prev, [item.slot]: item };
    });
  };

  const hasAnyEquipped = Object.values(draftEquipped || {}).some(Boolean);

  const handleUnequipAll = () => {
    setDraftEquipped({
      background: null,
      aura: null,
      hair: null,
      outfit: null,
      accessory: null,
      weapon: null,
      pet: null,
    });
    setFeedback({
      type: 'success',
      text: 'Đã tháo hết trang bị — nhân vật đang mặc Bộ Đồ Mặc Định Tân Thủ! Bấm "Lưu Ngoại Hình" để lưu.',
    });
  };

  const handleResetToSaved = () => {
    if (!savedChar) return;
    setDraftNickname(savedChar.nickname || user.name || 'Hộ Pháp Tri Thức');
    setDraftModel(savedChar.base_model === 'female' ? 'female' : 'male');
    setDraftSkin(savedChar.skin_tone || '#FDE2C8');
    setDraftEquipped(savedChar.equipped || {});
    setFeedback({ type: 'success', text: 'Đã hoàn tác về trang bị đang lưu!' });
  };

  const handleBuyItem = async (item) => {
    if (isStaffUnlockedAll) return;
    setBuyingId(item.id);
    setFeedback({ type: '', text: '' });
    try {
      const res = await api.post('/character/buy', {
        item_id: item.id,
        auto_equip: true,
      });
      const newStones = Number(res.data.spirit_stones ?? spiritStones);
      setSpiritStones(newStones);
      setUnlockedIds((prev) => (prev.includes(item.id) ? prev : [...prev, item.id]));
      setDraftEquipped((prev) => ({ ...prev, [item.slot]: item }));
      if (res.data.character) {
        setSavedChar(res.data.character);
        onCharacterSaved?.(res.data.character);
      }
      onUpdateUser?.({ ...user, spirit_stones: newStones });
      setFeedback({ type: 'success', text: res.data.message || `Đã mua và trang bị [${item.name}]!` });
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Giao dịch mua đồ thất bại!' });
    } finally {
      setBuyingId(null);
    }
  };

  const handleSaveCharacter = async () => {
    if (unownedPreviewItems.length > 0) {
      setFeedback({
        type: 'error',
        text: `Bạn đang mặc thử ${unownedPreviewItems.length} món chưa sở hữu (${unownedPreviewItems.map((i) => i.name).join(', ')}). Hãy mua trước hoặc tháo ra để lưu!`,
      });
      return;
    }

    setSaving(true);
    setFeedback({ type: '', text: '' });
    try {
      const equippedPayload = {};
      for (const slot of ['background', 'aura', 'hair', 'outfit', 'accessory', 'weapon', 'pet']) {
        equippedPayload[slot] = draftEquipped[slot]?.id || null;
      }
      const res = await api.put('/character', {
        nickname: draftNickname.trim() || user.name || 'Hộ Pháp Tri Thức',
        base_model: draftModel,
        skin_tone: draftSkin,
        equipped: equippedPayload,
      });
      if (res.data.character) {
        setSavedChar(res.data.character);
        setDraftEquipped(res.data.character.equipped || {});
        onCharacterSaved?.(res.data.character);
      }
      setFeedback({ type: 'success', text: res.data.message || 'Đã lưu ngoại hình Nhân Vật Ảo thành công!' });
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Lỗi lưu ngoại hình nhân vật!' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div role="dialog" aria-modal="true" onClick={(e) => { if (e.target === e.currentTarget) onClose?.(); }} className="fixed inset-0 z-[110] flex items-end sm:items-center justify-center p-1.5 sm:p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="w-full max-w-5xl max-h-[96dvh] sm:max-h-[94vh] bg-[#0F172A] border border-violet-500/40 rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col text-slate-100">
        {/* Header */}
        <div
          data-keep-dark="true"
          className="px-3.5 sm:px-5 py-2.5 sm:py-3.5 bg-gradient-to-r from-indigo-950 via-violet-950 to-slate-950 border-b border-slate-800 flex items-center justify-between gap-2 sm:gap-3 shrink-0"
        >
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-gradient-to-br from-violet-500 to-fuchsia-600 flex items-center justify-center text-white shadow-lg shrink-0">
              <MagicWand className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-lg font-black text-white flex items-center gap-1.5 sm:gap-2 truncate">
                <span className="truncate">Tiệm Nhân Vật Ảo</span>
                <span className="px-1.5 sm:px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] font-bold bg-violet-500/30 text-violet-200 border border-violet-400/40 shrink-0">
                  7 Lớp
                </span>
              </h2>
              <p className="hidden sm:block text-xs text-slate-300">
                Mặc thử tự do trước khi mua • Nhân vật hiển thị trên Hồ Sơ & Bục Top 1–2–3 Bảng Phong Thần
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            {isStaffUnlockedAll ? (
              <span className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 text-[10px] sm:text-xs font-extrabold whitespace-nowrap">
                <ShieldCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span className="hidden sm:inline">Mở khóa miễn phí </span>100%
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-xl bg-cyan-950/90 text-cyan-300 border border-cyan-500/40 text-xs sm:text-sm font-black shadow-inner whitespace-nowrap">
                <Diamond className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-cyan-400" />
                {spiritStones.toLocaleString('vi-VN')} LT
              </span>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 sm:p-2 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800 transition cursor-pointer"
             aria-label="Đóng">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Main 2-Column Body */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-12 items-start">
          {/* ================= LEFT COLUMN: LIVE CHARACTER STAGE (STICKY ON MOBILE!) ================= */}
          <div className="lg:col-span-5 sticky top-0 z-20 lg:static p-2.5 sm:p-4 bg-[#131B2E]/95 backdrop-blur-md lg:backdrop-blur-none border-b lg:border-b-0 lg:border-r border-slate-800 flex flex-col gap-2.5 sm:gap-3 shadow-lg lg:shadow-none">
            <div className="flex flex-row lg:flex-col items-center gap-3 w-full">
              <VirtualCharacterStage
                character={previewCharacter}
                size="lg"
                interactive={true}
                showNameplate={true}
                className="!w-[92px] sm:!w-[120px] lg:!w-full lg:!max-w-[224px] shrink-0"
              />

              {/* Mobile Compact Controls right beside Chibi (Desktop shows full form below) */}
              <div className="flex-1 min-w-0 flex flex-col gap-2 lg:hidden">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-xs font-extrabold text-white truncate">
                      {draftNickname || 'Hộ Pháp Tri Thức'}
                    </div>
                    <div className="text-[10px] text-slate-400">
                      Chạm món đồ bên dưới để mặc thử trực tiếp
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowMobileCustomize((prev) => !prev)}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border shrink-0 cursor-pointer ${
                      showMobileCustomize
                        ? 'bg-violet-600 text-white border-violet-400'
                        : 'bg-slate-800 text-slate-300 border-slate-700'
                    }`}
                  >
                    {showMobileCustomize ? 'Ẩn sửa tên' : 'Tên & Da'}
                  </button>
                </div>

                {/* Quick Save, Unequip All & Reset Row on Mobile */}
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={handleResetToSaved}
                    className="px-2.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-700 flex items-center justify-center cursor-pointer"
                    title="Hoàn tác về trang bị đang lưu"
                   aria-label="Hoàn tác về trang bị đang lưu">
                    <ArrowCounterClockwise className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleUnequipAll}
                    disabled={!hasAnyEquipped}
                    className="px-2.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-amber-300 text-xs font-bold border border-slate-700 flex items-center justify-center cursor-pointer"
                    title="Tháo hết đồ (mặc Bộ Đồ Mặc Định Tân Thủ)"
                   aria-label="Tháo hết đồ (mặc Bộ Đồ Mặc Định Tân Thủ)">
                    <TShirt className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={saving || loading}
                    onClick={handleSaveCharacter}
                    className="flex-1 py-2 px-3 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white text-xs font-extrabold shadow-lg shadow-violet-500/25 flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
                  >
                    {saving ? <SpinnerGap className="w-3.5 h-3.5 animate-spin" /> : <FloppyDisk className="w-3.5 h-3.5" />}
                    <span>{saving ? 'Đang lưu...' : 'Lưu Ngoại Hình'}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Unowned Try-On Notice Bar */}
            {unownedPreviewItems.length > 0 && !isStaffUnlockedAll && (
              <div className="w-full p-2.5 sm:p-3 rounded-xl sm:rounded-2xl bg-amber-500/15 border border-amber-400/40 space-y-1.5 sm:space-y-2">
                <div className="flex items-center justify-between text-[11px] font-bold text-amber-300">
                  <span className="flex items-center gap-1">
                    <Eye className="w-3.5 h-3.5" /> Đang thử {unownedPreviewItems.length} món chưa mua:
                  </span>
                  <button
                    type="button"
                    onClick={handleResetToSaved}
                    className="underline hover:text-white cursor-pointer"
                  >
                    Bỏ thử
                  </button>
                </div>
                <div className="flex flex-nowrap sm:flex-wrap overflow-x-auto no-scrollbar gap-1.5 pb-0.5">
                  {unownedPreviewItems.map((it) => (
                    <button
                      key={`quickbuy-${it.id}`}
                      type="button"
                      disabled={buyingId === it.id}
                      onClick={() => handleBuyItem(it)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 text-[11px] font-extrabold whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
                    >
                      {buyingId === it.id ? (
                        <SpinnerGap className="w-3 h-3 animate-spin" />
                      ) : (
                        <ShoppingBag className="w-3 h-3" />
                      )}
                      Mua {it.name} ({it.price_stones} LT)
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Customize Name, Base Model & Skin Tone (Always visible on Desktop, expandable on Mobile) */}
            <div className={`w-full space-y-2.5 sm:space-y-3 ${showMobileCustomize ? 'block' : 'hidden lg:block'}`}>
              <div>
                <label className="block text-[11px] font-bold text-slate-400 mb-1">Tên Nhân Vật Ảo</label>
                <input
                  type="text"
                  maxLength={60}
                  value={draftNickname}
                  onChange={(e) => setDraftNickname(e.target.value)}
                  placeholder="Nhập tên nhân vật của bạn..."
                  className="input-control w-full px-3 py-2 text-xs font-bold"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                {BASE_MODELS.map((m) => {
                  const Icon = m.icon;
                  const active = draftModel === m.key;
                  return (
                    <button
                      key={m.key}
                      type="button"
                      onClick={() => setDraftModel(m.key)}
                      className={`py-2 px-2 rounded-xl text-[11px] font-bold border flex items-center justify-center gap-1.5 transition cursor-pointer ${
                        active
                          ? 'bg-violet-600 text-white border-violet-400 shadow'
                          : 'bg-slate-800/80 text-slate-300 border-slate-700 hover:bg-slate-700'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{m.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between gap-2 pt-0.5">
                <span className="text-[11px] font-bold text-slate-400">Tông da:</span>
                <div className="flex items-center gap-2">
                  {SKIN_TONES.map((st) => (
                    <button
                      key={st.hex}
                      type="button"
                      onClick={() => setDraftSkin(st.hex)}
                      title={st.name}
                      style={{ backgroundColor: st.hex }}
                      className={`w-6 h-6 rounded-full border-2 transition-transform cursor-pointer ${
                        draftSkin === st.hex ? 'border-violet-400 scale-115 ring-2 ring-violet-400/50' : 'border-slate-500'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Default Starter Status Pill when all slots are unequipped */}
            {!hasAnyEquipped && (
              <div className="w-full px-3 py-1.5 rounded-xl bg-indigo-500/15 border border-indigo-400/35 text-indigo-200 text-[11px] font-bold flex items-center justify-center gap-1.5">
                <TShirt className="w-3.5 h-3.5 text-indigo-300 shrink-0" />
                <span>Đang mặc Bộ Đồ Mặc Định Tân Thủ</span>
              </div>
            )}

            {/* Desktop Save, Unequip All & Reset Buttons */}
            <div className="hidden lg:flex w-full gap-2 pt-1">
              <button
                type="button"
                onClick={handleResetToSaved}
                className="px-3 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-700 flex items-center justify-center gap-1.5 cursor-pointer"
                title="Hoàn tác về trang bị đang lưu"
              >
                <ArrowCounterClockwise className="w-4 h-4" />
              </button>
              <button
                type="button"
                data-testid="unequip-all-btn"
                onClick={handleUnequipAll}
                disabled={!hasAnyEquipped}
                className="px-3 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-amber-300 text-xs font-bold border border-slate-700 flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                title="Tháo hết trang bị để về Bộ Đồ Mặc Định Tân Thủ"
              >
                <TShirt className="w-4 h-4" />
                <span>Tháo hết</span>
              </button>
              <button
                type="button"
                disabled={saving || loading}
                onClick={handleSaveCharacter}
                className="flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white text-xs sm:text-sm font-extrabold shadow-lg shadow-violet-500/25 flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
              >
                {saving ? <SpinnerGap className="w-4 h-4 animate-spin" /> : <FloppyDisk className="w-4 h-4" />}
                <span>{saving ? 'Đang lưu...' : 'Lưu Ngoại Hình'}</span>
              </button>
            </div>
          </div>

          {/* ================= RIGHT COLUMN: SHOP & WARDROBE CATALOG ================= */}
          <div className="lg:col-span-7 p-3 sm:p-5 flex flex-col gap-3">
            {feedback.text && (
              <div
                className={`p-3 rounded-xl text-xs font-bold flex items-center gap-2 border ${
                  feedback.type === 'error'
                    ? 'bg-rose-500/15 text-rose-300 border-rose-500/35'
                    : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35'
                }`}
              >
                {feedback.type === 'error' ? (
                  <WarningCircle className="w-4 h-4 shrink-0" />
                ) : (
                  <CheckCircle className="w-4 h-4 shrink-0" />
                )}
                <span>{feedback.text}</span>
              </div>
            )}

            {/* Mode Switcher: Shop vs Wardrobe */}
            <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-2">
              <div className="grid grid-cols-2 sm:flex p-1 rounded-xl bg-slate-900 border border-slate-800 gap-1 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => setViewMode('shop')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap ${
                    viewMode === 'shop'
                      ? 'bg-violet-600 text-white shadow'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
                  Tiệm Đồ ({items.length})
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('wardrobe')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap ${
                    viewMode === 'wardrobe'
                      ? 'bg-emerald-600 text-white shadow'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Check className="w-3.5 h-3.5 shrink-0" />
                  Tủ Đồ ({items.filter(isOwned).length})
                </button>
              </div>

              {/* Search + Rarity Filter (never overflows on 360-390px!) */}
              <div className="flex items-center gap-2 w-full sm:w-auto min-w-0">
                <div className="relative flex-1 min-w-0 sm:w-44">
                  <MagnifyingGlass className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Tìm đồ..."
                    className="input-control w-full pl-8 pr-2.5 py-1.5 text-xs"
                  />
                </div>
                <select
                  value={rarityFilter}
                  onChange={(e) => setRarityFilter(e.target.value)}
                  className="w-[126px] sm:w-36 shrink-0 px-2.5 py-1.5 rounded-lg text-xs font-bold"
                >
                  <option value="all">Mọi độ hiếm</option>
                  <option value="common">Thường</option>
                  <option value="rare">Hiếm</option>
                  <option value="epic">Sử Thi</option>
                  <option value="legendary">Huyền Thoại</option>
                  <option value="mythic">Thần Thoại</option>
                </select>
              </div>
            </div>

            {/* 7 Slot Filter Pills (horizontal swipe on mobile, clean wrap on sm+) */}
            <div className="flex flex-nowrap sm:flex-wrap overflow-x-auto no-scrollbar gap-1.5 pb-0.5">
              {SLOT_META.map((s) => (
                <button
                  key={s.key}
                  type="button"
                  onClick={() => setActiveSlot(s.key)}
                  className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold whitespace-nowrap shrink-0 border transition cursor-pointer flex items-center gap-1 ${
                    activeSlot === s.key
                      ? 'bg-violet-600 text-white border-violet-400 shadow-sm'
                      : 'bg-slate-800/80 text-slate-300 border-slate-700 hover:bg-slate-700'
                  }`}
                >
                  <span>{s.icon}</span>
                  <span>{s.label}</span>
                </button>
              ))}
            </div>

            {/* Items Grid (no nested scroll trap on mobile!) */}
            {loading ? (
              <div className="py-16 flex flex-col items-center justify-center text-slate-400 gap-2">
                <SpinnerGap className="w-7 h-7 animate-spin text-violet-400" />
                <span className="text-xs font-bold">Đang mở Tủ Đồ Nhân Vật Ảo...</span>
              </div>
            ) : filteredItems.length === 0 ? (
              <div className="py-14 text-center text-xs text-slate-400 border border-dashed border-slate-700 rounded-2xl">
                Không có món đồ nào khớp bộ lọc hiện tại.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3 lg:max-h-[450px] lg:overflow-y-auto lg:pr-1 pb-2">
                {filteredItems.map((item) => {
                  const owned = isOwned(item);
                  const isPreviewing = Number(draftEquipped[item.slot]?.id) === Number(item.id);
                  const rar = RARITY_STYLES[item.rarity] || RARITY_STYLES.common;
                  const slotInfo = SLOT_META.find((s) => s.key === item.slot);

                  return (
                    <div
                      key={item.id}
                      onClick={() => handleToggleEquipPreview(item)}
                      className={`p-2.5 sm:p-3 rounded-2xl border transition-all cursor-pointer flex gap-2.5 sm:gap-3 items-center ${
                        isPreviewing
                          ? 'bg-[#1E293B] border-violet-500 ring-2 ring-violet-500/40 shadow-md'
                          : 'bg-[#161F30] border-slate-700/80 hover:border-slate-500'
                      }`}
                    >
                      <CharacterItemThumb item={item} className="w-14 h-14 sm:w-16 sm:h-16" />

                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className={`px-1.5 py-0.5 rounded text-[9px] font-extrabold border ${rar.badge}`}>
                            {rar.label}
                          </span>
                          <span className="text-[10px] text-slate-400 font-semibold">
                            {slotInfo?.icon} {slotInfo?.label}
                          </span>
                        </div>

                        <div className="text-xs font-extrabold text-white truncate">{item.name}</div>
                        <p className="text-[10px] text-slate-400 line-clamp-1">{item.description}</p>

                        <div className="flex items-center justify-between gap-2 pt-1">
                          {owned ? (
                            <span className="text-[10px] font-extrabold text-emerald-400 flex items-center gap-1">
                              <Check className="w-3 h-3" />
                              {isPreviewing ? 'Đang chọn' : 'Đã sở hữu'}
                            </span>
                          ) : (
                            <span className="text-xs font-black text-cyan-300">
                              {item.price_stones.toLocaleString('vi-VN')} LT
                            </span>
                          )}

                          {owned ? (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleToggleEquipPreview(item);
                              }}
                              className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold cursor-pointer ${
                                isPreviewing
                                  ? 'bg-slate-700 text-slate-200 hover:bg-slate-600'
                                  : 'bg-violet-600 text-white hover:bg-violet-500'
                              }`}
                            >
                              {isPreviewing ? 'Tháo ra' : 'Mặc vào'}
                            </button>
                          ) : (
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleToggleEquipPreview(item);
                                }}
                                className="px-2 py-1 rounded-lg text-[10px] font-bold bg-slate-700 hover:bg-slate-600 text-slate-200 cursor-pointer"
                              >
                                {isPreviewing ? 'Bỏ thử' : 'Thử'}
                              </button>
                              <button
                                type="button"
                                disabled={buyingId === item.id}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleBuyItem(item);
                                }}
                                className="px-2.5 py-1 rounded-lg text-[10px] font-extrabold bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-slate-950 cursor-pointer disabled:opacity-50"
                              >
                                {buyingId === item.id ? '...' : 'Mua'}
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

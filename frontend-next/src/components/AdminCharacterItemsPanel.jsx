'use client';
import React, { useState, useEffect } from 'react';
import { Plus, PencilSimple, Trash, UploadSimple, SpinnerGap, CheckCircle, WarningCircle, X, FloppyDisk, Eye, EyeSlash } from '@phosphor-icons/react';
import api from '../api';
import { CharacterItemThumb } from './VirtualCharacterStage';

const SLOTS = [
  { key: 'outfit', label: 'Trang Phục' },
  { key: 'hair', label: 'Kiểu Tóc' },
  { key: 'accessory', label: 'Phụ Kiện' },
  { key: 'weapon', label: 'Vũ Khí' },
  { key: 'pet', label: 'Thú Cưng' },
  { key: 'aura', label: 'Hào Quang' },
  { key: 'background', label: 'Nền Cảnh' },
];

const RARITIES = [
  { key: 'common', label: 'Thường' },
  { key: 'rare', label: 'Hiếm' },
  { key: 'epic', label: 'Sử Thi' },
  { key: 'legendary', label: 'Huyền Thoại' },
  { key: 'mythic', label: 'Thần Thoại' },
];

const EMPTY_FORM = {
  name: '',
  slot: 'outfit',
  rarity: 'rare',
  price_stones: 60,
  asset_key: '',
  image_url: '',
  color_primary: '#6366F1',
  color_secondary: '#C084FC',
  description: '',
  is_active: true,
};

export default function AdminCharacterItemsPanel() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [slotFilter, setSlotFilter] = useState('all');
  const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [imageFile, setImageFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const fetchItems = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/character-items');
      setItems(res.data.items || []);
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Lỗi tải danh sách đồ nhân vật ảo!' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const handleOpenCreate = () => {
    setEditingItem('new');
    setForm({ ...EMPTY_FORM });
    setImageFile(null);
    setFeedback({ type: '', text: '' });
  };

  const handleOpenEdit = (it) => {
    setEditingItem(it);
    setForm({
      name: it.name || '',
      slot: it.slot || 'outfit',
      rarity: it.rarity || 'rare',
      price_stones: Number(it.price_stones || 0),
      asset_key: it.asset_key || '',
      image_url: it.image_url || '',
      color_primary: it.color_primary || '#6366F1',
      color_secondary: it.color_secondary || '#C084FC',
      description: it.description || '',
      is_active: Boolean(it.is_active),
    });
    setImageFile(null);
    setFeedback({ type: '', text: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setFeedback({ type: 'error', text: 'Vui lòng nhập tên vật phẩm!' });
      return;
    }
    setSaving(true);
    setFeedback({ type: '', text: '' });
    try {
      const fd = new FormData();
      fd.append('name', form.name.trim());
      fd.append('slot', form.slot);
      fd.append('rarity', form.rarity);
      fd.append('price_stones', String(Math.max(0, Number(form.price_stones || 0))));
      if (form.asset_key.trim()) fd.append('asset_key', form.asset_key.trim());
      fd.append('image_url', form.image_url.trim());
      fd.append('color_primary', form.color_primary);
      fd.append('color_secondary', form.color_secondary);
      fd.append('description', form.description.trim());
      fd.append('is_active', form.is_active ? '1' : '0');
      if (imageFile) fd.append('image_file', imageFile);

      let res;
      if (editingItem === 'new') {
        res = await api.post('/admin/character-items', fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      } else {
        res = await api.put(`/admin/character-items/${editingItem.id}`, fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      }
      setFeedback({ type: 'success', text: res.data.message || 'Lưu vật phẩm thành công!' });
      setEditingItem(null);
      fetchItems();
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Không thể lưu vật phẩm!' });
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (it) => {
    try {
      await api.put(`/admin/character-items/${it.id}`, { is_active: !it.is_active });
      fetchItems();
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Lỗi đổi trạng thái!' });
    }
  };

  const handleDelete = async (it) => {
    if (!window.confirm(`Xóa vĩnh viễn vật phẩm "${it.name}" khỏi Tiệm Nhân Vật Ảo?`)) return;
    try {
      const res = await api.delete(`/admin/character-items/${it.id}`);
      setFeedback({ type: 'success', text: res.data.message || 'Đã xóa vật phẩm!' });
      fetchItems();
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Lỗi xóa vật phẩm!' });
    }
  };

  const visibleItems = slotFilter === 'all' ? items : items.filter((i) => i.slot === slotFilter);

  return (
    <div className="bg-[#131B2E] border border-slate-700/80 rounded-2xl p-5 space-y-4 shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-extrabold text-white">
            Kho Đồ Nhân Vật Ảo Chibi 7 Lớp ({items.length} món)
          </h3>
          <p className="text-xs text-slate-400">
            Quản lý giá Linh Thạch LT, độ hiếm, bật/tắt mở bán hoặc tải lên đồ PNG/SVG mới
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenCreate}
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white text-xs font-extrabold flex items-center gap-1.5 shadow cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Thêm Đồ Nhân Vật Mới
        </button>
      </div>

      {feedback.text && (
        <div
          className={`p-3 rounded-xl text-xs font-bold flex items-center gap-2 border ${
            feedback.type === 'error'
              ? 'bg-rose-500/15 text-rose-300 border-rose-500/35'
              : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35'
          }`}
        >
          {feedback.type === 'error' ? <WarningCircle className="w-4 h-4" /> : <CheckCircle className="w-4 h-4" />}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Slot Filter Pills */}
      <div className="flex gap-1.5 flex-wrap">
        <button
          type="button"
          onClick={() => setSlotFilter('all')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
            slotFilter === 'all'
              ? 'bg-violet-600 text-white border-violet-500'
              : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
          }`}
        >
          Tất cả ({items.length})
        </button>
        {SLOTS.map((s) => (
          <button
            key={s.key}
            type="button"
            onClick={() => setSlotFilter(s.key)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
              slotFilter === s.key
                ? 'bg-violet-600 text-white border-violet-500'
                : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
            }`}
          >
            {s.label} ({items.filter((i) => i.slot === s.key).length})
          </button>
        ))}
      </div>

      {/* Create / Edit Inline Form */}
      {editingItem && (
        <form onSubmit={handleSubmit} className="p-4 rounded-2xl bg-[#161F30] border border-violet-500/40 space-y-3.5">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-extrabold text-white">
              {editingItem === 'new' ? 'Thêm Món Đồ Nhân Vật Mới' : `Chỉnh sửa: ${editingItem.name}`}
            </h4>
            <button
              type="button"
              onClick={() => setEditingItem(null)}
              className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-300 mb-1">Tên món đồ *</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                className="input-control w-full px-3 py-2 text-xs"
                placeholder="VD: Cánh Phượng Hoàng Lửa"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-300 mb-1">Bộ phận (Slot)</label>
              <select
                value={form.slot}
                onChange={(e) => setForm((f) => ({ ...f, slot: e.target.value }))}
                className="input-control w-full px-3 py-2 text-xs"
              >
                {SLOTS.map((s) => (
                  <option key={s.key} value={s.key}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-300 mb-1">Độ hiếm</label>
              <select
                value={form.rarity}
                onChange={(e) => setForm((f) => ({ ...f, rarity: e.target.value }))}
                className="input-control w-full px-3 py-2 text-xs"
              >
                {RARITIES.map((r) => (
                  <option key={r.key} value={r.key}>
                    {r.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-300 mb-1">Giá bán (Linh Thạch LT)</label>
              <input
                type="number"
                min="0"
                value={form.price_stones}
                onChange={(e) => setForm((f) => ({ ...f, price_stones: e.target.value }))}
                className="input-control w-full px-3 py-2 text-xs"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-300 mb-1">Tải lên ảnh PNG/SVG trong suốt (tùy chọn)</label>
              <label className="w-full px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-bold text-slate-200 flex items-center gap-2 cursor-pointer">
                <UploadSimple className="w-3.5 h-3.5 text-violet-400" />
                <span className="truncate">{imageFile ? imageFile.name : 'Chọn file PNG/SVG...'}</span>
                <input
                  type="file"
                  accept="image/png,image/svg+xml,image/webp,image/gif"
                  onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                  className="hidden"
                />
              </label>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-300 mb-1">Mô tả ngắn</label>
              <input
                type="text"
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                className="input-control w-full px-3 py-2 text-xs"
                placeholder="Mô tả vật phẩm hiển thị trong tiệm..."
              />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditingItem(null)}
              className="px-3.5 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-bold cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {saving ? <SpinnerGap className="w-4 h-4 animate-spin" /> : <FloppyDisk className="w-4 h-4" />}
              Lưu Vật Phẩm
            </button>
          </div>
        </form>
      )}

      {/* Items List */}
      {loading ? (
        <div className="py-12 flex justify-center">
          <SpinnerGap className="w-6 h-6 animate-spin text-violet-400" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {visibleItems.map((it) => (
            <div
              key={it.id}
              className={`p-3 rounded-2xl border flex items-center gap-3 ${
                it.is_active
                  ? 'bg-[#161F30] border-slate-700/80'
                  : 'bg-slate-900/50 border-slate-800 opacity-60'
              }`}
            >
              <CharacterItemThumb item={it} className="w-14 h-14" />
              <div className="flex-1 min-w-0">
                <div className="text-xs font-extrabold text-white truncate">{it.name}</div>
                <div className="text-[10px] text-slate-400 flex items-center gap-1.5">
                  <span>{SLOTS.find((s) => s.key === it.slot)?.label || it.slot}</span>
                  <span>•</span>
                  <span className="text-cyan-300 font-bold">{it.price_stones} LT</span>
                  <span>•</span>
                  <span className="uppercase font-bold text-amber-300">{it.rarity}</span>
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => handleToggleActive(it)}
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
                  title={it.is_active ? 'Ẩn khỏi shop' : 'Mở bán lại'}
                >
                  {it.is_active ? <Eye className="w-3.5 h-3.5 text-emerald-400" /> : <EyeSlash className="w-3.5 h-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => handleOpenEdit(it)}
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-blue-300 cursor-pointer"
                  title="Chỉnh sửa"
                >
                  <PencilSimple className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(it)}
                  className="p-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/35 text-rose-300 cursor-pointer"
                  title="Xóa"
                >
                  <Trash className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

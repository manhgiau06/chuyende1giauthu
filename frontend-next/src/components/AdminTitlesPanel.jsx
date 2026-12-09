'use client';
import React, { useState, useEffect } from 'react';
import {
  Plus, Edit3, Trash2, Gem, Sparkles, Check, X, Eye, EyeOff, Crown
} from 'lucide-react';
import api from '../api';

const COLOR_PRESETS = [
  { label: 'Hoàng Kim Rực Rỡ', cls: 'title-glow-gold font-black' },
  { label: 'Phượng Hoàng Niết Bàn', cls: 'title-glow-phoenix font-black' },
  { label: 'Huyết Long Đỏ Rực', cls: 'title-glow-crimson font-black' },
  { label: 'Băng Lam Huyền Ảo', cls: 'title-glow-cyan font-black' },
  { label: 'Thủy Thần Đại Dương', cls: 'title-glow-ocean font-black' },
  { label: 'Chú Thuật Tử Sắc', cls: 'title-glow-violet font-black' },
  { label: 'Lục Bảo Thanh Phong', cls: 'title-glow-emerald font-black' },
  { label: 'Anh Đào Lãng Mạn', cls: 'title-glow-sakura font-black' },
  { label: 'Lôi Đình Cửu Thiên', cls: 'title-glow-lightning font-black' },
  { label: 'Tinh Vân Ngân Hà', cls: 'title-glow-galaxy font-black' },
  { label: 'Cyberpunk Neon', cls: 'title-glow-cyber font-black' },
  { label: 'Hắc Ám Thâm Uyên', cls: 'title-glow-void font-black' },
  { label: 'Cầu Vồng Thần Thoại', cls: 'title-glow-rainbow font-black' },
];

const RARITIES = [
  { value: 'common', label: 'Phổ Thông', badge: 'bg-slate-700 text-slate-200' },
  { value: 'rare', label: 'Hiếm', badge: 'bg-sky-500/20 text-sky-300 border border-sky-500/40' },
  { value: 'epic', label: 'Sử Thi', badge: 'bg-purple-500/20 text-purple-300 border border-purple-500/40' },
  { value: 'legendary', label: 'Truyền Thuyết', badge: 'bg-amber-500/20 text-amber-300 border border-amber-500/40' },
  { value: 'mythic', label: 'Thần Thoại', badge: 'bg-rose-500/20 text-rose-300 border border-rose-500/40' },
];

const EMPTY_FORM = {
  name: '',
  icon: '👑',
  color_class: COLOR_PRESETS[0].cls,
  price_stones: 150,
  rarity: 'epic',
  description: '',
  is_active: true,
};

export default function AdminTitlesPanel() {
  const [titles, setTitles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const fetchTitles = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/titles');
      setTitles(res.data.titles || []);
    } catch (e) {
      setErr(e.response?.data?.message || 'Lỗi tải danh sách Danh Hiệu.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTitles();
  }, []);

  const handleEdit = (item) => {
    setEditingId(item.id);
    setForm({
      name: item.name || '',
      icon: item.icon || '✨',
      color_class: item.color_class || COLOR_PRESETS[0].cls,
      price_stones: Number(item.price_stones || 0),
      rarity: item.rarity || 'epic',
      description: item.description || '',
      is_active: Boolean(item.is_active),
    });
    setMsg('');
    setErr('');
  };

  const handleCancel = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMsg('');
    setErr('');
    try {
      if (editingId) {
        const res = await api.put(`/admin/titles/${editingId}`, form);
        setMsg(res.data.message);
      } else {
        const res = await api.post('/admin/titles', form);
        setMsg(res.data.message);
      }
      setEditingId(null);
      setForm(EMPTY_FORM);
      fetchTitles();
    } catch (e2) {
      setErr(e2.response?.data?.message || 'Không thể lưu Danh Hiệu!');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (item) => {
    try {
      await api.put(`/admin/titles/${item.id}`, { is_active: !item.is_active });
      fetchTitles();
    } catch (e) {
      setErr(e.response?.data?.message || 'Lỗi cập nhật trạng thái.');
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Xác nhận xóa vĩnh viễn Danh Hiệu [${item.name}]?`)) return;
    try {
      const res = await api.delete(`/admin/titles/${item.id}`);
      setMsg(res.data.message);
      if (editingId === item.id) handleCancel();
      fetchTitles();
    } catch (e) {
      setErr(e.response?.data?.message || 'Lỗi xóa Danh Hiệu.');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Form Column */}
      <div className="lg:col-span-5 bg-[#131B2E] border border-slate-700/80 rounded-2xl p-5 shadow-xl space-y-4 h-fit">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-extrabold text-white flex items-center gap-2">
            <Crown className="w-4 h-4 text-amber-400" />
            {editingId ? 'Chỉnh Sửa Danh Hiệu' : 'Thêm Danh Hiệu Phát Sáng Mới'}
          </h3>
          {editingId && (
            <button onClick={handleCancel} className="text-xs text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer">
              <X className="w-3.5 h-3.5" /> Hủy sửa
            </button>
          )}
        </div>

        {/* Live Glowing Preview */}
        <div className="p-4 rounded-xl bg-slate-950/90 border border-slate-800 text-center space-y-1.5">
          <div className="text-[10px] uppercase tracking-widest text-slate-500 font-bold">Xem trước trực tiếp</div>
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-slate-900 border border-amber-500/40 shadow-[0_0_20px_rgba(251,191,36,0.2)]">
            <span className="text-base">{form.icon || '✨'}</span>
            <span className={`text-sm ${form.color_class}`}>{form.name || 'Tên Danh Hiệu'}</span>
          </div>
          <div className="text-[11px] text-cyan-300 font-bold flex items-center justify-center gap-1 pt-1">
            <Gem className="w-3 h-3" /> {Number(form.price_stones || 0).toLocaleString('vi-VN')} Linh Thạch
          </div>
        </div>

        {msg && <div className="p-2.5 bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-xs rounded-xl">{msg}</div>}
        {err && <div className="p-2.5 bg-rose-500/20 border border-rose-500/30 text-rose-300 text-xs rounded-xl">{err}</div>}

        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid grid-cols-4 gap-2">
            <div className="col-span-1">
              <label className="text-[11px] font-bold text-slate-300 block mb-1">Icon</label>
              <input
                type="text"
                value={form.icon}
                onChange={(e) => setForm({ ...form, icon: e.target.value })}
                className="input-field text-center text-base py-2"
                placeholder="👑"
              />
            </div>
            <div className="col-span-3">
              <label className="text-[11px] font-bold text-slate-300 block mb-1">Tên Danh Hiệu *</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="input-field text-xs py-2"
                placeholder="VD: Vua Hải Tặc Tối Thượng"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-bold text-slate-300 block mb-1">Giá bán (💎 Linh Thạch)</label>
              <input
                type="number"
                min={0}
                value={form.price_stones}
                onChange={(e) => setForm({ ...form, price_stones: Number(e.target.value) })}
                className="input-field text-xs py-2"
              />
            </div>
            <div>
              <label className="text-[11px] font-bold text-slate-300 block mb-1">Phẩm cấp (Rarity)</label>
              <select
                value={form.rarity}
                onChange={(e) => setForm({ ...form, rarity: e.target.value })}
                className="input-field text-xs py-2"
              >
                {RARITIES.map((r) => (
                  <option key={r.value} value={r.value}>
                    {r.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="text-[11px] font-bold text-slate-300 block mb-1.5">Hiệu ứng màu phát sáng</label>
            <div className="grid grid-cols-1 gap-1.5">
              {COLOR_PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => setForm({ ...form, color_class: p.cls })}
                  className={`px-3 py-1.5 rounded-lg border text-left text-xs flex items-center justify-between cursor-pointer ${
                    form.color_class === p.cls
                      ? 'bg-slate-800 border-amber-400/70'
                      : 'bg-slate-900/60 border-slate-800 hover:border-slate-600'
                  }`}
                >
                  <span className={p.cls}>{p.label}</span>
                  {form.color_class === p.cls && <Check className="w-3.5 h-3.5 text-amber-400" />}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-[11px] font-bold text-slate-300 block mb-1">Mô tả ngắn</label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="input-field text-xs py-2"
              placeholder="Mô tả ý nghĩa hoặc khí chất của danh hiệu..."
            />
          </div>

          <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={form.is_active}
              onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
              className="accent-amber-500"
            />
            Đang mở bán công khai trên Tiệm Linh Thạch
          </label>

          <button
            type="submit"
            disabled={saving}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-extrabold text-xs flex items-center justify-center gap-1.5 shadow cursor-pointer disabled:opacity-60"
          >
            <Plus className="w-4 h-4" />
            {saving ? 'Đang lưu...' : editingId ? 'Lưu Cập Nhật Danh Hiệu' : 'Treo Bán Danh Hiệu Ngay'}
          </button>
        </form>
      </div>

      {/* List Column */}
      <div className="lg:col-span-7 bg-[#131B2E] border border-slate-700/80 rounded-2xl p-5 shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-extrabold text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-fuchsia-400" />
            Kho Danh Hiệu Hiện Có ({titles.length})
          </h3>
        </div>

        {loading ? (
          <div className="text-center py-10 text-slate-400 text-xs">Đang tải danh sách Danh Hiệu...</div>
        ) : titles.length === 0 ? (
          <div className="text-center py-10 text-slate-400 text-xs">Chưa có Danh Hiệu nào.</div>
        ) : (
          <div className="space-y-2.5 max-h-[580px] overflow-y-auto pr-1">
            {titles.map((item) => {
              const rMeta = RARITIES.find((r) => r.value === item.rarity) || RARITIES[2];
              return (
                <div
                  key={item.id}
                  className={`p-3.5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition ${
                    item.is_active
                      ? 'bg-slate-900/75 border-slate-700/80'
                      : 'bg-slate-950/60 border-slate-800 opacity-60'
                  }`}
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-950 border border-amber-500/30">
                        <span>{item.icon || '✨'}</span>
                        <span className={`text-xs ${item.color_class}`}>{item.name}</span>
                      </span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${rMeta.badge}`}>{rMeta.label}</span>
                      <span className="text-xs font-extrabold text-cyan-300 flex items-center gap-1">
                        <Gem className="w-3 h-3" /> {Number(item.price_stones || 0).toLocaleString('vi-VN')}
                      </span>
                    </div>
                    {item.description && <p className="text-[11px] text-slate-400">{item.description}</p>}
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => handleToggleActive(item)}
                      title={item.is_active ? 'Đang mở bán (bấm để ẩn)' : 'Đang ẩn (bấm để mở bán)'}
                      className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
                    >
                      {item.is_active ? <Eye className="w-3.5 h-3.5 text-emerald-400" /> : <EyeOff className="w-3.5 h-3.5 text-slate-500" />}
                    </button>
                    <button
                      onClick={() => handleEdit(item)}
                      className="p-2 rounded-lg bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(item)}
                      className="p-2 rounded-lg bg-rose-600/20 hover:bg-rose-600/30 text-rose-300 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

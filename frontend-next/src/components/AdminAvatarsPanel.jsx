'use client';
import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Check, X, Gem, Sparkles, Upload, Eye, Image as ImageIcon, RefreshCw, AlertCircle, Search, ShieldCheck } from 'lucide-react';
import api, { getImageUrl } from '../api';

const RARITIES = [
  { id: 'common', label: 'Phổ Thông', badge: 'bg-emerald-950/80 text-emerald-300 border-emerald-500/40' },
  { id: 'rare', label: 'Hiếm (Rare)', badge: 'bg-blue-950/80 text-blue-300 border-blue-500/40' },
  { id: 'epic', label: 'Cực Phẩm (Epic)', badge: 'bg-purple-950/80 text-purple-300 border-purple-500/40' },
  { id: 'legendary', label: 'Huyền Thoại (Legendary)', badge: 'bg-amber-950/80 text-amber-300 border-amber-500/40' },
  { id: 'mythic', label: 'Thần Thoại (Mythic)', badge: 'bg-rose-950/80 text-rose-300 border-rose-500/40' },
];

export default function AdminAvatarsPanel() {
  const [avatars, setAvatars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAvatar, setEditingAvatar] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  // Form states
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [rarity, setRarity] = useState('epic');
  const [priceStones, setPriceStones] = useState(200);
  const [isActive, setIsActive] = useState(true);
  const [imageUrl, setImageUrl] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [previewSrc, setPreviewSrc] = useState('');

  // Quick Inline Edit for Price
  const [quickEditId, setQuickEditId] = useState(null);
  const [quickEditPrice, setQuickEditPrice] = useState(0);

  useEffect(() => {
    fetchAvatars();
  }, []);

  const fetchAvatars = async () => {
    try {
      setLoading(true);
      const res = await api.get('/admin/avatars');
      setAvatars(res.data.avatars || []);
    } catch (err) {
      console.error('Error fetching admin avatars:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenCreate = () => {
    setEditingAvatar(null);
    setName('');
    setDescription('');
    setRarity('epic');
    setPriceStones(250);
    setIsActive(true);
    setImageUrl('');
    setImageFile(null);
    setPreviewSrc('');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (avt) => {
    setEditingAvatar(avt);
    setName(avt.name);
    setDescription(avt.description || '');
    setRarity(avt.rarity || 'common');
    setPriceStones(Number(avt.price_stones) || 0);
    setIsActive(Boolean(avt.is_active));
    setImageUrl(avt.image_url);
    setImageFile(null);
    setPreviewSrc(getImageUrl(avt.image_url));
    setIsModalOpen(true);
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      setPreviewSrc(URL.createObjectURL(file));
    }
  };

  const handleUrlChange = (e) => {
    const val = e.target.value;
    setImageUrl(val);
    if (!imageFile) {
      setPreviewSrc(val ? getImageUrl(val) : '');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      alert('Vui lòng nhập tên nhân vật Avatar.');
      return;
    }
    if (!imageFile && !imageUrl.trim()) {
      alert('Vui lòng tải lên ảnh hoặc nhập URL ảnh Avatar.');
      return;
    }

    try {
      setSubmitting(true);
      const formData = new FormData();
      formData.append('name', name.trim());
      formData.append('description', description.trim());
      formData.append('rarity', rarity);
      formData.append('price_stones', priceStones.toString());
      formData.append('is_active', isActive ? '1' : '0');

      if (imageFile) {
        formData.append('avatar_image', imageFile);
      } else if (imageUrl) {
        formData.append('image_url', imageUrl.trim());
      }

      if (editingAvatar) {
        await api.put(`/admin/avatars/${editingAvatar.id}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        showFeedback('success', `Đã cập nhật Avatar "${name}" với giá ${priceStones} 💎 thành công!`);
      } else {
        await api.post('/admin/avatars', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        showFeedback('success', `Đã treo bán Avatar mới "${name}" với giá ${priceStones} 💎 thành công!`);
      }

      setIsModalOpen(false);
      fetchAvatars();
    } catch (err) {
      console.error('Error saving avatar:', err);
      alert(err.response?.data?.message || 'Có lỗi xảy ra khi lưu Avatar.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickSavePrice = async (avt) => {
    try {
      const newPrice = Math.max(0, parseInt(quickEditPrice, 10) || 0);
      await api.put(`/admin/avatars/${avt.id}`, {
        price_stones: newPrice
      });
      showFeedback('success', `Đã đổi giá Avatar "${avt.name}" thành ${newPrice} 💎!`);
      setQuickEditId(null);
      fetchAvatars();
    } catch (err) {
      alert('Không thể cập nhật giá: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleToggleActive = async (avt) => {
    try {
      await api.put(`/admin/avatars/${avt.id}`, {
        is_active: !avt.is_active,
      });
      fetchAvatars();
      showFeedback('success', `Đã ${avt.is_active ? 'ngưng bán' : 'mở bán lại'} Avatar "${avt.name}".`);
    } catch (err) {
      console.error('Error toggling avatar:', err);
      alert('Không thể đổi trạng thái bán Avatar.');
    }
  };

  const handleDelete = async (avt) => {
    if (avt.id <= 3) {
      alert('Đây là Avatar khởi đầu mặc định của hệ thống, không thể xóa!');
      return;
    }
    if (!window.confirm(`Bạn có chắc chắn muốn xóa Avatar "${avt.name}" khỏi hệ thống Shop?`)) {
      return;
    }
    try {
      await api.delete(`/admin/avatars/${avt.id}`);
      fetchAvatars();
      showFeedback('success', `Đã xóa Avatar "${avt.name}".`);
    } catch (err) {
      console.error('Error deleting avatar:', err);
      alert(err.response?.data?.message || 'Không thể xóa Avatar.');
    }
  };

  const showFeedback = (type, text) => {
    setFeedback({ type, text });
    setTimeout(() => setFeedback(null), 3500);
  };

  const filteredAvatars = avatars.filter(a => 
    a.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (a.description || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Feedback Alert */}
      {feedback && (
        <div className={`p-4 rounded-xl text-sm font-semibold flex items-center gap-2 border shadow-lg ${
          feedback.type === 'success' 
            ? 'bg-emerald-950/80 border-emerald-500/40 text-emerald-300' 
            : 'bg-rose-950/80 border-rose-500/40 text-rose-300'
        }`}>
          {feedback.type === 'success' ? <Check className="w-5 h-5 text-emerald-400" /> : <AlertCircle className="w-5 h-5 text-rose-400" />}
          {feedback.text}
        </div>
      )}

      {/* Top Banner & Action */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 bg-[#131B2E] border border-amber-500/30 rounded-2xl shadow-xl">
        <div>
          <h2 className="text-xl font-bold bg-gradient-to-r from-amber-200 via-yellow-300 to-amber-400 bg-clip-text text-transparent flex items-center gap-2">
            Quản Lý Avatar Manga/Anime · Tiệm Linh Thạch
            <Sparkles className="w-5 h-5 text-amber-400" />
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Admin có thể treo bán avatar anime mới, thay đổi độ hiếm, sửa giá Linh Thạch (💎) và bật/tắt mở bán.
          </p>
        </div>

        <button
          onClick={handleOpenCreate}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-600 to-yellow-600 hover:from-amber-500 hover:to-yellow-500 text-slate-950 font-extrabold text-xs flex items-center gap-2 shadow-lg shadow-amber-600/20 transition-all active:scale-95 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Treo Bán Avatar Mới
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3 bg-[#131B2E] rounded-xl border border-slate-700">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Tìm theo tên nhân vật Anime hoặc mô tả..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 rounded-lg text-xs bg-slate-900 border border-slate-700 text-slate-100 placeholder-slate-400 focus:outline-none focus:border-amber-400"
          />
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-400">
          <span>Tổng số: <strong className="text-amber-300">{avatars.length}</strong> Avatar</span>
          <span>•</span>
          <span>Đang bán: <strong className="text-emerald-400">{avatars.filter(a => a.is_active).length}</strong></span>
        </div>
      </div>

      {/* Avatars List / Grid */}
      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center text-slate-400 gap-3 bg-[#131B2E] rounded-2xl border border-slate-800">
          <RefreshCw className="w-8 h-8 text-amber-400 animate-spin" />
          <p className="text-sm">Đang tải danh sách Avatar...</p>
        </div>
      ) : filteredAvatars.length === 0 ? (
        <div className="py-16 text-center text-slate-400 bg-[#131B2E] rounded-2xl border border-slate-800">
          Không tìm thấy Avatar nào phù hợp.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredAvatars.map((avt) => {
            const rarityObj = RARITIES.find(r => r.id === avt.rarity) || RARITIES[0];
            const isEditingPrice = quickEditId === avt.id;

            return (
              <div
                key={avt.id}
                className={`relative rounded-xl p-4 bg-[#131B2E] border transition-all flex flex-col justify-between ${
                  avt.is_active ? 'border-slate-700 hover:border-amber-500/60' : 'border-rose-900/50 opacity-60'
                }`}
              >
                {/* Header Card: Rarity & Active toggle */}
                <div className="flex items-center justify-between mb-3">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${rarityObj.badge}`}>
                    {rarityObj.label}
                  </span>

                  <button
                    onClick={() => handleToggleActive(avt)}
                    className={`px-2 py-0.5 rounded text-[10px] font-bold transition ${
                      avt.is_active 
                        ? 'bg-emerald-950 text-emerald-400 border border-emerald-500/40 hover:bg-emerald-900' 
                        : 'bg-rose-950 text-rose-400 border border-rose-500/40 hover:bg-rose-900'
                    }`}
                    title={avt.is_active ? 'Bấm để ngưng bán' : 'Bấm để mở bán lại'}
                  >
                    {avt.is_active ? '✓ Đang mở bán' : '✕ Tạm ngưng bán'}
                  </button>
                </div>

                {/* Avatar Display */}
                <div className="flex items-center gap-3.5 my-2">
                  <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-slate-600 bg-slate-800 shrink-0 shadow-md">
                    <img
                      src={getImageUrl(avt.image_url)}
                      alt={avt.name}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = 'https://api.dicebear.com/7.x/bottts/svg?seed=' + avt.id;
                      }}
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-bold text-slate-100 text-sm truncate" title={avt.name}>
                      {avt.name}
                    </h3>
                    <p className="text-xs text-slate-400 truncate mt-0.5">
                      {avt.description || 'Chưa có mô tả'}
                    </p>
                    <div className="text-[10px] text-slate-500 mt-1 font-mono">
                      Mã: #{avt.id}
                    </div>
                  </div>
                </div>

                {/* Price Management Section (SỬA GIÁ NHANH) */}
                <div className="mt-3 pt-3 border-t border-slate-800/80 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-slate-400 block">Giá bán niêm yết:</span>
                    {isEditingPrice ? (
                      <div className="flex items-center gap-1.5 mt-1">
                        <input
                          type="number"
                          min="0"
                          step="10"
                          value={quickEditPrice}
                          onChange={(e) => setQuickEditPrice(e.target.value)}
                          className="w-20 px-2 py-0.5 rounded bg-slate-900 border border-amber-400 text-xs font-bold text-amber-300 focus:outline-none"
                          autoFocus
                        />
                        <button
                          onClick={() => handleQuickSavePrice(avt)}
                          className="p-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white"
                          title="Lưu giá mới"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setQuickEditId(null)}
                          className="p-1 rounded bg-slate-700 hover:bg-slate-600 text-slate-300"
                          title="Hủy"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className="text-sm font-extrabold text-amber-300 flex items-center gap-1">
                          <Gem className="w-4 h-4 text-cyan-400" />
                          {Number(avt.price_stones) === 0 ? 'Miễn phí (0 💎)' : `${avt.price_stones} 💎`}
                        </span>
                        <button
                          onClick={() => {
                            setQuickEditId(avt.id);
                            setQuickEditPrice(avt.price_stones || 0);
                          }}
                          className="text-[10px] text-blue-400 hover:underline hover:text-blue-300 cursor-pointer"
                        >
                          (Sửa giá)
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Actions: Edit & Delete */}
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => handleOpenEdit(avt)}
                      className="p-2 rounded-lg bg-slate-800 hover:bg-blue-600 text-slate-300 hover:text-white transition"
                      title="Chỉnh sửa chi tiết"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    {avt.id > 3 && (
                      <button
                        onClick={() => handleDelete(avt)}
                        className="p-2 rounded-lg bg-slate-800 hover:bg-rose-600 text-slate-300 hover:text-white transition"
                        title="Xóa Avatar khỏi Shop"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      )}

      {/* MODAL TREO BÁN / SỬA AVATAR */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-lg bg-[#131B2E] border border-amber-500/40 rounded-2xl shadow-2xl p-6 relative text-slate-100">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-bold text-amber-300 mb-1 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              {editingAvatar ? `Chỉnh Sửa Avatar [#${editingAvatar.id}]` : 'Treo Bán Avatar Mới Lên Shop'}
            </h3>
            <p className="text-xs text-slate-400 mb-4">
              Điền thông tin và định giá Linh Thạch để người dùng mua bằng điểm danh.
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Preview Avatar Circle */}
              <div className="flex items-center justify-center">
                <div className="relative">
                  <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-amber-400 shadow-xl bg-slate-800 flex items-center justify-center">
                    {previewSrc ? (
                      <img src={previewSrc} alt="Preview" className="w-full h-full object-cover" />
                    ) : (
                      <ImageIcon className="w-8 h-8 text-slate-500" />
                    )}
                  </div>
                  <span className="absolute -bottom-2 -right-1 text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-slate-900 border border-amber-500 text-amber-300">
                    {priceStones} 💎
                  </span>
                </div>
              </div>

              {/* Tên nhân vật */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Tên Avatar / Nhân vật <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ví dụ: Monkey D. Luffy - Gear 5"
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs sm:text-sm text-slate-100 focus:outline-none focus:border-amber-400"
                />
              </div>

              {/* Giá Bán Linh Thạch & Độ hiếm */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-amber-300 mb-1 flex items-center gap-1">
                    <Gem className="w-3.5 h-3.5 text-cyan-400" />
                    Giá Bán Linh Thạch (💎) <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="10"
                    required
                    value={priceStones}
                    onChange={(e) => setPriceStones(e.target.value)}
                    placeholder="Nhập giá Linh Thạch (0 = Free)"
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-amber-500/60 font-bold text-amber-300 text-xs sm:text-sm focus:outline-none focus:border-amber-400"
                  />
                  {/* Quick price presets */}
                  <div className="flex gap-1.5 mt-1.5">
                    {[0, 150, 200, 300, 500].map(p => (
                      <button
                        type="button"
                        key={p}
                        onClick={() => setPriceStones(p)}
                        className={`text-[10px] px-2 py-0.5 rounded border transition ${
                          Number(priceStones) === p 
                            ? 'bg-amber-500 text-slate-950 font-bold border-amber-400' 
                            : 'bg-slate-900 text-slate-400 border-slate-800 hover:border-slate-600'
                        }`}
                      >
                        {p === 0 ? 'Free' : `${p}💎`}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Độ Hiếm (Rarity)
                  </label>
                  <select
                    value={rarity}
                    onChange={(e) => setRarity(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs sm:text-sm text-slate-100 focus:outline-none focus:border-amber-400"
                  >
                    {RARITIES.map(r => (
                      <option key={r.id} value={r.id}>{r.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Mô tả / Series */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Mô tả / Tên Series Manga
                </label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Ví dụ: Vua Hải Tặc One Piece"
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs sm:text-sm text-slate-100 focus:outline-none focus:border-amber-400"
                />
              </div>

              {/* Tải ảnh hoặc nhập link */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Ảnh Avatar <span className="text-rose-400">*</span>
                </label>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <label className="flex-1 px-3 py-2 rounded-xl bg-slate-900 border border-dashed border-slate-600 hover:border-amber-400 flex items-center justify-center gap-2 cursor-pointer text-xs text-slate-300 transition">
                      <Upload className="w-4 h-4 text-amber-400" />
                      <span>{imageFile ? imageFile.name : 'Tải lên tệp ảnh từ máy (.png, .webp, .jpg)'}</span>
                      <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
                    </label>
                  </div>

                  <div className="relative">
                    <input
                      type="text"
                      value={imageUrl}
                      onChange={handleUrlChange}
                      placeholder="Hoặc dán URL ảnh trực tiếp..."
                      className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-300 focus:outline-none focus:border-amber-400"
                    />
                  </div>
                </div>
              </div>

              {/* Trạng thái mở bán */}
              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="avt_active"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="rounded bg-slate-900 border-slate-700 text-amber-500 focus:ring-0 cursor-pointer"
                />
                <label htmlFor="avt_active" className="text-xs text-slate-300 cursor-pointer">
                  Mở bán ngay trong Tiệm Linh Thạch (Bỏ chọn nếu muốn tạm ẩn)
                </label>
              </div>

              {/* Action buttons */}
              <div className="flex gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs transition"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-amber-600 to-yellow-600 hover:from-amber-500 hover:to-yellow-500 text-slate-950 font-extrabold text-xs transition shadow-lg shadow-amber-600/30 active:scale-95 disabled:opacity-50"
                >
                  {submitting ? 'Đang lưu...' : editingAvatar ? 'Cập Nhật Avatar' : 'Treo Bán Lên Shop'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

'use client';
import React, { useState, useEffect } from 'react';
import { Plus, PencilSimple, Trash, Check, X, UploadSimple, Eye, Image, ArrowsClockwise, Diamond } from '@phosphor-icons/react';
import api, { getImageUrl } from '../api';
import AvatarFrame from './AvatarFrame';

const RARITIES = [
  { id: 'common', label: 'Phổ Thông', badge: 'bg-emerald-950/80 text-emerald-300 border-emerald-500/40' },
  { id: 'rare', label: 'Hiếm (Rare)', badge: 'bg-blue-950/80 text-blue-300 border-blue-500/40' },
  { id: 'epic', label: 'Cực Phẩm (Epic)', badge: 'bg-purple-950/80 text-purple-300 border-purple-500/40' },
  { id: 'legendary', label: 'Huyền Thoại (Legendary)', badge: 'bg-amber-950/80 text-amber-300 border-amber-500/40' },
  { id: 'mythic', label: 'Thần Thoại (Mythic)', badge: 'bg-rose-950/80 text-rose-300 border-rose-500/40' },
];

export default function AdminAvatarFramesPanel() {
  const [frames, setFrames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingFrame, setEditingFrame] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  // Quick Inline Edit for Frame Price
  const [quickEditId, setQuickEditId] = useState(null);
  const [quickEditPrice, setQuickEditPrice] = useState(0);

  // Form states
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [rarity, setRarity] = useState('common');
  const [priceStones, setPriceStones] = useState(200);
  const [isActive, setIsActive] = useState(true);
  const [imageUrl, setImageUrl] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [previewSrc, setPreviewSrc] = useState('');

  useEffect(() => {
    fetchFrames();
  }, []);

  const fetchFrames = async () => {
    try {
      setLoading(true);
      const res = await api.get('/avatar-frames?all=true');
      setFrames(res.data.frames || []);
    } catch (err) {
      console.error('Error fetching frames:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenCreate = () => {
    setEditingFrame(null);
    setName('');
    setDescription('');
    setRarity('legendary');
    setPriceStones(200);
    setIsActive(true);
    setImageUrl('');
    setImageFile(null);
    setPreviewSrc('');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (frame) => {
    setEditingFrame(frame);
    setName(frame.name);
    setDescription(frame.description || '');
    setRarity(frame.rarity || 'common');
    setPriceStones(Number(frame.price_stones) || 0);
    setIsActive(Boolean(frame.is_active));
    setImageUrl(frame.image_url);
    setImageFile(null);
    setPreviewSrc(getImageUrl(frame.image_url));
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
      alert('Vui lòng nhập tên khung viền.');
      return;
    }
    if (!imageFile && !imageUrl.trim()) {
      alert('Vui lòng tải lên tệp ảnh (.png / .webp / .svg) hoặc nhập URL ảnh.');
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
        formData.append('frame_image', imageFile);
      } else if (imageUrl) {
        formData.append('image_url', imageUrl.trim());
      }

      if (editingFrame) {
        await api.put(`/avatar-frames/${editingFrame.id}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        showFeedback('success', `Đã cập nhật khung viền "${name}" thành công!`);
      } else {
        await api.post('/avatar-frames', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        showFeedback('success', `Đã thêm khung viền mới "${name}" thành công!`);
      }

      setIsModalOpen(false);
      fetchFrames();
    } catch (err) {
      console.error('Error saving frame:', err);
      alert(err.response?.data?.message || 'Có lỗi xảy ra khi lưu khung viền.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleActive = async (frame) => {
    try {
      await api.put(`/avatar-frames/${frame.id}`, {
        is_active: !frame.is_active,
      });
      fetchFrames();
      showFeedback('success', `Đã ${frame.is_active ? 'tắt' : 'kích hoạt'} khung viền "${frame.name}".`);
    } catch (err) {
      console.error('Error toggling frame:', err);
      alert('Không thể đổi trạng thái khung viền.');
    }
  };

  const handleQuickSavePrice = async (frame) => {
    try {
      const newPrice = Math.max(0, parseInt(quickEditPrice, 10) || 0);
      await api.put(`/avatar-frames/${frame.id}`, {
        price_stones: newPrice
      });
      showFeedback('success', `Đã đổi giá Khung "${frame.name}" thành ${newPrice} LT!`);
      setQuickEditId(null);
      fetchFrames();
    } catch (err) {
      alert('Không thể cập nhật giá: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleDelete = async (frame) => {
    if (!window.confirm(`Bạn có chắc chắn muốn xóa khung viền "${frame.name}"? Người dùng đang đeo khung này sẽ được chuyển về không khung.`)) {
      return;
    }
    try {
      await api.delete(`/avatar-frames/${frame.id}`);
      fetchFrames();
      showFeedback('success', `Đã xóa khung viền "${frame.name}".`);
    } catch (err) {
      console.error('Error deleting frame:', err);
      alert('Không thể xóa khung viền.');
    }
  };

  const showFeedback = (type, text) => {
    setFeedback({ type, text });
    setTimeout(() => setFeedback(null), 3500);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Action */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 bg-[#131B2E] border border-slate-700/80 rounded-2xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-yellow-600 flex items-center justify-center text-slate-950 font-bold shadow-md">
            
          </div>
          <div>
            <h3 className="font-bold text-white text-base">Quản Lý Khung Viền Avatar</h3>
            <p className="text-xs text-slate-400">
              Thêm mới, tải lên hình ảnh khung viền (.webp, .png, .svg) và điều chỉnh trạng thái hiển thị
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button
            onClick={fetchFrames}
            className="p-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl border border-slate-700 transition-colors cursor-pointer"
            title="Làm mới"
           aria-label="Làm mới">
            <ArrowsClockwise className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button
            onClick={handleOpenCreate}
            className="flex-1 sm:flex-none px-4 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-blue-500/20 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Thêm Khung Mới
          </button>
        </div>
      </div>

      {/* Feedback Toast */}
      {feedback && (
        <div
          className={`px-4 py-3 rounded-xl text-xs font-semibold flex items-center gap-2 border ${
            feedback.type === 'success'
              ? 'bg-emerald-950/80 text-emerald-300 border-emerald-600/40'
              : 'bg-rose-950/80 text-rose-300 border-rose-600/40'
          }`}
        >
          <Check className="w-4 h-4" />
          {feedback.text}
        </div>
      )}

      {/* Frames Grid */}
      {loading ? (
        <div className="py-16 text-center text-slate-400 text-xs">
          <div className="animate-spin w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full mx-auto mb-3" />
          Đang tải danh sách khung viền...
        </div>
      ) : frames.length === 0 ? (
        <div className="py-16 text-center text-slate-400 text-xs bg-[#131B2E] rounded-2xl border border-slate-800">
          Chưa có khung viền nào. Hãy nhấn <strong>"Thêm Khung Mới"</strong> để tải lên mẫu khung đầu tiên!
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {frames.map((frame) => {
            const rarityInfo = RARITIES.find((r) => r.id === frame.rarity) || RARITIES[0];

            return (
              <div
                key={frame.id}
                className="bg-[#131B2E] border border-slate-700/80 rounded-2xl p-4 flex flex-col justify-between hover:border-slate-600 transition-all shadow-md group"
              >
                <div>
                  {/* Top: Status & Rarity */}
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${rarityInfo.badge}`}>
                      {rarityInfo.label}
                    </span>
                    <button
                      onClick={() => handleToggleActive(frame)}
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full border transition-colors cursor-pointer ${
                        frame.is_active
                          ? 'bg-emerald-950/80 text-emerald-400 border-emerald-600/40 hover:bg-emerald-900'
                          : 'bg-slate-800 text-slate-400 border-slate-700 hover:bg-slate-700'
                      }`}
                      title="Bấm để bật / tắt trạng thái"
                    >
                      {frame.is_active ? '● Đang kích hoạt' : '○ Đang tắt'}
                    </button>
                  </div>

                  {/* Center: Live Frame Preview on Avatar */}
                  <div className="flex items-center justify-center py-4 bg-slate-900/60 rounded-xl mb-3 border border-slate-800/80">
                    <AvatarFrame
                      src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80"
                      frameUrl={getImageUrl(frame.image_url)}
                      size="xl"
                      alt={frame.name}
                    />
                  </div>

                  {/* Frame Info */}
                  <h4 className="font-bold text-white text-sm mb-1">{frame.name}</h4>
                  <p className="text-xs text-slate-400 line-clamp-2 mb-2">
                    {frame.description || 'Chưa có mô tả chi tiết'}
                  </p>

                  {/* Price Management Section (SỬA GIÁ NHANH KHUNG) */}
                  <div className="my-2 p-2 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-slate-400 block">Giá bán:</span>
                      {quickEditId === frame.id ? (
                        <div className="flex items-center gap-1.5 mt-1">
                          <input
                            type="number"
                            min="0"
                            step="10"
                            value={quickEditPrice}
                            onChange={(e) => setQuickEditPrice(e.target.value)}
                            className="w-20 px-2 py-0.5 rounded bg-slate-950 border border-amber-400 text-xs font-bold text-amber-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                            autoFocus
                          />
                          <button
                            onClick={() => handleQuickSavePrice(frame)}
                            className="p-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white"
                            title="Lưu giá"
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
                          <span className="text-xs font-extrabold text-amber-300 flex items-center gap-1">
                            <Diamond className="w-3.5 h-3.5 text-cyan-400" />
                            {Number(frame.price_stones) === 0 ? 'Miễn phí (0 LT)' : `${frame.price_stones} LT`}
                          </span>
                          <button
                            onClick={() => {
                              setQuickEditId(frame.id);
                              setQuickEditPrice(frame.price_stones || 0);
                            }}
                            className="text-[10px] text-blue-400 hover:underline hover:text-blue-300 cursor-pointer"
                          >
                            (Sửa giá)
                          </button>
                        </div>
                      )}
                    </div>
                    <span className="text-[10px] text-slate-500 font-mono">ID: #{frame.id}</span>
                  </div>
                </div>

                {/* Bottom Actions */}
                <div className="pt-3 border-t border-slate-800 flex items-center justify-end gap-2">
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => handleOpenEdit(frame)}
                      className="px-2.5 py-1.5 bg-slate-800 hover:bg-blue-900/50 text-slate-300 hover:text-blue-300 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <PencilSimple className="w-3.5 h-3.5" /> Sửa
                    </button>
                    <button
                      onClick={() => handleDelete(frame)}
                      className="px-2.5 py-1.5 bg-slate-800 hover:bg-rose-950/80 text-slate-400 hover:text-rose-400 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <Trash className="w-3.5 h-3.5" /> Xóa
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal Add / Edit Frame */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-lg bg-[#0F172A] border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-[#131B2E]">
              <div className="flex items-center gap-2">
                
                <h3 className="font-bold text-white text-base">
                  {editingFrame ? `Chỉnh Sửa Khung: ${editingFrame.name}` : 'Thêm Khung Viền Avatar Mới'}
                </h3>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="w-8 h-8 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4 flex-1 text-xs">
              {/* Live Preview Section */}
              <div className="p-4 bg-[#131B2E] rounded-xl border border-slate-700/80 flex flex-col items-center justify-center gap-2 text-center">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  Xem Trước Trực Tiếp Trên Avatar
                </span>
                <div className="p-2">
                  <AvatarFrame
                    src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80"
                    frameUrl={previewSrc || null}
                    size="xl"
                    alt={name || 'Demo'}
                  />
                </div>
                <span className="text-[11px] text-slate-400">
                  {previewSrc ? 'Khung viền ôm khít avatar tròn' : 'Chưa chọn ảnh khung viền'}
                </span>
              </div>

              {/* Name */}
              <div>
                <label className="block text-slate-300 font-bold mb-1">
                  Tên Khung Viền <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ví dụ: Thỏ Ngọc Cung Trăng, Rồng Lửa Shonen..."
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                />
              </div>

              {/* Image Upload or URL */}
              <div className="space-y-2">
                <label className="block text-slate-300 font-bold">
                  Hình Ảnh Khung Viền (.webp, .png, .svg nền trong suốt) <span className="text-rose-400">*</span>
                </label>

                {/* File Upload Button */}
                <div className="flex items-center gap-2">
                  <label className="flex-1 px-3 py-2 bg-slate-900 border border-dashed border-slate-600 hover:border-blue-500 rounded-xl flex items-center justify-center gap-2 cursor-pointer transition-colors text-slate-300 hover:text-white">
                    <UploadSimple className="w-4 h-4 text-blue-400" />
                    <span>{imageFile ? `Đã chọn: ${imageFile.name}` : 'Tải lên tệp ảnh từ máy tính'}</span>
                    <input
                      type="file"
                      accept=".png,.webp,.svg,.jpg,.jpeg"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>
                  {imageFile && (
                    <button
                      type="button"
                      onClick={() => {
                        setImageFile(null);
                        setPreviewSrc(imageUrl ? getImageUrl(imageUrl) : '');
                      }}
                      className="p-2 text-rose-400 hover:bg-slate-800 rounded-lg"
                      title="Hủy file"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {/* Or enter URL */}
                <div className="flex items-center gap-2">
                  <span className="text-slate-500 text-[11px]">Hoặc URL:</span>
                  <input
                    type="text"
                    placeholder="/frames/frame-name.webp hoặc https://..."
                    value={imageUrl}
                    onChange={handleUrlChange}
                    className="flex-1 px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 text-xs"
                  />
                </div>
              </div>

              {/* Price & Rarity */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-amber-300 font-bold mb-1">
                    Giá Bán Linh Thạch
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="10"
                    value={priceStones}
                    onChange={(e) => setPriceStones(e.target.value)}
                    placeholder="0 = Miễn phí"
                    className="w-full px-3 py-2 bg-slate-900 border border-amber-500/60 rounded-xl font-bold text-amber-300 focus:outline-none focus:border-amber-400"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-bold mb-1">Độ Hiếm</label>
                  <select
                    value={rarity}
                    onChange={(e) => setRarity(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-blue-500"
                  >
                    {RARITIES.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-bold mb-1">Trạng Thái</label>
                  <label className="flex items-center gap-2 px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isActive}
                      onChange={(e) => setIsActive(e.target.checked)}
                      className="w-4 h-4 rounded text-blue-600 focus:ring-0"
                    />
                    <span className="text-slate-200">Kích hoạt hiển thị</span>
                  </label>
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-slate-300 font-bold mb-1">Mô Tả Khung Viền</label>
                <textarea
                  rows={2}
                  placeholder="Mô tả ý nghĩa, sự kiện hoặc phong cách của khung viền..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 resize-none"
                />
              </div>

              {/* Submit Buttons */}
              <div className="pt-3 border-t border-slate-800 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-bold cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold rounded-xl shadow-lg flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {submitting ? 'Đang lưu...' : editingFrame ? 'Lưu Thay Đổi' : 'Tạo Khung Viền Mới'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

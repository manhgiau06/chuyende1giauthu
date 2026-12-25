'use client';
import React, { useState, useEffect } from 'react';
import { Plus, PencilSimple, Trash, Diamond, Ticket, X, Eye, EyeSlash } from '@phosphor-icons/react';
import api from '../api';

const VOUCHER_TYPES = [
  { value: 'discount_fixed', label: 'Giảm tiền cố định (VNĐ)', unit: 'VNĐ' },
  { value: 'discount_percent', label: 'Giảm theo phần trăm (%)', unit: '%' },
  { value: 'extend_borrow', label: 'Lệnh bài gia hạn mượn (+ngày)', unit: 'Ngày' },
];

const EMPTY_FORM = {
  code_prefix: 'MANGA15K',
  name: '',
  voucher_type: 'discount_fixed',
  discount_value: 15000,
  max_discount: 0,
  min_order_amount: 100000,
  price_stones: 60,
  description: '',
  is_active: true,
};

export default function AdminVouchersPanel() {
  const [vouchers, setVouchers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const fetchVouchers = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/vouchers');
      setVouchers(res.data.vouchers || []);
    } catch (e) {
      setErr(e.response?.data?.message || 'Lỗi tải danh sách Voucher.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVouchers();
  }, []);

  const handleEdit = (item) => {
    setEditingId(item.id);
    setForm({
      code_prefix: item.code_prefix || 'MANGA',
      name: item.name || '',
      voucher_type: item.voucher_type || 'discount_fixed',
      discount_value: Number(item.discount_value || 0),
      max_discount: Number(item.max_discount || 0),
      min_order_amount: Number(item.min_order_amount || 0),
      price_stones: Number(item.price_stones || 0),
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
        const res = await api.put(`/admin/vouchers/${editingId}`, form);
        setMsg(res.data.message);
      } else {
        const res = await api.post('/admin/vouchers', form);
        setMsg(res.data.message);
      }
      setEditingId(null);
      setForm(EMPTY_FORM);
      fetchVouchers();
    } catch (e2) {
      setErr(e2.response?.data?.message || 'Không thể lưu Voucher!');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (item) => {
    try {
      await api.put(`/admin/vouchers/${item.id}`, { is_active: !item.is_active });
      fetchVouchers();
    } catch (e) {
      setErr(e.response?.data?.message || 'Lỗi cập nhật trạng thái.');
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Xác nhận xóa Voucher [${item.name}] khỏi cửa hàng?`)) return;
    try {
      const res = await api.delete(`/admin/vouchers/${item.id}`);
      setMsg(res.data.message);
      if (editingId === item.id) handleCancel();
      fetchVouchers();
    } catch (e) {
      setErr(e.response?.data?.message || 'Lỗi xóa Voucher.');
    }
  };

  const typeInfo = VOUCHER_TYPES.find((t) => t.value === form.voucher_type) || VOUCHER_TYPES[0];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Form */}
      <div className="lg:col-span-5 bg-[#131B2E] border border-slate-700/80 rounded-2xl p-5 shadow-xl space-y-4 h-fit">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-extrabold text-white flex items-center gap-2">
            <Ticket className="w-4 h-4 text-emerald-400" />
            {editingId ? 'Chỉnh Sửa Voucher' : 'Thêm Voucher / Lệnh Bài Mới'}
          </h3>
          {editingId && (
            <button onClick={handleCancel} className="text-xs text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer">
              <X className="w-3.5 h-3.5" /> Hủy sửa
            </button>
          )}
        </div>

        {msg && <div className="p-2.5 bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-xs rounded-xl">{msg}</div>}
        {err && <div className="p-2.5 bg-rose-500/20 border border-rose-500/30 text-rose-300 text-xs rounded-xl">{err}</div>}

        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid grid-cols-5 gap-2">
            <div className="col-span-2">
              <label className="text-[11px] font-bold text-slate-300 block mb-1">Tiền tố mã *</label>
              <input
                type="text"
                required
                value={form.code_prefix}
                onChange={(e) => setForm({ ...form, code_prefix: e.target.value.toUpperCase() })}
                className="input-field text-xs font-mono py-2 uppercase"
                placeholder="MANGA20K"
              />
            </div>
            <div className="col-span-3">
              <label className="text-[11px] font-bold text-slate-300 block mb-1">Tên Voucher *</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="input-field text-xs py-2"
                placeholder="VD: Voucher Giảm 20.000đ"
              />
            </div>
          </div>

          <div>
            <label className="text-[11px] font-bold text-slate-300 block mb-1">Loại ưu đãi</label>
            <select
              value={form.voucher_type}
              onChange={(e) => setForm({ ...form, voucher_type: e.target.value })}
              className="input-field text-xs py-2"
            >
              {VOUCHER_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-bold text-slate-300 block mb-1">
                Giá trị ({typeInfo.unit}) *
              </label>
              <input
                type="number"
                min={1}
                required
                value={form.discount_value}
                onChange={(e) => setForm({ ...form, discount_value: Number(e.target.value) })}
                className="input-field text-xs py-2"
              />
            </div>
            <div>
              <label className="text-[11px] font-bold text-slate-300 block mb-1">Giá đổi (Linh Thạch)</label>
              <input
                type="number"
                min={0}
                required
                value={form.price_stones}
                onChange={(e) => setForm({ ...form, price_stones: Number(e.target.value) })}
                className="input-field text-xs py-2"
              />
            </div>
          </div>

          {form.voucher_type !== 'extend_borrow' && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-bold text-slate-300 block mb-1">Đơn tối thiểu (VNĐ)</label>
                <input
                  type="number"
                  min={0}
                  value={form.min_order_amount}
                  onChange={(e) => setForm({ ...form, min_order_amount: Number(e.target.value) })}
                  className="input-field text-xs py-2"
                />
              </div>
              {form.voucher_type === 'discount_percent' && (
                <div>
                  <label className="text-[11px] font-bold text-slate-300 block mb-1">Giảm tối đa (VNĐ)</label>
                  <input
                    type="number"
                    min={0}
                    value={form.max_discount}
                    onChange={(e) => setForm({ ...form, max_discount: Number(e.target.value) })}
                    className="input-field text-xs py-2"
                  />
                </div>
              )}
            </div>
          )}

          <div>
            <label className="text-[11px] font-bold text-slate-300 block mb-1">Mô tả chi tiết</label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="input-field text-xs py-2"
              placeholder="Điều kiện áp dụng hoặc quyền lợi nổi bật..."
            />
          </div>

          <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={form.is_active}
              onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
              className="accent-emerald-500"
            />
            Đang mở đổi trên Tiệm Linh Thạch
          </label>

          <button
            type="submit"
            disabled={saving}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-extrabold text-xs flex items-center justify-center gap-1.5 shadow cursor-pointer disabled:opacity-60">
            <Plus className="w-4 h-4" />
            {saving ? 'Đang lưu...' : editingId ? 'Lưu Cập Nhật Voucher' : 'Phát Hành Voucher Mới'}
          </button>
        </form>
      </div>

      {/* List */}
      <div className="lg:col-span-7 bg-[#131B2E] border border-slate-700/80 rounded-2xl p-5 shadow-xl space-y-4">
        <h3 className="text-base font-extrabold text-white flex items-center gap-2">
          <Ticket className="w-4 h-4 text-emerald-400" />
          Kho Voucher & Lệnh Bài ({vouchers.length})
        </h3>

        {loading ? (
          <div className="text-center py-10 text-slate-400 text-xs">Đang tải danh sách Voucher...</div>
        ) : vouchers.length === 0 ? (
          <div className="text-center py-10 text-slate-400 text-xs">Chưa có Voucher nào.</div>
        ) : (
          <div className="space-y-2.5 max-h-[580px] overflow-y-auto pr-1">
            {vouchers.map((v) => {
              const badgeText =
                v.voucher_type === 'discount_fixed'
                  ? `Giảm ${Number(v.discount_value).toLocaleString('vi-VN')}đ`
                  : v.voucher_type === 'discount_percent'
                  ? `Giảm ${v.discount_value}%${v.max_discount ? ` (Tối đa ${Number(v.max_discount).toLocaleString('vi-VN')}đ)` : ''}`
                  : `Gia hạn +${v.discount_value} ngày`;

              return (
                <div
                  key={v.id}
                  className={`p-3.5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition ${
                    v.is_active
                      ? 'bg-slate-900/75 border-slate-700/80'
                      : 'bg-slate-950/60 border-slate-800 opacity-60'
                  }`}
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-[11px] font-black px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                        {v.code_prefix}
                      </span>
                      <span className="text-sm font-bold text-white">{v.name}</span>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap text-[11px]">
                      <span className="text-amber-300 font-bold">{badgeText}</span>
                      {v.min_order_amount > 0 && v.voucher_type !== 'extend_borrow' && (
                        <span className="text-slate-400">
                          · Đơn tối thiểu {Number(v.min_order_amount).toLocaleString('vi-VN')}đ
                        </span>
                      )}
                      <span className="text-cyan-300 font-extrabold flex items-center gap-0.5">
                        · <Diamond className="w-3 h-3" /> {Number(v.price_stones).toLocaleString('vi-VN')}
                      </span>
                    </div>
                    {v.description && <p className="text-[11px] text-slate-400">{v.description}</p>}
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => handleToggleActive(v)}
                      className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
                    >
                      {v.is_active ? <Eye className="w-3.5 h-3.5 text-emerald-400" /> : <EyeSlash className="w-3.5 h-3.5 text-slate-500" />}
                    </button>
                    <button
                      onClick={() => handleEdit(v)}
                      className="p-2 rounded-lg bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 cursor-pointer"
                    >
                      <PencilSimple className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(v)}
                      className="p-2 rounded-lg bg-rose-600/20 hover:bg-rose-600/30 text-rose-300 cursor-pointer"
                    >
                      <Trash className="w-3.5 h-3.5" />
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

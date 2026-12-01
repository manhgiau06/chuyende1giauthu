'use client';
import React, { useState } from 'react';
import {
  X, Lock, Mail, User, Phone, MapPin, UserCheck, BookOpen, Shield,
  ArrowRight, KeyRound, ShieldCheck, ArrowLeft, CheckCircle2
} from 'lucide-react';
import api from '../api';

export default function AuthModal({ isOpen, onClose, onLoginSuccess }) {
  const [mode, setMode] = useState('login'); // 'login' | 'register' | 'forgot'
  const [formData, setFormData] = useState({
    name: '',
    email: 'docgia1@gmail.com',
    password: 'password',
    phone: '',
    address: '',
  });

  // Forgot password OTP state
  const [forgotStep, setForgotStep] = useState(1);
  const [otpEmail, setOtpEmail] = useState('docgia1@gmail.com');
  const [otpCode, setOtpCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [demoOtpHint, setDemoOtpHint] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  if (!isOpen) return null;

  const isLogin = mode === 'login';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccessMsg('');

    try {
      const endpoint = isLogin ? '/auth/login' : '/auth/register';
      const res = await api.post(endpoint, formData);
      localStorage.setItem('token', res.data.access_token);
      onLoginSuccess(res.data.user);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Có lỗi xảy ra, vui lòng thử lại!');
    } finally {
      setLoading(false);
    }
  };

  const handleRequestOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccessMsg('');
    setDemoOtpHint('');

    try {
      const res = await api.post('/auth/forgot-password', { email: otpEmail });
      setSuccessMsg(res.data.message);
      if (res.data.demo_otp) setDemoOtpHint(res.data.demo_otp);
      setForgotStep(2);
    } catch (err) {
      setError(err.response?.data?.message || 'Không thể gửi mã OTP!');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    if (newPassword.length < 6) {
      setError('Mật khẩu mới phải có tối thiểu 6 ký tự.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setError('Xác nhận mật khẩu mới không khớp!');
      return;
    }
    setLoading(true);
    try {
      const res = await api.post('/auth/reset-password', {
        email: otpEmail,
        otp_code: otpCode,
        new_password: newPassword,
        confirm_password: confirmNewPassword,
      });
      setFormData((prev) => ({ ...prev, email: otpEmail, password: '' }));
      setMode('login');
      setForgotStep(1);
      setOtpCode('');
      setNewPassword('');
      setConfirmNewPassword('');
      setDemoOtpHint('');
      setSuccessMsg(res.data.message || 'Đặt lại mật khẩu thành công!');
    } catch (err) {
      setError(err.response?.data?.message || 'Mã OTP không đúng hoặc đã hết hạn!');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = (email) => {
    setFormData({ ...formData, email, password: 'password' });
    setError('');
    setSuccessMsg('');
  };

  return (
    <div className="modal-overlay">
      <div className="glass-panel w-full max-w-md bg-[#131B2E] rounded-[28px] border border-slate-700/80 shadow-2xl overflow-hidden relative p-0 animate-in fade-in zoom-in-95 duration-200 max-h-[92vh] overflow-y-auto">
        {/* Top Fantasy Header Banner */}
        <div className="relative h-28 overflow-hidden bg-slate-900 flex items-center justify-center">
          <img
            src="/login-bg.jpg"
            alt="Fantasy Header"
            className="w-full h-full object-cover animate-pan-zoom scale-110 filter contrast-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#131B2E] via-slate-950/60 to-transparent" />

          <button
            onClick={onClose}
            className="absolute top-3 right-3 text-white/80 hover:text-white bg-black/40 hover:bg-black/60 p-2 rounded-full backdrop-blur-md transition-all cursor-pointer z-20"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 z-10">
            <div className="w-13 h-13 rounded-2xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-cyan-500 p-0.5 shadow-xl shadow-blue-500/30 animate-neon-glow flex items-center justify-center">
              <div className="w-full h-full bg-slate-900/80 rounded-[14px] flex items-center justify-center">
                <svg className="w-7 h-7 text-white drop-shadow-md" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z" fill="white" fillOpacity="0.25" />
                  <path d="M6 2v20" />
                  <path d="M10 7h6" strokeWidth="2" />
                  <path d="M10 11h6" strokeWidth="2" />
                  <path d="M10 15h4" strokeWidth="2" />
                  <circle cx="17.5" cy="4" r="1.8" fill="#38bdf8" stroke="none" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Body */}
        <div className="pt-9 p-6 sm:p-7 space-y-4">
          <div className="text-center">
            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-slate-100">
              {mode === 'forgot'
                ? 'KHÔI PHỤC MẬT KHẨU (OTP)'
                : isLogin
                ? 'ĐĂNG NHẬP THƯ VIỆN'
                : 'ĐĂNG KÝ ĐỘC GIẢ'}
            </h2>
            <p className="text-xs text-slate-400 mt-1 font-medium">
              {mode === 'forgot'
                ? 'Nhận mã OTP 6 chữ số để đặt lại mật khẩu mới'
                : isLogin
                ? 'Chào mừng bạn quay trở lại với thư viện số 4.0'
                : 'Tạo tài khoản để mượn & mua sách giao tận nơi'}
            </p>
          </div>

          {successMsg && (
            <div className="p-3 bg-emerald-950/70 border border-emerald-700 text-emerald-200 text-xs font-semibold rounded-xl text-center flex items-center justify-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {error && (
            <div className="p-3 bg-rose-950/60 border border-rose-800 text-rose-300 text-xs font-semibold rounded-xl text-center shadow-xs">
              {error}
            </div>
          )}

          {mode === 'forgot' ? (
            <div className="space-y-3">
              {forgotStep === 1 ? (
                <form onSubmit={handleRequestOtp} className="space-y-3">
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-300 block">Email tài khoản</label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="email"
                        required
                        placeholder="docgia1@gmail.com"
                        value={otpEmail}
                        onChange={(e) => setOtpEmail(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm bg-[#161F30] border border-slate-700 focus:border-blue-500 rounded-xl outline-none text-slate-100"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-2.5 px-4 bg-gradient-to-r from-amber-500 to-orange-600 text-white font-bold text-xs sm:text-sm rounded-xl shadow flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    {loading ? 'Đang gửi mã OTP...' : 'Gửi Mã OTP 6 Số'}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleResetPassword} className="space-y-3">
                  {demoOtpHint && (
                    <div className="p-2.5 bg-amber-500/15 border border-amber-500/40 rounded-xl text-xs text-amber-200 flex items-center justify-between gap-2">
                      <div>
                        <div className="font-bold text-amber-300">🔑 OTP Demo:</div>
                        <div className="text-base font-mono font-black tracking-[6px] text-white">{demoOtpHint}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setOtpCode(demoOtpHint)}
                        className="px-2.5 py-1 bg-amber-500 text-slate-950 font-extrabold rounded-lg text-[11px] cursor-pointer"
                      >
                        Điền nhanh
                      </button>
                    </div>
                  )}

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-300 block">Mã OTP 6 chữ số</label>
                    <input
                      type="text"
                      required
                      maxLength={6}
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                      placeholder="123456"
                      className="w-full px-4 py-2 text-center text-base font-mono font-black tracking-[8px] bg-[#161F30] border border-slate-700 focus:border-cyan-400 rounded-xl outline-none text-cyan-300"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-300 block">Mật khẩu mới</label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Tối thiểu 6 ký tự"
                      className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-[#161F30] border border-slate-700 focus:border-blue-500 rounded-xl outline-none text-slate-100"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-300 block">Xác nhận mật khẩu mới</label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={confirmNewPassword}
                      onChange={(e) => setConfirmNewPassword(e.target.value)}
                      placeholder="Nhập lại mật khẩu mới"
                      className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-[#161F30] border border-slate-700 focus:border-blue-500 rounded-xl outline-none text-slate-100"
                    />
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => { setForgotStep(1); setError(''); }}
                      className="px-3 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-bold cursor-pointer"
                    >
                      Gửi lại
                    </button>
                    <button
                      type="submit"
                      disabled={loading}
                      className="flex-1 py-2.5 px-4 bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-bold text-xs sm:text-sm rounded-xl cursor-pointer disabled:opacity-60"
                    >
                      {loading ? 'Đang xử lý...' : 'Đặt Lại Mật Khẩu'}
                    </button>
                  </div>
                </form>
              )}

              <div className="text-center pt-1">
                <button
                  type="button"
                  onClick={() => { setMode('login'); setForgotStep(1); setError(''); setSuccessMsg(''); }}
                  className="text-xs text-slate-400 hover:text-white font-bold inline-flex items-center gap-1 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Quay lại Đăng nhập
                </button>
              </div>
            </div>
          ) : (
            <>
              <form onSubmit={handleSubmit} className="space-y-3">
                {!isLogin && (
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-300 block">Họ và tên</label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        required
                        placeholder="Nguyễn Văn A"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm bg-[#161F30] border border-slate-700 focus:bg-[#1E293B] focus:border-blue-500 focus:ring-4 focus:ring-blue-500/15 rounded-xl outline-none font-medium text-slate-100 placeholder-slate-400 transition-all"
                      />
                    </div>
                  </div>
                )}

                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-300 block">Email đăng nhập</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="email"
                      required
                      placeholder="name@example.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm bg-[#161F30] border border-slate-700 focus:bg-[#1E293B] focus:border-blue-500 focus:ring-4 focus:ring-blue-500/15 rounded-xl outline-none font-medium text-slate-100 placeholder-slate-400 transition-all"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-bold text-slate-300 block">Mật khẩu</label>
                    {isLogin && (
                      <button
                        type="button"
                        onClick={() => {
                          setOtpEmail(formData.email || '');
                          setMode('forgot');
                          setForgotStep(1);
                          setError('');
                          setSuccessMsg('');
                        }}
                        className="text-[11px] font-bold text-amber-400 hover:text-amber-300 hover:underline cursor-pointer"
                      >
                        Quên mật khẩu?
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="password"
                      required
                      placeholder="••••••••"
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm bg-[#161F30] border border-slate-700 focus:bg-[#1E293B] focus:border-blue-500 focus:ring-4 focus:ring-blue-500/15 rounded-xl outline-none font-medium text-slate-100 placeholder-slate-400 transition-all"
                    />
                  </div>
                </div>

                {!isLogin && (
                  <>
                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-slate-300 block">Số điện thoại</label>
                      <div className="relative">
                        <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="text"
                          placeholder="0901234567"
                          value={formData.phone}
                          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                          className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm bg-[#161F30] border border-slate-700 focus:bg-[#1E293B] focus:border-blue-500 focus:ring-4 focus:ring-blue-500/15 rounded-xl outline-none font-medium text-slate-100 placeholder-slate-400 transition-all"
                        />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-slate-300 block">Địa chỉ nhận sách</label>
                      <div className="relative">
                        <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="text"
                          placeholder="Địa chỉ giao hàng tận nơi"
                          value={formData.address}
                          onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                          className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm bg-[#161F30] border border-slate-700 focus:bg-[#1E293B] focus:border-blue-500 focus:ring-4 focus:ring-blue-500/15 rounded-xl outline-none font-medium text-slate-100 placeholder-slate-400 transition-all"
                        />
                      </div>
                    </div>
                  </>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full relative overflow-hidden group py-3 px-4 bg-gradient-to-r from-blue-600 via-indigo-600 to-sky-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-xs sm:text-sm rounded-xl shadow-lg shadow-blue-500/25 hover:scale-[1.01] active:scale-95 transition-all mt-3 cursor-pointer"
                >
                  <div className="absolute inset-0 w-1/2 h-full bg-gradient-to-r from-transparent via-white/35 to-transparent animate-shimmer-sweep pointer-events-none" />
                  <span className="relative z-10 flex items-center justify-center gap-1.5">
                    {loading ? 'Đang xử lý...' : isLogin ? (
                      <>Đăng Nhập <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" /></>
                    ) : (
                      <>Tạo Tài Khoản <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" /></>
                    )}
                  </span>
                </button>
              </form>

              {isLogin && (
                <div className="pt-3 border-t border-slate-800 text-center space-y-1.5">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Đăng nhập nhanh (1-Click Demo)</p>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => handleQuickLogin('docgia1@gmail.com')}
                      className={`py-1.5 px-2 text-xs font-bold rounded-lg border transition-all flex items-center justify-center gap-1 cursor-pointer ${
                        formData.email === 'docgia1@gmail.com'
                          ? 'bg-blue-600 text-white border-blue-600 shadow-sm scale-[1.02]'
                          : 'bg-[#161F30] text-slate-200 border-slate-700 hover:bg-[#1E293B] hover:text-white'
                      }`}
                    >
                      <UserCheck className="w-3.5 h-3.5" /> Độc giả
                    </button>
                    <button
                      type="button"
                      onClick={() => handleQuickLogin('thuthu@thuvien.vn')}
                      className={`py-1.5 px-2 text-xs font-bold rounded-lg border transition-all flex items-center justify-center gap-1 cursor-pointer ${
                        formData.email === 'thuthu@thuvien.vn'
                          ? 'bg-sky-600 text-white border-sky-600 shadow-sm scale-[1.02]'
                          : 'bg-[#161F30] text-slate-200 border-slate-700 hover:bg-[#1E293B] hover:text-white'
                      }`}
                    >
                      <BookOpen className="w-3.5 h-3.5" /> Thủ thư
                    </button>
                    <button
                      type="button"
                      onClick={() => handleQuickLogin('admin@thuvien.vn')}
                      className={`py-1.5 px-2 text-xs font-bold rounded-lg border transition-all flex items-center justify-center gap-1 cursor-pointer ${
                        formData.email === 'admin@thuvien.vn'
                          ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm scale-[1.02]'
                          : 'bg-[#161F30] text-slate-200 border-slate-700 hover:bg-[#1E293B] hover:text-white'
                      }`}
                    >
                      <Shield className="w-3.5 h-3.5" /> Quản trị
                    </button>
                  </div>
                </div>
              )}

              <div className="text-center pt-0.5">
                <button
                  onClick={() => { setMode(isLogin ? 'register' : 'login'); setError(''); setSuccessMsg(''); }}
                  className="text-xs text-blue-400 hover:text-blue-300 font-bold hover:underline cursor-pointer"
                >
                  {isLogin ? 'Chưa có tài khoản? Đăng ký Độc giả ngay' : 'Đã có tài khoản? Đăng nhập'}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

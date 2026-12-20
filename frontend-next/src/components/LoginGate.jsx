'use client';
import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import {
  Lock, Mail, User, Phone, MapPin, ArrowRight, Sparkles, X,
  BookOpen, Shield, CheckCircle2, UserCheck, KeyRound, ArrowLeft, ShieldCheck, Sun, Moon
} from 'lucide-react';
import api from '../api';

export default function LoginGate({
  onLoginSuccess,
  theme = 'dark',
  onToggleTheme,
  isModal = false,
  onClose,
  promptMessage = '',
}) {
  const [mode, setMode] = useState('login'); // 'login' | 'register' | 'forgot'
  const [googleClientId, setGoogleClientId] = useState('');
  const [googleLoading, setGoogleLoading] = useState(false);
  const googleBtnRef = useRef(null);
  const [formData, setFormData] = useState({
    name: '',
    email: 'docgia1@gmail.com',
    password: 'password',
    phone: '',
    address: '',
  });

  // Forgot password OTP state
  const [forgotStep, setForgotStep] = useState(1); // 1: enter email, 2: verify OTP & set new pwd
  const [otpEmail, setOtpEmail] = useState('docgia1@gmail.com');
  const [otpCode, setOtpCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [demoOtpHint, setDemoOtpHint] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const isLogin = mode === 'login';

  // Close login modal on Escape key
  useEffect(() => {
    if (!isModal || !onClose) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isModal, onClose]);

  // Generate random magical glowing particles
  const particles = useMemo(() => {
    return Array.from({ length: 24 }).map((_, i) => ({
      id: i,
      left: `${(i * 4.2 + (i % 3) * 2.5) % 96 + 2}%`,
      size: `${Math.floor((i % 4) * 2 + 3)}px`,
      duration: `${7 + (i % 5) * 1.8}s`,
      delay: `-${((i * 1.7) % 9).toFixed(1)}s`,
      bg: i % 3 === 0
        ? 'bg-amber-300 shadow-[0_0_12px_#fcd34d]'
        : i % 3 === 1
          ? 'bg-cyan-300 shadow-[0_0_12px_#67e8f9]'
          : 'bg-emerald-300 shadow-[0_0_12px_#6ee7b7]',
    }));
  }, []);

  const handleGoogleCredential = useCallback(async (response) => {
    const credential = response?.credential;
    if (!credential) {
      setError('Không nhận được mã xác thực từ Google. Vui lòng thử lại.');
      return;
    }
    setGoogleLoading(true);
    setError('');
    setSuccessMsg('');
    try {
      const res = await api.post('/auth/google', { credential });
      localStorage.setItem('token', res.data.access_token);
      onLoginSuccess(res.data.user);
    } catch (err) {
      setError(err.response?.data?.message || 'Đăng nhập bằng Google thất bại. Vui lòng thử lại!');
    } finally {
      setGoogleLoading(false);
    }
  }, [onLoginSuccess]);

  // Fetch GOOGLE_CLIENT_ID from backend runtime config
  useEffect(() => {
    let active = true;
    api
      .get('/auth/google/config')
      .then((res) => {
        if (active && res.data?.enabled && res.data?.client_id) {
          setGoogleClientId(res.data.client_id);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  // Load Google Identity Services SDK & render official button
  useEffect(() => {
    if (!googleClientId || mode === 'forgot') return;
    let cancelled = false;

    const renderGoogleBtn = () => {
      if (cancelled || !googleBtnRef.current || !window.google?.accounts?.id) return;
      try {
        window.google.accounts.id.initialize({
          client_id: googleClientId,
          callback: handleGoogleCredential,
          auto_select: false,
          cancel_on_tap_outside: true,
        });
        googleBtnRef.current.innerHTML = '';
        const boxWidth = Math.min(368, Math.max(240, googleBtnRef.current.parentElement?.offsetWidth || 340));
        window.google.accounts.id.renderButton(googleBtnRef.current, {
          type: 'standard',
          theme: theme === 'dark' ? 'filled_black' : 'outline',
          size: 'large',
          text: 'continue_with',
          shape: 'pill',
          locale: 'vi',
          width: boxWidth,
        });
      } catch (e) {
        console.warn('Google GIS render error:', e);
      }
    };

    if (window.google?.accounts?.id) {
      renderGoogleBtn();
      return () => {
        cancelled = true;
      };
    }

    const existing = document.getElementById('google-gsi-client-script');
    if (existing) {
      existing.addEventListener('load', renderGoogleBtn);
      return () => {
        cancelled = true;
        existing.removeEventListener('load', renderGoogleBtn);
      };
    }

    const script = document.createElement('script');
    script.id = 'google-gsi-client-script';
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = renderGoogleBtn;
    document.head.appendChild(script);

    return () => {
      cancelled = true;
    };
  }, [googleClientId, mode, theme, handleGoogleCredential]);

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
    } catch (err) {
      setError(err.response?.data?.message || 'Email hoặc mật khẩu không chính xác!');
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
      if (res.data.demo_otp) {
        setDemoOtpHint(res.data.demo_otp);
      }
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
      setError('Mật khẩu mới phải có ít nhất 6 ký tự.');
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
      setSuccessMsg(res.data.message || 'Đặt lại mật khẩu thành công! Vui lòng đăng nhập.');
    } catch (err) {
      setError(err.response?.data?.message || 'Mã OTP không đúng hoặc đã hết hạn!');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickSelect = (email) => {
    setFormData({ ...formData, email, password: 'password' });
    setError('');
    setSuccessMsg('');
  };

  return (
    <div
      data-testid={isModal ? 'login-modal-overlay' : 'login-gate-screen'}
      onClick={isModal && onClose ? (e) => { if (e.target === e.currentTarget) onClose(); } : undefined}
      className={
        isModal
          ? 'fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto select-none animate-in fade-in duration-200'
          : 'min-h-screen w-full flex items-center justify-center p-4 relative overflow-hidden select-none'
      }
    >
      {/* Floating Light / Dark Theme Switcher on Fullscreen Login Screen */}
      {!isModal && onToggleTheme && (
        <button
          type="button"
          onClick={onToggleTheme}
          className="fixed top-4 right-4 z-30 h-10 px-3.5 rounded-2xl bg-[#131B2E]/90 hover:bg-[#1E293B] border border-slate-700/80 backdrop-blur-xl shadow-lg flex items-center gap-2 text-xs font-bold text-slate-200 transition-all cursor-pointer active:scale-95"
          title={theme === 'dark' ? 'Chuyển sang giao diện Sáng' : 'Chuyển sang giao diện Tối'}
          aria-label="Chuyển đổi giao diện Sáng Tối"
        >
          {theme === 'dark' ? (
            <>
              <Sun className="w-4 h-4 text-amber-400" />
              <span className="hidden sm:inline">Giao diện Sáng</span>
            </>
          ) : (
            <>
              <Moon className="w-4 h-4 text-indigo-500" />
              <span className="hidden sm:inline">Giao diện Tối</span>
            </>
          )}
        </button>
      )}

      {/* ANIMATED BACKGROUND IMAGE & PARTICLES (Fullscreen mode only) */}
      {!isModal && (
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
          <img
            src="/login-bg.jpg"
            alt="Thư Viện Fantasy Background"
            className="w-full h-full object-cover animate-pan-zoom scale-105 filter contrast-105 saturate-105"
          />
          <div
            className={`absolute inset-0 transition-colors duration-300 ${
              theme === 'light'
                ? 'bg-gradient-to-t from-violet-950/25 via-transparent to-indigo-950/10'
                : 'bg-gradient-to-t from-slate-950/70 via-slate-900/35 to-sky-950/30 backdrop-blur-[1.5px]'
            }`}
          />
          {theme === 'dark' && (
            <div className="absolute inset-0 bg-radial from-transparent via-slate-950/20 to-slate-950/60" />
          )}

          {particles.map((p) => (
            <span
              key={p.id}
              className={`magic-particle-screen ${p.bg}`}
              style={{
                left: p.left,
                width: p.size,
                height: p.size,
                animationDuration: p.duration,
                animationDelay: p.delay,
              }}
            />
          ))}
        </div>
      )}

      {/* FLOATING GLASSMORPHISM LOGIN CARD */}
      <div
        className={`relative z-10 w-full max-w-md bg-[#131B2E]/95 backdrop-blur-2xl p-6 sm:p-8 rounded-[32px] border border-slate-700/80 shadow-[0_25px_70px_-15px_rgba(0,0,0,0.8)] transition-all duration-300 ${
          isModal ? 'my-auto max-h-[92dvh] overflow-y-auto' : 'sm:p-9 animate-float-gentle'
        }`}
      >
        {/* Modal Close Button */}
        {isModal && onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng bảng đăng nhập"
            title="Đóng bảng đăng nhập (Esc)"
            className="absolute top-4 right-4 z-20 w-8 h-8 rounded-full bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}

        {/* Top Floating Glow Pill */}
        {!isModal && (
          <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500 text-white text-[10px] font-black uppercase tracking-widest rounded-full shadow-lg shadow-blue-500/30 flex items-center gap-1.5 border border-blue-400/30">
            <Sparkles className="w-3 h-3 text-amber-300 animate-spin" style={{ animationDuration: '6s' }} />
            <span>Hệ Thống Thư Viện Số</span>
          </div>
        )}

        {/* Brand Modern SVG Logo & Header */}
        <div className="text-center space-y-2.5 pt-1">
          <div data-keep-dark="true" className="inline-flex relative items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-cyan-500 p-0.5 shadow-xl shadow-blue-500/30 animate-neon-glow mb-1">
            <div className="w-full h-full bg-slate-900/85 rounded-[14px] flex items-center justify-center">
              <svg className="w-8 h-8 text-white drop-shadow-md" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z" fill="white" fillOpacity="0.25" />
                <path d="M6 2v20" />
                <path d="M10 7h6" strokeWidth="2" />
                <path d="M10 11h6" strokeWidth="2" />
                <path d="M10 15h4" strokeWidth="2" />
                <circle cx="17.5" cy="4" r="1.8" fill="#38bdf8" stroke="none" />
              </svg>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-center gap-1.5">
              <span className="text-2xl sm:text-3xl font-black tracking-tight text-white">THƯ VIỆN</span>
              <span className="px-1.5 py-0.5 text-[10px] font-black uppercase tracking-wider bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-md shadow-xs">
                ONLINE 4.0
              </span>
            </div>
            <p className="text-xs text-slate-300 font-medium mt-1">
              {mode === 'forgot'
                ? 'Khôi phục mật khẩu nhanh qua mã xác thực OTP 6 số'
                : isLogin
                ? 'Đăng nhập để mượn, mua sách & quản lý trực tuyến'
                : 'Đăng ký tài khoản độc giả để sử dụng thư viện'}
            </p>
          </div>
        </div>

        {/* Context Prompt Banner when triggered by a protected action */}
        {isModal && promptMessage && (
          <div className="mt-3 p-2.5 bg-amber-500/15 border border-amber-500/40 text-amber-200 text-xs font-bold rounded-2xl text-center flex items-center justify-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>{promptMessage}</span>
          </div>
        )}

        {/* Alerts */}
        {successMsg && (
          <div className="mt-3 p-3 bg-emerald-950/70 border border-emerald-700 text-emerald-200 text-xs font-semibold rounded-2xl text-center flex items-center justify-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {error && (
          <div className="mt-3 p-3 bg-rose-950/60 border border-rose-800 text-rose-300 text-xs font-semibold rounded-2xl text-center shadow-xs">
            {error}
          </div>
        )}

        {/* FORGOT PASSWORD OTP FLOW */}
        {mode === 'forgot' ? (
          <div className="mt-4 space-y-3.5">
            {forgotStep === 1 ? (
              <form onSubmit={handleRequestOtp} className="space-y-3.5">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-300 block">Email tài khoản cần khôi phục</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="email"
                      required
                      placeholder="docgia1@gmail.com"
                      value={otpEmail}
                      onChange={(e) => setOtpEmail(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm bg-[#161F30] border border-slate-700 focus:bg-[#1E293B] focus:border-blue-500 focus:ring-4 focus:ring-blue-500/15 transition-all rounded-2xl outline-none font-medium text-slate-100 placeholder-slate-400"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 px-4 bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white text-xs sm:text-sm font-bold rounded-2xl shadow-lg shadow-amber-500/25 flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4" />
                  {loading ? 'Đang gửi mã OTP...' : 'Gửi Mã Xác Thực OTP (6 Số)'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleResetPassword} className="space-y-3">
                {demoOtpHint && (
                  <div className="p-3 bg-amber-500/15 border border-amber-500/40 rounded-2xl text-xs text-amber-200 flex items-center justify-between gap-2">
                    <div>
                      <div className="font-bold text-amber-300">🔑 Mã OTP Demo (Chưa gắn Gmail SMTP):</div>
                      <div className="text-lg font-mono font-black tracking-[6px] text-white mt-0.5">{demoOtpHint}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setOtpCode(demoOtpHint)}
                      className="px-2.5 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold rounded-xl text-[11px] shrink-0 cursor-pointer"
                    >
                      Điền nhanh
                    </button>
                  </div>
                )}

                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-300 block">Mã OTP 6 chữ số (gửi tới {otpEmail})</label>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    placeholder="Nhập 6 chữ số OTP"
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                    className="w-full px-4 py-2.5 text-center text-base font-mono font-black tracking-[8px] bg-[#161F30] border border-slate-700 focus:border-cyan-400 rounded-2xl outline-none text-cyan-300"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-300 block">Mật khẩu mới</label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="password"
                      required
                      minLength={6}
                      placeholder="Tối thiểu 6 ký tự"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm bg-[#161F30] border border-slate-700 focus:border-blue-500 rounded-2xl outline-none text-slate-100"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-300 block">Xác nhận mật khẩu mới</label>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="password"
                      required
                      minLength={6}
                      placeholder="Nhập lại mật khẩu mới"
                      value={confirmNewPassword}
                      onChange={(e) => setConfirmNewPassword(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm bg-[#161F30] border border-slate-700 focus:border-blue-500 rounded-2xl outline-none text-slate-100"
                    />
                  </div>
                </div>

                <div className="flex gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => { setForgotStep(1); setError(''); }}
                    className="px-3.5 py-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold cursor-pointer"
                  >
                    Gửi lại mã
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 py-2.5 px-4 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs sm:text-sm font-bold rounded-2xl shadow-lg cursor-pointer disabled:opacity-60"
                  >
                    {loading ? 'Đang đặt lại...' : 'Xác Nhận Đổi Mật Khẩu'}
                  </button>
                </div>
              </form>
            )}

            <div className="text-center pt-2">
              <button
                type="button"
                onClick={() => { setMode('login'); setForgotStep(1); setError(''); setSuccessMsg(''); }}
                className="text-xs font-bold text-slate-400 hover:text-white inline-flex items-center gap-1 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Quay lại màn hình Đăng nhập
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Form Inputs */}
            <form onSubmit={handleSubmit} className="space-y-3.5 mt-3">
              {!isLogin && (
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-300 block">Họ và tên độc giả</label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      required
                      placeholder="Nguyễn Văn A"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm bg-[#161F30] border border-slate-700 focus:bg-[#1E293B] focus:border-blue-500 focus:ring-4 focus:ring-blue-500/15 transition-all rounded-2xl outline-none font-medium text-slate-100 shadow-xs placeholder-slate-400"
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
                    className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm bg-[#161F30] border border-slate-700 focus:bg-[#1E293B] focus:border-blue-500 focus:ring-4 focus:ring-blue-500/15 transition-all rounded-2xl outline-none font-medium text-slate-100 shadow-xs placeholder-slate-400"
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
                      Quên mật khẩu (OTP)?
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
                    className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm bg-[#161F30] border border-slate-700 focus:bg-[#1E293B] focus:border-blue-500 focus:ring-4 focus:ring-blue-500/15 transition-all rounded-2xl outline-none font-medium text-slate-100 shadow-xs placeholder-slate-400"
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
                        className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm bg-[#161F30] border border-slate-700 focus:bg-[#1E293B] focus:border-blue-500 focus:ring-4 focus:ring-blue-500/15 transition-all rounded-2xl outline-none font-medium text-slate-100 shadow-xs placeholder-slate-400"
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-300 block">Địa chỉ nhận sách</label>
                    <div className="relative">
                      <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        placeholder="Số nhà, đường, quận/huyện..."
                        value={formData.address}
                        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                        className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm bg-[#161F30] border border-slate-700 focus:bg-[#1E293B] focus:border-blue-500 focus:ring-4 focus:ring-blue-500/15 transition-all rounded-2xl outline-none font-medium text-slate-100 shadow-xs placeholder-slate-400"
                      />
                    </div>
                  </div>
                </>
              )}

              {/* Submit Button with Shimmer Sweep Effect */}
              <button
                type="submit"
                disabled={loading || googleLoading}
                className="w-full relative overflow-hidden group py-3 px-4 bg-gradient-to-r from-blue-600 via-indigo-600 to-sky-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs sm:text-sm font-bold rounded-2xl shadow-lg shadow-blue-500/30 hover:shadow-blue-500/50 hover:scale-[1.01] active:scale-[0.98] transition-all flex items-center justify-center gap-2 mt-3 disabled:opacity-70 cursor-pointer"
              >
                <div className="absolute inset-0 w-1/2 h-full bg-gradient-to-r from-transparent via-white/35 to-transparent animate-shimmer-sweep pointer-events-none" />
                <span className="relative z-10 flex items-center gap-2">
                  {loading ? (
                    'Đang xác thực...'
                  ) : isLogin ? (
                    <>Đăng Nhập Ngay <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" /></>
                  ) : (
                    <>Tạo Tài Khoản Mới <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" /></>
                  )}
                </span>
              </button>
            </form>

            {/* Google Identity Services Sign-In Button */}
            {googleClientId && (
              <div className="mt-4 space-y-2.5">
                <div className="flex items-center gap-3">
                  <div className="flex-1 h-px bg-slate-700/80" />
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 whitespace-nowrap">
                    Hoặc tiếp tục với Google
                  </span>
                  <div className="flex-1 h-px bg-slate-700/80" />
                </div>

                <div className="flex flex-col items-center justify-center min-h-[44px]" data-testid="google-signin-wrapper">
                  {googleLoading ? (
                    <div className="w-full py-2.5 px-4 rounded-full bg-[#161F30] border border-slate-700 text-xs font-bold text-slate-300 flex items-center justify-center gap-2">
                      <span className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                      <span>Đang xác thực tài khoản Google...</span>
                    </div>
                  ) : (
                    <div
                      ref={googleBtnRef}
                      style={{ colorScheme: 'light' }}
                      className="flex justify-center overflow-hidden rounded-full shadow-md"
                    />
                  )}
                </div>
              </div>
            )}

            {/* 1-Click Demo Accounts Selector */}
            {isLogin && (
              <div className="pt-4 mt-4 border-t border-slate-800 text-center space-y-2">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider flex items-center justify-center gap-1">
                  <KeyRound className="w-3 h-3 text-blue-400" />
                  <span>Đăng Nhập Nhanh (1-Click Demo)</span>
                </p>

                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => handleQuickSelect('docgia1@gmail.com')}
                    className={`py-2 px-2 text-xs font-bold rounded-xl border transition-all flex flex-col items-center gap-0.5 cursor-pointer ${
                      formData.email === 'docgia1@gmail.com'
                        ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-500/25 scale-[1.03]'
                        : 'bg-[#161F30] text-slate-200 border-slate-700 hover:bg-[#1E293B] hover:text-white'
                    }`}
                  >
                    <UserCheck className="w-3.5 h-3.5" />
                    <span className="text-[11px]">Độc Giả</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleQuickSelect('thuthu@thuvien.vn')}
                    className={`py-2 px-2 text-xs font-bold rounded-xl border transition-all flex flex-col items-center gap-0.5 cursor-pointer ${
                      formData.email === 'thuthu@thuvien.vn'
                        ? 'bg-sky-600 text-white border-sky-600 shadow-md shadow-sky-500/25 scale-[1.03]'
                        : 'bg-[#161F30] text-slate-200 border-slate-700 hover:bg-[#1E293B] hover:text-white'
                    }`}
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span className="text-[11px]">Thủ Thư</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleQuickSelect('admin@thuvien.vn')}
                    className={`py-2 px-2 text-xs font-bold rounded-xl border transition-all flex flex-col items-center gap-0.5 cursor-pointer ${
                      formData.email === 'admin@thuvien.vn'
                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-500/25 scale-[1.03]'
                        : 'bg-[#161F30] text-slate-200 border-slate-700 hover:bg-[#1E293B] hover:text-white'
                    }`}
                  >
                    <Shield className="w-3.5 h-3.5" />
                    <span className="text-[11px]">Quản Trị</span>
                  </button>
                </div>
              </div>
            )}

            {/* Toggle Login / Register */}
            <div className="text-center pt-3 space-y-2">
              <button
                type="button"
                onClick={() => { setMode(isLogin ? 'register' : 'login'); setError(''); setSuccessMsg(''); }}
                className="text-xs font-bold text-blue-400 hover:text-blue-300 transition-colors inline-flex items-center gap-1 cursor-pointer hover:underline"
              >
                {isLogin ? (
                  <>Chưa có tài khoản? <span>Đăng ký Độc giả mới</span></>
                ) : (
                  <>Đã có tài khoản? <span>Đăng nhập ngay</span></>
                )}
              </button>

              {isModal && onClose && (
                <div>
                  <button
                    type="button"
                    onClick={onClose}
                    className="text-[11px] font-semibold text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
                  >
                    ← Tiếp tục xem truyện không cần đăng nhập
                  </button>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

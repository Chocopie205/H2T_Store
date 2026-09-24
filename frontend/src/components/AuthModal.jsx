import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../services/authService.js';
import { showToast } from '../utils/toast.js';

const EYE_OPEN_ICON = (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z"
    />
    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
  </svg>
);

const EYE_SLASH_ICON = (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88"
    />
  </svg>
);

export default function AuthModal() {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [currentMode, setCurrentMode] = useState('login'); // 'login' | 'register' | 'forgot'
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [loading, setLoading] = useState(false);

  // Form states
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginRemember, setLoginRemember] = useState(false);

  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regTerms, setRegTerms] = useState(true);

  const [forgotEmail, setForgotEmail] = useState('');

  // Password strength calculation
  const getPasswordStrength = (val) => {
    if (!val) return { level: 0, text: 'Chưa nhập', colorClass: 'text-stone-500' };
    if (val.length < 6)
      return { level: 1, text: 'Yếu (Tối thiểu 6 ký tự)', colorClass: 'text-rose-600' };
    if (val.length < 10) return { level: 2, text: 'Khá an toàn', colorClass: 'text-amber-600' };
    return { level: 3, text: 'Mật khẩu mạnh', colorClass: 'text-emerald-600' };
  };

  const strength = getPasswordStrength(regPassword);

  useEffect(() => {
    window.openAuthModal = ({ mode = 'login' } = {}) => {
      setCurrentMode(mode);
      setIsPasswordVisible(false);
      setLoginEmail('');
      setLoginPassword('');
      setLoginRemember(false);
      setIsOpen(true);
      document.body.classList.add('overflow-hidden');
    };

    window.closeAuthModal = () => {
      setIsOpen(false);
      setLoginEmail('');
      setLoginPassword('');
      document.body.classList.remove('overflow-hidden');
    };

    if (!window.socialLogin) {
      window.socialLogin = function (provider) {
        showToast({
          title: `Kết nối ${provider}`,
          message: `Đang chuyển hướng tới cổng đăng nhập an toàn của ${provider}...`,
          type: 'info',
        });
      };
    }

    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        handleClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      delete window.openAuthModal;
      delete window.closeAuthModal;
    };
  }, [isOpen]);

  const handleClose = () => {
    setIsOpen(false);
    setLoginEmail('');
    setLoginPassword('');
    setLoginRemember(false);
    document.body.classList.remove('overflow-hidden');
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const user = await authService.login({
        email: loginEmail.trim(),
        password: loginPassword,
      });
      handleClose();

      if (user.role === 'admin') {
        showToast({
          title: 'Đăng nhập Quản Trị Viên thành công! 🛡️',
          message: 'Xin chào Quản Trị Viên! Đang mở Cổng Quản Trị Hệ Thống...',
          type: 'success',
        });
        setTimeout(() => {
          navigate('/admin');
        }, 800);
      } else {
        showToast({
          title: 'Đăng nhập thành công',
          message: `Xin chào ${user.name}, chúc bạn có trải nghiệm mua sắm tuyệt vời!`,
          type: 'success',
        });
      }
    } catch (err) {
      showToast({
        title: 'Đăng nhập thất bại',
        message: err.message || 'Sai thông tin tài khoản hoặc mật khẩu',
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    if (!regTerms) {
      showToast({
        title: 'Chưa đồng ý điều khoản',
        message: 'Vui lòng đồng ý với Điều khoản dịch vụ và Chính sách bảo mật.',
        type: 'warning',
      });
      return;
    }
    try {
      setLoading(true);
      const user = await authService.register({
        fullName: regName.trim(),
        email: regEmail.trim(),
        phone: regPhone.trim(),
        password: regPassword,
      });
      handleClose();
      showToast({
        title: 'Đăng ký thành công! 🎁',
        message: `Chào mừng ${user.name}! Bạn nhận được 1 Voucher THANHVIENMOI giảm 20% cho đơn đầu tiên.`,
        type: 'success',
      });
    } catch (err) {
      showToast({
        title: 'Đăng ký không thành công',
        message: err.message || 'Không thể tạo tài khoản',
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      await authService.forgotPassword(forgotEmail.trim());
      setCurrentMode('login');
      showToast({
        title: 'Đã gửi mã khôi phục',
        message: `Liên kết đặt lại mật khẩu đã được gửi tới ${forgotEmail}. Vui lòng kiểm tra hộp thư!`,
        type: 'info',
      });
    } catch (err) {
      showToast({
        title: 'Yêu cầu thất bại',
        message: err.message || 'Không tìm thấy tài khoản với email này',
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div id="auth-modal-root">
      <div
        className="auth-modal-backdrop fixed inset-0 z-[9999] bg-ink/65 backdrop-blur-sm flex items-center justify-center p-4 transition-opacity duration-300"
        onClick={(e) => {
          if (e.target === e.currentTarget) handleClose();
        }}
      >
        {/* Main Modal Card */}
        <div
          className="auth-modal-card relative z-10 w-full max-w-md bg-white rounded-3xl shadow-2xl border border-stone-200/80 p-6 sm:p-8 overflow-hidden transform transition-all duration-300 ease-out"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Top Close Button */}
          <button
            type="button"
            id="auth-close-btn"
            onClick={handleClose}
            className="absolute top-5 right-5 w-8 h-8 rounded-full bg-neutral-100 hover:bg-neutral-200 text-stone hover:text-ink flex items-center justify-center transition cursor-pointer"
            aria-label="Đóng cửa sổ"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>

          {/* Brand Accent Header */}
          <div className="text-center mb-6">
            <div className="inline-flex items-center gap-2.5 mb-2.5">
              <div className="brand-badge !w-8 !h-8 !text-xs !rounded-lg">
                <span>H2T</span>
              </div>
              <span className="font-sans font-bold text-sm tracking-[0.25em] uppercase text-ink">
                LifeWear
              </span>
            </div>
            <h2
              className="text-xl sm:text-2xl font-bold text-ink tracking-tight"
              id="auth-modal-title"
            >
              {currentMode === 'login'
                ? 'Đăng Nhập Tài Khoản'
                : currentMode === 'register'
                  ? 'Tạo Tài Khoản Mới'
                  : 'Khôi Phục Mật Khẩu'}
            </h2>
            <p className="text-xs text-stone mt-1">
              {currentMode === 'login'
                ? 'Truy cập để quản lý đơn hàng & nhận ưu đãi thành viên'
                : currentMode === 'register'
                  ? 'Trải nghiệm phong cách sống tối giản cùng H2T Store'
                  : 'Nhập email để nhận mã liên kết đặt lại mật khẩu'}
            </p>
          </div>

          {/* Mode Segmented Switcher */}
          {currentMode !== 'forgot' && (
            <div className="grid grid-cols-2 p-1 bg-washi rounded-xl border border-subtle mb-6 text-xs font-semibold">
              <button
                type="button"
                id="tab-btn-login"
                onClick={() => {
                  setCurrentMode('login');
                  setIsPasswordVisible(false);
                }}
                className={`py-2.5 rounded-lg transition-all cursor-pointer ${
                  currentMode === 'login'
                    ? 'bg-white text-ink shadow-xs font-bold'
                    : 'text-stone hover:text-ink'
                }`}
              >
                Đăng Nhập
              </button>
              <button
                type="button"
                id="tab-btn-register"
                onClick={() => {
                  setCurrentMode('register');
                  setIsPasswordVisible(false);
                }}
                className={`py-2.5 rounded-lg transition-all cursor-pointer ${
                  currentMode === 'register'
                    ? 'bg-white text-ink shadow-xs font-bold'
                    : 'text-stone hover:text-ink'
                }`}
              >
                Tạo Tài Khoản
              </button>
            </div>
          )}

          {/* Form Container */}
          <div id="auth-form-container">
            {currentMode === 'login' && (
              <form
                id="login-form"
                autoComplete="off"
                onSubmit={handleLoginSubmit}
                className="space-y-4 text-xs"
              >
                {/* Anti-browser autofill dummy fields */}
                <input type="text" name="h2t_prevent_user" style={{ display: 'none' }} tabIndex={-1} autoComplete="off" />
                <input type="password" name="h2t_prevent_pass" style={{ display: 'none' }} tabIndex={-1} autoComplete="new-password" />

                {/* Email / Username Field */}
                <div>
                  <label className="block font-medium text-ink mb-1.5 cursor-pointer" htmlFor="login-email">
                    Email hoặc Tên đăng nhập
                  </label>
                  <div
                    className="flex items-center w-full h-11 px-3.5 bg-washi rounded-xl border border-subtle focus-within:bg-white focus-within:border-ink focus-within:ring-1 focus-within:ring-ink transition gap-2.5 cursor-text"
                    onClick={() => document.getElementById('login-email')?.focus()}
                  >
                    <svg
                      className="w-4 h-4 text-stone shrink-0 pointer-events-none"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z"
                      />
                    </svg>
                    <input
                      id="login-email"
                      type="text"
                      name="h2t_login_user"
                      autoComplete="off"
                      autoCorrect="off"
                      spellCheck="false"
                      required
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="Nhập email hoặc tên đăng nhập của bạn"
                      className="flex-1 w-full h-full bg-transparent border-none outline-none text-xs text-ink placeholder-stone-400 p-0 focus:outline-none focus:ring-0 cursor-text select-text"
                    />
                  </div>
                </div>

                {/* Password Field */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block font-medium text-ink cursor-pointer" htmlFor="login-password">
                      Mật khẩu
                    </label>
                    <button
                      type="button"
                      id="btn-forgot-password-link"
                      onClick={() => {
                        setCurrentMode('forgot');
                        setIsPasswordVisible(false);
                      }}
                      className="text-[11px] text-stone hover:text-ink transition cursor-pointer"
                    >
                      Quên mật khẩu?
                    </button>
                  </div>
                  <div
                    className="flex items-center w-full h-11 px-3.5 bg-washi rounded-xl border border-subtle focus-within:bg-white focus-within:border-ink focus-within:ring-1 focus-within:ring-ink transition gap-2.5 cursor-text"
                    onClick={(e) => {
                      if (!e.target.closest('#toggle-login-pwd')) {
                        document.getElementById('login-password')?.focus();
                      }
                    }}
                  >
                    <svg
                      className="w-4 h-4 text-stone shrink-0 pointer-events-none"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z"
                      />
                    </svg>
                    <input
                      id="login-password"
                      type={isPasswordVisible ? 'text' : 'password'}
                      name="h2t_login_key"
                      autoComplete="new-password"
                      required
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="Nhập mật khẩu"
                      className="flex-1 w-full h-full bg-transparent border-none outline-none text-xs text-ink placeholder-stone-400 p-0 focus:outline-none focus:ring-0 cursor-text select-text"
                    />
                    <button
                      type="button"
                      id="toggle-login-pwd"
                      onClick={() => setIsPasswordVisible(!isPasswordVisible)}
                      className="text-stone hover:text-ink transition p-1 cursor-pointer shrink-0"
                      title={isPasswordVisible ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                    >
                      {isPasswordVisible ? EYE_SLASH_ICON : EYE_OPEN_ICON}
                    </button>
                  </div>
                </div>

                {/* Remember Me Checkbox */}
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="login-remember"
                    checked={loginRemember}
                    onChange={(e) => setLoginRemember(e.target.checked)}
                    className="w-3.5 h-3.5 rounded border-stone-300 text-ink focus:ring-0 cursor-pointer"
                  />
                  <label htmlFor="login-remember" className="text-stone select-none cursor-pointer">
                    Ghi nhớ đăng nhập trên thiết bị này
                  </label>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  id="login-submit-btn"
                  disabled={loading}
                  className="w-full h-11 bg-ink hover:bg-neutral-800 text-white font-semibold rounded-xl uppercase tracking-wider shadow-sm hover:shadow transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer mt-2"
                >
                  {loading ? (
                    <>
                      <svg
                        className="animate-spin w-4 h-4 text-white"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        />
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        />
                      </svg>
                      <span>Đang xác thực...</span>
                    </>
                  ) : (
                    <span>Đăng Nhập Ngay</span>
                  )}
                </button>

                {/* Social Separator */}
                <div className="relative flex items-center justify-center py-2">
                  <div className="border-t border-stone-200 w-full" />
                  <span className="bg-white px-3 text-[10px] text-stone uppercase tracking-wider absolute">
                    Hoặc tiếp tục với
                  </span>
                </div>

                {/* Social Buttons */}
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => window.socialLogin && window.socialLogin('Google')}
                    title="Đăng nhập bằng Google (Sắp ra mắt)"
                    className="h-10 px-3 bg-white hover:bg-neutral-50 border border-stone-200 rounded-xl font-medium text-ink flex items-center justify-center gap-2 transition cursor-pointer"
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24">
                      <path
                        fill="#4285F4"
                        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.3v3.15C3.29 21.34 7.35 24 12 24z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.3C.47 8.23 0 10.06 0 12s.47 3.77 1.3 5.42l3.98-3.15z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                      />
                    </svg>
                    <span className="text-xs">Google (Sắp ra mắt)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => window.socialLogin && window.socialLogin('Apple')}
                    className="h-10 px-3 bg-white hover:bg-neutral-50 border border-stone-200 rounded-xl font-medium text-ink flex items-center justify-center gap-2 transition cursor-pointer"
                  >
                    <svg className="w-4 h-4 fill-current text-ink" viewBox="0 0 24 24">
                      <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.87c.66-.82 1.11-1.96.99-3.1-.96.04-2.17.65-2.85 1.45-.59.68-1.12 1.84-.98 2.95 1.08.08 2.18-.58 2.84-1.3" />
                    </svg>
                    <span>Apple</span>
                  </button>
                </div>
              </form>
            )}

            {currentMode === 'register' && (
              <form
                id="register-form"
                autoComplete="off"
                onSubmit={handleRegisterSubmit}
                className="space-y-3.5 text-xs"
              >
                {/* Full Name */}
                <div>
                  <label className="block font-medium text-ink mb-1" htmlFor="reg-name">
                    Họ và Tên
                  </label>
                  <div className="flex items-center w-full h-11 px-3.5 bg-washi rounded-xl border border-subtle focus-within:bg-white focus-within:border-ink focus-within:ring-1 focus-within:ring-ink transition gap-2.5">
                    <svg
                      className="w-4 h-4 text-stone shrink-0 pointer-events-none"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z"
                      />
                    </svg>
                    <input
                      id="reg-name"
                      type="text"
                      name="fullName"
                      required
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                      placeholder="Nguyễn Văn A"
                      className="w-full h-full bg-transparent border-none outline-none text-xs text-ink placeholder-stone-400 p-0 focus:outline-none focus:ring-0"
                    />
                  </div>
                </div>

                {/* Email */}
                <div>
                  <label className="block font-medium text-ink mb-1" htmlFor="reg-email">
                    Địa chỉ Email
                  </label>
                  <div className="flex items-center w-full h-11 px-3.5 bg-washi rounded-xl border border-subtle focus-within:bg-white focus-within:border-ink focus-within:ring-1 focus-within:ring-ink transition gap-2.5">
                    <svg
                      className="w-4 h-4 text-stone shrink-0 pointer-events-none"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75"
                      />
                    </svg>
                    <input
                      id="reg-email"
                      type="email"
                      name="email"
                      required
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder="tenban@example.com"
                      className="w-full h-full bg-transparent border-none outline-none text-xs text-ink placeholder-stone-400 p-0 focus:outline-none focus:ring-0"
                    />
                  </div>
                </div>

                {/* Phone */}
                <div>
                  <label className="block font-medium text-ink mb-1" htmlFor="reg-phone">
                    Số điện thoại (tùy chọn)
                  </label>
                  <div className="flex items-center w-full h-11 px-3.5 bg-washi rounded-xl border border-subtle focus-within:bg-white focus-within:border-ink focus-within:ring-1 focus-within:ring-ink transition gap-2.5">
                    <svg
                      className="w-4 h-4 text-stone shrink-0 pointer-events-none"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M10.5 1.5H8.25A2.25 2.25 0 006 3.75v16.5a2.25 2.25 0 002.25 2.25h7.5A2.25 2.25 0 0018 20.25V3.75a2.25 2.25 0 00-2.25-2.25H13.5m-3 0V3h3V1.5m-3 0h3m-3 18.75h3"
                      />
                    </svg>
                    <input
                      id="reg-phone"
                      type="tel"
                      name="phone"
                      value={regPhone}
                      onChange={(e) => setRegPhone(e.target.value)}
                      placeholder="09xx xxx xxx"
                      className="w-full h-full bg-transparent border-none outline-none text-xs text-ink placeholder-stone-400 p-0 focus:outline-none focus:ring-0"
                    />
                  </div>
                </div>

                {/* Password */}
                <div>
                  <label className="block font-medium text-ink mb-1" htmlFor="reg-password">
                    Tạo Mật khẩu
                  </label>
                  <div className="flex items-center w-full h-11 px-3.5 bg-washi rounded-xl border border-subtle focus-within:bg-white focus-within:border-ink focus-within:ring-1 focus-within:ring-ink transition gap-2.5">
                    <svg
                      className="w-4 h-4 text-stone shrink-0 pointer-events-none"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z"
                      />
                    </svg>
                    <input
                      id="reg-password"
                      type={isPasswordVisible ? 'text' : 'password'}
                      name="password"
                      required
                      minLength={6}
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      placeholder="Tối thiểu 6 ký tự"
                      className="w-full h-full bg-transparent border-none outline-none text-xs text-ink placeholder-stone-400 p-0 focus:outline-none focus:ring-0"
                    />
                    <button
                      type="button"
                      id="toggle-password-visibility"
                      onClick={() => setIsPasswordVisible(!isPasswordVisible)}
                      className="text-stone hover:text-ink shrink-0 p-1 cursor-pointer transition"
                      title={isPasswordVisible ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                    >
                      {isPasswordVisible ? EYE_SLASH_ICON : EYE_OPEN_ICON}
                    </button>
                  </div>

                  {/* Password Strength Indicator */}
                  <div className="mt-2 space-y-1">
                    <div className="flex gap-1 h-1">
                      <div
                        id="strength-bar-1"
                        className={`flex-grow rounded-full transition-all duration-300 ${
                          strength.level >= 1
                            ? strength.level === 1
                              ? 'bg-rose-500'
                              : strength.level === 2
                                ? 'bg-amber-500'
                                : 'bg-emerald-500'
                            : 'bg-neutral-200'
                        }`}
                      />
                      <div
                        id="strength-bar-2"
                        className={`flex-grow rounded-full transition-all duration-300 ${
                          strength.level >= 2
                            ? strength.level === 2
                              ? 'bg-amber-500'
                              : 'bg-emerald-500'
                            : 'bg-neutral-200'
                        }`}
                      />
                      <div
                        id="strength-bar-3"
                        className={`flex-grow rounded-full transition-all duration-300 ${
                          strength.level >= 3 ? 'bg-emerald-500' : 'bg-neutral-200'
                        }`}
                      />
                    </div>
                    <div className="flex justify-between text-[10px] text-stone">
                      <span>Độ an toàn mật khẩu</span>
                      <span id="strength-text" className={`font-medium ${strength.colorClass}`}>
                        {strength.text}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Terms Agreement */}
                <div className="flex items-start gap-2 pt-1">
                  <input
                    type="checkbox"
                    id="reg-terms"
                    required
                    checked={regTerms}
                    onChange={(e) => setRegTerms(e.target.checked)}
                    className="w-3.5 h-3.5 mt-0.5 rounded border-stone-300 text-ink focus:ring-0 cursor-pointer"
                  />
                  <label
                    htmlFor="reg-terms"
                    className="text-[11px] text-stone leading-relaxed cursor-pointer select-none"
                  >
                    Tôi đồng ý với{' '}
                    <button
                      type="button"
                      onClick={() => window.openPolicyModal && window.openPolicyModal('terms')}
                      className="text-ink underline hover:text-crimson cursor-pointer font-medium"
                    >
                      Điều khoản dịch vụ
                    </button>{' '}
                    và{' '}
                    <button
                      type="button"
                      onClick={() => window.openPolicyModal && window.openPolicyModal('privacy')}
                      className="text-ink underline hover:text-crimson cursor-pointer font-medium"
                    >
                      Chính sách bảo mật
                    </button>{' '}
                    của H2T LifeWear.
                  </label>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  id="register-submit-btn"
                  disabled={loading}
                  className="w-full h-11 bg-ink hover:bg-neutral-800 text-white font-semibold rounded-xl uppercase tracking-wider shadow-sm hover:shadow transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer mt-3"
                >
                  {loading ? (
                    <>
                      <svg
                        className="animate-spin w-4 h-4 text-white"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        />
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        />
                      </svg>
                      <span>Đang tạo tài khoản...</span>
                    </>
                  ) : (
                    <span>Tạo Tài Khoản H2T</span>
                  )}
                </button>
              </form>
            )}

            {currentMode === 'forgot' && (
              <form id="forgot-form" onSubmit={handleForgotSubmit} className="space-y-4 text-xs">
                <div>
                  <label className="block font-medium text-ink mb-1.5" htmlFor="forgot-email">
                    Email đăng ký tài khoản
                  </label>
                  <div className="flex items-center w-full h-11 px-3.5 bg-washi rounded-xl border border-subtle focus-within:bg-white focus-within:border-ink focus-within:ring-1 focus-within:ring-ink transition gap-2.5">
                    <svg
                      className="w-4 h-4 text-stone shrink-0 pointer-events-none"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75"
                      />
                    </svg>
                    <input
                      id="forgot-email"
                      type="email"
                      name="email"
                      required
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      placeholder="tenban@example.com"
                      className="w-full h-full bg-transparent border-none outline-none text-xs text-ink placeholder-stone-400 p-0 focus:outline-none focus:ring-0"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  id="forgot-submit-btn"
                  disabled={loading}
                  className="w-full h-11 bg-ink hover:bg-neutral-800 text-white font-semibold rounded-xl uppercase tracking-wider shadow-sm transition flex items-center justify-center gap-2 cursor-pointer"
                >
                  {loading ? <span>Đang gửi mã...</span> : <span>Gửi Hướng Dẫn Đặt Lại</span>}
                </button>

                <div className="text-center pt-2">
                  <button
                    type="button"
                    id="back-to-login"
                    onClick={() => {
                      setCurrentMode('login');
                      setIsPasswordVisible(false);
                    }}
                    className="text-xs font-semibold text-stone hover:text-ink transition inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>&larr; Quay lại Đăng nhập</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

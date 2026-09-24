import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { authService } from '../../services/authService.js';
import { showToast } from '../../utils/toast.js';
import { usePageMeta } from '../../hooks/usePageMeta.js';
import { isUserAdmin } from '../../utils/authHelpers.js';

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

export default function LoginPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const redirectParam = searchParams.get('redirect');

  const [pageMode, setPageMode] = useState('login'); // 'login' | 'register' | 'forgot'
  const [isPassShown, setIsPassShown] = useState(false);

  // Form states
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');

  const [forgotEmail, setForgotEmail] = useState('');

  usePageMeta({
    title: 'Đăng Nhập & Đăng Ký Tài Khoản | H2T LifeWear 2026',
    description:
      'Đăng nhập hoặc đăng ký tài khoản thành viên H2T Store. Quản lý đơn hàng, theo dõi giao hàng và tích điểm đổi quà LifeWear.',
    htmlClass: 'scroll-smooth',
    bodyClass:
      'bg-white text-ink font-sans antialiased selection:bg-sand/20 selection:text-ink min-h-screen flex flex-col',
  });

  // Handle already logged-in users
  useEffect(() => {
    const user = authService.getCurrentUser();
    if (user) {
      const isAdmin = isUserAdmin(user);
      if (isAdmin) {
        navigate('/admin');
      } else if (redirectParam === 'admin.html' || redirectParam === 'admin') {
        navigate('/profile');
      } else if (redirectParam) {
        const dest = redirectParam.replace(/\.html$/, '').replace(/^\.?\//, '/');
        navigate(dest.startsWith('/') ? dest : `/${dest}`);
      } else {
        navigate('/profile');
      }
    }
  }, [navigate, redirectParam]);

  const resolveRedirect = (param) => {
    if (!param) return '/profile';
    if (param === 'admin.html' || param === 'admin') return '/admin';
    const clean = param.replace(/\.html$/, '').replace(/^\.?\//, '/');
    return clean.startsWith('/') ? clean : `/${clean}`;
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    try {
      const user = await authService.login({
        email: loginEmail,
        password: loginPassword,
      });

      const isAdmin = isUserAdmin(user);

      if (isAdmin) {
        showToast({
          title: 'Đăng nhập Quản Trị Viên thành công! 🛡️',
          message: 'Đang mở Cổng Quản Trị Hệ Thống...',
          type: 'success',
        });
        setTimeout(() => {
          navigate('/admin');
        }, 600);
        return;
      }

      if (redirectParam === 'admin.html' || redirectParam === 'admin') {
        showToast({
          title: 'Đăng nhập thành công',
          message: `Chào mừng ${user.name || 'bạn'}! Bạn đã đăng nhập tài khoản Khách hàng (khu vực Admin chỉ dành cho Quản trị viên).`,
          type: 'info',
        });
        setTimeout(() => {
          navigate('/profile');
        }, 400);
        return;
      }

      showToast({
        title: 'Đăng nhập thành công',
        message: `Chào mừng ${user.name || 'bạn'} quay lại H2T!`,
        type: 'success',
      });
      setTimeout(() => {
        navigate(resolveRedirect(redirectParam));
      }, 400);
    } catch (err) {
      showToast({
        title: 'Đăng nhập thất bại',
        message: err.message,
        type: 'error',
      });
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    try {
      const user = await authService.register({
        fullName: regName,
        email: regEmail,
        phone: '',
        password: regPassword,
      });

      showToast({
        title: 'Đăng ký thành công! 🎁',
        message: `Chào mừng ${user.name}! H2T đã tặng bạn 1 Voucher THANHVIENMOI giảm 20% cho đơn đầu tiên.`,
        type: 'success',
      });
      setTimeout(() => {
        navigate(resolveRedirect(redirectParam));
      }, 500);
    } catch (err) {
      showToast({
        title: 'Lỗi đăng ký',
        message: err.message,
        type: 'error',
      });
    }
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    try {
      await authService.forgotPassword(forgotEmail);
      showToast({
        title: 'Đã gửi mã',
        message: 'Vui lòng kiểm tra hộp thư email của bạn!',
        type: 'info',
      });
      setPageMode('login');
    } catch (err) {
      showToast({ title: 'Lỗi', message: err.message, type: 'error' });
    }
  };

  const handleSocialClick = (provider) => {
    if (typeof window.socialLogin === 'function') {
      window.socialLogin(provider);
    } else {
      showToast({
        title: `Đăng nhập với ${provider}`,
        message: 'Đang kết nối hệ thống xác thực an toàn...',
        type: 'info',
      });
    }
  };

  const isAdminRedirect = redirectParam === 'admin.html' || redirectParam === 'admin';

  return (
    <main className="flex-grow pt-24 sm:pt-28 lg:pt-32 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-1.5 text-xs text-stone mb-8" aria-label="Breadcrumb">
          <Link to="/" className="hover:text-ink transition flex items-center gap-1">
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.8"
                d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25"
              />
            </svg>
            <span>Trang chủ</span>
          </Link>
          <span className="text-subtle font-light">/</span>
          <span className="text-ink font-medium">Tài khoản thành viên</span>
        </nav>

        {/* 2-Column Editorial Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 xl:gap-16 items-center">
          {/* Left Column: Editorial Brand Lookbook Showcase */}
          <div className="hidden lg:block lg:col-span-6 xl:col-span-6">
            <div className="relative aspect-[4/5] rounded-3xl overflow-hidden bg-neutral-100 border border-black/5 shadow-md group">
              <img
                src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?q=80&w=1200&auto=format&fit=crop"
                alt="H2T LifeWear 2026 Collection"
                className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>

              <div className="absolute bottom-8 left-8 right-8 text-white">
                <div className="inline-flex items-center gap-2 mb-3">
                  <div className="brand-badge !w-6 !h-6 !text-[10px] !rounded-md">
                    <span>H2T</span>
                  </div>
                  <span className="text-[11px] font-mono tracking-widest uppercase text-neutral-300">
                    LifeWear Philosophy
                  </span>
                </div>
                <h2 className="font-editorial text-3xl sm:text-4xl font-light italic leading-tight mb-2">
                  "Vẻ đẹp thuần khiết khởi nguồn từ sự giản đơn."
                </h2>
                <p className="text-xs text-neutral-300 max-w-md font-light leading-relaxed">
                  Tham gia H2T LifeWear để lưu trữ danh sách yêu thích, nhận tư vấn trang phục riêng
                  biệt và tận hưởng chính sách bảo hành trọn đời.
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Login / Register Form Box */}
          <div className="lg:col-span-6 xl:col-span-6 flex justify-center">
            <div
              className="w-full max-w-lg lg:max-w-xl bg-white rounded-3xl shadow-xl border border-stone-200/80 p-6 sm:p-8 transition-all duration-300"
              id="page-auth-box"
            >
              {/* Brand Header */}
              <div className="text-center mb-6">
                <div className="inline-flex items-center gap-2.5 mb-2.5">
                  <div className="brand-badge !w-8 !h-8 !text-xs !rounded-lg">
                    <span>H2T</span>
                  </div>
                  <span className="font-sans font-bold text-sm tracking-[0.25em] uppercase text-ink">
                    LifeWear
                  </span>
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-ink tracking-tight">
                  {pageMode === 'login'
                    ? 'Đăng Nhập Thành Viên'
                    : pageMode === 'register'
                      ? 'Đăng Ký Tài Khoản'
                      : 'Khôi Phục Mật Khẩu'}
                </h2>
                <p className="text-xs text-stone mt-1">
                  {pageMode === 'login'
                    ? 'Nhập thông tin tài khoản để tiếp tục mua sắm'
                    : pageMode === 'register'
                      ? 'Tạo tài khoản nhận ưu đãi độc quyền 10% đơn đầu'
                      : 'Nhập email để nhận mã OTP'}
                </p>
              </div>

              {/* Mode Switcher */}
              {pageMode !== 'forgot' && (
                <div className="grid grid-cols-2 p-1 bg-washi rounded-xl border border-subtle mb-6 text-xs font-semibold">
                  <button
                    type="button"
                    id="page-tab-login"
                    onClick={() => {
                      setPageMode('login');
                      setIsPassShown(false);
                    }}
                    className={`py-2.5 rounded-lg transition-all cursor-pointer ${
                      pageMode === 'login'
                        ? 'bg-white text-ink shadow-xs font-bold'
                        : 'text-stone hover:text-ink'
                    }`}
                  >
                    Đăng Nhập
                  </button>
                  <button
                    type="button"
                    id="page-tab-register"
                    onClick={() => {
                      setPageMode('register');
                      setIsPassShown(false);
                    }}
                    className={`py-2.5 rounded-lg transition-all cursor-pointer ${
                      pageMode === 'register'
                        ? 'bg-white text-ink shadow-xs font-bold'
                        : 'text-stone hover:text-ink'
                    }`}
                  >
                    Tạo Tài Khoản
                  </button>
                </div>
              )}

              {/* Form Elements */}
              {pageMode === 'login' && (
                <form
                  id="page-login-form"
                  autoComplete="off"
                  className="space-y-4 text-xs"
                  onSubmit={handleLoginSubmit}
                >
                  {/* Anti-browser autofill dummy fields */}
                  <input type="text" name="h2t_prevent_user" style={{ display: 'none' }} tabIndex={-1} autoComplete="off" />
                  <input type="password" name="h2t_prevent_pass" style={{ display: 'none' }} tabIndex={-1} autoComplete="new-password" />

                  {isAdminRedirect && (
                    <div className="p-3.5 rounded-2xl bg-amber-50/90 border border-amber-200/80 text-amber-950 text-xs flex items-center gap-2 shadow-xs">
                      <span className="text-base shrink-0">🛡️</span>
                      <span className="font-medium tracking-tight">
                        Vui lòng đăng nhập bằng tài khoản Quản trị viên để truy cập Cổng Quản trị.
                      </span>
                    </div>
                  )}

                  <div>
                    <label className="block font-medium text-ink mb-1.5 cursor-pointer" htmlFor="p-login-email">
                      Email hoặc Tên đăng nhập
                    </label>
                    <div
                      className="flex items-center w-full h-11 px-3.5 bg-washi rounded-xl border border-subtle focus-within:bg-white focus-within:border-ink focus-within:ring-1 focus-within:ring-ink transition gap-2.5 cursor-text"
                      onClick={() => document.getElementById('p-login-email')?.focus()}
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
                        id="p-login-email"
                        type="text"
                        name="h2t_login_user"
                        autoComplete="off"
                        autoCorrect="off"
                        spellCheck="false"
                        required
                        placeholder="Nhập email hoặc tên đăng nhập của bạn"
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                        className="flex-1 w-full h-full bg-transparent border-none outline-none text-xs text-ink placeholder-stone-400 p-0 focus:outline-none focus:ring-0 cursor-text select-text"
                        style={{ outline: 'none', border: 'none', boxShadow: 'none', padding: 0 }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="font-medium text-ink cursor-pointer" htmlFor="p-login-password">
                        Mật khẩu
                      </label>
                      <button
                        type="button"
                        id="p-switch-forgot"
                        onClick={() => {
                          setPageMode('forgot');
                          setIsPassShown(false);
                        }}
                        className="text-[11px] text-stone hover:text-crimson hover:underline transition cursor-pointer"
                      >
                        Quên mật khẩu?
                      </button>
                    </div>
                    <div
                      className="flex items-center w-full h-11 px-3.5 bg-washi rounded-xl border border-subtle focus-within:bg-white focus-within:border-ink focus-within:ring-1 focus-within:ring-ink transition gap-2.5 cursor-text"
                      onClick={(e) => {
                        if (!e.target.closest('.btn-toggle-page-pwd')) {
                          document.getElementById('p-login-password')?.focus();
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
                        id="p-login-password"
                        type={isPassShown ? 'text' : 'password'}
                        name="h2t_login_key"
                        autoComplete="new-password"
                        required
                        placeholder="Nhập mật khẩu"
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        className="flex-1 w-full h-full bg-transparent border-none outline-none text-xs text-ink placeholder-stone-400 p-0 focus:outline-none focus:ring-0 cursor-text select-text"
                        style={{ outline: 'none', border: 'none', boxShadow: 'none', padding: 0 }}
                      />
                      <button
                        type="button"
                        onClick={() => setIsPassShown(!isPassShown)}
                        className="btn-toggle-page-pwd text-stone hover:text-ink transition p-1 cursor-pointer shrink-0"
                        title={isPassShown ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                      >
                        {isPassShown ? EYE_SLASH_ICON : EYE_OPEN_ICON}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    id="p-login-submit"
                    className="w-full h-11 bg-ink hover:bg-neutral-800 text-white font-semibold rounded-xl uppercase tracking-wider shadow-sm hover:shadow transition flex items-center justify-center gap-2 cursor-pointer mt-2"
                  >
                    <span>Đăng Nhập Ngay</span>
                  </button>

                  <div className="relative flex items-center justify-center py-2">
                    <div className="w-full border-t border-subtle"></div>
                    <span className="absolute bg-white px-3 text-[10px] text-stone uppercase tracking-wider">
                      Hoặc
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => handleSocialClick('Google')}
                      title="Đăng nhập bằng Google (Sắp ra mắt)"
                      className="h-10 px-3 bg-white hover:bg-neutral-50 border border-stone-200 rounded-xl font-medium text-ink flex items-center justify-center gap-2 transition cursor-pointer"
                    >
                      <svg className="w-4 h-4" viewBox="0 0 24 24">
                        <path
                          fill="#4285F4"
                          d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                        />
                        <path
                          fill="#34A853"
                          d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                        />
                        <path
                          fill="#FBBC05"
                          d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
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
                      onClick={() => handleSocialClick('Apple')}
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

              {pageMode === 'register' && (
                <form
                  id="page-register-form"
                  autoComplete="off"
                  className="space-y-3.5 text-xs"
                  onSubmit={handleRegisterSubmit}
                >
                  <div>
                    <label className="block font-medium text-ink mb-1" htmlFor="p-reg-name">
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
                        id="p-reg-name"
                        type="text"
                        name="fullName"
                        autoComplete="off"
                        required
                        placeholder="Nguyễn Văn A"
                        value={regName}
                        onChange={(e) => setRegName(e.target.value)}
                        className="w-full h-full bg-transparent border-none outline-none text-xs text-ink placeholder-stone-400 p-0 focus:outline-none focus:ring-0"
                        style={{ outline: 'none', border: 'none', boxShadow: 'none', padding: 0 }}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block font-medium text-ink mb-1" htmlFor="p-reg-email">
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
                        id="p-reg-email"
                        type="email"
                        name="email"
                        autoComplete="off"
                        required
                        placeholder="tenban@example.com"
                        value={regEmail}
                        onChange={(e) => setRegEmail(e.target.value)}
                        className="w-full h-full bg-transparent border-none outline-none text-xs text-ink placeholder-stone-400 p-0 focus:outline-none focus:ring-0"
                        style={{ outline: 'none', border: 'none', boxShadow: 'none', padding: 0 }}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block font-medium text-ink mb-1" htmlFor="p-reg-password">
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
                        id="p-reg-password"
                        type={isPassShown ? 'text' : 'password'}
                        name="password"
                        autoComplete="new-password"
                        minLength={6}
                        required
                        placeholder="Tối thiểu 6 ký tự"
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        className="w-full h-full bg-transparent border-none outline-none text-xs text-ink placeholder-stone-400 p-0 focus:outline-none focus:ring-0"
                        style={{ outline: 'none', border: 'none', boxShadow: 'none', padding: 0 }}
                      />
                      <button
                        type="button"
                        onClick={() => setIsPassShown(!isPassShown)}
                        className="btn-toggle-page-pwd text-stone hover:text-ink transition p-1 cursor-pointer shrink-0"
                        title={isPassShown ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                      >
                        {isPassShown ? EYE_SLASH_ICON : EYE_OPEN_ICON}
                      </button>
                    </div>
                  </div>
                  <button
                    type="submit"
                    id="p-reg-submit"
                    className="w-full h-11 bg-ink hover:bg-neutral-800 text-white font-semibold rounded-xl uppercase tracking-wider shadow-sm transition mt-2 cursor-pointer"
                  >
                    <span>Tạo Tài Khoản H2T</span>
                  </button>
                </form>
              )}

              {pageMode === 'forgot' && (
                <form
                  id="page-forgot-form"
                  className="space-y-4 text-xs"
                  onSubmit={handleForgotSubmit}
                >
                  <div>
                    <label className="block font-medium text-ink mb-1.5" htmlFor="p-forgot-email">
                      Email đăng ký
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
                        id="p-forgot-email"
                        type="email"
                        name="email"
                        required
                        placeholder="tenban@example.com"
                        value={forgotEmail}
                        onChange={(e) => setForgotEmail(e.target.value)}
                        className="w-full h-full bg-transparent border-none outline-none text-xs text-ink placeholder-stone-400 p-0 focus:outline-none focus:ring-0"
                        style={{ outline: 'none', border: 'none', boxShadow: 'none', padding: 0 }}
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="w-full h-11 bg-ink hover:bg-neutral-800 text-white font-semibold rounded-xl uppercase tracking-wider transition cursor-pointer"
                  >
                    <span>Gửi Yêu Cầu Đặt Lại</span>
                  </button>
                  <div className="text-center pt-2">
                    <button
                      type="button"
                      id="p-back-login"
                      onClick={() => {
                        setPageMode('login');
                        setIsPassShown(false);
                      }}
                      className="text-xs font-semibold text-stone hover:text-ink transition cursor-pointer"
                    >
                      &larr; Quay lại Đăng nhập
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

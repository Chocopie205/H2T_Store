import React, { useState } from 'react';
import { useShop } from '../context/ShopContext';
import { X, LogOut, ShoppingBag, Heart, ShieldCheck, ArrowRight, Sparkles } from 'lucide-react';

export default function AuthModal() {
  const {
    isAuthOpen,
    setIsAuthOpen,
    authMode,
    setAuthMode,
    user,
    isAdmin,
    cart,
    wishlist,
    loginUser,
    logoutUser,
    navigateTo,
    language
  } = useShop();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);

  if (!isAuthOpen) return null;

  const getInitial = (name) => {
    if (!name) return 'U';
    return name.trim().charAt(0).toUpperCase();
  };

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    if (!email || !password) {
      alert('Vui lòng điền đầy đủ Email và Mật khẩu.');
      return;
    }
    loginUser(email, password, fullName || email.split('@')[0]);
  };

  const handleRegisterSubmit = (e) => {
    e.preventDefault();
    if (!email || !password || !fullName) {
      alert('Vui lòng điền đầy đủ các trường thông tin.');
      return;
    }
    if (password !== confirmPassword) {
      alert('Mật khẩu nhập lại không trùng khớp.');
      return;
    }
    loginUser(email, password, fullName);
  };

  const handleGoogleLogin = () => {
    loginUser('google_vip@h2t.com', '123456', 'Khách Hàng Google VIP');
  };

  const handleLogout = () => {
    logoutUser();
    setIsAuthOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 font-sans text-black">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity animate-fadeIn"
        onClick={() => setIsAuthOpen(false)}
      />

      {/* Modal Box */}
      <div className="relative bg-white w-full max-w-sm shadow-2xl z-10 border border-neutral-100 overflow-hidden animate-fadeIn rounded-2xl">
        
        {/* Close Button */}
        <button
          onClick={() => setIsAuthOpen(false)}
          className="absolute top-4 right-4 z-20 p-2 text-neutral-400 hover:text-black hover:bg-neutral-100 rounded-full transition"
        >
          <X size={18} />
        </button>

        {/* User Logged In State - Giao diện sáng, sang trọng & hiện đại */}
        {user ? (
          <div className="space-y-0">
            {/* Top Light Luxury Header */}
            <div className="bg-gradient-to-b from-[#FFFDF9] via-[#FAF7F2] to-white p-6 pt-7 text-center space-y-3 relative border-b border-neutral-100">
              {/* Initial Letter Avatar Badge */}
              <div className="relative inline-flex items-center justify-center mx-auto my-1">
                <div className="w-20 h-20 bg-gradient-to-tr from-[#D4AF37] via-[#F3E5AB] to-[#AA7C11] p-[3px] rounded-full shadow-md flex items-center justify-center shrink-0">
                  <div className="w-full h-full bg-white rounded-full flex items-center justify-center text-3xl font-black text-neutral-900 tracking-tight uppercase shadow-inner select-none">
                    {getInitial(user.name)}
                  </div>
                </div>
                <div className="absolute bottom-0 right-0 w-6 h-6 bg-amber-500 text-white rounded-full flex items-center justify-center shadow-md border-2 border-white">
                  <Sparkles size={12} className="text-white" />
                </div>
              </div>

              <div className="space-y-1">
                <div>
                  <span className="text-[10px] font-extrabold tracking-widest uppercase bg-neutral-100 text-neutral-800 border border-neutral-200 px-3 py-0.5 rounded-full inline-block shadow-2xs">
                    {user.role === 'ADMIN' ? (language === 'vi' ? '★ QUẢN TRỊ VIÊN H2T' : '★ H2T ADMIN') : (language === 'vi' ? 'THÀNH VIÊN' : 'MEMBER')}
                  </span>
                </div>
                <h3 className="text-xl font-black uppercase tracking-wide text-neutral-900 pt-0.5">
                  {user.name}
                </h3>
                <p className="text-xs text-neutral-500 font-medium">{user.email}</p>
              </div>
            </div>

            {/* Middle Stats & Actions */}
            <div className="p-5 space-y-4 bg-white">
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => {
                    setIsAuthOpen(false);
                    navigateTo('wishlist');
                  }}
                  className="bg-[#FFF8F8] hover:bg-[#FDECEC] p-3.5 rounded-xl border border-red-100 flex items-center gap-3 transition-all duration-200 group shadow-2xs hover:shadow-xs"
                >
                  <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center text-red-500 shadow-2xs group-hover:scale-105 transition-transform">
                    <Heart size={18} className="fill-red-500 text-red-500" />
                  </div>
                  <div className="text-left">
                    <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block">
                      {language === 'vi' ? 'YÊU THÍCH' : 'WISHLIST'}
                    </span>
                    <span className="text-sm font-black text-neutral-900">
                      {wishlist.length} {language === 'vi' ? 'món' : 'items'}
                    </span>
                  </div>
                </button>

                <button
                  onClick={() => {
                    setIsAuthOpen(false);
                    navigateTo('profile');
                  }}
                  className="bg-[#F8F9FB] hover:bg-[#EEF2F6] p-3.5 rounded-xl border border-neutral-200/60 flex items-center gap-3 transition-all duration-200 group shadow-2xs hover:shadow-xs"
                >
                  <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center text-neutral-800 shadow-2xs group-hover:scale-105 transition-transform">
                    <ShoppingBag size={18} />
                  </div>
                  <div className="text-left">
                    <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block">
                      {language === 'vi' ? 'GIỎ HÀNG' : 'BAG'}
                    </span>
                    <span className="text-sm font-black text-neutral-900">
                      {cart.length} {language === 'vi' ? 'món' : 'items'}
                    </span>
                  </div>
                </button>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2.5 pt-1">
                <button
                  onClick={() => {
                    setIsAuthOpen(false);
                    navigateTo('profile');
                  }}
                  className="w-full bg-[#111111] hover:bg-black text-white py-3.5 rounded-xl text-xs font-black uppercase tracking-[0.15em] hover:shadow-md transition-all duration-300 flex items-center justify-center gap-2"
                >
                  <span>{language === 'vi' ? 'XEM TRANG CÁ NHÂN' : 'VIEW PROFILE'}</span>
                  <ArrowRight size={15} />
                </button>

                {isAdmin && (
                  <button
                    onClick={() => {
                      setIsAuthOpen(false);
                      navigateTo('admin');
                    }}
                    className="w-full bg-amber-50 hover:bg-amber-100 text-amber-950 border border-amber-300/80 py-3 rounded-xl text-xs font-black uppercase tracking-[0.15em] transition-all flex items-center justify-center gap-2 shadow-2xs"
                  >
                    <ShieldCheck size={16} className="text-amber-700" />
                    <span>{language === 'vi' ? 'VÀO ADMIN DASHBOARD' : 'ADMIN DASHBOARD'}</span>
                  </button>
                )}

                <button
                  onClick={handleLogout}
                  className="w-full bg-neutral-50 hover:bg-red-50 text-neutral-600 hover:text-red-600 border border-neutral-200 hover:border-red-200 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-300 flex items-center justify-center gap-2"
                >
                  <LogOut size={15} />
                  <span>{language === 'vi' ? 'ĐĂNG XUẤT' : 'LOGOUT'}</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* Clean Stitch UI Layout for Login / Register */
          <div className="p-8 md:p-10 space-y-6 bg-white">
            
            {/* Logo & Header */}
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-black uppercase tracking-[0.2em] text-black">
                H2T FASHION
              </h2>
              <h3 className="text-sm font-extrabold uppercase tracking-wider text-black pt-1">
                {authMode === 'login'
                  ? (language === 'vi' ? 'CHÀO MỪNG TRỞ LẠI' : 'WELCOME BACK')
                  : (language === 'vi' ? 'TẠO TÀI KHOẢN MỚI' : 'CREATE ACCOUNT')}
              </h3>
              <p className="text-xs text-neutral-500 font-medium">
                {authMode === 'login' 
                  ? (language === 'vi' ? 'Đăng nhập để tiếp tục trải nghiệm cùng H2T FASHION.' : 'Sign in to continue shopping with H2T FASHION.')
                  : (language === 'vi' ? 'Đăng ký H2T FASHION để nhận các đặc quyền thành viên VIP.' : 'Join H2T FASHION to receive VIP member privileges.')}
              </p>
            </div>

            {/* FORM */}
            {authMode === 'login' ? (
              /* LOGIN FORM */
              <form onSubmit={handleLoginSubmit} className="space-y-5 pt-2">
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-extrabold uppercase tracking-widest text-neutral-500">
                    {language === 'vi' ? 'ĐỊA CHỈ EMAIL' : 'EMAIL ADDRESS'}
                  </label>
                  <input
                    type="email"
                    placeholder={language === 'vi' ? 'Nhập email của bạn' : 'Enter your email'}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full border-b border-neutral-300 py-2 text-xs font-medium focus:border-black focus:outline-none transition bg-transparent text-black"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[10px] font-extrabold uppercase tracking-widest text-neutral-500">
                    {language === 'vi' ? 'MẬT KHẨU' : 'PASSWORD'}
                  </label>
                  <input
                    type="password"
                    placeholder={language === 'vi' ? 'Nhập mật khẩu' : 'Enter your password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="w-full border-b border-neutral-300 py-2 text-xs font-medium focus:border-black focus:outline-none transition bg-transparent text-black"
                  />
                </div>

                {/* Remember Me & Forgot Password */}
                <div className="flex items-center justify-between text-xs pt-1">
                  <label className="flex items-center gap-2 cursor-pointer text-neutral-600 text-[11px]">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="accent-black w-3.5 h-3.5"
                    />
                    {language === 'vi' ? 'Ghi nhớ đăng nhập' : 'Remember me'}
                  </label>

                  <button
                    type="button"
                    onClick={() => alert('Vui lòng liên hệ CSKH H2T qua Hotline: 1900 6868.')}
                    className="text-[11px] text-neutral-500 hover:text-black font-medium underline-offset-2 hover:underline"
                  >
                    {language === 'vi' ? 'Quên mật khẩu?' : 'Forgot password?'}
                  </button>
                </div>

                {/* Submit Button */}
                <div className="pt-2">
                  <button
                    type="submit"
                    className="w-full bg-black text-white py-3.5 text-xs font-black uppercase tracking-[0.25em] hover:bg-neutral-800 transition-all duration-300 shadow-md"
                  >
                    {language === 'vi' ? 'ĐĂNG NHẬP' : 'LOGIN'}
                  </button>
                </div>
              </form>
            ) : (
              /* REGISTER FORM */
              <form onSubmit={handleRegisterSubmit} className="space-y-4 pt-1">
                <div className="space-y-1">
                  <label className="block text-[10px] font-extrabold uppercase tracking-widest text-neutral-500">
                    {language === 'vi' ? 'HỌ VÀ TÊN *' : 'FULL NAME *'}
                  </label>
                  <input
                    type="text"
                    placeholder={language === 'vi' ? 'Nhập họ và tên (vd: Nguyễn Văn Thịnh)' : 'Enter your full name'}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                    className="w-full border-b border-neutral-300 py-2 text-xs font-medium focus:border-black focus:outline-none transition bg-transparent text-black"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-extrabold uppercase tracking-widest text-neutral-500">
                    {language === 'vi' ? 'ĐỊA CHỈ EMAIL *' : 'EMAIL ADDRESS *'}
                  </label>
                  <input
                    type="email"
                    placeholder={language === 'vi' ? 'Nhập email của bạn' : 'Enter your email'}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full border-b border-neutral-300 py-2 text-xs font-medium focus:border-black focus:outline-none transition bg-transparent text-black"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-extrabold uppercase tracking-widest text-neutral-500">
                    {language === 'vi' ? 'MẬT KHẨU *' : 'PASSWORD *'}
                  </label>
                  <input
                    type="password"
                    placeholder={language === 'vi' ? 'Tối thiểu 6 ký tự' : 'Minimum 6 characters'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="w-full border-b border-neutral-300 py-2 text-xs font-medium focus:border-black focus:outline-none transition bg-transparent text-black"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-extrabold uppercase tracking-widest text-neutral-500">
                    {language === 'vi' ? 'XÁC NHẬN MẬT KHẨU *' : 'CONFIRM PASSWORD *'}
                  </label>
                  <input
                    type="password"
                    placeholder={language === 'vi' ? 'Xác nhận lại mật khẩu' : 'Confirm password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    className="w-full border-b border-neutral-300 py-2 text-xs font-medium focus:border-black focus:outline-none transition bg-transparent text-black"
                  />
                </div>

                {/* Submit Button */}
                <div className="pt-3">
                  <button
                    type="submit"
                    className="w-full bg-black text-white py-3.5 text-xs font-black uppercase tracking-[0.25em] hover:bg-neutral-800 transition-all duration-300 shadow-md"
                  >
                    {language === 'vi' ? 'TẠO TÀI KHOẢN' : 'CREATE ACCOUNT'}
                  </button>
                </div>
              </form>
            )}

            {/* OR Divider */}
            <div className="relative flex py-1 items-center justify-center">
              <div className="grow border-t border-neutral-200"></div>
              <span className="shrink mx-4 text-[10px] font-bold text-neutral-400 uppercase tracking-widest">
                {language === 'vi' ? 'HOẶC' : 'OR'}
              </span>
              <div className="grow border-t border-neutral-200"></div>
            </div>

            {/* Google Sign In Button */}
            <button
              type="button"
              onClick={handleGoogleLogin}
              className="w-full border border-neutral-300 py-3 px-4 text-xs font-bold text-black hover:border-black hover:bg-neutral-50 transition flex items-center justify-center gap-3"
            >
              {/* Colorful Google SVG */}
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
              {language === 'vi' ? 'Tiếp tục với Google' : 'Continue with Google'}
            </button>

            {/* Switch between Login and Register Footer */}
            <div className="text-center pt-2">
              {authMode === 'login' ? (
                <p className="text-xs text-neutral-500">
                  {language === 'vi' ? 'Bạn chưa có tài khoản?' : "Don't have an account?"}{' '}
                  <button
                    type="button"
                    onClick={() => setAuthMode('register')}
                    className="font-black uppercase tracking-wider text-black hover:underline ml-1 transition"
                  >
                    {language === 'vi' ? 'TẠO TÀI KHOẢN' : 'CREATE ACCOUNT'}
                  </button>
                </p>
              ) : (
                <p className="text-xs text-neutral-500">
                  {language === 'vi' ? 'Bạn đã có tài khoản?' : 'Already have an account?'}{' '}
                  <button
                    type="button"
                    onClick={() => setAuthMode('login')}
                    className="font-black uppercase tracking-wider text-black hover:underline ml-1 transition"
                  >
                    {language === 'vi' ? 'ĐĂNG NHẬP' : 'SIGN IN'}
                  </button>
                </p>
              )}
            </div>

          </div>
        )}
      </div>
    </div>
  );
}

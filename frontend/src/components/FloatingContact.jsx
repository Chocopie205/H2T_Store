import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';

export default function FloatingContact() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const hubRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 300);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });

    const handleClickOutside = (e) => {
      if (hubRef.current && !hubRef.current.contains(e.target)) {
        setIsMenuOpen(false);
      }
    };

    document.addEventListener('click', handleClickOutside);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      document.removeEventListener('click', handleClickOutside);
    };
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenLiveChat = () => {
    setIsMenuOpen(false);
    if (window.liveChatWidget?.open) {
      window.liveChatWidget.open();
    }
  };

  return (
    <div
      ref={hubRef}
      id="h2t-floating-hub-root"
      className="fixed bottom-6 right-5 sm:right-6 z-40 flex flex-col items-end gap-3"
    >
      {/* 1. POPUP ACTION MENU */}
      <div
        id="h2t-floating-menu"
        className={`${
          isMenuOpen ? '' : 'hidden'
        } bg-white/95 backdrop-blur-md rounded-2xl border border-subtle shadow-2xl p-3 w-64 transition-all duration-300 transform origin-bottom-right`}
      >
        <div className="px-3 py-2 border-b border-subtle flex items-center justify-between mb-1">
          <div>
            <span className="text-[10px] text-sand uppercase tracking-wider font-semibold block">
              Hỗ Trợ Trực Tuyến
            </span>
            <span className="text-xs font-bold text-ink">H2T LifeWear Hub</span>
          </div>
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
        </div>

        <div className="space-y-1 text-xs">
          {/* Tư Vấn Phong Cách Trực Tuyến */}
          <button
            type="button"
            id="h2t-menu-livechat-btn"
            onClick={handleOpenLiveChat}
            className="w-full text-left flex items-center gap-3 px-3 py-2.5 rounded-xl bg-gradient-to-r from-ink via-stone-900 to-stone-800 text-white hover:from-neutral-900 hover:to-neutral-800 transition group cursor-pointer shadow-xs mb-1 border border-stone-700/60"
          >
            <div className="w-8 h-8 rounded-lg bg-sand/20 text-sand flex items-center justify-center font-bold shrink-0 text-base shadow-2xs">
              💬
            </div>
            <div>
              <span className="block font-semibold flex items-center gap-1.5">
                <span>Tư Vấn Phong Cách</span>
                <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-emerald-500/30 text-emerald-300 font-medium">Online</span>
              </span>
              <span className="block text-[10px] text-stone-300">Tư vấn phối đồ & Tra cứu SP</span>
            </div>
          </button>

          {/* Hotline */}
          <a
            href="tel:18008829"
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-washi text-ink transition group"
          >
            <div className="w-8 h-8 rounded-lg bg-crimson/10 text-crimson flex items-center justify-center font-bold shrink-0">
              📞
            </div>
            <div>
              <span className="block font-semibold group-hover:text-crimson transition">
                Hotline 1800 8829
              </span>
              <span className="block text-[10px] text-stone">Miễn cước • 08:30 - 22:00</span>
            </div>
          </a>

          {/* Zalo OA */}
          <a
            href="https://zalo.me"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-washi text-ink transition group"
          >
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-bold shrink-0">
              💬
            </div>
            <div>
              <span className="block font-semibold group-hover:text-blue-600 transition">
                Chat Zalo OA
              </span>
              <span className="block text-[10px] text-stone">Tư vấn viên phản hồi ngay</span>
            </div>
          </a>

          {/* Tra cứu đơn hàng */}
          <Link
            to="/track-order"
            onClick={() => setIsMenuOpen(false)}
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-washi text-ink transition group"
          >
            <div className="w-8 h-8 rounded-lg bg-sand/15 text-sand flex items-center justify-center font-bold shrink-0">
              📦
            </div>
            <div>
              <span className="block font-semibold group-hover:text-ink transition">
                Tra Cứu Đơn Hàng
              </span>
              <span className="block text-[10px] text-stone">Kiểm tra lộ trình bưu tá</span>
            </div>
          </Link>

          {/* Hướng dẫn chọn size */}
          <Link
            to="/size-guide"
            onClick={() => setIsMenuOpen(false)}
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-washi text-ink transition group"
          >
            <div className="w-8 h-8 rounded-lg bg-stone/10 text-stone flex items-center justify-center font-bold shrink-0">
              📏
            </div>
            <div>
              <span className="block font-semibold group-hover:text-ink transition">
                Tính Size Chuẩn Xác
              </span>
              <span className="block text-[10px] text-stone">
                Gợi ý size theo chiều cao/cân nặng
              </span>
            </div>
          </Link>

          {/* FAQ */}
          <Link
            to="/faq"
            onClick={() => setIsMenuOpen(false)}
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-washi text-ink transition group"
          >
            <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center font-bold shrink-0">
              ❓
            </div>
            <div>
              <span className="block font-semibold group-hover:text-purple-600 transition">
                Câu Hỏi Thường Gặp
              </span>
              <span className="block text-[10px] text-stone">Chính sách đổi trả 30 ngày</span>
            </div>
          </Link>
        </div>
      </div>

      {/* 2. BUTTONS STACK */}
      <div className="flex items-center gap-3">
        {/* Back to Top Button */}
        <button
          type="button"
          id="h2t-back-to-top"
          onClick={scrollToTop}
          className={`${
            showBackToTop ? 'flex' : 'hidden'
          } w-12 h-12 rounded-full bg-white border border-stone-200 text-ink shadow-md hover:border-ink hover:bg-washi transition-all duration-300 items-center justify-center cursor-pointer`}
          title="Cuộn lên đầu trang"
          aria-label="Cuộn lên đầu trang"
        >
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 15.75l7.5-7.5 7.5 7.5" />
          </svg>
        </button>

        {/* Pill Label (Desktop) */}
        <div
          id="h2t-hub-label"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          className="hidden md:flex items-center gap-2 px-3.5 py-2 rounded-full bg-white/95 backdrop-blur-md text-ink text-xs font-semibold shadow-lg border border-stone-200 hover:border-ink hover:shadow-xl transition-all duration-300 cursor-pointer select-none"
          title="Mở menu hỗ trợ H2T"
        >
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span>Tư Vấn CSKH</span>
        </div>

        {/* Main Hub Trigger Button */}
        <button
          type="button"
          id="h2t-hub-toggle"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          className="relative w-14 h-14 sm:w-[58px] sm:h-[58px] rounded-full bg-ink text-white shadow-2xl hover:bg-neutral-800 ring-4 ring-white/95 hover:scale-105 active:scale-95 transition-all duration-300 flex items-center justify-center cursor-pointer group"
          title="Hỗ trợ trực tuyến H2T 24/7"
          aria-label="Trung tâm hỗ trợ H2T"
        >
          {/* Subtle Pulsing Aura Ring */}
          <span className="absolute -inset-1 rounded-full bg-ink/15 animate-pulse pointer-events-none -z-10"></span>

          {/* Animated Red Notification Badge */}
          <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-crimson opacity-75"></span>
            <span className="relative inline-flex rounded-full h-4 w-4 bg-crimson border-2 border-white shadow-xs"></span>
          </span>

          {/* Chat Icon */}
          <svg
            id="hub-icon-chat"
            className={`w-7 h-7 transition-transform duration-300 group-hover:scale-110 ${isMenuOpen ? 'hidden' : ''}`}
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a.75.75 0 01-.874-.875 5.97 5.97 0 011.05-3.036A8.17 8.17 0 013 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z"
            />
          </svg>

          {/* Close Icon */}
          <svg
            id="hub-icon-close"
            className={`w-7 h-7 ${isMenuOpen ? '' : 'hidden'}`}
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  );
}

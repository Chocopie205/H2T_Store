/**
 * Floating Contact Widget & Back-to-Top Button
 * Tự động hiển thị góc dưới bên phải màn hình:
 * - Nút Cuộn Lên Đầu Trang (Back to top) khi cuộn > 300px
 * - Nút Hỗ Trợ Khách Hàng (Floating Contact Hub) với menu tương tác:
 *   + Hotline 1800 8829
 *   + Chat Zalo OA
 *   + Chat Messenger
 *   + Hướng dẫn chọn size
 *   + Tra cứu đơn hàng nhanh
 */

import { liveChatWidget } from './liveChatWidget.js';

export const floatingContact = {
  init() {
    if (document.getElementById('h2t-floating-hub-root')) return;

    // Initialize Live Chat Modal
    try {
      liveChatWidget.init();
    } catch (e) {
      console.warn('Live chat widget init error:', e);
    }

    const isInsidePages = typeof window !== "undefined" && window.location.pathname.includes("/pages/");
    const pUrl = (p) => isInsidePages ? `./${p}` : `./pages/${p}`;

    const hubRoot = document.createElement('div');
    hubRoot.id = 'h2t-floating-hub-root';
    hubRoot.className = 'fixed bottom-6 right-5 sm:right-6 z-40 flex flex-col items-end gap-3';

    hubRoot.innerHTML = `
      <!-- 1. POPUP ACTION MENU -->
      <div 
        id="h2t-floating-menu" 
        class="hidden bg-white/95 backdrop-blur-md rounded-2xl border border-subtle shadow-2xl p-3 w-64 transition-all duration-300 transform origin-bottom-right"
      >
        <div class="px-3 py-2 border-b border-subtle flex items-center justify-between mb-1">
          <div>
            <span class="text-[10px] text-sand uppercase tracking-wider font-semibold block">Hỗ Trợ Trực Tuyến</span>
            <span class="text-xs font-bold text-ink">H2T LifeWear Hub</span>
          </div>
          <span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
        </div>

        <div class="space-y-1 text-xs">
          <!-- Live Chat Trực Tuyến H2T -->
          <button 
            type="button" 
            id="h2t-menu-livechat-btn" 
            class="w-full text-left flex items-center gap-3 px-3 py-2.5 rounded-xl bg-ink text-white hover:bg-neutral-800 transition group cursor-pointer shadow-xs mb-1"
          >
            <div class="w-8 h-8 rounded-lg bg-white/15 text-white flex items-center justify-center font-bold shrink-0">
              💬
            </div>
            <div>
              <span class="block font-semibold">Live Chat Trực Tuyến</span>
              <span class="block text-[10px] text-stone-300">Nhắn tin ngay với CSKH H2T</span>
            </div>
          </button>

          <!-- Hotline -->
          <a 
            href="tel:18008829" 
            class="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-washi text-ink transition group"
          >
            <div class="w-8 h-8 rounded-lg bg-crimson/10 text-crimson flex items-center justify-center font-bold shrink-0">
              📞
            </div>
            <div>
              <span class="block font-semibold group-hover:text-crimson transition">Hotline 1800 8829</span>
              <span class="block text-[10px] text-stone">Miễn cước • 08:30 - 22:00</span>
            </div>
          </a>

          <!-- Zalo OA -->
          <a 
            href="https://zalo.me" 
            target="_blank" 
            rel="noopener noreferrer" 
            class="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-washi text-ink transition group"
          >
            <div class="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-bold shrink-0">
              💬
            </div>
            <div>
              <span class="block font-semibold group-hover:text-blue-600 transition">Chat Zalo OA</span>
              <span class="block text-[10px] text-stone">Tư vấn viên phản hồi ngay</span>
            </div>
          </a>

          <!-- Tra cứu đơn hàng -->
          <a 
            href="${pUrl('track-order.html')}" 
            class="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-washi text-ink transition group"
          >
            <div class="w-8 h-8 rounded-lg bg-sand/15 text-sand flex items-center justify-center font-bold shrink-0">
              📦
            </div>
            <div>
              <span class="block font-semibold group-hover:text-ink transition">Tra Cứu Đơn Hàng</span>
              <span class="block text-[10px] text-stone">Kiểm tra lộ trình bưu tá</span>
            </div>
          </a>

          <!-- Hướng dẫn chọn size -->
          <a 
            href="${pUrl('size-guide.html')}" 
            class="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-washi text-ink transition group"
          >
            <div class="w-8 h-8 rounded-lg bg-stone/10 text-stone flex items-center justify-center font-bold shrink-0">
              📏
            </div>
            <div>
              <span class="block font-semibold group-hover:text-ink transition">Tính Size Chuẩn Xác</span>
              <span class="block text-[10px] text-stone">Gợi ý size theo chiều cao/cân nặng</span>
            </div>
          </a>

          <!-- FAQ -->
          <a 
            href="${pUrl('faq.html')}" 
            class="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-washi text-ink transition group"
          >
            <div class="w-8 h-8 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center font-bold shrink-0">
              ❓
            </div>
            <div>
              <span class="block font-semibold group-hover:text-purple-600 transition">Câu Hỏi Thường Gặp</span>
              <span class="block text-[10px] text-stone">Chính sách đổi trả 30 ngày</span>
            </div>
          </a>
        </div>
      </div>

      <!-- 2. BUTTONS STACK -->
      <div class="flex items-center gap-3">
        
        <!-- Back to Top Button -->
        <button 
          type="button" 
          id="h2t-back-to-top" 
          class="hidden w-12 h-12 rounded-full bg-white border border-stone-200 text-ink shadow-md hover:border-ink hover:bg-washi transition-all duration-300 items-center justify-center cursor-pointer"
          title="Cuộn lên đầu trang"
          aria-label="Cuộn lên đầu trang"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M4.5 15.75l7.5-7.5 7.5 7.5"/>
          </svg>
        </button>

        <!-- Pill Label (Desktop) -->
        <div 
          id="h2t-hub-label" 
          class="hidden md:flex items-center gap-2 px-3.5 py-2 rounded-full bg-white/95 backdrop-blur-md text-ink text-xs font-semibold shadow-lg border border-stone-200 hover:border-ink hover:shadow-xl transition-all duration-300 cursor-pointer select-none"
          title="Mở menu hỗ trợ H2T"
        >
          <span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span>Tư Vấn CSKH</span>
        </div>

        <!-- Main Hub Trigger Button: Enhanced Size (58px) & Prominent Aesthetic without being oversized -->
        <button 
          type="button" 
          id="h2t-hub-toggle" 
          class="relative w-14 h-14 sm:w-[58px] sm:h-[58px] rounded-full bg-ink text-white shadow-2xl hover:bg-neutral-800 ring-4 ring-white/95 hover:scale-105 active:scale-95 transition-all duration-300 flex items-center justify-center cursor-pointer group"
          title="Hỗ trợ trực tuyến H2T 24/7"
          aria-label="Trung tâm hỗ trợ H2T"
        >
          <!-- Subtle Pulsing Aura Ring -->
          <span class="absolute -inset-1 rounded-full bg-ink/15 animate-pulse pointer-events-none -z-10"></span>

          <!-- Animated Red Notification Badge -->
          <span class="absolute -top-0.5 -right-0.5 flex h-4 w-4">
            <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-crimson opacity-75"></span>
            <span class="relative inline-flex rounded-full h-4 w-4 bg-crimson border-2 border-white shadow-xs"></span>
          </span>

          <!-- Chat Icon: Clean, Balanced Size -->
          <svg id="hub-icon-chat" class="w-7 h-7 transition-transform duration-300 group-hover:scale-110" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a.75.75 0 01-.874-.875 5.97 5.97 0 011.05-3.036A8.17 8.17 0 013 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z"/>
          </svg>
          <!-- Close Icon -->
          <svg id="hub-icon-close" class="w-7 h-7 hidden" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/>
          </svg>
        </button>

      </div>
    `;

    document.body.appendChild(hubRoot);

    // Event listeners
    const backToTopBtn = hubRoot.querySelector('#h2t-back-to-top');
    const hubToggle = hubRoot.querySelector('#h2t-hub-toggle');
    const hubLabel = hubRoot.querySelector('#h2t-hub-label');
    const menu = hubRoot.querySelector('#h2t-floating-menu');
    const chatIcon = hubRoot.querySelector('#hub-icon-chat');
    const closeIcon = hubRoot.querySelector('#hub-icon-close');

    // Scroll listener for Back to top
    window.addEventListener('scroll', () => {
      if (window.scrollY > 300) {
        backToTopBtn.classList.remove('hidden');
        backToTopBtn.classList.add('flex');
      } else {
        backToTopBtn.classList.add('hidden');
        backToTopBtn.classList.remove('flex');
      }
    });

    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // Toggle menu
    const toggleMenu = () => {
      const isClosed = menu.classList.toggle('hidden');
      if (isClosed) {
        chatIcon.classList.remove('hidden');
        closeIcon.classList.add('hidden');
      } else {
        chatIcon.classList.add('hidden');
        closeIcon.classList.remove('hidden');
      }
    };

    hubToggle.addEventListener('click', toggleMenu);
    if (hubLabel) {
      hubLabel.addEventListener('click', toggleMenu);
    }

    const liveChatBtn = hubRoot.querySelector('#h2t-menu-livechat-btn');
    if (liveChatBtn) {
      liveChatBtn.addEventListener('click', () => {
        toggleMenu();
        liveChatWidget.open();
      });
    }

    // Close when click outside
    document.addEventListener('click', (e) => {
      if (!hubRoot.contains(e.target) && !menu.classList.contains('hidden')) {
        menu.classList.add('hidden');
        chatIcon.classList.remove('hidden');
        closeIcon.classList.add('hidden');
      }
    });
  }
};

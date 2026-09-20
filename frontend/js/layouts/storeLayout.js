/**
 * H2T LifeWear - Store Layout Helper
 * Tự động gắn Header, Footer, Floating Contact, Search Modal cho mọi trang store
 */

import { renderHeader } from '../components/header.js';
import { renderFooter } from '../components/footer.js';

export const storeLayout = {
  /**
   * Khởi tạo toàn bộ layout cửa hàng trên trang hiện tại
   * @param {object} options - { headerId, footerId, isSolidWhite }
   */
  init(options = {}) {
    const headerId = options.headerId || 'header-root';
    const footerId = options.footerId || 'footer-root';
    const isSolidWhite = options.isSolidWhite !== false;

    // 1. Render Header nếu có container
    if (document.getElementById(headerId)) {
      renderHeader(headerId, { isSolidWhite });
    }

    // 2. Render Footer nếu có container
    if (document.getElementById(footerId)) {
      renderFooter(footerId);
    }

    // 3. Gắn nút cuộn lên đầu trang (Back to top) nếu chưa có
    this.initBackToTopButton();
  },

  initBackToTopButton() {
    if (document.getElementById('h2t-back-to-top')) return;

    const btn = document.createElement('button');
    btn.id = 'h2t-back-to-top';
    btn.className = 'fixed bottom-6 left-6 z-40 w-11 h-11 rounded-full bg-white text-ink border border-stone-200 shadow-md flex items-center justify-center transition-all duration-300 opacity-0 pointer-events-none hover:bg-stone-50 hover:shadow-lg cursor-pointer';
    btn.setAttribute('aria-label', 'Cuộn lên đầu trang');
    btn.innerHTML = `
      <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" d="M4.5 15.75l7.5-7.5 7.5 7.5"/>
      </svg>
    `;

    document.body.appendChild(btn);

    window.addEventListener('scroll', () => {
      if (window.scrollY > 400) {
        btn.classList.remove('opacity-0', 'pointer-events-none');
      } else {
        btn.classList.add('opacity-0', 'pointer-events-none');
      }
    });

    btn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
};

export default storeLayout;

/**
 * H2T LifeWear - Global Search Modal Component
 * Tìm kiếm tức thì toàn trang, kích hoạt bằng Ctrl + K hoặc icon tìm kiếm
 */

import { productService, removeVietnameseTones } from '../services/productService.js';
import { formatVND } from '../utils/formatters.js';

let modalEl = null;

export const searchModal = {
  /**
   * Khởi tạo lắng nghe phím tắt Ctrl + K / Cmd + K
   */
  init() {
    if (typeof window === 'undefined') return;

    window.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        this.open();
      } else if (e.key === 'Escape' && modalEl) {
        this.close();
      }
    });

    // Bắt sự kiện click vào các nút trigger tìm kiếm trên header
    const triggers = document.querySelectorAll('#header-search-btn, #header-mobile-search-trigger, [data-open-search]');
    triggers.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        this.open();
      });
    });
  },

  open() {
    if (!modalEl) {
      this.createModal();
    }

    modalEl.classList.remove('hidden');
    requestAnimationFrame(() => {
      modalEl.classList.remove('opacity-0');
      const dialog = modalEl.querySelector('#search-modal-dialog');
      if (dialog) {
        dialog.classList.remove('scale-95');
        dialog.classList.add('scale-100');
      }
      const input = modalEl.querySelector('#global-search-input');
      if (input) {
        input.value = '';
        input.focus();
      }
      this.renderResults('');
    });

    document.body.style.overflow = 'hidden';
  },

  close() {
    if (!modalEl) return;
    modalEl.classList.add('opacity-0');
    const dialog = modalEl.querySelector('#search-modal-dialog');
    if (dialog) {
      dialog.classList.remove('scale-100');
      dialog.classList.add('scale-95');
    }
    setTimeout(() => {
      modalEl.classList.add('hidden');
      document.body.style.overflow = '';
    }, 200);
  },

  createModal() {
    const isInsidePages = typeof window !== 'undefined' && window.location.pathname.includes('/pages/');
    const pUrl = (id) => isInsidePages ? `./product-detail.html?id=${id}` : `./pages/product-detail.html?id=${id}`;

    modalEl = document.createElement('div');
    modalEl.id = 'h2t-search-modal';
    modalEl.className = 'fixed inset-0 z-[9999] bg-black/65 backdrop-blur-xs flex items-start justify-center pt-16 sm:pt-24 px-4 transition-opacity duration-300 opacity-0 hidden';

    modalEl.innerHTML = `
      <div id="search-modal-dialog" class="bg-white w-full max-w-2xl rounded-3xl shadow-2xl border border-stone-200 overflow-hidden flex flex-col transform transition-all duration-300 scale-95 max-h-[80vh]">
        
        <!-- Search Input Bar -->
        <div class="p-4 sm:p-5 border-b border-stone-200 flex items-center gap-3 bg-stone-50/60">
          <svg class="w-5 h-5 text-stone-400 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"></path>
          </svg>
          <input 
            type="text" 
            id="global-search-input"
            placeholder="Tìm kiếm sơ mi, linen, quần âu, áo khoác... (Nhấn ESC để đóng)" 
            class="w-full bg-transparent text-sm sm:text-base text-ink placeholder-stone-400 focus:outline-none"
            autocomplete="off"
          />
          <span class="hidden sm:inline-block px-2 py-0.5 rounded-md bg-stone-200/80 text-[10px] font-mono text-stone-600 font-semibold">ESC</span>
          <button type="button" id="close-search-modal-btn" class="text-stone-400 hover:text-ink text-sm p-1 cursor-pointer">✕</button>
        </div>

        <!-- Hot Search Keywords -->
        <div class="px-5 py-3 bg-white border-b border-stone-100 flex items-center gap-2 overflow-x-auto no-scrollbar text-xs">
          <span class="text-stone-400 font-medium shrink-0">Từ khóa hot:</span>
          <button type="button" class="hot-tag px-2.5 py-1 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-600 cursor-pointer shrink-0 transition" data-tag="Oxford">Áo Sơ Mi Oxford</button>
          <button type="button" class="hot-tag px-2.5 py-1 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-600 cursor-pointer shrink-0 transition" data-tag="Linen">French Linen</button>
          <button type="button" class="hot-tag px-2.5 py-1 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-600 cursor-pointer shrink-0 transition" data-tag="Smart-Fit">Quần Âu Smart-Fit</button>
          <button type="button" class="hot-tag px-2.5 py-1 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-600 cursor-pointer shrink-0 transition" data-tag="Supima">Polo Supima</button>
        </div>

        <!-- Search Results List -->
        <div id="search-modal-results" class="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3 divide-y divide-stone-100">
          <!-- Populated dynamically -->
        </div>

      </div>
    `;

    document.body.appendChild(modalEl);

    // Event listeners
    modalEl.addEventListener('click', (e) => {
      if (e.target === modalEl) this.close();
    });

    modalEl.querySelector('#close-search-modal-btn')?.addEventListener('click', () => this.close());

    const input = modalEl.querySelector('#global-search-input');
    if (input) {
      input.addEventListener('input', (e) => {
        this.renderResults(e.target.value.trim());
      });
    }

    const hotTags = modalEl.querySelectorAll('.hot-tag');
    hotTags.forEach(tag => {
      tag.addEventListener('click', () => {
        const text = tag.getAttribute('data-tag');
        if (input) {
          input.value = text;
          this.renderResults(text);
        }
      });
    });
  },

  renderResults(query = '') {
    if (!modalEl) return;
    const resultsContainer = modalEl.querySelector('#search-modal-results');
    if (!resultsContainer) return;

    const isInsidePages = typeof window !== 'undefined' && window.location.pathname.includes('/pages/');
    const pUrl = (id) => isInsidePages ? `./product-detail.html?id=${id}` : `./pages/product-detail.html?id=${id}`;

    const allProducts = productService.getAllProducts();
    let matched = allProducts;
    if (query) {
      const qLower = query.toLowerCase();
      const qTones = removeVietnameseTones(query);
      matched = allProducts.filter(p => {
        const nameLower = (p.name || '').toLowerCase();
        const nameTones = removeVietnameseTones(p.name);
        const catLower = (p.subCategory || p.subCategoryName || p.group || p.groupSlug || '').toLowerCase();
        const catTones = removeVietnameseTones(p.subCategory || p.subCategoryName || p.group || p.groupSlug);
        const descLower = (p.description || '').toLowerCase();
        const descTones = removeVietnameseTones(p.description);

        return nameLower.includes(qLower) || (qTones && nameTones.includes(qTones)) ||
               catLower.includes(qLower) || (qTones && catTones.includes(qTones)) ||
               descLower.includes(qLower) || (qTones && descTones.includes(qTones)) ||
               (p.materials && p.materials.some(m => m.toLowerCase().includes(qLower) || (qTones && removeVietnameseTones(m).includes(qTones)))) ||
               (p.material && (p.material.toLowerCase().includes(qLower) || (qTones && removeVietnameseTones(p.material).includes(qTones))));
      });
    } else {
      matched = allProducts.slice(0, 5); // Gợi ý mặc định 5 sản phẩm nổi bật
    }

    if (matched.length === 0) {
      resultsContainer.innerHTML = `
        <div class="py-12 text-center text-stone-400 text-xs">
          <svg class="w-8 h-8 mx-auto mb-2 text-stone-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path>
          </svg>
          Không tìm thấy sản phẩm phù hợp với "${query}". Hãy thử tìm kiếm với từ khóa khác!
        </div>
      `;
      return;
    }

    resultsContainer.innerHTML = matched.map(p => `
      <a href="${pUrl(p.id)}" class="pt-3 first:pt-0 flex items-center justify-between gap-4 p-2 rounded-2xl hover:bg-stone-50 transition group">
        <div class="flex items-center gap-3.5 min-w-0">
          <img src="${p.thumbnail || (p.images && p.images[0]) || ''}" alt="${p.name}" class="w-12 h-14 object-cover rounded-xl bg-stone-100 border border-stone-200 shrink-0" onerror="this.src='https://images.unsplash.com/photo-1544441893-675973e31985?q=80&w=150'" />
          <div class="min-w-0">
            <h4 class="text-xs sm:text-sm font-semibold text-ink group-hover:text-crimson transition truncate">${p.name}</h4>
            <div class="text-[11px] text-stone font-light truncate mt-0.5">${p.subCategory || 'LifeWear'} · ${p.colors ? p.colors.length : 1} màu sắc</div>
          </div>
        </div>
        <div class="text-right shrink-0">
          <div class="text-xs sm:text-sm font-bold text-ink">${formatVND(p.price)}</div>
          ${p.originalPrice ? `<div class="text-[10px] text-stone line-through">${formatVND(p.originalPrice)}</div>` : ''}
        </div>
      </a>
    `).join('');
  }
};

// Tự động khởi tạo khi DOM sẵn sàng
if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => searchModal.init());
  } else {
    searchModal.init();
  }
}

export default searchModal;

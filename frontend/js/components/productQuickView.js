/**
 * H2T LifeWear - Product Quick View Modal Component
 * Cho phép khách hàng xem nhanh hình ảnh, màu sắc, kích thước và thêm vào giỏ hàng trực tiếp
 */

import { productService } from '../services/productService.js';
import { cartService } from '../services/cartService.js';
import { showToast } from './toastNotification.js';
import { formatVND } from '../utils/formatters.js';

let quickViewEl = null;

export const productQuickView = {
  async open(productId) {
    let product = productService.getProductById(productId);
    if (!product) {
      product = await productService.fetchProductById(productId);
    }
    if (!product) {
      showToast('Không tìm thấy thông tin sản phẩm.', 'error');
      return;
    }

    if (quickViewEl) quickViewEl.remove();

    const isInsidePages = typeof window !== 'undefined' && window.location.pathname.includes('/pages/');
    const detailUrl = isInsidePages ? `./product-detail.html?id=${product.id}` : `./pages/product-detail.html?id=${product.id}`;

    let selectedColor = product.colors && product.colors.length > 0 ? product.colors[0] : { name: 'Tiêu chuẩn', hex: '#333333' };
    let selectedSize = product.sizes && product.sizes.length > 0 ? product.sizes[0] : 'M';
    let currentQty = 1;

    quickViewEl = document.createElement('div');
    quickViewEl.id = 'h2t-quick-view-modal';
    quickViewEl.className = 'fixed inset-0 z-[9999] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 transition-opacity duration-300 opacity-0';

    const images = product.images && product.images.length > 0 ? product.images : [product.thumbnail || 'https://images.unsplash.com/photo-1544441893-675973e31985?q=80&w=600'];

    quickViewEl.innerHTML = `
      <div id="quick-view-dialog" class="bg-white w-full max-w-3xl rounded-3xl shadow-2xl border border-stone-200 overflow-hidden flex flex-col md:flex-row transform transition-all duration-300 scale-95 max-h-[90vh]">
        
        <!-- Left: Product Image Gallery -->
        <div class="md:w-1/2 bg-stone-100 relative min-h-[300px] md:min-h-[440px] flex items-center justify-center">
          <img id="qv-main-image" src="${images[0]}" alt="${product.name}" class="w-full h-full object-cover max-h-[440px]" />
          <div class="absolute top-3 left-3 bg-white/90 backdrop-blur-xs px-2.5 py-1 rounded-full text-[10px] font-mono font-semibold uppercase text-ink">
            ${product.subCategory || 'LifeWear'}
          </div>
        </div>

        <!-- Right: Details & Variant Selection -->
        <div class="md:w-1/2 p-6 sm:p-8 flex flex-col justify-between overflow-y-auto">
          <div>
            <!-- Header with Close Button -->
            <div class="flex items-start justify-between gap-4 mb-2">
              <h3 class="font-sans text-lg sm:text-xl font-bold text-ink leading-snug">${product.name}</h3>
              <button type="button" id="close-quick-view-btn" class="w-8 h-8 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-500 hover:text-ink flex items-center justify-center text-sm font-bold cursor-pointer transition shrink-0">
                ✕
              </button>
            </div>

            <!-- Price & Stock -->
            <div class="flex items-baseline gap-3 mb-4">
              <span class="text-xl sm:text-2xl font-bold text-ink">${formatVND(product.price)}</span>
              ${product.originalPrice ? `<span class="text-xs text-stone line-through font-mono">${formatVND(product.originalPrice)}</span>` : ''}
              <span class="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">Còn hàng</span>
            </div>

            <!-- Description -->
            <p class="text-xs text-stone-600 font-light leading-relaxed mb-6">
              ${product.description ? (product.description.length > 140 ? product.description.substring(0, 140) + '...' : product.description) : 'Chất liệu sợi tự nhiên thân thiện với làn da, mang lại cảm giác thoáng mát tối đa.'}
            </p>

            <!-- Color Options -->
            <div class="mb-4">
              <div class="flex items-center justify-between mb-2">
                <span class="text-xs font-semibold text-ink">Màu sắc:</span>
                <span id="qv-selected-color-name" class="text-xs text-stone font-mono">${selectedColor.name}</span>
              </div>
              <div class="flex items-center gap-2">
                ${(product.colors || []).map((col, idx) => `
                  <button type="button" class="qv-color-btn w-6 h-6 rounded-full border-2 transition cursor-pointer ${idx === 0 ? 'border-ink scale-110' : 'border-transparent hover:scale-105'}" style="background-color: ${col.hex}" data-name="${col.name}" title="${col.name}"></button>
                `).join('')}
              </div>
            </div>

            <!-- Size Options -->
            <div class="mb-6">
              <div class="flex items-center justify-between mb-2">
                <span class="text-xs font-semibold text-ink">Kích thước:</span>
                <span id="qv-selected-size-name" class="text-xs text-stone font-mono">Size ${selectedSize}</span>
              </div>
              <div class="flex items-center gap-2">
                ${(product.sizes || ['S', 'M', 'L', 'XL']).map((sz, idx) => `
                  <button type="button" class="qv-size-btn px-3 py-1.5 rounded-xl border text-xs font-medium transition cursor-pointer ${idx === 0 ? 'border-ink bg-ink text-white' : 'border-stone-200 bg-white text-stone-700 hover:border-stone-400'}" data-size="${sz}">${sz}</button>
                `).join('')}
              </div>
            </div>
          </div>

          <!-- Add to Cart & Full Details Button -->
          <div class="space-y-2 pt-4 border-t border-stone-100">
            <button type="button" id="qv-add-cart-btn" class="w-full py-3.5 rounded-full bg-ink hover:bg-neutral-800 text-white text-xs font-semibold uppercase tracking-wider transition cursor-pointer shadow-sm active:scale-98 flex items-center justify-center gap-2">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007z"/></svg>
              <span>Thêm Vào Giỏ Hàng</span>
            </button>
            <a href="${detailUrl}" class="block text-center text-xs text-stone-500 hover:text-ink font-medium py-1 transition">
              Xem toàn bộ thông số chi tiết & đánh giá &rarr;
            </a>
          </div>

        </div>

      </div>
    `;

    document.body.appendChild(quickViewEl);

    // Fade-in animation
    requestAnimationFrame(() => {
      quickViewEl.classList.remove('opacity-0');
      const dialog = quickViewEl.querySelector('#quick-view-dialog');
      if (dialog) {
        dialog.classList.remove('scale-95');
        dialog.classList.add('scale-100');
      }
    });

    document.body.style.overflow = 'hidden';

    // Event listeners
    const closeBtn = quickViewEl.querySelector('#close-quick-view-btn');
    const close = () => {
      quickViewEl.classList.add('opacity-0');
      const dialog = quickViewEl.querySelector('#quick-view-dialog');
      if (dialog) {
        dialog.classList.remove('scale-100');
        dialog.classList.add('scale-95');
      }
      setTimeout(() => {
        quickViewEl.remove();
        document.body.style.overflow = '';
      }, 200);
    };

    closeBtn?.addEventListener('click', close);
    quickViewEl.addEventListener('click', (e) => {
      if (e.target === quickViewEl) close();
    });

    // Color buttons
    const colorBtns = quickViewEl.querySelectorAll('.qv-color-btn');
    colorBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        colorBtns.forEach(b => {
          b.classList.remove('border-ink', 'scale-110');
          b.classList.add('border-transparent');
        });
        btn.classList.add('border-ink', 'scale-110');
        btn.classList.remove('border-transparent');
        const colName = btn.getAttribute('data-name');
        selectedColor = { name: colName };
        quickViewEl.querySelector('#qv-selected-color-name').textContent = colName;
      });
    });

    // Size buttons
    const sizeBtns = quickViewEl.querySelectorAll('.qv-size-btn');
    sizeBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        sizeBtns.forEach(b => {
          b.classList.remove('border-ink', 'bg-ink', 'text-white');
          b.classList.add('border-stone-200', 'bg-white', 'text-stone-700');
        });
        btn.classList.add('border-ink', 'bg-ink', 'text-white');
        btn.classList.remove('border-stone-200', 'bg-white', 'text-stone-700');
        selectedSize = btn.getAttribute('data-size');
        quickViewEl.querySelector('#qv-selected-size-name').textContent = `Size ${selectedSize}`;
      });
    });

    // Add to cart button
    quickViewEl.querySelector('#qv-add-cart-btn')?.addEventListener('click', async () => {
      try {
        await cartService.addItem({
          id: product.id,
          name: product.name,
          price: product.price,
          image: images[0],
          color: selectedColor.name || selectedColor.hex || '#1A1A1A',
          size: selectedSize,
          quantity: 1
        });
        showToast(`Đã thêm ${product.name} (Màu: ${selectedColor.name} / Size: ${selectedSize}) vào giỏ hàng!`, 'success');
        close();
        if (typeof window !== 'undefined' && window.cartDrawer) {
          window.cartDrawer.open();
        }
      } catch (err) {
        showToast(err.message || 'Vui lòng đăng nhập để thêm sản phẩm vào giỏ hàng', 'info');
      }
    });
  }
};

export default productQuickView;

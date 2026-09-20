/**
 * Component ProductCard
 * Phong cách Uniqlo LifeWear Minimalist:
 * - Ảnh chụp studio chân dung nền sáng, tỉ lệ 3:4
 * - Hàng 1 dưới ảnh: Các chấm tròn màu sắc (màu đang chọn có viền bao quanh) + Biểu tượng tim yêu thích ở góc phải
 * - Hàng 2: Tên sản phẩm chữ thường trang nhã (line-clamp 2 dòng chuẩn chỉn)
 * - Hàng 3: Giá bán (in đậm, màu đỏ #E60012 nếu giảm giá kèm giá gốc gạch ngang; màu đen nếu nguyên giá, đuôi VND)
 */

import { wishlistService } from '../services/wishlistService.js';
import { inventoryService } from '../services/inventoryService.js';

export function renderProductCard(product) {
  const isInsidePages = typeof window !== "undefined" && window.location.pathname.includes("/pages/");
  const detailBase = isInsidePages ? "./product-detail.html" : "./pages/product-detail.html";

  // Kiểm tra trạng thái tồn kho thực tế
  const inv = inventoryService.getInventory(product.id, product);
  const isOutOfStock = inv.stock <= 0;

  // Format giá dạng: 980.000 VND
  const formatPrice = (num) => new Intl.NumberFormat('vi-VN').format(num) + ' VND';
  const hasSale = product.originalPrice && product.originalPrice > product.price;
  const discountPercent = hasSale ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100) : 0;
  const isSaved = wishlistService.isInWishlist(product.id);

  // Danh sách chấm màu
  const colors = product.colors && product.colors.length > 0 
    ? product.colors 
    : ['#EFEFEA', '#333333'];

  return `
    <div class="product-card group relative flex flex-col justify-between select-none bg-white rounded-2xl border ${isOutOfStock ? 'border-stone-200/60 opacity-90' : 'border-stone-200/80'} p-2.5 sm:p-3 hover:border-ink/30 hover:shadow-[0_12px_28px_rgba(0,0,0,0.08)] hover:-translate-y-1 transition-all duration-300">
      
      <!-- Product Image Container with rounded frame & subtle border -->
      <div class="relative aspect-[3/4] bg-[#F5F5F3] rounded-xl overflow-hidden mb-2.5 border border-black/[0.04]">
        <a href="${detailBase}?id=${product.id}" class="block w-full h-full relative">
          <img 
            src="${product.coverImage || product.image || (product.images && product.images[0]) || product.thumbnail || ''}" 
            alt="${product.name}" 
            loading="lazy"
            class="w-full h-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.04] ${isOutOfStock ? 'grayscale contrast-75 opacity-70' : ''}"
          />
          ${isOutOfStock ? `
            <div class="absolute inset-0 bg-stone-950/40 backdrop-blur-[1px] flex items-center justify-center p-2">
              <span class="px-3 py-1 rounded-full bg-stone-900/90 text-white font-bold text-[10px] sm:text-[11px] uppercase tracking-wider shadow-lg border border-white/20 select-none">
                HẾT HÀNG
              </span>
            </div>
          ` : ''}
        </a>

        <!-- Top Badges: Discount or NEW -->
        <div class="absolute top-2 left-2 z-10 flex flex-col gap-1 pointer-events-none">
          ${isOutOfStock ? `
            <span class="bg-rose-600 text-white text-[9px] font-bold px-2 py-0.5 rounded-full shadow-xs tracking-wider uppercase">
              Tạm hết
            </span>
          ` : (hasSale ? `
            <span class="bg-crimson text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-xs tracking-wider">
              -${discountPercent}%
            </span>
          ` : (product.isNew ? `
            <span class="bg-ink/90 text-white text-[10px] font-semibold px-2 py-0.5 rounded-full shadow-xs tracking-wider">
              MỚI
            </span>
          ` : ''))}
        </div>

        <!-- Wishlist Heart Button (Góc trên bên phải với viền tròn mờ tinh tế - Min 36px touch target) -->
        <button 
          type="button" 
          onclick="event.preventDefault(); event.stopPropagation(); window.wishlistService ? window.wishlistService.toggleWishlist('${product.id}') : null;"
          data-wishlist-id="${product.id}"
          class="wishlist-btn absolute top-2 right-2 z-10 w-9 h-9 min-w-[36px] min-h-[36px] rounded-full bg-white/90 hover:bg-white backdrop-blur-sm text-stone hover:text-crimson border border-black/[0.06] flex items-center justify-center shadow-xs transition duration-200 cursor-pointer active:scale-90 ${isSaved ? 'is-active' : ''}"
          title="${isSaved ? 'Bỏ yêu thích' : 'Thêm vào yêu thích'}"
          aria-label="Thêm vào yêu thích"
        >
          <svg class="w-4 h-4 transition-colors" fill="${isSaved ? '#e60012' : 'none'}" stroke="currentColor" stroke-width="1.6" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"/>
          </svg>
        </button>

        <!-- Quick View button on hover -->
        <div class="absolute bottom-2 inset-x-2 z-10 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 pointer-events-auto">
          <a 
            href="${detailBase}?id=${product.id}" 
            class="w-full flex items-center justify-center gap-1.5 py-1.5 px-3 bg-white/95 hover:bg-ink text-ink hover:text-white backdrop-blur-sm text-[11px] font-semibold rounded-lg shadow-sm border border-subtle transition-all duration-200"
          >
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z"/>
              <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
            </svg>
            <span>Xem chi tiết</span>
          </a>
        </div>
      </div>

      <!-- Product Meta -->
      <div class="flex flex-col flex-grow">
        
        <!-- Row: Color Swatches & Sales info -->
        <div class="flex items-center justify-between gap-2 min-h-[20px] mb-1.5">
          <!-- Color swatches -->
          <div class="flex items-center gap-1.5 flex-wrap">
            ${colors.map((c, index) => {
              if (index === 0) {
                return `
                  <span class="w-4 h-4 rounded-full p-[1.5px] border border-ink flex items-center justify-center cursor-pointer" title="Màu sắc hiện tại">
                    <span class="w-full h-full rounded-full border border-black/10" style="background-color: ${c}"></span>
                  </span>
                `;
              }
              return `
                <span class="w-3 h-3 rounded-full border border-subtle hover:scale-110 transition cursor-pointer" style="background-color: ${c}" title="Tùy chọn màu"></span>
              `;
            }).join('')}
          </div>

          <!-- Rating or sold count -->
          ${product.rating ? `
            <div class="flex items-center gap-1 text-[11px] text-stone">
              <svg class="w-3 h-3 text-amber-500 fill-current" viewBox="0 0 20 20">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
              </svg>
              <span class="font-medium text-ink">${product.rating}</span>
            </div>
          ` : ''}
        </div>

        <!-- Product Name -->
        <h3 class="font-sans text-xs sm:text-[13px] font-medium text-ink leading-snug line-clamp-2 min-h-[2.4rem] mb-1.5">
          <a href="${detailBase}?id=${product.id}" class="hover:text-crimson transition-colors">
            ${product.name}
          </a>
        </h3>

        <!-- Price Row -->
        <div class="flex items-baseline flex-wrap justify-between gap-x-2 gap-y-0.5 mt-auto pt-1 border-t border-subtle/50">
          <div class="flex items-baseline gap-2">
            ${hasSale ? `
              <span class="font-sans text-xs sm:text-sm font-bold text-crimson tracking-tight">
                ${formatPrice(product.price)}
              </span>
              <span class="font-sans text-[11px] sm:text-xs text-stone line-through font-normal">
                ${formatPrice(product.originalPrice)}
              </span>
            ` : `
              <span class="font-sans text-xs sm:text-sm font-bold text-ink tracking-tight">
                ${formatPrice(product.price)}
              </span>
            `}
          </div>
          ${isOutOfStock ? `
            <span class="text-[10px] font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full border border-rose-200">
              Hết hàng
            </span>
          ` : ''}
        </div>

      </div>
    </div>
  `;
}

// Global reactive listener to sync all product card heart states across the page
if (typeof window !== 'undefined' && !window.__productCardWishlistListener) {
  window.__productCardWishlistListener = true;
  window.addEventListener('h2t:wishlist-updated', (e) => {
    const { productId, isSaved } = e.detail || {};
    if (!productId) return;
    document.querySelectorAll(`.wishlist-btn[data-wishlist-id="${productId}"]`).forEach(btn => {
      if (isSaved) {
        btn.classList.add('is-active');
        btn.title = 'Bỏ yêu thích';
        const svg = btn.querySelector('svg');
        if (svg) svg.setAttribute('fill', '#e60012');
      } else {
        btn.classList.remove('is-active');
        btn.title = 'Thêm vào yêu thích';
        const svg = btn.querySelector('svg');
        if (svg) svg.setAttribute('fill', 'none');
      }
    });
  });
}


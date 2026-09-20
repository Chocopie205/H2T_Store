/**
 * wishlist.js
 * Trang Danh Sách Sản Phẩm Yêu Thích (Wishlist Page) - H2T LifeWear 2026:
 * - Hiển thị các sản phẩm mà người dùng đã bấm lưu (Heart Icon)
 * - Tự động cập nhật tức thì khi thêm / xóa sản phẩm
 * - Thao tác 1-click: "Thêm vào giỏ hàng", "Mua ngay", "Xóa khỏi yêu thích", "Chuyển tất cả vào giỏ"
 * - Giao diện chuẩn Japanese Minimalist LifeWear
 */

import { wishlistService } from '../../services/wishlistService.js';
import { productService } from '../../services/productService.js';
import { cartService } from '../../services/cartService.js';
import { authService } from '../../services/authService.js';
import { cartDrawer } from '../../components/cartDrawer.js';
import { showToast } from '../../components/toastNotification.js';

export async function initWishlistPage(rootId = 'wishlist-root') {
  const root = document.getElementById(rootId);
  if (!root) {
    console.error(`Root #${rootId} không tồn tại`);
    return;
  }

  // Hiển thị trạng thái đang tải ban đầu
  root.innerHTML = `
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
      <div class="w-9 h-9 border-2 border-ink border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
      <p class="text-xs text-stone tracking-wide">Đang đồng bộ danh sách sản phẩm yêu thích...</p>
    </div>
  `;

  // Đảm bảo cả danh sách ID từ API lẫn toàn bộ danh mục sản phẩm từ backend API đều đã tải xong
  await Promise.all([
    wishlistService.refresh(),
    productService.ensureLoaded()
  ]);

  function render() {
    const user = authService.getCurrentUser();
    const isAdmin = user && (user.role === 'admin' || user.email === 'admin@h2tstore.vn' || user.username === 'admin');

    if (isAdmin) {
      root.innerHTML = `
        <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 text-center select-none">
          <div class="w-16 h-16 rounded-2xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center text-2xl mx-auto mb-4">
            🛡️
          </div>
          <h1 class="font-editorial text-3xl font-light italic text-ink mb-2">Chế Độ Quản Trị Viên</h1>
          <p class="text-xs text-stone max-w-md mx-auto mb-6 font-light leading-relaxed">
            Danh sách yêu thích là tính năng mua sắm dành riêng cho tài khoản Khách Hàng.
          </p>
          <a href="./admin.html" class="inline-flex items-center gap-2 px-8 py-3 bg-ink hover:bg-neutral-800 text-white text-xs font-semibold rounded-full shadow-sm">
            <span>Vào Cổng Quản Trị Hệ Thống &rarr;</span>
          </a>
        </div>
      `;
      return;
    }

    const products = wishlistService.getWishlistProducts();
    const count = products.length;

    if (count === 0) {
      root.innerHTML = `
        <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 text-center select-none">
          <!-- Breadcrumb -->
          <nav class="flex items-center justify-center gap-2 text-xs text-stone mb-10" aria-label="Breadcrumb">
            <a href="../index.html" class="hover:text-ink transition">Trang chủ</a>
            <span class="text-stone-300">/</span>
            <span class="text-ink font-medium">Sản phẩm yêu thích</span>
          </nav>

          <!-- Empty Heart Icon -->
          <div class="w-20 h-20 rounded-full bg-washi border border-stone-200 flex items-center justify-center text-stone-400 mx-auto mb-5 shadow-xs">
            <svg class="w-9 h-9" fill="none" stroke="currentColor" stroke-width="1.3" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"/>
            </svg>
          </div>

          <h1 class="font-editorial text-3xl sm:text-4xl font-light italic text-ink mb-3">
            Danh sách yêu thích đang trống
          </h1>
          <p class="text-xs text-stone max-w-md mx-auto mb-8 font-light leading-relaxed">
            Bạn chưa lưu trang phục nào vào danh sách này. Hãy nhấn vào biểu tượng trái tim trên các sản phẩm bạn ưng ý để dễ dàng xem lại bất cứ lúc nào!
          </p>

          <a href="./catalog.html" class="inline-flex items-center gap-2 px-8 py-3.5 bg-ink hover:bg-neutral-800 text-white text-xs font-semibold rounded-full shadow-sm transition-all duration-200 group">
            <span>Khám Phá Bộ Sưu Tập Ngay</span>
            <span class="group-hover:translate-x-1 transition-transform">&rarr;</span>
          </a>
        </div>
      `;
      return;
    }

    root.innerHTML = `
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        
        <!-- Breadcrumb -->
        <nav class="flex items-center gap-2 text-xs text-stone mb-6" aria-label="Breadcrumb">
          <a href="../index.html" class="hover:text-ink transition">Trang chủ</a>
          <span class="text-stone-300">/</span>
          <span class="text-ink font-medium">Sản phẩm yêu thích</span>
        </nav>

        <!-- Top Header Section -->
        <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 mb-8 border-b border-stone-200/80">
          <div>
            <div class="inline-flex items-center gap-2 mb-2">
              <span class="w-5 h-5 rounded-md bg-rose-500 text-white flex items-center justify-center font-bold text-[10px] shadow-2xs">♥</span>
              <span class="text-[11px] font-mono tracking-widest uppercase text-stone">Saved Items (${count})</span>
            </div>
            <h1 class="font-editorial text-3xl sm:text-4xl text-ink font-light italic">
              Sản Phẩm Yêu Thích
            </h1>
            <p class="text-xs text-stone mt-1 font-light">
              Những thiết kế LifeWear được bạn lưu lại để cân nhắc và mua sắm.
            </p>
          </div>

          <!-- Quick Action Buttons -->
          <div class="flex items-center gap-3 shrink-0">
            <button 
              type="button" 
              id="clear-all-wishlist-btn"
              class="px-4 py-2 rounded-xl text-xs text-stone hover:text-crimson hover:bg-rose-50 border border-stone-200 transition font-medium cursor-pointer"
            >
              Xóa tất cả
            </button>

            <button 
              type="button" 
              id="add-all-to-cart-btn"
              class="px-5 py-2 rounded-xl bg-ink hover:bg-neutral-800 text-white text-xs font-semibold shadow-xs transition flex items-center gap-1.5 cursor-pointer active:scale-95"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25c-.67 0-1.19-.578-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007z"/>
              </svg>
              <span>Thêm tất cả vào giỏ</span>
            </button>
          </div>
        </div>

        <!-- Wishlist Grid -->
        <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          ${products.map(product => {
            const hasSale = product.originalPrice && product.originalPrice > product.price;
            const discountPercent = hasSale ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100) : 0;
            const primaryColor = product.colors && product.colors.length > 0 ? product.colors[0].hex : '#1a1a1a';
            const defaultSize = product.sizes && product.sizes.length > 0 ? product.sizes[0] : 'M';

            return `
              <div class="group relative bg-white rounded-2xl border border-stone-200/90 shadow-2xs hover:shadow-md transition-all duration-300 flex flex-col overflow-hidden" data-product-card="${product.id}">
                
                <!-- Image Container -->
                <div class="relative aspect-[3/4] bg-neutral-100 overflow-hidden">
                  <a href="./product-detail.html?id=${product.id}" class="block w-full h-full">
                    <img 
                      src="${product.coverImage || product.image || (product.images && product.images[0]) || ''}" 
                      alt="${product.name}" 
                      class="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />
                  </a>

                  <!-- Top Left Badges: Sale or NEW -->
                  <div class="absolute top-2 left-2 flex flex-col gap-1 z-10 pointer-events-none" style="top: 10px; left: 10px;">
                    ${hasSale ? `
                      <span class="bg-crimson text-white text-[10px] font-bold px-2 py-0.5 rounded shadow-2xs">
                        -${discountPercent}%
                      </span>
                    ` : (product.isNew ? `
                      <span class="bg-ink text-white text-[10px] font-bold px-2 py-0.5 rounded shadow-2xs">
                        MỚI
                      </span>
                    ` : '')}
                  </div>

                  <!-- Top Right: Remove from Wishlist Heart Button -->
                  <button 
                    type="button" 
                    class="remove-wishlist-item-btn absolute top-2 right-2 z-20 w-8 h-8 rounded-full bg-white/95 hover:bg-white text-crimson shadow-xs border border-rose-200 flex items-center justify-center transition hover:scale-110 cursor-pointer"
                    style="top: 10px; right: 10px;"
                    data-product-id="${product.id}"
                    title="Bỏ khỏi yêu thích"
                    aria-label="Bỏ khỏi yêu thích"
                  >
                    <svg class="w-4 h-4 fill-crimson" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"/>
                    </svg>
                  </button>

                  <!-- Quick Add to Cart Overlay on Hover -->
                  <div class="absolute bottom-2 inset-x-2 z-10 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
                    <button 
                      type="button"
                      class="quick-add-cart-btn w-full py-2 px-3 bg-white/95 hover:bg-ink text-ink hover:text-white backdrop-blur-sm text-xs font-semibold rounded-xl shadow-sm border border-stone-200 transition-all duration-200 flex items-center justify-center gap-1.5 cursor-pointer"
                      data-product-id="${product.id}"
                      data-product-name="${product.name}"
                      data-product-price="${product.price}"
                      data-product-image="${product.coverImage || product.image || (product.images && product.images[0]) || ''}"
                      data-product-size="${defaultSize}"
                      data-product-color="${primaryColor}"
                    >
                      <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15"/>
                      </svg>
                      <span>Thêm Vào Giỏ</span>
                    </button>
                  </div>
                </div>

                <!-- Product Content -->
                <div class="p-3.5 sm:p-4 flex flex-col flex-grow justify-between text-xs">
                  <div>
                    <!-- Category / Gender Tag -->
                    <div class="text-[10px] uppercase font-mono tracking-wider text-stone-400 mb-1">
                      ${product.subCategoryName || (product.gender === 'MEN' ? 'Nam' : 'Nữ')}
                    </div>

                    <!-- Title -->
                    <a href="./product-detail.html?id=${product.id}" class="font-medium text-ink hover:text-crimson transition line-clamp-1 block mb-2 text-xs sm:text-sm">
                      ${product.name}
                    </a>
                  </div>

                  <!-- Price & View Link -->
                  <div class="pt-2 border-t border-stone-100 flex items-baseline justify-between gap-2">
                    <div class="flex items-baseline gap-1.5 font-mono">
                      <span class="font-bold text-ink text-sm sm:text-base">
                        ${cartService.formatPrice(product.price)}
                      </span>
                      ${hasSale ? `
                        <span class="text-[11px] text-stone-400 line-through">
                          ${cartService.formatPrice(product.originalPrice)}
                        </span>
                      ` : ''}
                    </div>

                    <a href="./product-detail.html?id=${product.id}" class="text-[11px] text-stone hover:text-ink font-medium underline transition">
                      Chi tiết &rarr;
                    </a>
                  </div>

                </div>

              </div>
            `;
          }).join('')}
        </div>

      </div>
    `;

    attachEvents(products);
  }

  function attachEvents(products) {
    // 1. Xóa từng sản phẩm khỏi wishlist
    root.querySelectorAll('.remove-wishlist-item-btn').forEach(btn => {
      btn.onclick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        const id = btn.dataset.productId;
        wishlistService.toggleWishlist(id, true);
        render();
      };
    });

    // 2. Thêm nhanh 1 sản phẩm vào giỏ
    root.querySelectorAll('.quick-add-cart-btn').forEach(btn => {
      btn.onclick = async (e) => {
        e.preventDefault();
        e.stopPropagation();
        const id = btn.dataset.productId;
        const name = btn.dataset.productName;
        const price = Number(btn.dataset.productPrice);
        const image = btn.dataset.productImage;
        const size = btn.dataset.productSize;
        const color = btn.dataset.productColor;

        try {
          await cartService.addItem({
            id,
            name,
            price,
            image,
            size,
            color,
            quantity: 1
          });

          showToast({
            title: 'Đã thêm vào giỏ',
            message: `Đã thêm "${name}" (Size ${size}) vào giỏ hàng.`,
            type: 'success',
            duration: 2500
          });

          cartDrawer.open();
        } catch (err) {
          showToast({
            title: 'Thông báo',
            message: err.message || 'Vui lòng đăng nhập để thêm sản phẩm vào giỏ hàng',
            type: 'info'
          });
        }
      };
    });

    // 3. Xóa tất cả
    const clearAllBtn = root.querySelector('#clear-all-wishlist-btn');
    if (clearAllBtn) {
      clearAllBtn.onclick = () => {
        if (confirm('Bạn có chắc chắn muốn xóa toàn bộ danh sách sản phẩm yêu thích không?')) {
          wishlistService.clearWishlist();
          showToast({
            title: 'Đã làm trống',
            message: 'Đã xóa toàn bộ sản phẩm khỏi danh sách yêu thích.',
            type: 'info'
          });
          render();
        }
      };
    }

    // 4. Thêm tất cả vào giỏ
    const addAllBtn = root.querySelector('#add-all-to-cart-btn');
    if (addAllBtn) {
      addAllBtn.onclick = async () => {
        try {
          for (const product of products) {
            const primaryColor = product.colors && product.colors.length > 0 ? product.colors[0].hex : '#1a1a1a';
            const defaultSize = product.sizes && product.sizes.length > 0 ? product.sizes[0] : 'M';

            await cartService.addItem({
              id: product.id,
              name: product.name,
              price: product.price,
              image: product.coverImage || product.image || (product.images && product.images[0]) || '',
              size: defaultSize,
              color: primaryColor,
              quantity: 1
            });
          }

          showToast({
            title: 'Đã thêm tất cả vào giỏ',
            message: `Toàn bộ ${products.length} sản phẩm đã được thêm vào giỏ hàng của bạn.`,
            type: 'success',
            duration: 3000
          });

          cartDrawer.open();
        } catch (err) {
          showToast({
            title: 'Thông báo',
            message: err.message || 'Vui lòng đăng nhập để thêm sản phẩm vào giỏ hàng',
            type: 'info'
          });
        }
      };
    }
  }

  // Lắng nghe sự kiện cập nhật wishlist hoặc khi danh sách sản phẩm từ backend tải xong
  window.addEventListener('h2t:wishlist-updated', () => {
    render();
  });

  window.addEventListener('h2t:products-changed', () => {
    render();
  });

  authService.onAuthChange(() => {
    render();
  });

  render();
}

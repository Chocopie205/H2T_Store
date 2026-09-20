/**
 * cartDrawer.js
 * Component Ngăn Kéo Giỏ Hàng Trượt (Slide-over Cart Drawer)
 * Phong cách Japanese Minimalist LifeWear:
 * - Backdrop mờ tinh tế, hiệu ứng trượt êm ái
 * - Thanh tiến trình Free Shipping thông minh (Mốc 499.000₫)
 * - Tăng/giảm số lượng và xóa món đồ trực tiếp
 * - Tích hợp Voucher giảm giá THANHVIENMOI (-20%) với nút áp dụng nhanh
 * - Nút chuyển tiếp mượt mà đến trang Thanh toán (checkout.html)
 */

import { cartService } from '../services/cartService.js';
import { authService } from '../services/authService.js';
import { showToast } from './toastNotification.js';
import { openAuthModal } from './authModal.js';

let isDrawerOpen = false;
let drawerContainer = null;

/**
 * Đảm bảo container của drawer luôn tồn tại trên DOM
 */
function ensureDrawerContainer() {
  if (drawerContainer && document.body.contains(drawerContainer)) {
    return drawerContainer;
  }

  let el = document.getElementById('cart-drawer-root');
  if (!el) {
    el = document.createElement('div');
    el.id = 'cart-drawer-root';
    document.body.appendChild(el);
  }
  drawerContainer = el;
  return drawerContainer;
}

/**
 * Render nội dung HTML cho Cart Drawer
 */
function renderDrawerContent() {
  const isInsidePages = typeof window !== "undefined" && window.location.pathname.includes("/pages/");
  const pUrl = (p) => isInsidePages ? `./${p}` : `./pages/${p}`;

  const container = ensureDrawerContainer();
  const items = cartService.getItems();
  const count = cartService.getCount();
  const subtotal = cartService.getSubtotal();
  const appliedVoucher = cartService.getAppliedVoucher();
  const discount = cartService.getDiscountAmount(subtotal);
  const total = Math.max(0, subtotal - discount);

  // Tính toán thanh tiến trình Freeship
  const threshold = cartService.FREE_SHIPPING_THRESHOLD;
  const progressPercent = Math.min(100, Math.round((subtotal / threshold) * 100));
  const remainingForFreeShip = Math.max(0, threshold - subtotal);
  const isFreeShipEligible = subtotal >= threshold || (appliedVoucher && appliedVoucher.code === 'FREESHIP');

  // Kiểm tra voucher chào mừng của tài khoản
  const currentUser = authService.getCurrentUser();
  const hasUnusedWelcomeVoucher = currentUser && currentUser.vouchers?.some(
    v => v.code === 'THANHVIENMOI' && !v.isUsed
  );

  container.innerHTML = `
    <!-- Backdrop Overlay -->
    <div id="cart-drawer-backdrop" 
      class="fixed inset-0 z-[990] bg-black/50 backdrop-blur-xs transition-opacity duration-300 ${isDrawerOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}"
      aria-hidden="true">
    </div>

    <!-- Side Slide-over Panel -->
    <aside id="cart-drawer-panel" 
      class="fixed top-0 right-0 bottom-0 z-[991] w-full max-w-md sm:max-w-lg bg-white shadow-2xl flex flex-col transform transition-transform duration-300 ease-in-out ${isDrawerOpen ? 'translate-x-0' : 'translate-x-full'}"
      role="dialog" 
      aria-modal="true" 
      aria-label="Túi Mua Sắm">

      <!-- 1. Drawer Header -->
      <div class="px-6 py-4.5 border-b border-stone-200/80 flex items-center justify-between bg-white shrink-0">
        <div class="flex items-center gap-2.5">
          <div class="w-8 h-8 rounded-full bg-ink text-white flex items-center justify-center text-xs font-bold shadow-xs">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.6" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25c-.67 0-1.19-.578-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007z"/>
            </svg>
          </div>
          <div>
            <h2 class="font-sans font-semibold text-base sm:text-lg text-ink flex items-center gap-2">
              <span>Túi Mua Sắm</span>
              <span class="text-xs font-normal text-stone bg-washi px-2 py-0.5 rounded-full border border-stone-200">${count} món</span>
            </h2>
          </div>
        </div>

        <!-- Close Button (Min 40-44px touch target) -->
        <button id="cart-drawer-close-btn" 
          class="w-10 h-10 min-w-[40px] min-h-[40px] rounded-full hover:bg-stone-100 flex items-center justify-center text-stone hover:text-ink transition cursor-pointer"
          title="Đóng giỏ hàng" 
          aria-label="Đóng">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/>
          </svg>
        </button>
      </div>

      <!-- 2. Free Shipping Progress Bar -->
      <div class="px-6 py-3 bg-washi/70 border-b border-stone-200/60 shrink-0">
        <div class="flex items-center justify-between text-xs mb-1.5 font-medium">
          ${isFreeShipEligible ? `
            <span class="text-emerald-700 flex items-center gap-1.5">
              <svg class="w-4 h-4 text-emerald-600 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
              </svg>
              <span>Bạn đã được <strong>Miễn Phí Giao Hàng</strong> toàn quốc!</span>
            </span>
            <span class="text-emerald-600 font-bold">100%</span>
          ` : `
            <span class="text-stone">
              Mua thêm <strong class="text-crimson">${cartService.formatPrice(remainingForFreeShip)}</strong> để được <strong class="text-ink">Freeship</strong>
            </span>
            <span class="text-stone-500 font-mono text-[11px]">${progressPercent}%</span>
          `}
        </div>
        <div class="w-full h-1.5 bg-stone-200/80 rounded-full overflow-hidden">
          <div class="h-full ${isFreeShipEligible ? 'bg-emerald-500' : 'bg-ink'} transition-all duration-500 ease-out rounded-full" 
               style="width: ${progressPercent}%;">
          </div>
        </div>
      </div>

      <!-- 3. Scrollable Items Container -->
      <div class="flex-grow overflow-y-auto px-6 py-4 divide-y divide-stone-100">
        ${items.length === 0 ? `
          <!-- Empty Cart View -->
          <div class="h-full flex flex-col items-center justify-center text-center py-12 px-4 select-none">
            <div class="w-20 h-20 rounded-full bg-washi border border-stone-200/80 flex items-center justify-center text-stone-400 mb-4">
              <svg class="w-10 h-10" fill="none" stroke="currentColor" stroke-width="1.2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25c-.67 0-1.19-.578-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007z"/>
              </svg>
            </div>
            <h3 class="text-base font-semibold text-ink mb-1">Túi đồ của bạn đang trống</h3>
            <p class="text-xs text-stone max-w-xs leading-relaxed mb-6 font-light">
              Khám phá bộ sưu tập trang phục LifeWear tối giản, chất liệu cao cấp và thiết kế vượt thời gian.
            </p>
            <a href="${pUrl('catalog.html')}" id="cart-drawer-explore-btn" 
               class="px-6 py-2.5 bg-ink text-white text-xs font-semibold rounded-full hover:bg-neutral-800 transition shadow-sm">
              Khám Phá Sản Phẩm Ngay
            </a>
          </div>
        ` : `
          <!-- Items List -->
          <div class="space-y-4 pt-1 pb-4">
            ${items.map(item => `
              <div class="flex gap-4 group py-2 items-start" data-item-id="${item.id}" data-item-size="${item.size}" data-item-color="${item.color}">
                <!-- Thumbnail -->
                <a href="${pUrl('product-detail.html')}?id=${item.id}" class="w-18 h-24 sm:w-20 sm:h-26 shrink-0 rounded-xl overflow-hidden bg-neutral-100 border border-stone-200/60 block relative">
                  <img src="${item.image}" alt="${item.name}" class="w-full h-full object-cover object-top group-hover:scale-105 transition duration-300" loading="lazy" />
                </a>

                <!-- Details -->
                <div class="flex-grow flex flex-col justify-between min-h-[96px]">
                  <div>
                    <div class="flex items-start justify-between gap-2">
                      <a href="${pUrl('product-detail.html')}?id=${item.id}" class="text-xs sm:text-sm font-medium text-ink hover:text-crimson transition line-clamp-1 leading-snug">
                        ${item.name}
                      </a>
                      <!-- Delete Button -->
                      <button type="button" 
                        class="cart-item-remove-btn text-stone-400 hover:text-crimson p-1 transition cursor-pointer shrink-0" 
                        title="Xóa khỏi giỏ hàng"
                        data-action="remove">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"/>
                        </svg>
                      </button>
                    </div>

                    <!-- Variant Meta (Size + Color) -->
                    <div class="flex items-center gap-2 mt-1 text-[11px] text-stone">
                      <span class="bg-washi px-2 py-0.5 rounded-md border border-stone-200/80 font-medium text-ink">
                        Size: ${item.size}
                      </span>
                      <span class="inline-flex items-center gap-1 bg-washi px-2 py-0.5 rounded-md border border-stone-200/80">
                        <span class="w-2.5 h-2.5 rounded-full border border-black/20" style="background-color: ${item.color};"></span>
                        <span class="text-[10px] uppercase font-mono">${item.color}</span>
                      </span>
                    </div>
                  </div>

                  <!-- Price & Quantity Stepper -->
                  <div class="flex items-center justify-between mt-3">
                    <div class="font-semibold text-sm text-ink font-mono">
                      ${cartService.formatPrice(item.price)}
                    </div>

                    <!-- Quantity Stepper -->
                    <div class="inline-flex items-center border border-stone-200 rounded-lg bg-washi overflow-hidden">
                      <button type="button" 
                        class="cart-qty-btn w-8 h-8 min-w-[32px] min-h-[32px] flex items-center justify-center text-stone hover:text-ink hover:bg-stone-200 transition text-xs font-bold cursor-pointer" 
                        data-action="decrement"
                        title="Giảm 1">
                        -
                      </button>
                      <span class="w-8 text-center text-xs font-semibold text-ink font-mono select-none">
                        ${item.quantity}
                      </span>
                      <button type="button" 
                        class="cart-qty-btn w-8 h-8 min-w-[32px] min-h-[32px] flex items-center justify-center text-stone hover:text-ink hover:bg-stone-200 transition text-xs font-bold cursor-pointer" 
                        data-action="increment"
                        title="Tăng 1">
                        +
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            `).join('')}
          </div>
        `}
      </div>

      ${items.length > 0 ? `
        <!-- 4. Voucher & Order Summary Footer -->
        <div class="px-6 py-4.5 bg-white border-t border-stone-200/80 space-y-4 shrink-0 shadow-[0_-8px_20px_rgba(0,0,0,0.03)]">
          
          <!-- Voucher Section -->
          <div class="space-y-2">
            ${appliedVoucher ? `
              <!-- Voucher Applied Tag -->
              <div class="flex items-center justify-between p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs">
                <div class="flex items-center gap-2 text-emerald-800 font-medium">
                  <span class="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[10px] font-bold">✓</span>
                  <span>Mã <strong>${appliedVoucher.code}</strong> (${appliedVoucher.type === 'percentage' ? `-${appliedVoucher.discount}%` : `-${cartService.formatPrice(appliedVoucher.discount)}`})</span>
                </div>
                <button type="button" id="cart-drawer-remove-voucher" class="text-stone-400 hover:text-crimson transition p-1 text-[11px] font-medium underline" title="Gỡ mã">
                  Gỡ bỏ
                </button>
              </div>
            ` : !currentUser ? `
              <!-- Guest notice -->
              <div class="p-3 rounded-xl bg-stone-50 border border-dashed border-stone-200 text-center space-y-1">
                <p class="text-[11px] text-stone-500 font-light">
                  🎟️ Voucher chỉ áp dụng cho thành viên
                </p>
                <button type="button" id="cart-drawer-login-btn" class="inline-flex items-center gap-1 text-xs text-ink font-semibold underline hover:text-crimson cursor-pointer">
                  Đăng nhập để sử dụng mã ưu đãi &rarr;
                </button>
              </div>
            ` : `
              <!-- Voucher Input Form -->
              <div class="flex gap-2">
                <div class="relative flex-grow">
                  <input type="text" 
                    id="cart-drawer-voucher-input" 
                    placeholder="Nhập mã ưu đãi (THANHVIENMOI...)" 
                    class="w-full pl-8 pr-3 py-2 text-xs border border-stone-200 rounded-xl uppercase tracking-wider focus:outline-none focus:border-ink placeholder:normal-case placeholder:tracking-normal"
                  />
                  <svg class="w-4 h-4 text-stone-400 absolute left-2.5 top-2.5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M9.568 3H5.25A2.25 2.25 0 003 5.25v4.318c0 .597.237 1.17.659 1.591l9.581 9.581c.699.699 1.78.872 2.607.33a18.095 18.095 0 005.223-5.223c.542-.827.369-1.908-.33-2.607L11.16 3.66A2.25 2.25 0 009.568 3z"/>
                    <path stroke-linecap="round" stroke-linejoin="round" d="M6 6h.008v.008H6V6z"/>
                  </svg>
                </div>
                <button type="button" 
                  id="cart-drawer-apply-voucher" 
                  class="px-4 py-2 bg-neutral-100 hover:bg-ink hover:text-white text-ink text-xs font-semibold rounded-xl border border-stone-200 transition">
                  Áp dụng
                </button>
              </div>

              <!-- Quick Voucher Suggestion Chip -->
              ${hasUnusedWelcomeVoucher ? `
                <div class="flex items-center gap-1.5 text-[11px] text-stone">
                  <span>Gợi ý:</span>
                  <button type="button" id="cart-quick-voucher-btn" class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-crimson/10 text-crimson font-medium hover:bg-crimson hover:text-white transition">
                    <span>🎁 THANHVIENMOI (-20%)</span>
                  </button>
                </div>
              ` : ''}
            `}
          </div>

          <!-- Price Summary Breakdown -->
          <div class="space-y-1.5 text-xs text-stone pt-2 border-t border-stone-100">
            <div class="flex justify-between">
              <span>Tạm tính:</span>
              <span class="font-mono text-ink font-medium">${cartService.formatPrice(subtotal)}</span>
            </div>

            ${discount > 0 ? `
              <div class="flex justify-between text-emerald-600 font-medium">
                <span>Giảm giá voucher:</span>
                <span class="font-mono">-${cartService.formatPrice(discount)}</span>
              </div>
            ` : ''}

            <div class="flex justify-between items-baseline pt-2 border-t border-stone-200/60">
              <span class="text-sm font-semibold text-ink">Tổng thanh toán:</span>
              <div class="text-right">
                <span class="text-lg font-bold text-crimson font-mono tracking-tight">${cartService.formatPrice(total)}</span>
                <div class="text-[10px] text-stone-400 font-light">(Chưa bao gồm phí ship nếu có)</div>
              </div>
            </div>
          </div>

          <!-- Primary Checkout CTA Button -->
          <div class="space-y-2 pt-1">
            <a href="${pUrl('checkout.html')}" 
              id="cart-drawer-checkout-btn" 
              class="w-full min-h-[48px] py-3.5 bg-ink hover:bg-neutral-900 text-white font-semibold text-sm rounded-2xl flex items-center justify-center gap-2 transition shadow-md hover:shadow-lg active:scale-[0.99] cursor-pointer">
              <span>Tiến Hành Thanh Toán</span>
              <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"/>
              </svg>
            </a>

            <button type="button" 
              id="cart-drawer-continue-btn" 
              class="w-full py-2.5 text-center text-xs text-stone hover:text-ink transition cursor-pointer">
              Hoặc tiếp tục mua sắm
            </button>
          </div>

        </div>
      ` : ''}

    </aside>
  `;

  attachDrawerEvents(container);
}

/**
 * Gắn các sự kiện click, tăng giảm số lượng, nhập voucher cho Drawer
 */
function attachDrawerEvents(container) {
  // 1. Đóng drawer
  const backdrop = container.querySelector('#cart-drawer-backdrop');
  const closeBtn = container.querySelector('#cart-drawer-close-btn');
  const continueBtn = container.querySelector('#cart-drawer-continue-btn');
  const exploreBtn = container.querySelector('#cart-drawer-explore-btn');

  if (backdrop) backdrop.onclick = () => cartDrawer.close();
  if (closeBtn) closeBtn.onclick = () => cartDrawer.close();
  if (continueBtn) continueBtn.onclick = () => cartDrawer.close();
  if (exploreBtn) exploreBtn.onclick = () => cartDrawer.close();

  // 2. Thao tác trên từng sản phẩm (Tăng / Giảm / Xóa)
  container.querySelectorAll('[data-item-id]').forEach(row => {
    const id = row.dataset.itemId;
    const size = row.dataset.itemSize;
    const color = row.dataset.itemColor;

    // Nút tăng/giảm
    row.querySelectorAll('.cart-qty-btn').forEach(btn => {
      btn.onclick = async () => {
        const action = btn.dataset.action;
        const currentItem = cartService.getItems().find(
          i => String(i.id) === String(id) && i.size === size && i.color === color
        );
        if (!currentItem) return;

        const newQty = action === 'increment' ? currentItem.quantity + 1 : currentItem.quantity - 1;
        await cartService.updateQuantity(id, size, color, newQty);
        renderDrawerContent();
      };
    });

    // Nút xóa
    const removeBtn = row.querySelector('.cart-item-remove-btn');
    if (removeBtn) {
      removeBtn.onclick = async () => {
        await cartService.removeItem(id, size, color);
        showToast({
          title: 'Đã xóa sản phẩm',
          message: 'Món đồ đã được bỏ khỏi giỏ hàng',
          type: 'info',
          duration: 2000
        });
        renderDrawerContent();
      };
    }
  });

  // 3. Xử lý Voucher
  const voucherInput = container.querySelector('#cart-drawer-voucher-input');
  const applyVoucherBtn = container.querySelector('#cart-drawer-apply-voucher');
  const removeVoucherBtn = container.querySelector('#cart-drawer-remove-voucher');
  const quickVoucherBtn = container.querySelector('#cart-quick-voucher-btn');

  if (applyVoucherBtn && voucherInput) {
    applyVoucherBtn.onclick = async () => {
      const code = voucherInput.value;
      const res = await cartService.applyVoucher(code);
      showToast({
        title: res.success ? 'Áp dụng mã thành công' : 'Không thể áp dụng',
        message: res.message,
        type: res.success ? 'success' : 'info'
      });
      renderDrawerContent();
    };

    voucherInput.onkeydown = (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        applyVoucherBtn.click();
      }
    };
  }

  if (removeVoucherBtn) {
    removeVoucherBtn.onclick = () => {
      cartService.removeVoucher();
      showToast({
        title: 'Đã gỡ mã giảm giá',
        message: 'Mã khuyến mãi đã được bỏ khỏi đơn hàng',
        type: 'info',
        duration: 2000
      });
      renderDrawerContent();
    };
  }

  if (quickVoucherBtn) {
    quickVoucherBtn.onclick = async () => {
      const res = await cartService.applyVoucher('THANHVIENMOI');
      showToast({
        title: res.success ? 'Áp dụng mã thành công' : 'Không thể áp dụng',
        message: res.message,
        type: res.success ? 'success' : 'info'
      });
      renderDrawerContent();
    };
  }

  const drawerLoginBtn = container.querySelector('#cart-drawer-login-btn');
  if (drawerLoginBtn) {
    drawerLoginBtn.onclick = () => {
      cartDrawer.close();
      if (typeof window.openAuthModal === 'function') {
        window.openAuthModal({ mode: 'login' });
      } else {
        openAuthModal({ mode: 'login' });
      }
    };
  }
}

/**
 * Controller Drawer xuất ra ngoài
 */
export const cartDrawer = {
  /**
   * Mở ngăn kéo giỏ hàng
   */
  open() {
    isDrawerOpen = true;
    renderDrawerContent();
    document.body.classList.add('overflow-hidden'); // Ngăn cuộn trang chính khi mở drawer

    // Đóng bằng phím Escape
    const onKeydown = (e) => {
      if (e.key === 'Escape') {
        cartDrawer.close();
        window.removeEventListener('keydown', onKeydown);
      }
    };
    window.addEventListener('keydown', onKeydown);
  },

  /**
   * Đóng ngăn kéo giỏ hàng
   */
  close() {
    isDrawerOpen = false;
    const container = ensureDrawerContainer();
    const backdrop = container.querySelector('#cart-drawer-backdrop');
    const panel = container.querySelector('#cart-drawer-panel');

    if (backdrop) backdrop.classList.replace('opacity-100', 'opacity-0');
    if (panel) panel.classList.replace('translate-x-0', 'translate-x-full');

    document.body.classList.remove('overflow-hidden');

    setTimeout(() => {
      renderDrawerContent();
    }, 300);
  },

  /**
   * Đổi trạng thái mở/đóng
   */
  toggle() {
    if (isDrawerOpen) {
      this.close();
    } else {
      this.open();
    }
  },

  /**
   * Khởi tạo lắng nghe các sự kiện cập nhật giỏ hàng
   */
  init() {
    renderDrawerContent();
    window.addEventListener('h2t:cart-updated', () => {
      if (isDrawerOpen) {
        renderDrawerContent();
      }
    });
    authService.onAuthChange(() => {
      renderDrawerContent();
    });
  }
};

/**
 * Component Header
 * Phong cách Uniqlo / Japanese Minimalist Editorial:
 * - Nền trong suốt phủ trực tiếp lên Hero Banner với gradient tối nhẹ từ trên xuống
 * - Logo H2T dạng badge thanh lịch
 * - Menu ngang có Mega Dropdown cho NAM và NỮ chứa đầy đủ tất cả các loại quần áo
 * - Tự động đồng bộ nền trắng thanh lịch khi hover vào mega menu hoặc khi cuộn trang
 * - Thanh tìm kiếm dạng pill bo tròn
 * - Cụm action icons: Yêu thích, Tài khoản, Giỏ hàng, Menu mobile
 */

import { authService, resolveAvatarUrl } from '../services/authService.js?v=6.4';
import { productService } from '../services/productService.js';
import { openAuthModal } from './authModal.js?v=4.0';
import { showToast } from './toastNotification.js';
import { cartService } from '../services/cartService.js';
import { cartDrawer } from './cartDrawer.js';
import { wishlistService } from '../services/wishlistService.js';

export function renderHeader(containerId = 'header-root', options = { isSolidWhite: false }) {
  const isInsidePages = typeof window !== "undefined" && window.location.pathname.includes("/pages/");
  const homeUrl = isInsidePages ? "../index.html" : "./index.html";
  const pUrl = (p) => isInsidePages ? `./${p}` : `./pages/${p}`;
  const isSolid = options && options.isSolidWhite;
  const curPath = typeof window !== "undefined" ? window.location.pathname : "";
  const isHome = curPath.endsWith('/index.html') || curPath === '/' || curPath.endsWith('/frontend/') || curPath.endsWith('/H2TSTORE/') || (!curPath.includes('/pages/'));
  const isCatalog = curPath.includes('catalog.html');
  const isWishlist = curPath.includes('wishlist.html');
  const isProfile = curPath.includes('profile.html') || curPath.includes('orders.html');
  const isProductDetail = curPath.includes('product-detail.html');
  const headerHtml = `
    <header id="site-header" class="fixed top-0 inset-x-0 z-50 transition-all duration-300 ${isSolid ? 'bg-white/95 backdrop-blur-md shadow-xs border-b border-subtle/80 text-ink' : 'bg-gradient-to-b from-black/75 via-black/35 to-transparent text-white'}">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex items-center justify-between h-16 sm:h-20 gap-4 sm:gap-6">
          
          <!-- Left: Logo & Nav Links -->
          <div class="flex items-center gap-6 md:gap-8 lg:gap-10 h-full">
            
            <!-- Brand Logo (Minimalist Badge & Text) -->
            <a href="${homeUrl}" class="flex items-center gap-3 group shrink-0">
              <!-- Iconic Red Square Badge (Japanese Minimalist Accent) -->
              <div class="brand-badge">
                <span>H2T</span>
              </div>
              <span id="header-brand-text" class="font-sans font-bold text-sm sm:text-base tracking-[0.22em] uppercase ${isSolid ? 'text-ink' : 'text-white'} transition-colors duration-300">
                LifeWear
              </span>
              <span id="header-admin-badge" class="hidden items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-[10px] font-bold tracking-normal normal-case shrink-0 shadow-2xs">
                <span class="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse"></span>
                <span>Admin (Chế độ xem)</span>
              </span>
            </a>

            <!-- Desktop Horizontal Nav Menu with Submenus -->
            <nav id="header-nav" class="hidden lg:flex items-center gap-7 text-xs sm:text-[13px] font-medium tracking-wider uppercase h-full">
              
              <!-- 1. NAM Menu Item with Mega Dropdown -->
              <div class="nav-dropdown-item group h-full flex items-center">
                <a 
                  href="${pUrl('catalog.html')}?gender=MEN" 
                  class="nav-item flex items-center gap-1.5 transition py-2 ${isSolid ? 'text-ink' : 'text-white'} group-hover:text-sand"
                >
                  <span class="font-semibold">NAM</span>
                  <svg class="w-3 h-3 transition-transform duration-300 group-hover:rotate-180 opacity-70" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
                  </svg>
                </a>

                <!-- Mega Dropdown Panel for NAM -->
                <div class="mega-dropdown invisible opacity-0 pointer-events-none fixed left-0 right-0 top-16 sm:top-20 bg-white text-ink border-t border-b border-subtle shadow-xl transition-all duration-200 z-50">
                  <div class="max-w-5xl mx-auto px-6 sm:px-8 py-6">
                    <div class="grid grid-cols-4 gap-8 text-left">
                      
                      <!-- Col 1: Áo Nam -->
                      <div>
                        <h3 class="text-xs font-bold uppercase tracking-wider text-ink pb-2 mb-3 border-b border-subtle">
                          Áo Nam
                        </h3>
                        <ul class="space-y-2 text-xs text-stone normal-case">
                          <li><a href="${pUrl('catalog.html')}?gender=MEN&cat=ao-thun" class="hover:text-ink transition block">Áo Thun & Polo</a></li>
                          <li><a href="${pUrl('catalog.html')}?gender=MEN&cat=ao-so-mi" class="hover:text-ink transition block">Áo Sơ Mi</a></li>
                          <li><a href="${pUrl('catalog.html')}?gender=MEN&cat=ao-ni-hoodie" class="hover:text-ink transition block">Áo Nỉ & Hoodie</a></li>
                          <li><a href="${pUrl('catalog.html')}?gender=MEN&cat=ao-len-cardigan" class="hover:text-ink transition block">Áo Len & Cardigan</a></li>
                        </ul>
                      </div>

                      <!-- Col 2: Quần Nam -->
                      <div>
                        <h3 class="text-xs font-bold uppercase tracking-wider text-ink pb-2 mb-3 border-b border-subtle">
                          Quần Nam
                        </h3>
                        <ul class="space-y-2 text-xs text-stone normal-case">
                          <li><a href="${pUrl('catalog.html')}?gender=MEN&cat=quan-jean" class="hover:text-ink transition block">Quần Jean & Denim</a></li>
                          <li><a href="${pUrl('catalog.html')}?gender=MEN&cat=quan-kaki-chino" class="hover:text-ink transition block">Quần Kaki & Quần Âu</a></li>
                          <li><a href="${pUrl('catalog.html')}?gender=MEN&cat=quan-short" class="hover:text-ink transition block">Quần Short</a></li>
                          <li><a href="${pUrl('catalog.html')}?gender=MEN&cat=quan-jogger" class="hover:text-ink transition block">Quần Jogger & Thể Thao</a></li>
                        </ul>
                      </div>

                      <!-- Col 3: Áo Khoác Nam -->
                      <div>
                        <h3 class="text-xs font-bold uppercase tracking-wider text-ink pb-2 mb-3 border-b border-subtle">
                          Áo Khoác Nam
                        </h3>
                        <ul class="space-y-2 text-xs text-stone normal-case">
                          <li><a href="${pUrl('catalog.html')}?gender=MEN&cat=ao-khoac-gio" class="hover:text-ink transition block">Áo Khoác Gió & Phao</a></li>
                          <li><a href="${pUrl('catalog.html')}?gender=MEN&cat=blazer-vest" class="hover:text-ink transition block">Áo Blazer & Vest</a></li>
                          <li><a href="${pUrl('catalog.html')}?gender=MEN&cat=ao-bomber-denim" class="hover:text-ink transition block">Áo Bomber & Khoác Bò</a></li>
                        </ul>
                      </div>

                      <!-- Col 4: Mặc Nhà & Thể Thao -->
                      <div>
                        <h3 class="text-xs font-bold uppercase tracking-wider text-ink pb-2 mb-3 border-b border-subtle">
                          Mặc Nhà & Thể Thao
                        </h3>
                        <ul class="space-y-2 text-xs text-stone normal-case">
                          <li><a href="${pUrl('catalog.html')}?gender=MEN&cat=do-mac-nha-pyjama" class="hover:text-ink transition block">Đồ Mặc Nhà & Pyjama</a></li>
                          <li><a href="${pUrl('catalog.html')}?gender=MEN&cat=do-the-thao" class="hover:text-ink transition block">Đồ Thể Thao Nam</a></li>
                          <li><a href="${pUrl('catalog.html')}?gender=MEN&cat=quan-boxer" class="hover:text-ink transition block">Đồ Lót & Tất Vớ</a></li>
                          <li class="pt-2"><a href="${pUrl('catalog.html')}?gender=MEN" class="text-ink font-semibold hover:underline block">Xem tất cả đồ Nam &rarr;</a></li>
                        </ul>
                      </div>

                    </div>
                  </div>
                </div>
              </div>

              <!-- 2. NỮ Menu Item with Mega Dropdown -->
              <div class="nav-dropdown-item group h-full flex items-center">
                <a 
                  href="${pUrl('catalog.html')}?gender=WOMEN" 
                  class="nav-item flex items-center gap-1.5 transition py-2 ${isSolid ? 'text-ink' : 'text-white'} group-hover:text-sand"
                >
                  <span class="font-semibold">NỮ</span>
                  <svg class="w-3 h-3 transition-transform duration-300 group-hover:rotate-180 opacity-70" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
                  </svg>
                </a>

                <!-- Mega Dropdown Panel for NỮ -->
                <div class="mega-dropdown invisible opacity-0 pointer-events-none fixed left-0 right-0 top-16 sm:top-20 bg-white text-ink border-t border-b border-subtle shadow-xl transition-all duration-200 z-50">
                  <div class="max-w-5xl mx-auto px-6 sm:px-8 py-6">
                    <div class="grid grid-cols-4 gap-8 text-left">
                      
                      <!-- Col 1: Áo & Đầm Nữ -->
                      <div>
                        <h3 class="text-xs font-bold uppercase tracking-wider text-ink pb-2 mb-3 border-b border-subtle">
                          Áo & Đầm Nữ
                        </h3>
                        <ul class="space-y-2 text-xs text-stone normal-case">
                          <li><a href="${pUrl('catalog.html')}?gender=WOMEN&cat=dam-lien" class="hover:text-ink transition block">Đầm Liền & Chân Váy</a></li>
                          <li><a href="${pUrl('catalog.html')}?gender=WOMEN&cat=ao-so-mi-nu" class="hover:text-ink transition block">Áo Sơ Mi & Áo Kiểu</a></li>
                          <li><a href="${pUrl('catalog.html')}?gender=WOMEN&cat=ao-thun-nu" class="hover:text-ink transition block">Áo Thun & Croptop</a></li>
                          <li><a href="${pUrl('catalog.html')}?gender=WOMEN&cat=ao-len-det-kim" class="hover:text-ink transition block">Áo Len & Dệt Kim</a></li>
                        </ul>
                      </div>

                      <!-- Col 2: Quần Nữ -->
                      <div>
                        <h3 class="text-xs font-bold uppercase tracking-wider text-ink pb-2 mb-3 border-b border-subtle">
                          Quần Nữ
                        </h3>
                        <ul class="space-y-2 text-xs text-stone normal-case">
                          <li><a href="${pUrl('catalog.html')}?gender=WOMEN&cat=quan-jean-nu" class="hover:text-ink transition block">Quần Jean Nữ</a></li>
                          <li><a href="${pUrl('catalog.html')}?gender=WOMEN&cat=quan-tay-ong-suong" class="hover:text-ink transition block">Quần Tây & Ống Rộng</a></li>
                          <li><a href="${pUrl('catalog.html')}?gender=WOMEN&cat=quan-kaki-baggy" class="hover:text-ink transition block">Quần Kaki & Baggy</a></li>
                          <li><a href="${pUrl('catalog.html')}?gender=WOMEN&cat=quan-short-nu" class="hover:text-ink transition block">Quần Short Nữ</a></li>
                        </ul>
                      </div>

                      <!-- Col 3: Áo Khoác Nữ -->
                      <div>
                        <h3 class="text-xs font-bold uppercase tracking-wider text-ink pb-2 mb-3 border-b border-subtle">
                          Áo Khoác Nữ
                        </h3>
                        <ul class="space-y-2 text-xs text-stone normal-case">
                          <li><a href="${pUrl('catalog.html')}?gender=WOMEN&cat=blazer-nu" class="hover:text-ink transition block">Áo Blazer & Vest Nữ</a></li>
                          <li><a href="${pUrl('catalog.html')}?gender=WOMEN&cat=cardigan-nu" class="hover:text-ink transition block">Áo Khoác Cardigan</a></li>
                          <li><a href="${pUrl('catalog.html')}?gender=WOMEN&cat=ao-khoac-phao-nu" class="hover:text-ink transition block">Áo Khoác Gió & Phao</a></li>
                        </ul>
                      </div>

                      <!-- Col 4: Mặc Nhà & Nội Y -->
                      <div>
                        <h3 class="text-xs font-bold uppercase tracking-wider text-ink pb-2 mb-3 border-b border-subtle">
                          Mặc Nhà & Nội Y
                        </h3>
                        <ul class="space-y-2 text-xs text-stone normal-case">
                          <li><a href="${pUrl('catalog.html')}?gender=WOMEN&cat=pyjama-nu" class="hover:text-ink transition block">Đồ Mặc Nhà & Pyjama</a></li>
                          <li><a href="${pUrl('catalog.html')}?gender=WOMEN&cat=do-tap-gym-yoga" class="hover:text-ink transition block">Đồ Tập Gym & Yoga</a></li>
                          <li><a href="${pUrl('catalog.html')}?gender=WOMEN&cat=ao-lot-bralette" class="hover:text-ink transition block">Đồ Lót & Bralette</a></li>
                          <li class="pt-2"><a href="${pUrl('catalog.html')}?gender=WOMEN" class="text-ink font-semibold hover:underline block">Xem tất cả đồ Nữ &rarr;</a></li>
                        </ul>
                      </div>

                    </div>
                  </div>
                </div>
              </div>

              <!-- 3. PHỤ KIỆN -->
              <a href="${pUrl('catalog.html')}?category=phu-kien" class="nav-item hover:opacity-80 transition py-2 ${isSolid ? 'text-ink' : 'text-white'}">
                PHỤ KIỆN
              </a>

              <!-- 4. VỀ H2T -->
              <a href="${pUrl('about.html')}" class="nav-item hover:opacity-80 transition py-2 ${isSolid ? 'text-ink' : 'text-neutral-200'}">
                VỀ H2T
              </a>
            </nav>
          </div>

          <!-- Center-Right: Search Pill & Action Icons -->
          <div class="flex items-center gap-3 sm:gap-4 flex-grow justify-end max-w-2xl">
            
            <!-- Search Pill (Hình bầu dục trắng bo tròn, placeholder và icon bên phải) -->
            <div class="relative w-full max-w-xs sm:max-w-sm hidden sm:block" id="header-search-wrapper">
              <input 
                id="header-search-input"
                type="text" 
                autocomplete="off"
                placeholder="Bạn đang tìm sản phẩm gì?" 
                class="w-full bg-white text-ink text-xs placeholder-neutral-500 rounded-full pl-5 pr-14 py-2.5 shadow-sm border border-transparent focus:border-neutral-300 focus:outline-none transition-all duration-200"
              />
              
              <!-- Quick Clear Button (X) -->
              <button 
                type="button" 
                id="header-search-clear-btn" 
                class="hidden absolute right-8 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-ink transition p-1 cursor-pointer"
                title="Xóa tìm kiếm"
                aria-label="Xóa nội dung tìm kiếm"
              >
                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/>
                </svg>
              </button>

              <button 
                type="button" 
                id="header-search-btn"
                class="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-600 hover:text-ink transition p-1 cursor-pointer"
                aria-label="Tìm kiếm"
              >
                <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"></path>
                </svg>
              </button>

              <!-- Live Auto-Suggest Popup Dropdown -->
              <div 
                id="header-search-suggestions" 
                class="hidden absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-2xl border border-stone-200/90 overflow-hidden z-50 text-ink select-none divide-y divide-subtle max-h-96 overflow-y-auto"
              ></div>
            </div>

            <!-- Mobile Search Icon Trigger (Min 44x44px touch target) -->
            <button id="header-mobile-search-trigger" class="sm:hidden w-10 h-10 flex items-center justify-center rounded-full hover:bg-black/5 ${isSolid ? 'text-ink' : 'text-white'} transition cursor-pointer shrink-0" aria-label="Tìm kiếm">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.6" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"></path>
              </svg>
            </button>

            <!-- Action Icons Group (Wishlist, Account, Cart, Menu) -->
            <div id="header-action-icons" class="flex items-center gap-1 sm:gap-2 shrink-0 ${isSolid ? 'text-ink' : 'text-white'} transition-colors duration-300">
              
              <!-- 1. Wishlist / Heart Icon (Min 40-44px touch target) -->
              <a href="${pUrl('wishlist.html')}" id="header-wishlist-btn" class="w-10 h-10 flex items-center justify-center rounded-full hover:bg-black/5 transition relative shrink-0" title="Sản phẩm yêu thích">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.4" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"></path>
                </svg>
                <span id="wishlist-counter" class="hidden absolute top-1 right-1 min-w-[16px] h-[16px] px-1 rounded-full bg-crimson text-white text-[9px] font-bold flex items-center justify-center shadow-xs">
                  0
                </span>
              </a>

              <!-- 2. Account / User Container -->
              <div id="header-account-container" class="relative flex items-center shrink-0">
                <!-- Dynamically populated -->
              </div>

              <!-- 3. Cart / Bag Icon (Min 40-44px touch target) -->
              <a href="#cart" id="header-cart-btn" class="w-10 h-10 flex items-center justify-center rounded-full hover:bg-black/5 transition relative shrink-0" title="Giỏ hàng">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.4" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25c-.67 0-1.19-.578-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007z"></path>
                </svg>
                <span id="cart-counter" class="hidden absolute top-1 right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-crimson text-white text-[10px] font-bold flex items-center justify-center shadow-xs leading-none">
                  0
                </span>
              </a>

              <!-- 4. Menu Icon (Mobile Drawer Toggle - Min 40-44px touch target) -->
              <button 
                type="button"
                id="header-drawer-toggle" 
                class="lg:hidden w-10 h-10 flex items-center justify-center rounded-full hover:bg-black/5 transition shrink-0 cursor-pointer" 
                title="Tất cả chuyên mục"
                aria-label="Mở menu danh mục"
                aria-expanded="false"
              >
                <!-- Hamburger 3-line icon -->
                <svg id="drawer-icon-hamburger" class="w-5 h-5 transition-transform duration-200" fill="none" stroke="currentColor" stroke-width="1.6" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"></path>
                </svg>
                <!-- Close X icon -->
                <svg id="drawer-icon-close" class="w-5 h-5 hidden transition-transform duration-200" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"></path>
                </svg>
              </button>

            </div>

          </div>

        </div>
      </div>

      <!-- Mobile Dropdown Navigation (Accordion cho Nam và Nữ - Chỉ hiển thị trên mobile/tablet) -->
      <div id="mobile-menu" class="hidden lg:hidden bg-white text-ink border-t border-subtle px-5 py-5 space-y-4 shadow-2xl max-h-[82vh] overflow-y-auto">
        <!-- Mobile Menu Top Control Bar -->
        <div class="flex items-center justify-between pb-3 border-b border-subtle">
          <div class="flex items-center gap-2">
            <span class="text-xs font-bold uppercase tracking-wider text-ink">Chuyên Mục H2T</span>
            <span class="text-[10px] text-sand uppercase tracking-wider font-semibold">LifeWear 2026</span>
          </div>
          <button 
            type="button" 
            id="mobile-menu-close-btn" 
            class="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-stone-100 hover:bg-stone-200 text-ink text-xs font-medium transition cursor-pointer shadow-2xs"
            aria-label="Đóng menu"
          >
            <span>Đóng</span>
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/>
            </svg>
          </button>
        </div>

        <div class="sm:hidden mb-3 relative" id="mobile-search-wrapper">
          <input 
            id="mobile-search-input"
            type="text" 
            placeholder="Bạn đang tìm sản phẩm gì?" 
            class="w-full bg-washi text-ink text-xs rounded-full pl-4 pr-10 py-2.5 border border-subtle focus:outline-none"
          />
          <button 
            type="button" 
            id="mobile-search-btn"
            class="absolute right-3 top-1/2 -translate-y-1/2 text-stone hover:text-ink transition p-1 cursor-pointer"
            aria-label="Tìm kiếm"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"></path>
            </svg>
          </button>
        </div>

        <!-- Accordion NAM -->
        <div class="border-b border-subtle pb-3">
          <button 
            type="button" 
            id="mobile-nam-toggle" 
            class="w-full flex items-center justify-between text-sm font-bold uppercase tracking-wider text-ink py-2"
          >
            <span>THỜI TRANG NAM</span>
            <svg id="mobile-nam-chevron" class="w-4 h-4 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
            </svg>
          </button>
          
          <div id="mobile-nam-content" class="hidden pl-2 pt-2 space-y-3 text-xs">
            <div>
              <span class="font-semibold text-ink block mb-1 uppercase tracking-wider text-[11px] text-sand">Áo Nam</span>
              <ul class="space-y-1 text-stone pl-2">
                <li><a href="${pUrl('catalog.html')}?gender=MEN&cat=ao-thun" class="block py-0.5 hover:text-ink">Áo Thun & Polo</a></li>
                <li><a href="${pUrl('catalog.html')}?gender=MEN&cat=ao-so-mi" class="block py-0.5 hover:text-ink">Áo Sơ Mi</a></li>
                <li><a href="${pUrl('catalog.html')}?gender=MEN&cat=ao-ni-hoodie" class="block py-0.5 hover:text-ink">Áo Nỉ & Hoodie</a></li>
                <li><a href="${pUrl('catalog.html')}?gender=MEN&cat=ao-len-cardigan" class="block py-0.5 hover:text-ink">Áo Len & Cardigan</a></li>
              </ul>
            </div>
            <div>
              <span class="font-semibold text-ink block mb-1 uppercase tracking-wider text-[11px] text-sand">Quần Nam</span>
              <ul class="space-y-1 text-stone pl-2">
                <li><a href="${pUrl('catalog.html')}?gender=MEN&cat=quan-jean" class="block py-0.5 hover:text-ink">Quần Jean & Denim</a></li>
                <li><a href="${pUrl('catalog.html')}?gender=MEN&cat=quan-kaki-chino" class="block py-0.5 hover:text-ink">Quần Kaki & Quần Âu</a></li>
                <li><a href="${pUrl('catalog.html')}?gender=MEN&cat=quan-short" class="block py-0.5 hover:text-ink">Quần Short</a></li>
                <li><a href="${pUrl('catalog.html')}?gender=MEN&cat=quan-jogger" class="block py-0.5 hover:text-ink">Quần Jogger & Thể Thao</a></li>
              </ul>
            </div>
            <div>
              <span class="font-semibold text-ink block mb-1 uppercase tracking-wider text-[11px] text-sand">Áo Khoác Nam</span>
              <ul class="space-y-1 text-stone pl-2">
                <li><a href="${pUrl('catalog.html')}?gender=MEN&cat=ao-khoac-gio" class="block py-0.5 hover:text-ink">Áo Khoác Gió & Phao</a></li>
                <li><a href="${pUrl('catalog.html')}?gender=MEN&cat=blazer-vest" class="block py-0.5 hover:text-ink">Áo Blazer & Vest</a></li>
                <li><a href="${pUrl('catalog.html')}?gender=MEN&cat=ao-bomber-denim" class="block py-0.5 hover:text-ink">Áo Bomber & Khoác Bò</a></li>
              </ul>
            </div>
            <div>
              <span class="font-semibold text-ink block mb-1 uppercase tracking-wider text-[11px] text-sand">Mặc Nhà & Thể Thao</span>
              <ul class="space-y-1 text-stone pl-2">
                <li><a href="${pUrl('catalog.html')}?gender=MEN&cat=do-mac-nha-pyjama" class="block py-0.5 hover:text-ink">Đồ Mặc Nhà & Pyjama</a></li>
                <li><a href="${pUrl('catalog.html')}?gender=MEN&cat=do-the-thao" class="block py-0.5 hover:text-ink">Đồ Thể Thao</a></li>
                <li><a href="${pUrl('catalog.html')}?gender=MEN&cat=quan-boxer" class="block py-0.5 hover:text-ink">Đồ Lót & Tất Vớ</a></li>
              </ul>
            </div>
            <a href="${pUrl('catalog.html')}?gender=MEN" class="inline-block pt-1 font-semibold text-ink underline underline-offset-4">
              Xem tất cả đồ Nam &rarr;
            </a>
          </div>
        </div>

        <!-- Accordion NỮ -->
        <div class="border-b border-subtle pb-3">
          <button 
            type="button" 
            id="mobile-nu-toggle" 
            class="w-full flex items-center justify-between text-sm font-bold uppercase tracking-wider text-ink py-2"
          >
            <span>THỜI TRANG NỮ</span>
            <svg id="mobile-nu-chevron" class="w-4 h-4 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
            </svg>
          </button>
          
          <div id="mobile-nu-content" class="hidden pl-2 pt-2 space-y-3 text-xs">
            <div>
              <span class="font-semibold text-ink block mb-1 uppercase tracking-wider text-[11px] text-sand">Áo & Đầm Nữ</span>
              <ul class="space-y-1 text-stone pl-2">
                <li><a href="${pUrl('catalog.html')}?gender=WOMEN&cat=dam-lien" class="block py-0.5 hover:text-ink">Đầm Liền & Chân Váy</a></li>
                <li><a href="${pUrl('catalog.html')}?gender=WOMEN&cat=ao-so-mi-nu" class="block py-0.5 hover:text-ink">Áo Sơ Mi & Áo Kiểu</a></li>
                <li><a href="${pUrl('catalog.html')}?gender=WOMEN&cat=ao-thun-nu" class="block py-0.5 hover:text-ink">Áo Thun & Croptop</a></li>
                <li><a href="${pUrl('catalog.html')}?gender=WOMEN&cat=ao-len-det-kim" class="block py-0.5 hover:text-ink">Áo Len & Dệt Kim</a></li>
              </ul>
            </div>
            <div>
              <span class="font-semibold text-ink block mb-1 uppercase tracking-wider text-[11px] text-sand">Quần Nữ</span>
              <ul class="space-y-1 text-stone pl-2">
                <li><a href="${pUrl('catalog.html')}?gender=WOMEN&cat=quan-jean-nu" class="block py-0.5 hover:text-ink">Quần Jean Nữ</a></li>
                <li><a href="${pUrl('catalog.html')}?gender=WOMEN&cat=quan-tay-ong-suong" class="block py-0.5 hover:text-ink">Quần Tây & Ống Rộng</a></li>
                <li><a href="${pUrl('catalog.html')}?gender=WOMEN&cat=quan-kaki-baggy" class="block py-0.5 hover:text-ink">Quần Kaki & Baggy</a></li>
                <li><a href="${pUrl('catalog.html')}?gender=WOMEN&cat=quan-short-nu" class="block py-0.5 hover:text-ink">Quần Short Nữ</a></li>
              </ul>
            </div>
            <div>
              <span class="font-semibold text-ink block mb-1 uppercase tracking-wider text-[11px] text-sand">Áo Khoác Nữ</span>
              <ul class="space-y-1 text-stone pl-2">
                <li><a href="${pUrl('catalog.html')}?gender=WOMEN&cat=blazer-nu" class="block py-0.5 hover:text-ink">Áo Blazer & Vest Nữ</a></li>
                <li><a href="${pUrl('catalog.html')}?gender=WOMEN&cat=cardigan-nu" class="block py-0.5 hover:text-ink">Áo Khoác Cardigan</a></li>
                <li><a href="${pUrl('catalog.html')}?gender=WOMEN&cat=ao-khoac-phao-nu" class="block py-0.5 hover:text-ink">Áo Khoác Gió & Phao</a></li>
              </ul>
            </div>
            <div>
              <span class="font-semibold text-ink block mb-1 uppercase tracking-wider text-[11px] text-sand">Mặc Nhà & Nội Y</span>
              <ul class="space-y-1 text-stone pl-2">
                <li><a href="${pUrl('catalog.html')}?gender=WOMEN&cat=pyjama-nu" class="block py-0.5 hover:text-ink">Đồ Mặc Nhà & Pyjama</a></li>
                <li><a href="${pUrl('catalog.html')}?gender=WOMEN&cat=do-tap-gym-yoga" class="block py-0.5 hover:text-ink">Đồ Tập Gym & Yoga</a></li>
                <li><a href="${pUrl('catalog.html')}?gender=WOMEN&cat=ao-lot-bralette" class="block py-0.5 hover:text-ink">Đồ Lót & Bralette</a></li>
              </ul>
            </div>
            <a href="${pUrl('catalog.html')}?gender=WOMEN" class="inline-block pt-1 font-semibold text-ink underline underline-offset-4">
              Xem tất cả đồ Nữ &rarr;
            </a>
          </div>
        </div>

        <a href="${pUrl('catalog.html')}?category=phu-kien" class="block text-sm font-medium uppercase tracking-wider text-ink hover:text-stone py-2 border-b border-subtle">
          PHỤ KIỆN
        </a>
        <a href="${pUrl('about.html')}" class="block text-sm font-medium uppercase tracking-wider text-stone hover:text-ink py-2">
          VỀ H2T & TRIẾT LÝ LIFEWEAR
        </a>
        <div id="mobile-account-container" class="pt-3 border-t border-subtle"></div>
      </div>
    </header>

    <!-- Mobile Menu Backdrop Overlay (Click to close) -->
    <div 
      id="mobile-menu-backdrop" 
      class="hidden fixed inset-0 bg-black/60 backdrop-blur-xs z-40 transition-opacity duration-300 lg:hidden cursor-pointer"
      aria-hidden="true"
    ></div>

    <!-- 5. Mobile & Tablet Bottom Navigation Bar (Ergonomic 1-Thumb Reach) -->
    ${isProductDetail ? '' : `
    <nav id="mobile-bottom-nav" class="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-stone-200/90 shadow-[0_-4px_25px_rgba(0,0,0,0.06)] px-2 py-1.5 flex items-center justify-around select-none">
      <!-- 1. Home -->
      <a href="${homeUrl}" class="mobile-nav-tab flex flex-col items-center justify-center min-w-[56px] min-h-[44px] py-1 text-[10px] font-medium transition ${isHome ? 'text-ink font-bold' : 'text-stone-500 hover:text-ink'}">
        <svg class="w-5 h-5 mb-0.5" fill="${isHome ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="${isHome ? '2' : '1.5'}" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25"/>
        </svg>
        <span>Trang chủ</span>
      </a>

      <!-- 2. Catalog / Shop -->
      <a href="${pUrl('catalog.html')}" class="mobile-nav-tab flex flex-col items-center justify-center min-w-[56px] min-h-[44px] py-1 text-[10px] font-medium transition ${isCatalog ? 'text-ink font-bold' : 'text-stone-500 hover:text-ink'}">
        <svg class="w-5 h-5 mb-0.5" fill="${isCatalog ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="${isCatalog ? '2' : '1.5'}" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z"/>
        </svg>
        <span>Sản phẩm</span>
      </a>

      <!-- 3. Wishlist with Badge -->
      <a href="${pUrl('wishlist.html')}" id="mobile-nav-wishlist-link" class="mobile-nav-tab flex flex-col items-center justify-center min-w-[56px] min-h-[44px] py-1 text-[10px] font-medium transition relative ${isWishlist ? 'text-ink font-bold' : 'text-stone-500 hover:text-ink'}">
        <div class="relative">
          <svg class="w-5 h-5 mb-0.5" fill="${isWishlist ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="${isWishlist ? '2' : '1.5'}" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"/>
          </svg>
          <span id="mobile-nav-wishlist-badge" class="hidden absolute -top-1.5 -right-2.5 min-w-[15px] h-[15px] px-1 rounded-full bg-crimson text-white text-[9px] font-bold flex items-center justify-center shadow-xs">0</span>
        </div>
        <span>Yêu thích</span>
      </a>

      <!-- 4. Cart with Drawer Trigger & Badge -->
      <button type="button" id="mobile-bottom-cart-btn" class="mobile-nav-tab flex flex-col items-center justify-center min-w-[56px] min-h-[44px] py-1 text-[10px] font-medium text-stone-500 hover:text-ink transition relative cursor-pointer">
        <div class="relative">
          <svg class="w-5 h-5 mb-0.5" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25c-.67 0-1.19-.578-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007z"/>
          </svg>
          <span id="mobile-nav-cart-badge" class="hidden absolute -top-1.5 -right-2.5 min-w-[15px] h-[15px] px-1 rounded-full bg-ink text-white text-[9px] font-bold flex items-center justify-center shadow-xs">0</span>
        </div>
        <span>Giỏ hàng</span>
      </button>

      <!-- 5. Profile / Account -->
      <button type="button" id="mobile-bottom-account-btn" class="mobile-nav-tab flex flex-col items-center justify-center min-w-[56px] min-h-[44px] py-1 text-[10px] font-medium transition cursor-pointer ${isProfile ? 'text-ink font-bold' : 'text-stone-500 hover:text-ink'}">
        <svg class="w-5 h-5 mb-0.5" fill="${isProfile ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="${isProfile ? '2' : '1.5'}" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z"/>
        </svg>
        <span id="mobile-bottom-account-label">Tài khoản</span>
      </button>
    </nav>
    `}
  `;

  const target = document.getElementById(containerId);
  if (target) {
    target.innerHTML = headerHtml;

    // Tự động thêm khoảng trống đệm dưới cùng cho body trên mobile để không bị thanh Bottom Nav che (ngoại trừ trang chi tiết có thanh mua riêng)
    if (typeof document !== 'undefined' && document.body && !isProductDetail) {
      document.body.classList.add('pb-16', 'md:pb-0');
    }

    const headerEl = target.querySelector('#site-header');
    const brandText = target.querySelector('#header-brand-text');
    const navLinks = target.querySelectorAll('#header-nav .nav-item');
    const actionIcons = target.querySelector('#header-action-icons');
    const cartCounter = target.querySelector('#cart-counter');
    const mobileMenu = target.querySelector('#mobile-menu');
    const drawerToggle = target.querySelector('#header-drawer-toggle');
    const dropdownItems = target.querySelectorAll('.nav-dropdown-item');

    // Bottom Nav elements
    const mobileBottomCartBtn = target.querySelector('#mobile-bottom-cart-btn');
    const mobileBottomAccountBtn = target.querySelector('#mobile-bottom-account-btn');
    const mobileNavCartBadge = target.querySelector('#mobile-nav-cart-badge');
    const mobileNavWishlistBadge = target.querySelector('#mobile-nav-wishlist-badge');

    if (mobileBottomCartBtn) {
      mobileBottomCartBtn.addEventListener('click', (e) => {
        e.preventDefault();
        cartDrawer.open();
      });
    }

    if (mobileBottomAccountBtn) {
      mobileBottomAccountBtn.addEventListener('click', (e) => {
        e.preventDefault();
        const user = authService.getCurrentUser();
        if (!user) {
          openAuthModal({ mode: 'login' });
        } else {
          const isAdmin = (user.role || '').toLowerCase() === 'admin' || user.email === 'admin@h2tstore.vn' || user.username === 'admin';
          window.location.href = isAdmin ? pUrl('admin.html') : pUrl('profile.html');
        }
      });
    }

    // Highlight active link if on about page
    const isAboutPage = window.location.pathname.includes('about.html') || window.location.pathname.endsWith('/about');
    if (isAboutPage) {
      const aboutHref = pUrl('about.html');
      const aboutLink = target.querySelector(`#header-nav a[href="${aboutHref}"], #header-nav a[href="about.html"]`);
      if (aboutLink) {
        aboutLink.classList.add('font-semibold', 'border-b-2', 'border-ink');
      }
    }

    // Mobile accordions
    const namToggle = target.querySelector('#mobile-nam-toggle');
    const namContent = target.querySelector('#mobile-nam-content');
    const namChevron = target.querySelector('#mobile-nam-chevron');

    const nuToggle = target.querySelector('#mobile-nu-toggle');
    const nuContent = target.querySelector('#mobile-nu-content');
    const nuChevron = target.querySelector('#mobile-nu-chevron');

    if (namToggle && namContent && namChevron) {
      namToggle.addEventListener('click', () => {
        const isHidden = namContent.classList.toggle('hidden');
        namChevron.style.transform = isHidden ? 'rotate(0deg)' : 'rotate(180deg)';
      });
    }

    if (nuToggle && nuContent && nuChevron) {
      nuToggle.addEventListener('click', () => {
        const isHidden = nuContent.classList.toggle('hidden');
        nuChevron.style.transform = isHidden ? 'rotate(0deg)' : 'rotate(180deg)';
      });
    }

    // Enhanced Mobile Menu Drawer Controls
    const mobileMenuCloseBtn = target.querySelector('#mobile-menu-close-btn');
    const mobileMenuBackdrop = target.querySelector('#mobile-menu-backdrop');
    const drawerIconHamburger = target.querySelector('#drawer-icon-hamburger');
    const drawerIconClose = target.querySelector('#drawer-icon-close');

    function openMobileMenu() {
      if (!mobileMenu) return;
      mobileMenu.classList.remove('hidden');
      if (mobileMenuBackdrop) {
        mobileMenuBackdrop.classList.remove('hidden');
      }
      if (drawerIconHamburger) drawerIconHamburger.classList.add('hidden');
      if (drawerIconClose) drawerIconClose.classList.remove('hidden');
      if (drawerToggle) {
        drawerToggle.setAttribute('aria-expanded', 'true');
        drawerToggle.setAttribute('title', 'Đóng menu');
        drawerToggle.setAttribute('aria-label', 'Đóng menu danh mục');
      }
      // Đồng bộ trạng thái header sáng rõ khi menu mobile mở
      if (headerEl) {
        headerEl.classList.remove('bg-gradient-to-b', 'from-black/75', 'via-black/35', 'to-transparent', 'text-white');
        headerEl.classList.add('bg-white/95', 'backdrop-blur-md', 'shadow-xs', 'border-b', 'border-subtle/80', 'text-ink');
      }
      if (brandText) {
        brandText.classList.remove('text-white');
        brandText.classList.add('text-ink');
      }
      if (actionIcons) {
        actionIcons.classList.remove('text-white');
        actionIcons.classList.add('text-ink');
      }
      document.body.style.overflow = 'hidden';
    }

    function closeMobileMenu() {
      if (!mobileMenu) return;
      mobileMenu.classList.add('hidden');
      if (mobileMenuBackdrop) {
        mobileMenuBackdrop.classList.add('hidden');
      }
      if (drawerIconHamburger) drawerIconHamburger.classList.remove('hidden');
      if (drawerIconClose) drawerIconClose.classList.add('hidden');
      if (drawerToggle) {
        drawerToggle.setAttribute('aria-expanded', 'false');
        drawerToggle.setAttribute('title', 'Tất cả chuyên mục');
        drawerToggle.setAttribute('aria-label', 'Mở menu danh mục');
      }
      document.body.style.overflow = '';
      updateHeaderAppearance();
    }

    function toggleMobileMenu() {
      if (!mobileMenu) return;
      const isCurrentlyOpen = !mobileMenu.classList.contains('hidden');
      if (isCurrentlyOpen) {
        closeMobileMenu();
      } else {
        openMobileMenu();
      }
    }

    if (drawerToggle) {
      drawerToggle.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleMobileMenu();
      });
    }

    if (mobileMenuCloseBtn) {
      mobileMenuCloseBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        closeMobileMenu();
      });
    }

    if (mobileMenuBackdrop) {
      mobileMenuBackdrop.addEventListener('click', (e) => {
        e.stopPropagation();
        closeMobileMenu();
      });
    }

    // Tự động đóng menu khi bấm vào bất kỳ đường link chuyển trang nào
    if (mobileMenu) {
      mobileMenu.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
          closeMobileMenu();
        });
      });
    }

    // Nhấn phím Escape để đóng nhanh menu
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileMenu && !mobileMenu.classList.contains('hidden')) {
        closeMobileMenu();
      }
    });

    // Tự động đóng menu nếu màn hình xoay hoặc resize sang kích thước desktop (>= 1024px)
    window.addEventListener('resize', () => {
      if (window.innerWidth >= 1024 && mobileMenu && !mobileMenu.classList.contains('hidden')) {
        closeMobileMenu();
      }
    });

    // Cart Drawer Toggle & Badge Synchronization
    const cartBtn = target.querySelector('a[href="#cart"]');
    if (cartBtn) {
      cartBtn.addEventListener('click', (e) => {
        e.preventDefault();
        cartDrawer.open();
      });
    }

    function syncCartCounter() {
      const user = authService.getCurrentUser();
      const isAdmin = user && (user.role === 'admin' || user.email === 'admin@h2tstore.vn' || user.username === 'admin');
      const cartBtnEl = target.querySelector('#header-cart-btn') || target.querySelector('a[href="#cart"]');

      if (cartBtnEl) {
        if (isAdmin) {
          cartBtnEl.classList.add('hidden');
          cartBtnEl.style.display = 'none';
        } else {
          cartBtnEl.classList.remove('hidden');
          cartBtnEl.style.display = '';
        }
      }

      const wishlistBtnEl = target.querySelector('#header-wishlist-btn') || target.querySelector('a[href*="wishlist.html"]');
      if (wishlistBtnEl) {
        if (isAdmin) {
          wishlistBtnEl.classList.add('hidden');
          wishlistBtnEl.style.display = 'none';
        } else {
          wishlistBtnEl.classList.remove('hidden');
          wishlistBtnEl.style.display = '';
        }
      }

      const adminBadge = target.querySelector('#header-admin-badge');
      if (adminBadge) {
        if (isAdmin) {
          adminBadge.classList.remove('hidden');
          adminBadge.classList.add('inline-flex');
        } else {
          adminBadge.classList.add('hidden');
          adminBadge.classList.remove('inline-flex');
        }
      }

      const count = cartService.getCount();
      if (cartCounter) {
        if (isAdmin || count <= 0) {
          cartCounter.classList.add('hidden');
          cartCounter.style.display = 'none';
        } else {
          cartCounter.textContent = count > 99 ? '99+' : count;
          cartCounter.classList.remove('hidden');
          cartCounter.style.display = 'flex';
        }
      }

      if (mobileNavCartBadge) {
        if (isAdmin || count <= 0) {
          mobileNavCartBadge.classList.add('hidden');
          mobileNavCartBadge.style.display = 'none';
        } else {
          mobileNavCartBadge.textContent = count > 99 ? '99+' : count;
          mobileNavCartBadge.classList.remove('hidden');
          mobileNavCartBadge.style.display = 'flex';
        }
      }
    }
    syncCartCounter();

    window.addEventListener('h2t:cart-updated', () => {
      syncCartCounter();
      if (cartCounter && cartService.getCount() > 0) {
        cartCounter.classList.add('scale-125');
        setTimeout(() => {
          cartCounter.classList.remove('scale-125');
        }, 300);
      }
    });

    cartDrawer.init();

    // Function to apply light/dark theme to header depending on scroll or dropdown hover
    let isDropdownHovered = false;

    function updateHeaderAppearance() {
      if (isSolid) return; // Keep header solid white permanently for subpages
      const isScrolled = window.scrollY > 40;
      const shouldBeWhite = isScrolled || isDropdownHovered;

      if (shouldBeWhite) {
        // White state
        headerEl.classList.remove('bg-gradient-to-b', 'from-black/75', 'via-black/35', 'to-transparent', 'text-white');
        headerEl.classList.add('bg-white/95', 'backdrop-blur-md', 'shadow-xs', 'border-b', 'border-subtle/80', 'text-ink');
        
        if (brandText) {
          brandText.classList.remove('text-white');
          brandText.classList.add('text-ink');
        }
        if (actionIcons) {
          actionIcons.classList.remove('text-white');
          actionIcons.classList.add('text-ink');
        }

        navLinks.forEach(link => {
          link.classList.remove('text-white', 'text-neutral-200');
          link.classList.add('text-ink');
        });
      } else {
        // Transparent state (at page top, no dropdown open)
        headerEl.classList.add('bg-gradient-to-b', 'from-black/75', 'via-black/35', 'to-transparent', 'text-white');
        headerEl.classList.remove('bg-white/95', 'backdrop-blur-md', 'shadow-xs', 'border-b', 'border-subtle/80', 'text-ink');
        
        if (brandText) {
          brandText.classList.remove('text-ink');
          brandText.classList.add('text-white');
        }
        if (actionIcons) {
          actionIcons.classList.remove('text-ink');
          actionIcons.classList.add('text-white');
        }

        navLinks.forEach(link => {
          link.classList.remove('text-ink');
          link.classList.add('text-white');
        });
      }
    }

    // Dropdown hover listeners to turn header white smoothly when mega menu opens
    dropdownItems.forEach(item => {
      item.addEventListener('mouseenter', () => {
        isDropdownHovered = true;
        item.classList.add('is-open');
        if (headerEl) headerEl.classList.add('dropdown-open');
        updateHeaderAppearance();
      });

      item.addEventListener('mouseleave', () => {
        isDropdownHovered = false;
        item.classList.remove('is-open');
        if (headerEl) headerEl.classList.remove('dropdown-open');
        updateHeaderAppearance();
      });
    });

    // Scroll listener
    if (isSolid) {
      headerEl.classList.remove('bg-gradient-to-b', 'from-black/75', 'via-black/35', 'to-transparent', 'text-white');
      headerEl.classList.add('bg-white/95', 'backdrop-blur-md', 'shadow-xs', 'border-b', 'border-subtle/80', 'text-ink');
      if (brandText) {
        brandText.classList.remove('text-white');
        brandText.classList.add('text-ink');
      }
      if (actionIcons) {
        actionIcons.classList.remove('text-white');
        actionIcons.classList.add('text-ink');
      }
      if (cartCounter) {
        cartCounter.classList.remove('bg-white', 'text-ink');
        cartCounter.classList.add('bg-ink', 'text-white');
      }
      navLinks.forEach(link => {
        link.classList.remove('text-white', 'text-neutral-200');
        link.classList.add('text-ink');
      });
    } else {
      window.addEventListener('scroll', updateHeaderAppearance, { passive: true });
      updateHeaderAppearance();
    }

    function updateAccountUI() {
      const container = target.querySelector('#header-account-container');
      const mobileContainer = target.querySelector('#mobile-account-container');
      const user = authService.getCurrentUser();
      const cartBtn = target.querySelector('#header-cart-btn') || target.querySelector('a[href="#cart"]');
      const wishlistBtn = target.querySelector('#header-wishlist-btn') || target.querySelector('a[href*="wishlist.html"]');
      const isUserRoleAdmin = user && (
        (user.role || '').toLowerCase() === 'admin' || 
        user.email === 'admin@h2tstore.vn' || 
        user.username === 'admin'
      );

      // Cập nhật trạng thái hiển thị các nút chức năng trên Navbar riêng cho Admin & Khách hàng
      if (cartBtn) {
        if (isUserRoleAdmin) {
          cartBtn.classList.add('hidden');
          cartBtn.style.display = 'none';
        } else {
          cartBtn.classList.remove('hidden');
          cartBtn.style.display = '';
        }
      }

      if (wishlistBtn) {
        if (isUserRoleAdmin) {
          wishlistBtn.classList.add('hidden');
          wishlistBtn.style.display = 'none';
        } else {
          wishlistBtn.classList.remove('hidden');
          wishlistBtn.style.display = '';
        }
      }

      const adminBadge = target.querySelector('#header-admin-badge');
      if (adminBadge) {
        if (isUserRoleAdmin) {
          adminBadge.classList.remove('hidden');
          adminBadge.classList.add('inline-flex');
        } else {
          adminBadge.classList.add('hidden');
          adminBadge.classList.remove('inline-flex');
        }
      }

      if (cartCounter) {
        if (isUserRoleAdmin) {
          cartCounter.classList.add('hidden');
        } else {
          const count = cartService.getCount();
          cartCounter.textContent = count;
          cartCounter.classList.toggle('hidden', count === 0);
        }
      }

      const mobileBottomAccountLabel = target.querySelector('#mobile-bottom-account-label');
      if (mobileBottomAccountLabel) {
        if (user) {
          if (isUserRoleAdmin) {
            mobileBottomAccountLabel.textContent = 'Admin';
          } else {
            const firstName = (user.name || '').trim().split(' ').pop() || 'Tôi';
            mobileBottomAccountLabel.textContent = firstName;
          }
        } else {
          mobileBottomAccountLabel.textContent = 'Tài khoản';
        }
      }

      if (mobileBottomCartBtn) {
        if (isUserRoleAdmin) {
          mobileBottomCartBtn.classList.add('hidden');
        } else {
          mobileBottomCartBtn.classList.remove('hidden');
        }
      }

      const mobileWishlistLink = target.querySelector('#mobile-nav-wishlist-link');
      if (mobileWishlistLink) {
        if (isUserRoleAdmin) {
          mobileWishlistLink.classList.add('hidden');
        } else {
          mobileWishlistLink.classList.remove('hidden');
        }
      }

      if (container) {
        if (user) {
          const effectiveName = user.name || (isUserRoleAdmin ? 'Quản Trị Viên H2T' : 'Thành viên H2T');
          const effectiveEmail = user.email || (isUserRoleAdmin ? 'admin@h2tstore.vn' : '');
          const effectiveAvatar = user.avatar;

          const initial = effectiveName.charAt(0).toUpperCase();
          const avatarSrc = resolveAvatarUrl(effectiveAvatar);
          const avatarHtml = avatarSrc 
            ? `<img src="${avatarSrc}" alt="${effectiveName}" class="w-full h-full object-cover rounded-full">` 
            : `<span>${initial}</span>`;

          container.innerHTML = `
            <div class="relative group/account shrink-0">
              <button 
                type="button" 
                id="header-user-btn"
                class="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-ink text-white font-bold text-xs flex items-center justify-center shadow-xs border border-white/20 hover:scale-105 transition cursor-pointer select-none overflow-hidden shrink-0"
                title="${isUserRoleAdmin ? 'Hồ sơ Quản trị viên' : 'Tài khoản của bạn'}"
                aria-label="Tài khoản"
              >
                ${avatarHtml}
              </button>

              <!-- Dropdown Menu -->
              <div class="account-dropdown-menu invisible opacity-0 group-hover/account:visible group-hover/account:opacity-100 absolute right-0 top-full mt-2 w-64 bg-white text-ink rounded-2xl shadow-xl border border-subtle p-2 transition-all duration-200 z-50 pointer-events-auto">
                <div class="flex items-center gap-2.5 px-3 py-2.5 border-b border-subtle mb-1">
                  <div class="w-8 h-8 rounded-full bg-ink text-white font-bold text-xs flex items-center justify-center shrink-0 overflow-hidden shadow-2xs">
                    ${avatarSrc ? `<img src="${avatarSrc}" class="w-full h-full object-cover">` : initial}
                  </div>
                  <div class="min-w-0 flex-1">
                    <div class="font-bold text-xs text-ink truncate flex items-center gap-1.5">
                      <span>${effectiveName}</span>
                      ${isUserRoleAdmin ? `<span class="px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 text-[9px] font-bold">ADMIN</span>` : ''}
                    </div>
                    <div class="text-[11px] text-stone truncate">${effectiveEmail}</div>
                  </div>
                </div>

                <div class="py-1 text-xs">
                  ${isUserRoleAdmin ? `
                    <!-- Menu dành riêng cho Admin: Chỉ có Hồ sơ cá nhân & Portal, KHÔNG có đơn hàng, KHÔNG có yêu thích -->
                    <a href="${pUrl('profile.html')}" class="flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-neutral-100 transition font-medium">
                      <svg class="w-4 h-4 text-stone" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z"/></svg>
                      <span>Hồ sơ cá nhân</span>
                    </a>
                    <a href="${pUrl('admin.html')}" class="flex items-center gap-2 px-3 py-2 rounded-xl bg-rose-50/80 hover:bg-rose-100 font-semibold transition text-rose-800 my-1 border border-rose-200/80">
                      <svg class="w-4 h-4 text-crimson" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M10.5 6a7.5 7.5 0 107.5 7.5h-7.5V6z"/><path stroke-linecap="round" stroke-linejoin="round" d="M13.5 10.5H21A7.5 7.5 0 0013.5 3v7.5z"/></svg>
                      <span>Cổng Quản Trị Hệ Thống</span>
                    </a>
                  ` : `
                    <!-- Menu dành cho Khách hàng thông thường -->
                    <a href="${pUrl('profile.html')}" class="flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-neutral-100 transition font-medium">
                      <svg class="w-4 h-4 text-stone" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z"/></svg>
                      <span>Hồ sơ cá nhân</span>
                    </a>
                    <a href="${pUrl('orders.html')}" class="flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-neutral-100 transition font-medium">
                      <svg class="w-4 h-4 text-stone" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25c-.67 0-1.19-.578-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007z"></path>
                      <span>Đơn mua của tôi</span>
                    </a>
                    <a href="${pUrl('wishlist.html')}" class="flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-neutral-100 transition font-medium">
                      <svg class="w-4 h-4 text-stone" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"/></svg>
                      <span>Sản phẩm yêu thích</span>
                    </a>
                  `}
                </div>
                <div class="pt-1 border-t border-subtle">
                  <button 
                    type="button" 
                    id="header-logout-btn"
                    class="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-crimson hover:bg-rose-50 font-medium transition cursor-pointer text-left"
                  >
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12.75"/></svg>
                    <span>Đăng xuất</span>
                  </button>
                </div>
              </div>
            </div>
          `;

          const userBtn = container.querySelector('#header-user-btn');
          const dropdownMenu = container.querySelector('.account-dropdown-menu');
          if (userBtn && dropdownMenu) {
            userBtn.addEventListener('click', (e) => {
              e.stopPropagation();
              const isHidden = dropdownMenu.classList.contains('invisible');
              if (isHidden) {
                dropdownMenu.classList.remove('invisible', 'opacity-0');
                dropdownMenu.classList.add('visible', 'opacity-100');
              } else {
                dropdownMenu.classList.add('invisible', 'opacity-0');
                dropdownMenu.classList.remove('visible', 'opacity-100');
              }
            });

            document.addEventListener('click', (e) => {
              if (!container.contains(e.target)) {
                dropdownMenu.classList.add('invisible', 'opacity-0');
                dropdownMenu.classList.remove('visible', 'opacity-100');
              }
            });
          }

          const logoutBtn = container.querySelector('#header-logout-btn');
          if (logoutBtn) {
            logoutBtn.onclick = () => {
              authService.logout(false);
              showToast({
                title: 'Đã đăng xuất',
                message: 'Hẹn gặp lại bạn tại H2T LifeWear!',
                type: 'info'
              });
              const isPrivatePage = window.location.pathname.includes('profile.html') || window.location.pathname.includes('admin.html');
              if (isPrivatePage) {
                const mainEl = document.querySelector('main');
                if (mainEl) mainEl.style.display = 'none';
                setTimeout(() => {
                  window.location.replace('./login.html');
                }, 200);
              }
            };
          }
        } else {
          container.innerHTML = `
            <button 
              type="button" 
              id="header-account-btn"
              class="p-1 hover:opacity-75 transition cursor-pointer shrink-0" 
              title="Đăng nhập / Đăng ký"
              aria-label="Tài khoản"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.4" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z"></path>
              </svg>
            </button>
          `;

          const accBtn = container.querySelector('#header-account-btn');
          if (accBtn) {
            accBtn.onclick = (e) => {
              e.preventDefault();
              openAuthModal({ mode: 'login' });
            };
          }
        }
      }

      if (mobileContainer) {
        if (user) {
          const effectiveName = user.name || (isUserRoleAdmin ? 'Quản Trị Viên H2T' : 'Thành viên H2T');
          const effectiveEmail = user.email || (isUserRoleAdmin ? 'admin@h2tstore.vn' : '');

          mobileContainer.innerHTML = `
            <div class="p-3 bg-washi rounded-xl space-y-3 border border-subtle">
              <div class="flex items-center justify-between">
                <div>
                  <div class="font-bold text-xs text-ink flex items-center gap-1.5">
                    <span>${effectiveName}</span>
                    ${isUserRoleAdmin ? `<span class="px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 text-[9px] font-bold">ADMIN</span>` : ''}
                  </div>
                  <div class="text-[11px] text-stone">${effectiveEmail}</div>
                </div>
                <button 
                  type="button" 
                  id="mobile-logout-btn" 
                  class="text-xs text-crimson font-medium hover:underline cursor-pointer"
                >
                  Đăng xuất
                </button>
              </div>

              ${isUserRoleAdmin ? `
                <!-- Menu Mobile dành cho Admin: Chỉ có Vào Dashboard và Hồ sơ cá nhân -->
                <a href="${pUrl('admin.html')}" class="w-full flex items-center justify-center gap-2 py-2 px-3 bg-stone-900 text-amber-400 font-bold rounded-xl text-xs border border-stone-800 shadow-xs hover:bg-black transition">
                  <span>🛡️ Vào Dashboard Quản Trị &rarr;</span>
                </a>
                <div class="pt-2 border-t border-subtle">
                  <a href="${pUrl('profile.html')}" class="block text-center py-1.5 px-2 bg-white rounded-lg text-[11px] font-medium text-ink hover:bg-neutral-100 border border-subtle">
                    Hồ sơ cá nhân
                  </a>
                </div>
              ` : `
                <!-- Menu Mobile dành cho Khách hàng: Có đầy đủ Hồ sơ, Đơn mua, Yêu thích -->
                <div class="pt-2 border-t border-subtle flex gap-2">
                  <a href="${pUrl('profile.html')}" class="flex-1 text-center py-1.5 px-2 bg-white rounded-lg text-[11px] font-medium text-ink hover:bg-neutral-100 border border-subtle">
                    Hồ sơ cá nhân
                  </a>
                  <a href="${pUrl('orders.html')}" class="flex-1 text-center py-1.5 px-2 bg-white rounded-lg text-[11px] font-medium text-ink hover:bg-neutral-100 border border-subtle">
                    Đơn mua
                  </a>
                  <a href="${pUrl('wishlist.html')}" class="flex-1 text-center py-1.5 px-2 bg-white rounded-lg text-[11px] font-medium text-ink hover:bg-neutral-100 border border-subtle">
                    Yêu thích
                  </a>
                </div>
              `}
            </div>
          `;
          const mLogout = mobileContainer.querySelector('#mobile-logout-btn');
          if (mLogout) {
            mLogout.onclick = () => {
              authService.logout(false);
              showToast({
                title: 'Đã đăng xuất',
                message: 'Hẹn gặp lại bạn!',
                type: 'info'
              });
              const isPrivatePage = window.location.pathname.includes('profile.html') || window.location.pathname.includes('admin.html');
              if (isPrivatePage) {
                const mainEl = document.querySelector('main');
                if (mainEl) mainEl.style.display = 'none';
                setTimeout(() => {
                  window.location.replace('./login.html');
                }, 200);
              }
            };
          }
        } else {
          mobileContainer.innerHTML = `
            <button 
              type="button" 
              id="mobile-login-btn"
              class="w-full py-2.5 px-4 bg-ink text-white font-semibold rounded-xl text-xs uppercase tracking-wider text-center cursor-pointer shadow-xs"
            >
              Đăng Nhập / Đăng Ký
            </button>
          `;
          const mLogin = mobileContainer.querySelector('#mobile-login-btn');
          if (mLogin) {
            mLogin.onclick = () => {
              if (mobileMenu) mobileMenu.classList.add('hidden');
              openAuthModal({ mode: 'login' });
            };
          }
        }
      }
    }

    // --- Wishlist Counter Dynamic Sync ---
    function updateWishlistBadge() {
      const badge = target.querySelector('#wishlist-counter');
      if (!badge) return;
      const user = authService.getCurrentUser();
      const isAdmin = user && (
        (user.role || '').toLowerCase() === 'admin' || 
        user.email === 'admin@h2tstore.vn' || 
        user.username === 'admin'
      );
      if (isAdmin) {
        badge.classList.add('hidden');
        return;
      }
      const count = wishlistService.getWishlistCount();
      if (count > 0) {
        badge.textContent = count > 99 ? '99+' : count;
        badge.classList.remove('hidden');
      } else {
        badge.classList.add('hidden');
      }

      if (mobileNavWishlistBadge) {
        if (isAdmin) {
          mobileNavWishlistBadge.classList.add('hidden');
        } else if (count > 0) {
          mobileNavWishlistBadge.textContent = count > 99 ? '99+' : count;
          mobileNavWishlistBadge.classList.remove('hidden');
        } else {
          mobileNavWishlistBadge.classList.add('hidden');
        }
      }
    }

    updateAccountUI();
    updateWishlistBadge();
    syncCartCounter();

    authService.onAuthChange(() => {
      updateAccountUI();
      updateWishlistBadge();
      syncCartCounter();
    });

    window.addEventListener('h2t:wishlist-updated', () => updateWishlistBadge());

    // --- Search Interaction & Live Suggestion Logic ---
    const searchWrapper = target.querySelector('#header-search-wrapper');
    const searchInput = target.querySelector('#header-search-input');
    const searchBtn = target.querySelector('#header-search-btn');
    const searchClearBtn = target.querySelector('#header-search-clear-btn');
    const suggestionsBox = target.querySelector('#header-search-suggestions');
    const mobileSearchInput = target.querySelector('#mobile-search-input');
    const mobileSearchBtn = target.querySelector('#mobile-search-btn');
    const mobileSearchClearBtn = target.querySelector('#mobile-search-clear-btn');
    const mobileSearchTrigger = target.querySelector('#header-mobile-search-trigger');

    function updateClearButtons() {
      const hasVal = searchInput && searchInput.value.trim().length > 0;
      if (searchClearBtn) {
        if (hasVal) searchClearBtn.classList.remove('hidden');
        else searchClearBtn.classList.add('hidden');
      }
      const hasMobileVal = mobileSearchInput && mobileSearchInput.value.trim().length > 0;
      if (mobileSearchClearBtn) {
        if (hasMobileVal) mobileSearchClearBtn.classList.remove('hidden');
        else mobileSearchClearBtn.classList.add('hidden');
      }
    }

    function clearAllSearchInputs() {
      if (searchInput) searchInput.value = '';
      if (mobileSearchInput) mobileSearchInput.value = '';
      if (suggestionsBox) {
        suggestionsBox.innerHTML = '';
        suggestionsBox.classList.add('hidden');
      }
      updateClearButtons();
    }

    // Lắng nghe sự kiện clear từ Catalog hoặc trang khác
    window.addEventListener('h2t:clear-search', () => {
      clearAllSearchInputs();
    });

    // Luôn dọn sạch thanh tìm kiếm khi tải trang theo yêu cầu của người dùng (Clear search on page load)
    clearAllSearchInputs();

    function executeSearch(query) {
      const q = (query || '').trim();
      if (!q) return;

      if (suggestionsBox) {
        suggestionsBox.classList.add('hidden');
      }

      // Xóa sạch ô tìm kiếm Header ngay lập tức sau khi gõ/chọn tìm kiếm
      clearAllSearchInputs();

      const isCatalog = window.location.pathname.includes('catalog.html') || window.location.href.includes('catalog.html');

      if (isCatalog) {
        // Nếu đang ở trang catalog: cập nhật URL & phát sự kiện tìm kiếm reactive
        const newUrl = new URL(window.location.href);
        newUrl.searchParams.set('q', q);
        window.history.pushState({}, '', newUrl);
        window.dispatchEvent(new CustomEvent('h2t:search', { detail: { query: q } }));
      } else {
        // Nếu ở các trang khác: chuyển hướng sang trang Catalog kèm tham số ?q=...
        window.location.href = `${pUrl('catalog.html')}?q=${encodeURIComponent(q)}`;
      }
    }

    function renderQuickHotTags() {
      if (!suggestionsBox) return;
      const hotKeywords = ['Áo thun', 'Áo sơ mi', 'Quần âu', 'Áo khoác', 'Đầm linen', 'Polo Supima', 'Quần jean'];
      suggestionsBox.innerHTML = `
        <div class="px-3.5 py-2.5 bg-neutral-50 border-b border-subtle flex items-center justify-between text-[11px] text-stone">
          <span class="font-bold uppercase tracking-wider text-ink">Gợi ý tìm kiếm phổ biến</span>
          <span class="text-[10px] text-stone">Nhấp chuột để xem</span>
        </div>
        <div class="p-3 bg-white">
          <div class="flex flex-wrap gap-2">
            ${hotKeywords.map(k => `
              <button 
                type="button" 
                class="quick-hot-tag px-3 py-1.5 rounded-full bg-neutral-100 hover:bg-ink hover:text-white text-xs text-stone-700 font-medium transition cursor-pointer select-none"
                data-keyword="${k}"
              >
                ${k}
              </button>
            `).join('')}
          </div>
        </div>
      `;
      suggestionsBox.classList.remove('hidden');

      suggestionsBox.querySelectorAll('.quick-hot-tag').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          const kw = btn.getAttribute('data-keyword') || btn.textContent.trim();
          if (searchInput) searchInput.value = kw;
          updateClearButtons();
          executeSearch(kw);
        });
      });
    }

    let searchDebounceTimer = null;
    function renderSuggestions(query) {
      const q = (query || '').trim();
      if (!q || q.length < 2) {
        renderQuickHotTags();
        return;
      }

      const results = productService.searchProducts(q, 4);
      if (!suggestionsBox) return;

      if (results.length === 0) {
        suggestionsBox.innerHTML = `
          <div class="p-4 text-center text-xs text-stone bg-white">
            <p class="font-medium text-ink">Không tìm thấy sản phẩm cho "${q}"</p>
            <p class="text-[11px] text-stone mt-1">Gợi ý: Thử nhấp vào các từ khóa phổ biến bên dưới</p>
            <div class="flex flex-wrap gap-1.5 justify-center mt-3">
              ${['Áo thun', 'Áo sơ mi', 'Quần âu', 'Áo khoác'].map(k => `
                <button type="button" class="quick-hot-tag px-2.5 py-1 rounded-full bg-neutral-100 hover:bg-ink hover:text-white text-[11px] text-stone-700 transition cursor-pointer" data-keyword="${k}">
                  ${k}
                </button>
              `).join('')}
            </div>
          </div>
        `;
        suggestionsBox.classList.remove('hidden');

        suggestionsBox.querySelectorAll('.quick-hot-tag').forEach(btn => {
          btn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            const kw = btn.getAttribute('data-keyword') || btn.textContent.trim();
            if (searchInput) searchInput.value = kw;
            updateClearButtons();
            executeSearch(kw);
          });
        });
        return;
      }

      suggestionsBox.innerHTML = `
        <div class="px-3 py-2 bg-neutral-50 flex items-center justify-between text-[11px] text-stone">
          <span class="font-bold uppercase tracking-wider text-ink">Gợi ý sản phẩm (${results.length})</span>
          <span class="text-[10px]">Nhấp chuột để chọn</span>
        </div>
        <div class="py-1 divide-y divide-subtle/60 bg-white">
          ${results.map(p => `
            <a href="${pUrl('product-detail.html')}?id=${p.id}" class="suggestion-product-link flex items-center gap-3 p-2.5 hover:bg-neutral-50 transition group">
              <div class="w-10 h-10 rounded-lg overflow-hidden bg-neutral-100 shrink-0 border border-subtle">
                <img src="${p.image}" alt="${p.name}" class="w-full h-full object-cover group-hover:scale-105 transition">
              </div>
              <div class="min-w-0 flex-grow">
                <div class="text-xs font-semibold text-ink group-hover:text-crimson transition truncate">${p.name}</div>
                <div class="flex items-center gap-2 mt-0.5 text-[11px]">
                  <span class="font-bold text-ink">${productService.formatPrice(p.price)}</span>
                  ${p.originalPrice ? `<span class="line-through text-stone text-[10px]">${productService.formatPrice(p.originalPrice)}</span>` : ''}
                  <span class="text-[9px] px-1.5 py-0.5 rounded bg-neutral-100 text-stone uppercase tracking-tight">${p.subCategoryName || p.group}</span>
                </div>
              </div>
              <svg class="w-3.5 h-3.5 text-stone group-hover:text-ink group-hover:translate-x-0.5 transition shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/></svg>
            </a>
          `).join('')}
        </div>
        <button 
          type="button" 
          id="search-view-all-btn"
          class="w-full py-2.5 px-3 bg-neutral-50 hover:bg-neutral-100 text-ink text-xs font-bold text-center flex items-center justify-center gap-1.5 transition cursor-pointer"
        >
          <span>Xem tất cả kết quả cho "${q}"</span>
          <span class="text-crimson font-bold">&rarr;</span>
        </button>
      `;
      suggestionsBox.classList.remove('hidden');

      // Khi click vào từng sản phẩm gợi ý: Tự động clear thanh tìm kiếm
      suggestionsBox.querySelectorAll('.suggestion-product-link').forEach(link => {
        link.addEventListener('click', () => {
          clearAllSearchInputs();
        });
      });

      const viewAllBtn = suggestionsBox.querySelector('#search-view-all-btn');
      if (viewAllBtn) {
        viewAllBtn.onclick = () => {
          executeSearch(q);
        };
      }
    }

    if (searchInput) {
      // Khi click chuột vào ô tìm kiếm: Mở popup gợi ý ngay lập tức
      searchInput.addEventListener('click', (e) => {
        e.stopPropagation();
        renderSuggestions(searchInput.value);
      });

      searchInput.addEventListener('focus', () => {
        renderSuggestions(searchInput.value);
      });

      searchInput.addEventListener('input', (e) => {
        updateClearButtons();
        clearTimeout(searchDebounceTimer);
        searchDebounceTimer = setTimeout(() => {
          renderSuggestions(e.target.value);
        }, 220);
      });

      searchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          executeSearch(searchInput.value);
        } else if (e.key === 'Escape') {
          if (suggestionsBox) suggestionsBox.classList.add('hidden');
        }
      });
    }

    // Nút Clear nhanh (X) trên Desktop
    if (searchClearBtn) {
      searchClearBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        clearAllSearchInputs();
        if (searchInput) searchInput.focus();

        const isCatalog = window.location.pathname.includes('catalog.html') || window.location.href.includes('catalog.html');
        if (isCatalog) {
          const newUrl = new URL(window.location.href);
          newUrl.searchParams.delete('q');
          window.history.pushState({}, '', newUrl);
          window.dispatchEvent(new CustomEvent('h2t:search', { detail: { query: '' } }));
        }
      });
    }

    if (searchBtn && searchInput) {
      searchBtn.addEventListener('click', () => {
        executeSearch(searchInput.value);
      });
    }

    // Đóng popup gợi ý khi click ra ngoài
    document.addEventListener('click', (e) => {
      if (searchWrapper && !searchWrapper.contains(e.target)) {
        if (suggestionsBox) suggestionsBox.classList.add('hidden');
      }
    });

    // Mobile search events
    if (mobileSearchInput) {
      mobileSearchInput.addEventListener('input', () => {
        updateClearButtons();
      });

      mobileSearchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          if (mobileMenu) mobileMenu.classList.add('hidden');
          executeSearch(mobileSearchInput.value);
        }
      });
    }

    if (mobileSearchClearBtn) {
      mobileSearchClearBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        clearAllSearchInputs();
        if (mobileSearchInput) mobileSearchInput.focus();

        const isCatalog = window.location.pathname.includes('catalog.html') || window.location.href.includes('catalog.html');
        if (isCatalog) {
          const newUrl = new URL(window.location.href);
          newUrl.searchParams.delete('q');
          window.history.pushState({}, '', newUrl);
          window.dispatchEvent(new CustomEvent('h2t:search', { detail: { query: '' } }));
        }
      });
    }

    if (mobileSearchBtn && mobileSearchInput) {
      mobileSearchBtn.addEventListener('click', () => {
        if (mobileMenu) mobileMenu.classList.add('hidden');
        executeSearch(mobileSearchInput.value);
      });
    }

    if (mobileSearchTrigger && mobileMenu) {
      mobileSearchTrigger.addEventListener('click', () => {
        mobileMenu.classList.remove('hidden');
        if (mobileSearchInput) {
          setTimeout(() => mobileSearchInput.focus(), 150);
        }
      });
    }
  }

  return headerHtml;
}

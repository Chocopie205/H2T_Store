/**
 * H2T LifeWear 2026 - Product Detail Page Logic
 * Phong cách Tối giản Nhật Bản (Minimalist Luxury / Uniqlo LifeWear & COS)
 */

import { productService } from '../../services/productService.js';
import { inventoryService } from '../../services/inventoryService.js';
import { renderProductCard } from '../../components/productCard.js';
import { showToast } from '../../components/toastNotification.js';
import { authService, resolveAvatarUrl } from '../../services/authService.js';
import { openAuthModal } from '../../components/authModal.js?v=2.0';
import { cartService } from '../../services/cartService.js';
import { cartDrawer } from '../../components/cartDrawer.js';
import { wishlistService } from '../../services/wishlistService.js';
import { reviewService } from '../../services/reviewService.js';
import { reviewModal } from '../../components/reviewModal.js';
import { backInStockModal } from '../../components/backInStockModal.js';

export async function initProductDetailPage(rootId = 'product-detail-root') {
  const root = document.getElementById(rootId);
  if (!root) {
    console.error(`Root element #${rootId} not found`);
    return;
  }

  // 1. Get Product from URL param (?id=prod-XX)
  const urlParams = new URLSearchParams(window.location.search);
  const productId = urlParams.get('id') || 'prod-01';
  let product = productService.getProductById(productId);
  if (!product) {
    product = await productService.fetchProductById(productId);
  }
  if (!product) {
    await productService.fetchAllProducts();
    product = productService.getProductById(productId);
  }
  if (!product) {
    root.innerHTML = `
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-32 text-center">
        <h2 class="text-2xl font-bold text-ink mb-2">Không tìm thấy sản phẩm</h2>
        <p class="text-sm text-stone mb-6">Mã sản phẩm "${productId}" không tồn tại hoặc đã ngừng kinh doanh.</p>
        <a href="../index.html" class="inline-flex items-center justify-center px-6 py-3 bg-ink text-white rounded-xl text-xs font-semibold uppercase tracking-wider hover:bg-neutral-800 transition">Về Trang Chủ</a>
      </div>
    `;
    return;
  }

  // Kiểm tra tồn kho sản phẩm thực tế
  const inv = inventoryService.getInventory(product.id, product);
  const isOutOfStock = inv.stock <= 0;

  // Set document title
  document.title = `${product.name} | H2T LifeWear 2026`;

  // 2. State
  let state = {
    selectedColorIndex: 0,
    selectedSize: product.sizes && product.sizes.length > 0 ? product.sizes[0] : 'Tiêu chuẩn',
    quantity: isOutOfStock ? 0 : 1,
    activeImageIndex: 0,
    activeTab: 'description', // 'description' | 'materials' | 'specs'
    isWishlisted: checkIfWishlisted(product.id),
    isSizeModalOpen: false
  };

  // Curated gallery images (Main + 3 detail/angle shots)
  const galleryImages = getProductGalleryImages(product);

  // Lấy đánh giá thực tế từ SQLite database
  let dbReviewsSummary = await reviewService.getProductRatingSummary(product.id);

  // 3. Render Initial HTML
  render();

  // --- Helper Functions ---

  function formatPrice(num) {
    return new Intl.NumberFormat('vi-VN').format(num) + ' VND';
  }

  function checkIfWishlisted(id) {
    return wishlistService.isInWishlist(id);
  }

  function toggleWishlist(id) {
    const isSaved = wishlistService.toggleWishlist(id, true);
    state.isWishlisted = isSaved;
    updateWishlistButtonUI();
  }

  async function addToCart(goToCheckout = false) {
    try {
      if (isOutOfStock) {
        showToast({
          title: 'Sản phẩm tạm hết hàng',
          message: 'Rất tiếc, sản phẩm này hiện đã hết hàng trong kho!',
          type: 'error'
        });
        return;
      }

      const colorHex = product.colors && product.colors[state.selectedColorIndex] 
        ? product.colors[state.selectedColorIndex] 
        : '#1A1A1A';

      const itemData = {
        id: product.id,
        name: product.name,
        price: product.price,
        originalPrice: product.originalPrice || product.price,
        image: product.coverImage || product.image || (product.images && product.images[0]) || '',
        size: state.selectedSize,
        color: colorHex,
        quantity: state.quantity
      };

      if (goToCheckout) {
        // Chế độ Mua Ngay (Direct Checkout): Chỉ thanh toán riêng sản phẩm này
        cartService.setBuyNowItem(itemData);

        showToast({
          title: 'Đang chuyển hướng',
          message: `Thanh toán ngay: ${state.quantity}x "${product.name}"...`,
          type: 'info',
          duration: 1200
        });
        setTimeout(() => {
          window.location.href = './checkout.html?mode=buy_now';
        }, 200);
      } else {
        // Thêm vào giỏ hàng thông thường vào CSDL SQLite
        try {
          await cartService.addItem(itemData);
          showToast({
            title: 'Thêm vào giỏ thành công',
            message: `${state.quantity}x "${product.name}" (Size ${state.selectedSize}) đã được thêm vào giỏ hàng.`,
            type: 'success',
            duration: 2500
          });
          // Mở ngay Cart Drawer xem trước
          cartDrawer.open();
        } catch (addErr) {
          showToast({
            title: 'Thông báo',
            message: addErr.message || 'Vui lòng đăng nhập để thêm sản phẩm vào giỏ hàng',
            type: 'info'
          });
        }
      }
    } catch (e) {
      console.error(e);
    }
  }

  function getColorName(hex) {
    const colorMap = {
      '#FFFFFF': 'Trắng Tinh Khiết',
      '#1A1A1A': 'Đen Tuyển Cổ Điển',
      '#222222': 'Đen Sumi Than',
      '#2C2C2C': 'Đen Khói',
      '#2D3748': 'Xanh Than Đậm',
      '#1F2937': 'Xanh Đêm Midnight',
      '#8FA89B': 'Xanh Sage Dịu Mát',
      '#A8D5BA': 'Xanh Bạc Hà Nhạt',
      '#5A4638': 'Nâu Đất Mộc',
      '#5C4033': 'Nâu Gỗ Sồi',
      '#8B5A2B': 'Nâu Caramel Tự Nhiên',
      '#9E8A78': 'Màu Be Sand Cát Ấm',
      '#BFA588': 'Be Sữa Vintage',
      '#D3C5B4': 'Chalk Off-White',
      '#D6D6D6': 'Xám Bạc Nhạt',
      '#767676': 'Xám Xi Măng Tối Giản',
      '#F3C4C8': 'Hồng Pastel Dịu',
      '#EFEFEA': 'Trắng Ngà Washi'
    };
    return colorMap[hex.toUpperCase()] || hex;
  }

  function getProductGalleryImages(prod) {
    let list = [];

    // 1. Kiểm tra mảng images từ API / CSDL Backend
    if (Array.isArray(prod.images) && prod.images.length > 0) {
      list = prod.images.filter(img => img && typeof img === 'string' && img.trim());
    } else if (typeof prod.images === 'string' && prod.images.trim()) {
      const delimiter = prod.images.includes('|||') ? '|||' : (prod.images.includes(',') ? ',' : '\n');
      list = prod.images.split(delimiter).map(s => s.trim()).filter(Boolean);
    }

    // 2. Kiểm tra bộ nhớ lưu trữ góc chụp đồng bộ
    if (list.length === 0 && prod.id) {
      try {
        const galleryMap = JSON.parse(localStorage.getItem('h2t_product_galleries') || '{}');
        if (Array.isArray(galleryMap[prod.id]) && galleryMap[prod.id].length > 0) {
          list = galleryMap[prod.id].filter(img => img && typeof img === 'string' && img.trim());
        }
      } catch (e) {}
    }

    // 3. Đảm bảo ảnh chính luôn hiện diện ở vị trí đầu tiên
    const defaultImage = prod.coverImage || prod.image || (list.length > 0 ? list[0] : '');
    if (defaultImage && !list.includes(defaultImage)) {
      list.unshift(defaultImage);
    }

    // 4. Nếu sản phẩm đã có danh sách ảnh góc chụp thực tế, trả về danh sách đó
    if (list.length > 0) {
      return list;
    }

    if (!defaultImage) return [];

    // 5. Nếu chỉ có duy nhất 1 ảnh chính và chưa cấu hình góc chụp khác
    return [defaultImage];
  }

  // Filter 4-5 related products
  function getRelatedProducts() {
    return productService.getAllProducts()
      .filter(p => p.id !== product.id && (p.gender === product.gender || p.groupSlug === product.groupSlug))
      .slice(0, 5);
  }

  // --- Main Render Function ---

  function render() {
    const hasSale = product.originalPrice && product.originalPrice > product.price;
    const discountPercent = hasSale ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100) : 0;
    const saveAmount = hasSale ? product.originalPrice - product.price : 0;
    const colors = product.colors && product.colors.length > 0 ? product.colors : ['#1A1A1A', '#EFEFEA'];
    const selectedColorHex = colors[state.selectedColorIndex] || colors[0];
    const relatedProducts = getRelatedProducts();

    // Gender Breadcrumb Text
    const genderName = product.gender === 'MEN' ? 'Nam' : (product.gender === 'WOMEN' ? 'Nữ' : 'Phụ Kiện');

    root.innerHTML = `
      <div class="bg-white min-h-screen text-ink pb-20 pt-24 sm:pt-28 lg:pt-32 selection:bg-sand/20 selection:text-ink" style="padding-top: max(6rem, 96px);">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <!-- 1. Breadcrumb Navigation -->
          <nav class="flex items-center gap-1.5 text-xs text-stone mb-6 overflow-x-auto whitespace-nowrap py-1">
            <a href="../index.html" class="hover:text-ink transition flex items-center gap-1">
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25"/>
              </svg>
              <span>Trang chủ</span>
            </a>
            <span class="text-subtle font-light">/</span>
            <a href="./catalog.html" class="hover:text-ink transition">Cửa hàng</a>
            <span class="text-subtle font-light">/</span>
            <a href="./catalog.html?gender=${product.gender}" class="hover:text-ink transition">${genderName}</a>
            <span class="text-subtle font-light">/</span>
            <a href="./catalog.html?gender=${product.gender}&cat=${product.subCategory}" class="hover:text-ink transition">${product.subCategoryName || product.group}</a>
            <span class="text-subtle font-light">/</span>
            <span class="text-ink font-medium truncate max-w-[200px] sm:max-w-xs">${product.name}</span>
          </nav>

          <!-- 2. Product Main Stage (2 Columns: Gallery + Sticky Buy Box) -->
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 xl:gap-16 items-start">
            
            <!-- LEFT: Gallery (Col 1-7 on LG) -->
            <div class="lg:col-span-7 flex flex-col-reverse sm:flex-row gap-4">
              
              <!-- Thumbnails Vertical / Horizontal Bar -->
              <div class="flex sm:flex-col gap-2.5 overflow-x-auto sm:overflow-y-auto sm:max-h-[640px] shrink-0 scrollbar-none py-1 sm:py-0">
                ${galleryImages.map((imgUrl, idx) => `
                  <button 
                    type="button" 
                    data-gallery-idx="${idx}"
                    class="gallery-thumb relative w-16 h-20 sm:w-20 sm:h-26 rounded-xl overflow-hidden border transition-all duration-200 shrink-0 cursor-pointer ${
                      state.activeImageIndex === idx 
                        ? 'border-ink shadow-sm ring-1 ring-ink' 
                        : 'border-black/[0.06] hover:border-ink/40 opacity-70 hover:opacity-100'
                    }"
                  >
                    <img src="${imgUrl}" alt="${product.name} - Ảnh ${idx + 1}" class="w-full h-full object-cover object-top"/>
                  </button>
                `).join('')}
              </div>

              <!-- Main Hero Image with Zoom Preview -->
              <div class="relative flex-grow aspect-[3/4] bg-[#F7F7F5] rounded-2xl overflow-hidden border border-black/[0.05] group">
                <img 
                  id="main-product-image"
                  src="${galleryImages[state.activeImageIndex]}" 
                  alt="${product.name}" 
                  class="w-full h-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-105 cursor-zoom-in ${isOutOfStock ? 'grayscale contrast-75 opacity-75' : ''}"
                />

                ${isOutOfStock ? `
                  <div class="absolute inset-0 bg-stone-950/40 backdrop-blur-[1px] flex items-center justify-center pointer-events-none z-10">
                    <span class="px-4 py-2 rounded-full bg-stone-900/90 text-white font-bold text-xs sm:text-sm uppercase tracking-widest shadow-xl border border-white/20">
                      TẠM HẾT HÀNG
                    </span>
                  </div>
                ` : ''}

                <!-- Floating Badges -->
                <div class="absolute top-4 left-4 z-10 flex flex-col gap-1.5 pointer-events-none">
                  ${isOutOfStock ? `
                    <span class="bg-rose-600 text-white text-xs font-bold px-3 py-1 rounded-full shadow-sm tracking-wider uppercase">
                      HẾT HÀNG
                    </span>
                  ` : (hasSale ? `
                    <span class="bg-crimson text-white text-xs font-bold px-2.5 py-1 rounded-full shadow-sm tracking-wider">
                      -${discountPercent}%
                    </span>
                  ` : '')}
                  ${product.isNew && !isOutOfStock ? `
                    <span class="bg-ink text-white text-xs font-semibold px-2.5 py-1 rounded-full shadow-sm tracking-wider">
                      MỚI
                    </span>
                  ` : ''}
                </div>

                <!-- Hover hint for desktop -->
                <div class="absolute bottom-3 right-3 hidden sm:flex items-center gap-1.5 px-2.5 py-1 bg-white/80 backdrop-blur-md rounded-lg text-[11px] text-stone border border-black/[0.04] pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity">
                  <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607zM10.5 7.5v6m3-3h-6"/>
                  </svg>
                  <span>Phóng to ảnh</span>
                </div>
              </div>

            </div>

            <!-- RIGHT: Interactive Sticky Buy Box (Col 8-12 on LG) -->
            <div class="lg:col-span-5 lg:sticky lg:top-24 flex flex-col">
              
              <!-- SKU & Rating Meta Row -->
              <div class="flex items-center justify-between gap-4 mb-2">
                <span class="text-[11px] font-mono uppercase tracking-widest text-stone">
                  MÃ SP: H2T-2026-${product.id.toUpperCase()}
                </span>

                <div class="flex items-center gap-1.5 text-xs text-stone">
                  <div class="flex items-center text-amber-500">
                    ${[1, 2, 3, 4, 5].map(star => `
                      <svg class="w-3.5 h-3.5 fill-current" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
                      </svg>
                    `).join('')}
                  </div>
                  <span class="font-semibold text-ink">${product.rating || 4.9}</span>
                  <span>(${Math.floor((product.salesCount || 1000) / 10)} đánh giá)</span>
                </div>
              </div>

              <!-- Product Name & Status Badge -->
              <div class="mb-3">
                ${isOutOfStock ? `
                  <div class="mb-2">
                    <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 border border-rose-200 text-rose-700 font-bold text-xs tracking-wide shadow-2xs">
                      <span class="w-2 h-2 rounded-full bg-rose-600 animate-pulse"></span>
                      🚫 TẠM HẾT HÀNG TRONG KHO
                    </span>
                  </div>
                ` : ''}
                <h1 class="text-xl sm:text-2xl lg:text-3xl font-bold text-ink leading-tight">
                  ${product.name}
                </h1>
              </div>

              <!-- Price Box -->
              <div class="flex items-baseline gap-3 p-3.5 bg-washi rounded-xl border border-stone-200/60 mb-5">
                <span class="text-2xl sm:text-3xl font-extrabold ${hasSale ? 'text-crimson' : 'text-ink'} tracking-tight">
                  ${formatPrice(product.price)}
                </span>
                ${hasSale ? `
                  <span class="text-sm sm:text-base text-stone line-through font-normal">
                    ${formatPrice(product.originalPrice)}
                  </span>
                  <span class="ml-auto text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
                    Tiết kiệm ${formatPrice(saveAmount)}
                  </span>
                ` : `
                  <span class="ml-auto text-xs font-medium text-stone">Giá niêm yết chính hãng</span>
                `}
              </div>

              ${isOutOfStock ? `
                <!-- Notice Banner: Hết hàng -->
                <div class="p-3.5 bg-rose-50/90 border border-rose-200 rounded-2xl flex items-center gap-3 text-rose-800 text-xs mb-5 shadow-2xs">
                  <span class="text-xl shrink-0">⚠️</span>
                  <div>
                    <strong class="font-bold block">Sản phẩm này hiện đang tạm hết hàng trong kho.</strong>
                    <p class="text-[11px] text-rose-600 mt-0.5">Chúng tôi đang gấp rút bổ sung hàng. Bạn có thể bấm nhận thông báo bên dưới để mua ngay khi hàng về!</p>
                  </div>
                </div>
              ` : ''}

              <!-- Color Selector -->
              <div class="mb-5">
                <div class="flex items-center justify-between text-xs mb-2.5">
                  <span class="text-stone">
                    Màu sắc: <strong class="text-ink font-semibold" id="selected-color-name">${getColorName(selectedColorHex)}</strong>
                  </span>
                </div>
                <div class="flex items-center gap-3 flex-wrap" id="color-swatches-container">
                  ${colors.map((hex, idx) => `
                    <button 
                      type="button" 
                      data-color-idx="${idx}"
                      data-color-hex="${hex}"
                      class="color-swatch-btn relative w-10 h-10 min-w-[40px] min-h-[40px] rounded-full p-1 transition duration-200 cursor-pointer flex items-center justify-center ${
                        state.selectedColorIndex === idx 
                          ? 'ring-2 ring-ink ring-offset-2 ring-offset-white scale-105' 
                          : 'hover:ring-1 hover:ring-neutral-400 opacity-85 hover:opacity-100'
                      }"
                      title="${getColorName(hex)}"
                    >
                      <span class="block w-full h-full rounded-full border border-black/15 shadow-xs" style="background-color: ${hex}"></span>
                    </button>
                  `).join('')}
                </div>
              </div>

              <!-- Size Selector -->
              <div class="mb-6">
                <div class="flex items-center justify-between text-xs mb-2.5">
                  <span class="text-stone">
                    Kích cỡ: <strong class="text-ink font-semibold" id="selected-size-label">${state.selectedSize}</strong>
                  </span>
                  ${product.gender !== 'ACCESSORIES' ? `
                    <button 
                      type="button" 
                      id="open-size-guide-btn"
                      class="inline-flex items-center gap-1 text-xs font-medium text-ink hover:text-crimson hover:underline cursor-pointer transition"
                    >
                      <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"/>
                      </svg>
                      <span>Bảng quy đổi kích cỡ</span>
                    </button>
                  ` : ''}
                </div>

                <div class="flex items-center gap-2.5 flex-wrap" id="size-options-container">
                  ${(product.sizes && product.sizes.length > 0 ? product.sizes : ['Free Size']).map(sz => `
                    <button 
                      type="button" 
                      data-size-val="${sz}"
                      class="size-pill-btn min-w-[56px] min-h-[44px] px-4 rounded-xl text-xs font-semibold border transition-all duration-200 cursor-pointer flex items-center justify-center ${
                        state.selectedSize === sz 
                          ? 'bg-ink text-white border-ink shadow-sm' 
                          : 'bg-white text-ink border-stone-200 hover:border-ink/50 hover:bg-neutral-50'
                      }"
                    >
                      ${sz}
                    </button>
                  `).join('')}
                </div>
              </div>

              <!-- Quantity & CTA Actions -->
              <div class="space-y-3 mb-6">
                <div class="flex items-center gap-3">
                  
                  <!-- Quantity Stepper -->
                  <div class="flex items-center border border-stone-200 rounded-xl h-12 bg-white overflow-hidden shrink-0 shadow-2xs ${isOutOfStock ? 'opacity-40 pointer-events-none' : ''}">
                    <button 
                      type="button" 
                      id="qty-minus-btn"
                      class="w-11 h-full flex items-center justify-center text-stone hover:text-ink hover:bg-neutral-100 transition cursor-pointer"
                      aria-label="Giảm số lượng"
                    >
                      <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 12h-15"/>
                      </svg>
                    </button>
                    <span id="qty-display" class="w-10 text-center font-bold text-sm text-ink select-none">
                      ${state.quantity}
                    </span>
                    <button 
                      type="button" 
                      id="qty-plus-btn"
                      class="w-11 h-full flex items-center justify-center text-stone hover:text-ink hover:bg-neutral-100 transition cursor-pointer"
                      aria-label="Tăng số lượng"
                    >
                      <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15"/>
                      </svg>
                    </button>
                  </div>

                  <!-- Add to Cart Primary Button -->
                  <button 
                    type="button" 
                    id="add-to-cart-btn"
                    ${isOutOfStock ? 'disabled' : ''}
                    class="flex-grow h-12 px-6 ${isOutOfStock ? 'bg-stone-200 text-stone-400 border border-stone-300 cursor-not-allowed' : 'bg-ink hover:bg-neutral-800 text-white cursor-pointer active:scale-[0.99] shadow-sm hover:shadow-md'} rounded-xl text-xs sm:text-sm font-semibold tracking-wide uppercase transition-all duration-200 flex items-center justify-center gap-2"
                  >
                    ${isOutOfStock ? `
                      <svg class="w-4 h-4 text-stone-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636"/></svg>
                      <span>Tạm Hết Hàng</span>
                    ` : `
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25c-.67 0-1.19-.578-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007z"/>
                      </svg>
                      <span>Thêm Vào Giỏ Hàng</span>
                    `}
                  </button>

                  <!-- Wishlist Heart Button -->
                  <button 
                    type="button" 
                    id="product-wishlist-toggle"
                    class="wishlist-btn w-12 h-12 rounded-xl border flex items-center justify-center transition duration-200 cursor-pointer shrink-0 ${
                      state.isWishlisted 
                        ? 'is-active bg-white border-crimson/30 text-crimson' 
                        : 'bg-white border-stone-200 text-stone hover:text-crimson hover:border-stone-300'
                    }"
                    title="Lưu vào danh sách yêu thích"
                  >
                    <svg class="w-5 h-5 transition-transform" fill="${state.isWishlisted ? '#E60012' : 'none'}" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"/>
                    </svg>
                  </button>

                </div>

                <!-- Buy Now Secondary Button -->
                <button 
                  type="button" 
                  id="buy-now-btn"
                  ${isOutOfStock ? 'disabled' : ''}
                  class="w-full h-11 ${isOutOfStock ? 'bg-stone-100 text-stone-400 border border-stone-200 cursor-not-allowed' : 'bg-white hover:bg-neutral-50 text-ink border border-ink/80 cursor-pointer'} rounded-xl text-xs sm:text-sm font-semibold tracking-wide uppercase transition duration-200 flex items-center justify-center gap-2"
                >
                  <span>${isOutOfStock ? 'Sản Phẩm Đang Tạm Hết Hàng' : 'Mua Ngay (Thanh toán hỏa tốc)'}</span>
                  ${!isOutOfStock ? `
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"/>
                    </svg>
                  ` : ''}
                </button>

                <!-- Back In Stock Trigger Link -->
                <div class="mt-2.5 text-center">
                  <button 
                    type="button" 
                    id="btn-stock-alert-trigger" 
                    class="text-[11px] ${isOutOfStock ? 'text-crimson font-bold' : 'text-stone hover:text-ink'} transition inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>🔔 ${isOutOfStock ? 'Báo tôi khi sản phẩm này có hàng trở lại' : 'Bạn cần size hoặc màu khác? Báo tôi khi có hàng'}</span>
                  </button>
                </div>
              </div>

              <!-- Value Proposition / Trust Badges -->
              <div class="grid grid-cols-2 gap-3 py-4 border-t border-b border-subtle text-stone text-xs">
                <div class="flex items-center gap-2.5">
                  <div class="w-7 h-7 rounded-lg bg-washi flex items-center justify-center shrink-0 text-ink">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 01-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 00-3.213-9.193 2.056 2.056 0 00-1.58-.86H14.25M16.5 18.75h-2.25m0-11.175V3.75c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75"/>
                    </svg>
                  </div>
                  <div>
                    <strong class="text-ink block font-medium">Miễn phí giao hàng</strong>
                    <span class="text-[11px]">Đơn hàng từ 499.000đ</span>
                  </div>
                </div>

                <div class="flex items-center gap-2.5">
                  <div class="w-7 h-7 rounded-lg bg-washi flex items-center justify-center shrink-0 text-ink">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99"/>
                    </svg>
                  </div>
                  <div>
                    <strong class="text-ink block font-medium">30 ngày đổi trả</strong>
                    <span class="text-[11px]">Dễ dàng tại mọi showroom</span>
                  </div>
                </div>

                <div class="flex items-center gap-2.5">
                  <div class="w-7 h-7 rounded-lg bg-washi flex items-center justify-center shrink-0 text-ink">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z"/>
                    </svg>
                  </div>
                  <div>
                    <strong class="text-ink block font-medium">100% Chính Hãng</strong>
                    <span class="text-[11px]">Bảo hành tiêu chuẩn H2T</span>
                  </div>
                </div>

                <div class="flex items-center gap-2.5">
                  <div class="w-7 h-7 rounded-lg bg-washi flex items-center justify-center shrink-0 text-ink">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z"/>
                    </svg>
                  </div>
                  <div>
                    <strong class="text-ink block font-medium">Hỗ trợ 24/7</strong>
                    <span class="text-[11px]">Tư vấn chọn size tận tâm</span>
                  </div>
                </div>
              </div>

            </div>

          </div>

          <!-- 3. Product Tabs Section (Mô tả, Chất liệu, Kích thước) -->
          <div class="mt-16 sm:mt-24 pt-10 border-t border-subtle">
            
            <!-- Tab Headers -->
            <div class="flex items-center gap-2 sm:gap-6 border-b border-subtle pb-px overflow-x-auto">
              <button 
                type="button" 
                data-tab-key="description"
                class="tab-nav-btn pb-4 px-2 text-xs sm:text-sm font-semibold transition-all border-b-2 cursor-pointer ${
                  state.activeTab === 'description' 
                    ? 'border-ink text-ink' 
                    : 'border-transparent text-stone hover:text-ink'
                }"
              >
                Đặc Điểm & Triết Lý Thiết Kế
              </button>
              <button 
                type="button" 
                data-tab-key="materials"
                class="tab-nav-btn pb-4 px-2 text-xs sm:text-sm font-semibold transition-all border-b-2 cursor-pointer ${
                  state.activeTab === 'materials' 
                    ? 'border-ink text-ink' 
                    : 'border-transparent text-stone hover:text-ink'
                }"
              >
                Chất Liệu & Hướng Dẫn Giặt Ủi
              </button>
              <button 
                type="button" 
                data-tab-key="specs"
                class="tab-nav-btn pb-4 px-2 text-xs sm:text-sm font-semibold transition-all border-b-2 cursor-pointer ${
                  state.activeTab === 'specs' 
                    ? 'border-ink text-ink' 
                    : 'border-transparent text-stone hover:text-ink'
                }"
              >
                Thông Số Kích Cỡ Chi Tiết
              </button>
            </div>

            <!-- Tab Content Panes -->
            <div class="py-8 text-stone leading-relaxed text-xs sm:text-sm" id="tab-content-area">
              ${renderTabContent(state.activeTab)}
            </div>

          </div>

          <!-- 4. Customer Reviews Section -->
          <div class="mt-12 pt-10 border-t border-subtle">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
              <div>
                <h2 class="text-xl sm:text-2xl font-bold text-ink mb-1">Đánh Giá Từ Khách Hàng</h2>
                <p class="text-xs text-stone">Phản hồi thực tế từ những khách hàng đã mua và trải nghiệm sản phẩm.</p>
              </div>

              <button 
                type="button" 
                id="write-review-btn"
                class="px-5 py-2.5 bg-white hover:bg-neutral-50 text-ink border border-ink/40 rounded-xl text-xs font-semibold transition cursor-pointer self-start sm:self-auto"
              >
                Viết đánh giá của bạn
              </button>
            </div>

            <!-- Rating Overview & Breakdown Grid -->
            <div class="grid grid-cols-1 md:grid-cols-12 gap-6 p-6 bg-washi rounded-2xl border border-stone-200/60 mb-8">
              
              <!-- Overall Score -->
              <div class="md:col-span-4 flex flex-col items-center justify-center text-center p-4 border-b md:border-b-0 md:border-r border-stone-200">
                <span class="text-4xl sm:text-5xl font-extrabold text-ink mb-2">${dbReviewsSummary?.averageRating || product.rating || 5.0}</span>
                <div class="flex items-center text-amber-500 mb-2">
                  ${[1, 2, 3, 4, 5].map(star => `
                    <svg class="w-4 h-4 ${(dbReviewsSummary?.averageRating || product.rating || 5) >= star ? 'fill-current text-amber-500' : 'text-stone-300'}" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
                    </svg>
                  `).join('')}
                </div>
                <span class="text-xs text-stone">Dựa trên ${dbReviewsSummary?.totalReviews ? `${dbReviewsSummary.totalReviews} đánh giá thực tế` : `${Math.floor((product.salesCount || 1000) / 10)} lượt mua đã xác thực`}</span>
              </div>

              <!-- Rating Distribution Bars -->
              <div class="md:col-span-8 flex flex-col justify-center gap-2">
                ${[5, 4, 3, 2, 1].map(stars => {
                  const pct = dbReviewsSummary?.starPercentages?.[stars] !== undefined ? dbReviewsSummary.starPercentages[stars] : (stars === 5 ? 100 : 0);
                  const count = dbReviewsSummary?.starCounts?.[stars] !== undefined ? `${dbReviewsSummary.starCounts[stars]} lượt` : `${pct}%`;
                  return `
                  <div class="flex items-center gap-3 text-xs">
                    <span class="w-12 text-stone font-medium">${stars} sao</span>
                    <div class="flex-grow h-2 bg-stone-200 rounded-full overflow-hidden">
                      <div class="h-full bg-amber-500 rounded-full transition-all duration-500" style="width: ${pct}%"></div>
                    </div>
                    <span class="w-8 text-right text-stone text-[11px]">${count}</span>
                  </div>
                  `;
                }).join('')}
              </div>

            </div>

            <!-- Review Cards List -->
            <div class="space-y-4">
              ${(() => {
                const dbReviews = (dbReviewsSummary?.reviews || []).map(r => ({
                  name: r.customerName || 'Khách Hàng H2T',
                  avatar: r.avatar || '',
                  date: r.createdAt ? new Date(r.createdAt).toLocaleDateString('vi-VN') : 'Vừa xong',
                  variant: r.category || `Màu: ${getColorName(selectedColorHex)} / Size: ${state.selectedSize}`,
                  stars: r.stars || 5,
                  comment: r.comment || ''
                }));

                const defaultReviews = [
                  {
                    name: 'Hoàng Minh Quân',
                    avatar: 'assets/images/avatar/35cd0ce6fa57dc66713a53cba8cf36f4.jpg',
                    date: '2 ngày trước',
                    variant: `Màu: ${getColorName(selectedColorHex)} / Size: ${state.selectedSize}`,
                    stars: 5,
                    comment: 'Chất vải thực sự làm tôi ấn tượng, mềm mịn và rất nhẹ. Đường kim mũi chỉ tỉ mỉ không hề có chỉ thừa. Đúng chuẩn phong cách LifeWear tối giản mặc đi làm hay đi dạo phố đều rất lịch sự.'
                  },
                  {
                    name: 'Trần Thuỳ Linh',
                    avatar: 'assets/images/avatar/490625d2acedc485378f9556a2970832.jpg',
                    date: '1 tuần trước',
                    variant: 'Màu: Trắng Tinh Khiết / Size: M',
                    stars: 5,
                    comment: 'Form dáng rũ tự nhiên, mặc lên người rất tôn dáng. Khả năng thoáng khí tốt, giặt máy xong phơi không bị nhăn nhúm nhiều. Đóng gói hộp rất cao cấp!'
                  },
                  {
                    name: 'Nguyễn Tiến Đạt',
                    avatar: 'assets/images/avatar/6405136f06a444f888f6e0ca258fbceb.jpg',
                    date: '2 tuần trước',
                    variant: 'Màu: Đen Tuyển Cổ Điển / Size: L',
                    stars: 5,
                    comment: 'Đã mua sản phẩm thứ 3 của H2T Store trong tháng này. Độ hoàn thiện vượt xa mong đợi so với tầm giá. Nhân viên hỗ trợ tư vấn chọn size rất chuẩn xác.'
                  }
                ];

                return [...dbReviews, ...defaultReviews];
              })().map(rev => `
                <div class="p-5 rounded-2xl border border-subtle bg-white hover:border-ink/20 transition-all shadow-2xs">
                  <div class="flex items-center justify-between gap-2 mb-2">
                    <div class="flex items-center gap-3">
                      ${rev.avatar ? `
                        <img src="${resolveAvatarUrl(rev.avatar)}" alt="${rev.name}" class="w-8 h-8 rounded-full object-cover border border-stone-200 shrink-0 shadow-2xs" onerror="this.outerHTML='<div class=\\'w-8 h-8 rounded-full bg-ink text-white font-bold text-xs flex items-center justify-center uppercase shrink-0\\'>${(rev.name || 'H').charAt(0)}</div>'" />
                      ` : `
                        <div class="w-8 h-8 rounded-full bg-ink text-white font-bold text-xs flex items-center justify-center uppercase shrink-0">
                          ${(rev.name || 'H').charAt(0)}
                        </div>
                      `}
                      <div>
                        <strong class="text-xs font-semibold text-ink block">${rev.name}</strong>
                        <span class="text-[10px] text-emerald-600 font-medium flex items-center gap-1">
                          <svg class="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                            <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/>
                          </svg>
                          Đã mua hàng chính hãng
                        </span>
                      </div>
                    </div>
                    <span class="text-[11px] text-stone">${rev.date}</span>
                  </div>

                  <div class="flex items-center gap-2 mb-2">
                    <div class="flex text-amber-500">
                      ${Array(rev.stars).fill(0).map(() => `
                        <svg class="w-3.5 h-3.5 fill-current" viewBox="0 0 20 20">
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
                        </svg>
                      `).join('')}
                    </div>
                    <span class="text-[11px] text-stone font-mono">${rev.variant}</span>
                  </div>

                  <p class="text-xs text-ink/90 leading-relaxed">${rev.comment}</p>
                </div>
              `).join('')}
            </div>

          </div>

          <!-- 5. Related Products Section (Có thể bạn cũng thích) -->
          <div class="mt-16 sm:mt-24 pt-10 border-t border-subtle">
            <div class="flex items-center justify-between mb-8">
              <div>
                <h2 class="text-xl sm:text-2xl font-bold text-ink">Gợi Ý Phối Đồ Phù Hợp</h2>
                <p class="text-xs text-stone mt-1">Hoàn thiện phong cách hàng ngày cùng các thiết kế hài hòa trong cùng bộ sưu tập.</p>
              </div>
              <a href="./catalog.html?gender=${product.gender}" class="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-ink hover:text-crimson transition group">
                <span>Xem tất cả</span>
                <span class="transition-transform group-hover:translate-x-1">&rarr;</span>
              </a>
            </div>

            <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3.5 sm:gap-5">
              ${relatedProducts.map(p => renderProductCard(p)).join('')}
            </div>
          </div>

        </div>

        <!-- 6. Mobile Sticky Bottom Action Bar (Ergonomic Minimalist Mobile Commerce) -->
        <div class="md:hidden fixed bottom-0 inset-x-0 z-50 bg-white/95 backdrop-blur-md border-t border-stone-200/90 px-4 py-2.5 flex items-center justify-between gap-3 shadow-[0_-4px_20px_rgba(0,0,0,0.08)]">
          <div class="flex items-center gap-2.5 min-w-0 flex-1">
            <img src="${galleryImages[state.activeImageIndex] || product.coverImage || product.image || ''}" alt="${product.name}" class="w-12 h-12 rounded-xl object-cover border border-black/10 shrink-0"/>
            <div class="min-w-0">
              <div class="text-xs font-bold text-ink truncate">${formatPrice(product.price)}</div>
              <div class="text-[11px] text-stone truncate flex items-center gap-1.5 mt-0.5">
                <span class="inline-block w-2.5 h-2.5 rounded-full border border-black/15 shrink-0" style="background-color: ${selectedColorHex}"></span>
                <span class="truncate">${state.selectedSize} · ${getColorName(selectedColorHex)}</span>
              </div>
            </div>
          </div>

          <div class="flex items-center gap-2 shrink-0">
            <!-- Mobile Wishlist Quick Icon -->
            <button 
              type="button" 
              id="mobile-sticky-wishlist-btn"
              class="w-11 h-11 rounded-xl border border-stone-200 flex items-center justify-center text-stone hover:text-crimson hover:border-stone-300 transition cursor-pointer active:scale-95 shrink-0"
              title="Yêu thích"
            >
              <svg class="w-5 h-5" fill="${state.isWishlisted ? '#E60012' : 'none'}" stroke="${state.isWishlisted ? '#E60012' : 'currentColor'}" stroke-width="1.8" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"/>
              </svg>
            </button>

            <!-- Mobile Sticky Add To Cart CTA Button (min 44px height) -->
            <button 
              type="button" 
              id="mobile-buy-btn"
              ${isOutOfStock ? 'disabled' : ''}
              class="h-11 px-5 ${isOutOfStock ? 'bg-stone-300 text-stone-500 cursor-not-allowed' : 'bg-ink hover:bg-neutral-800 text-white active:scale-95 shadow-xs'} text-xs font-semibold rounded-xl uppercase tracking-wider transition flex items-center gap-1.5 shrink-0 cursor-pointer"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25c-.67 0-1.19-.578-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007z"/>
              </svg>
              <span>${isOutOfStock ? 'Hết Hàng' : 'Thêm Vào Giỏ'}</span>
            </button>
          </div>
        </div>

        <!-- 7. Size Guide Modal Popup -->
        <div id="size-guide-modal-container">
          ${renderSizeGuideModal(state.isSizeModalOpen, product.gender)}
        </div>

      </div>
    `;

    attachEventListeners();
  }

  // --- Dynamic Tab Panes Content ---

  function renderTabContent(tab) {
    if (tab === 'materials') {
      return `
        <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <h3 class="text-sm font-bold text-ink uppercase tracking-wider mb-3">Thành Phần Chất Liệu</h3>
            <p class="mb-4">Sản phẩm được chế tác từ nguồn nguyên liệu tuyển chọn: <strong class="text-ink">${product.material || '100% Sợi Tự Nhiên Cao Cấp'}</strong>, mang lại cảm giác mềm mại, thoáng mát và có độ bền vượt trội theo thời gian.</p>
            <ul class="space-y-2 text-xs">
              <li class="flex items-center gap-2">
                <span class="w-1.5 h-1.5 rounded-full bg-ink"></span>
                <span>Khả năng thấm hút mồ hôi và thoát nhiệt tối ưu.</span>
              </li>
              <li class="flex items-center gap-2">
                <span class="w-1.5 h-1.5 rounded-full bg-ink"></span>
                <span>Hạn chế xù lông và co rút sau nhiều lần giặt.</span>
              </li>
              <li class="flex items-center gap-2">
                <span class="w-1.5 h-1.5 rounded-full bg-ink"></span>
                <span>Thân thiện tuyệt đối với làn da nhạy cảm.</span>
              </li>
            </ul>
          </div>

          <div>
            <h3 class="text-sm font-bold text-ink uppercase tracking-wider mb-3">Hướng Dẫn Giặt & Bảo Quản</h3>
            <div class="grid grid-cols-2 gap-3 text-xs">
              <div class="p-3 rounded-xl border border-subtle bg-washi flex items-start gap-2.5">
                <span class="text-base">🧺</span>
                <div>
                  <strong class="text-ink block font-medium">Giặt máy</strong>
                  <span class="text-[11px] text-stone">Nhiệt độ tối đa 30°C, chế độ nhẹ</span>
                </div>
              </div>
              <div class="p-3 rounded-xl border border-subtle bg-washi flex items-start gap-2.5">
                <span class="text-base">🚫</span>
                <div>
                  <strong class="text-ink block font-medium">Không tẩy</strong>
                  <span class="text-[11px] text-stone">Không dùng hóa chất chứa clo</span>
                </div>
              </div>
              <div class="p-3 rounded-xl border border-subtle bg-washi flex items-start gap-2.5">
                <span class="text-base">💨</span>
                <div>
                  <strong class="text-ink block font-medium">Phơi trong bóng râm</strong>
                  <span class="text-[11px] text-stone">Tránh ánh nắng gắt trực tiếp</span>
                </div>
              </div>
              <div class="p-3 rounded-xl border border-subtle bg-washi flex items-start gap-2.5">
                <span class="text-base">⚡</span>
                <div>
                  <strong class="text-ink block font-medium">Ủi nhiệt độ vừa</strong>
                  <span class="text-[11px] text-stone">Nhiệt độ mặt bàn ủi dưới 150°C</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;
    }

    if (tab === 'specs') {
      return `
        <div>
          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs border-collapse">
              <thead>
                <tr class="border-b border-subtle text-ink font-semibold uppercase text-[11px]">
                  <th class="py-3 px-4 bg-washi rounded-l-lg">Kích Cỡ (Size)</th>
                  <th class="py-3 px-4 bg-washi">Rộng Vai (cm)</th>
                  <th class="py-3 px-4 bg-washi">Vòng Ngực (cm)</th>
                  <th class="py-3 px-4 bg-washi">Dài Áo (cm)</th>
                  <th class="py-3 px-4 bg-washi rounded-r-lg">Dài Tay (cm)</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-subtle/60 text-stone">
                <tr>
                  <td class="py-3 px-4 font-semibold text-ink">S</td>
                  <td class="py-3 px-4">44</td>
                  <td class="py-3 px-4">98</td>
                  <td class="py-3 px-4">68</td>
                  <td class="py-3 px-4">21</td>
                </tr>
                <tr>
                  <td class="py-3 px-4 font-semibold text-ink">M</td>
                  <td class="py-3 px-4">46</td>
                  <td class="py-3 px-4">102</td>
                  <td class="py-3 px-4">70</td>
                  <td class="py-3 px-4">22</td>
                </tr>
                <tr>
                  <td class="py-3 px-4 font-semibold text-ink">L</td>
                  <td class="py-3 px-4">48</td>
                  <td class="py-3 px-4">106</td>
                  <td class="py-3 px-4">72</td>
                  <td class="py-3 px-4">23</td>
                </tr>
                <tr>
                  <td class="py-3 px-4 font-semibold text-ink">XL</td>
                  <td class="py-3 px-4">50</td>
                  <td class="py-3 px-4">110</td>
                  <td class="py-3 px-4">74</td>
                  <td class="py-3 px-4">24</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p class="text-[11px] text-stone mt-3 italic">* Thông số thực tế có thể chênh lệch 1 - 2 cm do đặc tính độ co giãn tự nhiên của sợi vải.</p>
        </div>
      `;
    }

    // Default: Description
    return `
      <div class="space-y-4">
        <p>
          Lấy cảm hứng từ triết lý <strong>LifeWear tối giản Nhật Bản</strong>, mẫu <strong>${product.name}</strong> mang đến sự cân bằng hoàn hảo giữa tính thẩm mỹ trang nhã và công năng ứng dụng thường nhật.
        </p>
        <p>
          Đường nét may cắt sắc sảo, phom dáng chuẩn mực vừa vặn giúp tôn vinh đường nét người mặc mà vẫn đảm bảo sự linh hoạt, tự do trong từng cử động.
        </p>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
          <div class="p-4 rounded-xl bg-washi border border-stone-200/50">
            <h4 class="text-xs font-bold text-ink uppercase mb-1">Phong Cách Tinh Tế</h4>
            <p class="text-xs text-stone">Dễ dàng phối đồ linh hoạt trong mọi hoàn cảnh, từ nơi công sở thanh lịch đến những buổi gặp gỡ cuối tuần.</p>
          </div>
          <div class="p-4 rounded-xl bg-washi border border-stone-200/50">
            <h4 class="text-xs font-bold text-ink uppercase mb-1">Độ Bền Vượt Trội</h4>
            <p class="text-xs text-stone">Chất lượng đường may 2 kim gia cố các điểm chịu lực, duy trì chuẩn phom dáng sau thời gian dài sử dụng.</p>
          </div>
          <div class="p-4 rounded-xl bg-washi border border-stone-200/50">
            <h4 class="text-xs font-bold text-ink uppercase mb-1">Thân Thiện Môi Trường</h4>
            <p class="text-xs text-stone">Quy trình sản xuất tuân thủ tiêu chuẩn tiết kiệm nước và hạn chế tối đa rác thải dệt nhuộm.</p>
          </div>
        </div>
      </div>
    `;
  }

  // --- Size Guide Modal Template ---

  function renderSizeGuideModal(isOpen, gender) {
    if (!isOpen) return '';

    return `
      <div class="fixed inset-0 z-[999] flex items-center justify-center p-4 bg-ink/60 backdrop-blur-xs transition-opacity duration-300">
        <div class="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-stone-200 p-6 max-h-[90vh] overflow-y-auto">
          
          <div class="flex items-center justify-between pb-4 border-b border-subtle mb-4">
            <div>
              <h3 class="text-base font-bold text-ink">Bảng Quy Đổi Kích Cỡ Chuẩn</h3>
              <p class="text-xs text-stone">Gợi ý chọn size dựa theo chiều cao và cân nặng</p>
            </div>
            <button type="button" id="close-size-modal-btn" class="p-1 rounded-lg text-stone hover:text-ink hover:bg-neutral-100 transition cursor-pointer">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/>
              </svg>
            </button>
          </div>

          <div class="overflow-x-auto mb-6">
            <table class="w-full text-left text-xs">
              <thead>
                <tr class="border-b border-subtle text-ink font-semibold uppercase text-[11px] bg-washi">
                  <th class="py-2.5 px-3">Size</th>
                  <th class="py-2.5 px-3">Chiều Cao</th>
                  <th class="py-2.5 px-3">Cân Nặng</th>
                  <th class="py-2.5 px-3">Vòng Ngực</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-subtle text-stone">
                <tr>
                  <td class="py-2.5 px-3 font-bold text-ink">S</td>
                  <td class="py-2.5 px-3">1m55 - 1m65</td>
                  <td class="py-2.5 px-3">48kg - 56kg</td>
                  <td class="py-2.5 px-3">86 - 92 cm</td>
                </tr>
                <tr>
                  <td class="py-2.5 px-3 font-bold text-ink">M</td>
                  <td class="py-2.5 px-3">1m65 - 1m72</td>
                  <td class="py-2.5 px-3">57kg - 65kg</td>
                  <td class="py-2.5 px-3">92 - 98 cm</td>
                </tr>
                <tr>
                  <td class="py-2.5 px-3 font-bold text-ink">L</td>
                  <td class="py-2.5 px-3">1m72 - 1m78</td>
                  <td class="py-2.5 px-3">66kg - 74kg</td>
                  <td class="py-2.5 px-3">98 - 104 cm</td>
                </tr>
                <tr>
                  <td class="py-2.5 px-3 font-bold text-ink">XL</td>
                  <td class="py-2.5 px-3">1m78 - 1m85</td>
                  <td class="py-2.5 px-3">75kg - 84kg</td>
                  <td class="py-2.5 px-3">104 - 110 cm</td>
                </tr>
                <tr>
                  <td class="py-2.5 px-3 font-bold text-ink">XXL</td>
                  <td class="py-2.5 px-3">1m80 - 1m90</td>
                  <td class="py-2.5 px-3">85kg - 95kg</td>
                  <td class="py-2.5 px-3">110 - 118 cm</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="p-3.5 bg-washi rounded-xl text-xs text-stone space-y-1">
            <strong class="text-ink block">Mẹo chọn size chuẩn:</strong>
            <p>• Nếu thông số của bạn nằm giữa 2 size, hãy chọn size lớn hơn để có form mặc thoải mái theo tinh thần LifeWear.</p>
            <p>• Bạn cần tư vấn thêm? Liên hệ ngay Hotline miễn phí: <strong>1800 6868</strong>.</p>
          </div>

          <div class="mt-5 text-right">
            <button type="button" id="confirm-size-modal-btn" class="px-5 py-2.5 bg-ink hover:bg-neutral-800 text-white rounded-xl text-xs font-semibold uppercase tracking-wider transition cursor-pointer">
              Đã hiểu
            </button>
          </div>

        </div>
      </div>
    `;
  }

  function updateWishlistButtonUI() {
    const btn = document.getElementById('product-wishlist-toggle');
    const stickyBtn = document.getElementById('mobile-sticky-wishlist-btn');

    if (btn) {
      if (state.isWishlisted) {
        btn.classList.add('is-active', 'bg-white', 'border-crimson/30', 'text-crimson');
        btn.classList.remove('border-stone-200', 'text-stone');
        const svg = btn.querySelector('svg');
        if (svg) svg.setAttribute('fill', '#E60012');
      } else {
        btn.classList.remove('is-active', 'border-crimson/30', 'text-crimson');
        btn.classList.add('border-stone-200', 'text-stone');
        const svg = btn.querySelector('svg');
        if (svg) svg.setAttribute('fill', 'none');
      }
    }

    if (stickyBtn) {
      const svg = stickyBtn.querySelector('svg');
      if (state.isWishlisted) {
        stickyBtn.classList.add('border-crimson/30', 'text-crimson');
        stickyBtn.classList.remove('border-stone-200', 'text-stone');
        if (svg) {
          svg.setAttribute('fill', '#E60012');
          svg.setAttribute('stroke', '#E60012');
        }
      } else {
        stickyBtn.classList.remove('border-crimson/30', 'text-crimson');
        stickyBtn.classList.add('border-stone-200', 'text-stone');
        if (svg) {
          svg.setAttribute('fill', 'none');
          svg.setAttribute('stroke', 'currentColor');
        }
      }
    }
  }

  // --- Attach Event Listeners ---

  function attachEventListeners() {
    // 1. Gallery Thumbnails Click
    const thumbs = root.querySelectorAll('.gallery-thumb');
    thumbs.forEach(thumb => {
      thumb.addEventListener('click', () => {
        const idx = parseInt(thumb.getAttribute('data-gallery-idx'), 10);
        state.activeImageIndex = idx;
        
        // Update main image smoothly
        const mainImg = document.getElementById('main-product-image');
        if (mainImg) {
          mainImg.style.opacity = '0.4';
          mainImg.src = galleryImages[idx];
          setTimeout(() => {
            mainImg.style.opacity = '1';
          }, 150);
        }

        // Highlight thumb
        thumbs.forEach(t => {
          t.classList.remove('border-ink', 'ring-1', 'ring-ink', 'opacity-100');
          t.classList.add('border-black/[0.06]', 'opacity-70');
        });
        thumb.classList.remove('border-black/[0.06]', 'opacity-70');
        thumb.classList.add('border-ink', 'ring-1', 'ring-ink', 'opacity-100');
      });
    });

    // 2. Color Swatches Click
    const swatches = root.querySelectorAll('.color-swatch-btn');
    swatches.forEach(swatch => {
      swatch.addEventListener('click', () => {
        const idx = parseInt(swatch.getAttribute('data-color-idx'), 10);
        const hex = swatch.getAttribute('data-color-hex');
        state.selectedColorIndex = idx;

        // Update Label
        const label = document.getElementById('selected-color-name');
        if (label) label.textContent = getColorName(hex);

        // Highlight swatch
        swatches.forEach(s => {
          s.classList.remove('ring-2', 'ring-ink', 'ring-offset-2', 'ring-offset-white', 'scale-105');
          s.classList.add('opacity-85');
        });
        swatch.classList.add('ring-2', 'ring-ink', 'ring-offset-2', 'ring-offset-white', 'scale-105');
        swatch.classList.remove('opacity-85');
      });
    });

    // 3. Size Buttons Click
    const sizeBtns = root.querySelectorAll('.size-pill-btn');
    sizeBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const sz = btn.getAttribute('data-size-val');
        state.selectedSize = sz;

        const sizeLabel = document.getElementById('selected-size-label');
        if (sizeLabel) sizeLabel.textContent = sz;

        sizeBtns.forEach(b => {
          b.classList.remove('bg-ink', 'text-white', 'border-ink', 'shadow-sm');
          b.classList.add('bg-white', 'text-ink', 'border-stone-200');
        });
        btn.classList.add('bg-ink', 'text-white', 'border-ink', 'shadow-sm');
        btn.classList.remove('bg-white', 'text-ink', 'border-stone-200');
      });
    });

    // 4. Quantity Stepper
    const minusBtn = document.getElementById('qty-minus-btn');
    const plusBtn = document.getElementById('qty-plus-btn');
    const qtyDisplay = document.getElementById('qty-display');

    if (minusBtn && plusBtn && qtyDisplay) {
      minusBtn.onclick = () => {
        if (state.quantity > 1) {
          state.quantity--;
          qtyDisplay.textContent = state.quantity;
        }
      };
      plusBtn.onclick = () => {
        if (state.quantity < 99) {
          state.quantity++;
          qtyDisplay.textContent = state.quantity;
        }
      };
    }

    // 5. Add to Cart Click
    const addBtn = document.getElementById('add-to-cart-btn');
    if (addBtn) {
      addBtn.onclick = () => addToCart(false);
    }

    // 6. Buy Now Click
    const buyNowBtn = document.getElementById('buy-now-btn');
    if (buyNowBtn) {
      buyNowBtn.onclick = () => addToCart(true);
    }

    // 7. Mobile Action Bar Buy Click
    const mobileBuyBtn = document.getElementById('mobile-buy-btn');
    if (mobileBuyBtn) {
      mobileBuyBtn.onclick = () => addToCart(false);
    }

    const mobileStickyWishBtn = document.getElementById('mobile-sticky-wishlist-btn');
    if (mobileStickyWishBtn) {
      mobileStickyWishBtn.onclick = () => toggleWishlist(product.id);
    }

    // 8. Wishlist Toggle
    const wishBtn = document.getElementById('product-wishlist-toggle');
    if (wishBtn) {
      wishBtn.onclick = () => toggleWishlist(product.id);
    }

    // 9. Tab Switching
    const tabBtns = root.querySelectorAll('.tab-nav-btn');
    const tabContentArea = document.getElementById('tab-content-area');
    tabBtns.forEach(tabBtn => {
      tabBtn.addEventListener('click', () => {
        const key = tabBtn.getAttribute('data-tab-key');
        state.activeTab = key;

        tabBtns.forEach(b => {
          b.classList.remove('border-ink', 'text-ink');
          b.classList.add('border-transparent', 'text-stone');
        });
        tabBtn.classList.add('border-ink', 'text-ink');
        tabBtn.classList.remove('border-transparent', 'text-stone');

        if (tabContentArea) {
          tabContentArea.innerHTML = renderTabContent(key);
        }
      });
    });

    // 10. Size Guide Modal Handlers
    const openSizeBtn = document.getElementById('open-size-guide-btn');
    if (openSizeBtn) {
      openSizeBtn.onclick = () => {
        state.isSizeModalOpen = true;
        updateModal();
      };
    }

    function updateModal() {
      const modalContainer = document.getElementById('size-guide-modal-container');
      if (modalContainer) {
        modalContainer.innerHTML = renderSizeGuideModal(state.isSizeModalOpen, product.gender);
        
        const closeBtn = document.getElementById('close-size-modal-btn');
        const confirmBtn = document.getElementById('confirm-size-modal-btn');
        
        const closeModal = () => {
          state.isSizeModalOpen = false;
          modalContainer.innerHTML = '';
        };

        if (closeBtn) closeBtn.onclick = closeModal;
        if (confirmBtn) confirmBtn.onclick = closeModal;
      }
    }

    // 11. Write Review Button Trigger
    const writeReviewBtn = document.getElementById('write-review-btn');
    if (writeReviewBtn) {
      writeReviewBtn.onclick = () => {
        const currentColorHex = product.colors && product.colors[state.selectedColorIndex] 
          ? product.colors[state.selectedColorIndex] 
          : '#1A1A1A';
        reviewModal.open({
          productId: product.id,
          productName: product.name,
          productImage: galleryImages[0],
          variant: `Màu: ${getColorName(currentColorHex)} / Size: ${state.selectedSize}`,
          onSubmitted: async () => {
            dbReviewsSummary = await reviewService.getProductRatingSummary(product.id);
            render();
            attachEventListeners();
          }
        });
      };
    }

    // 12. Back In Stock Trigger
    const stockAlertBtn = document.getElementById('btn-stock-alert-trigger');
    if (stockAlertBtn) {
      stockAlertBtn.onclick = () => {
        const currentColorHex = product.colors && product.colors[state.selectedColorIndex] 
          ? product.colors[state.selectedColorIndex] 
          : '#1A1A1A';
        backInStockModal.open({
          productId: product.id,
          productName: product.name,
          productImage: galleryImages[0],
          size: state.selectedSize,
          color: getColorName(currentColorHex)
        });
      };
    }
  }
}

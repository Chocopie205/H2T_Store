/**
 * checkout.js
 * Logic trang Thanh toán Đơn hàng H2T LifeWear 2026:
 * - Hỗ trợ cả 2 chế độ:
 *   1. Mua Ngay (Direct Checkout): Chỉ thanh toán riêng 1 sản phẩm vừa bấm "MUA NGAY"
 *   2. Giỏ Hàng (Cart Checkout): Thanh toán các sản phẩm trong giỏ, có nút xóa từng món hoặc xóa sạch
 * - Tự động điền thông tin khách hàng từ authService nếu đã đăng nhập
 * - Hỗ trợ chọn phương thức vận chuyển (Tiêu chuẩn / Hỏa tốc)
 * - Hỗ trợ phương thức thanh toán: COD, Chuyển khoản QR Ngân hàng (VietQR), Ví MoMo
 * - Tích hợp Voucher giảm giá THANHVIENMOI (-20%)
 * - Tạo đơn hàng vào orderService và kích hoạt Modal Đặt Hàng Thành Công
 */

import { cartService } from "../../services/cartService.js";
import { authService } from "../../services/authService.js";
import { orderService } from "../../services/orderService.js";
import { showToast } from "../../components/toastNotification.js";
import { apiClient } from "../../services/apiClient.js";
import { openAuthModal } from "../../components/authModal.js";

export function initCheckoutPage(rootId = "checkout-root") {
  const root = document.getElementById(rootId);
  if (!root) {
    console.error(`Root #${rootId} không tồn tại`);
    return;
  }

  // State trang checkout
  let state = {
    shippingMethod: "standard", // 'standard' | 'express'
    paymentMethod: "cod", // 'cod' | 'bank_transfer' | 'momo'
    isSubmitting: false,
    orderSuccessData: null,
    userVouchers: [],
    loadedVouchers: false,
    currentFormVals: null,
  };

  async function loadUserVouchers() {
    if (authService.isLoggedIn && authService.isLoggedIn()) {
      try {
        const res = await apiClient.get('/vouchers/my');
        const list = Array.isArray(res.data) ? res.data : (res.data?.data || []);
        if (Array.isArray(list)) {
          state.userVouchers = list.map(v => ({
            code: v.code,
            discount: v.discountPercent || v.discountAmount,
            discountPercent: v.discountPercent,
            discountAmount: v.discountAmount,
            discountLabel: v.discountPercent ? `GIẢM ${v.discountPercent}%` : `-${Number(v.discountAmount || 0).toLocaleString('vi-VN')}₫`,
            title: v.title,
            description: v.description,
            minOrder: v.minOrderValue ? `Đơn hàng từ ${Number(v.minOrderValue).toLocaleString('vi-VN')}₫` : 'Áp dụng mọi giá trị đơn',
            minOrderValue: v.minOrderValue || 0,
            expiry: v.expiry || '31/12/2026',
            isUsed: !!v.isUsed,
            tag: v.discountPercent ? 'Giảm %' : 'Giảm tiền'
          }));
          state.loadedVouchers = true;

          // Tự động dọn dẹp voucher lưu tạm cũ trong localStorage nếu không còn hợp lệ
          const applied = cartService.getAppliedVoucher();
          if (applied) {
            const isStillAvailable = state.userVouchers.some(v => !v.isUsed && v.code.toUpperCase() === (applied.code || '').toUpperCase());
            if (!isStillAvailable) {
              cartService.removeVoucher();
            }
          }

          render();
        }
      } catch (err) {
        console.warn('Không thể tải voucher từ server:', err);
      }
    }
  }

  async function loadUserProfile() {
    if (authService.isLoggedIn && authService.isLoggedIn()) {
      try {
        if (authService.fetchCurrentUser) {
          const user = await authService.fetchCurrentUser();
          if (user) {
            render();
          }
        }
      } catch (err) {
        console.warn('Không thể tải thông tin người dùng từ server:', err);
      }
    }
  }

  loadUserVouchers();
  loadUserProfile();

  function render() {
    // Lưu lại giá trị form đang gõ dở nếu có (để tránh mất dữ liệu khi voucher hoặc shipping thay đổi)
    const existingCustName = root.querySelector("#cust-name");
    if (existingCustName) {
      state.currentFormVals = {
        name: root.querySelector("#cust-name")?.value || "",
        phone: root.querySelector("#cust-phone")?.value || "",
        email: root.querySelector("#cust-email")?.value || "",
        province: root.querySelector("#cust-province")?.value || "",
        district: root.querySelector("#cust-district")?.value || "",
        ward: root.querySelector("#cust-ward")?.value || "",
        address: root.querySelector("#cust-address")?.value || "",
        notes: root.querySelector("#cust-notes")?.value || "",
      };
    }

    // 1. Kiểm tra chế độ thanh toán (Mua Ngay vs Giỏ Hàng)
    const urlParams = new URLSearchParams(window.location.search);
    const isBuyNowMode = urlParams.get("mode") === "buy_now";
    const buyNowItem = isBuyNowMode ? cartService.getBuyNowItem() : null;

    // Danh sách sản phẩm thanh toán trong phiên này
    const items =
      isBuyNowMode && buyNowItem ? [buyNowItem] : cartService.getItems();
    const count = items.reduce((acc, i) => acc + (Number(i.quantity) || 1), 0);
    const subtotal = cartService.getSubtotal(items);
    const appliedVoucher = cartService.getAppliedVoucher();
    const discount = cartService.getDiscountAmount(subtotal, state.shippingMethod);
    const shippingFee = cartService.getShippingFee(
      subtotal,
      state.shippingMethod,
    );
    const grandTotal = Math.max(0, subtotal - discount + shippingFee);

    const currentUser = authService.getCurrentUser();
    const hasSavedAddress = !!(
      currentUser &&
      (currentUser.address?.trim() || currentUser.province?.trim() || currentUser.district?.trim())
    );

    // Khởi tạo giá trị form người nhận
    let formVals = {
      name: currentUser?.name || "",
      phone: currentUser?.phone || "",
      email: currentUser?.email || "",
      province: "",
      district: "",
      ward: "",
      address: "",
      notes: "",
    };

    if (state.currentFormVals) {
      formVals = { ...formVals, ...state.currentFormVals };
    }

    const hasUnusedWelcomeVoucher =
      currentUser &&
      currentUser.vouchers?.some((v) => v.code === "THANHVIENMOI" && !v.isUsed);

    // Chuẩn bị danh sách voucher hiển thị từ backend /api/vouchers/my
    let userVouchersList = [];
    if (currentUser) {
      userVouchersList = state.userVouchers || [];
    }

    // Nếu không có sản phẩm nào và chưa hoàn tất đơn hàng
    if (items.length === 0 && !state.orderSuccessData) {
      root.innerHTML = `
        <div class="max-w-4xl mx-auto px-4 py-16 text-center">
          <div class="w-20 h-20 rounded-full bg-washi border border-stone-200/80 flex items-center justify-center text-stone-400 mx-auto mb-5">
            <svg class="w-10 h-10" fill="none" stroke="currentColor" stroke-width="1.2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25c-.67 0-1.19-.578-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007z"/>
            </svg>
          </div>
          <h2 class="font-editorial text-3xl font-light italic text-ink mb-2">Chưa có sản phẩm để thanh toán</h2>
          <p class="text-xs text-stone max-w-md mx-auto mb-8 font-light leading-relaxed">
            Bạn chưa chọn món đồ nào để thanh toán. Hãy ghé thăm danh mục sản phẩm LifeWear để lựa chọn những trang phục yêu thích.
          </p>
          <a href="./catalog.html" class="inline-flex items-center gap-2 px-8 py-3.5 bg-ink text-white text-xs font-semibold rounded-full hover:bg-neutral-800 transition shadow-sm">
            <span>Khám Phá Danh Mục Sản Phẩm</span>
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"/>
            </svg>
          </a>
        </div>
      `;
      return;
    }

    // Nếu đã đặt hàng thành công
    if (state.orderSuccessData) {
      renderSuccessModal(state.orderSuccessData);
      return;
    }

    // Giao diện chính: 2 cột
    root.innerHTML = `
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        
        <!-- Breadcrumb Navigation -->
        <nav class="flex items-center gap-2 text-xs text-stone mb-8" aria-label="Breadcrumb">
          <a href="../index.html" class="hover:text-ink transition">Trang chủ</a>
          <span class="text-stone-300">/</span>
          <a href="./catalog.html" class="hover:text-ink transition">Cửa hàng</a>
          <span class="text-stone-300">/</span>
          <span class="text-ink font-medium">Thanh toán đơn hàng</span>
        </nav>

        <!-- Page Header -->
        <div class="mb-8">
          <div class="inline-flex items-center gap-2 mb-2">
            <span class="w-2 h-2 rounded-full bg-crimson"></span>
            <span class="text-[11px] font-mono uppercase tracking-widest text-stone">Secure Checkout Flow</span>
          </div>
          <h1 class="font-editorial text-3xl sm:text-4xl text-ink font-light italic">
            Thanh Toán Đơn Hàng
          </h1>
          <p class="text-xs text-stone mt-1 font-light">
            Vui lòng kiểm tra thông tin nhận hàng và chọn phương thức thanh toán phù hợp.
          </p>
        </div>

        <!-- 2-Column Checkout Layout -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          
          <!-- LEFT COLUMN: Input Forms (7/12) -->
          <div class="lg:col-span-7 space-y-8">
            
            <!-- 1. Customer Shipping Info -->
            <section class="bg-white rounded-3xl border border-stone-200/80 p-6 sm:p-8 shadow-xs">
              <div class="flex items-center justify-between pb-4 mb-6 border-b border-stone-100">
                <div class="flex items-center gap-3">
                  <span class="w-7 h-7 rounded-full bg-ink text-white flex items-center justify-center text-xs font-bold font-mono">1</span>
                  <h2 class="text-base font-semibold text-ink">Thông Tin Người Nhận</h2>
                </div>
                ${
                  currentUser
                    ? `
                  <span class="inline-flex items-center gap-1 text-[11px] text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200 font-medium">
                    <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12.75l6 6 9-13.5"/></svg>
                    <span>Đã đăng nhập (${currentUser.name})</span>
                  </span>
                `
                    : `
                  <a href="./login.html" class="text-xs text-crimson hover:underline font-medium">
                    Đăng nhập để tích điểm
                  </a>
                `
                }
              </div>

              ${
                hasSavedAddress
                  ? `
                <!-- Dùng địa chỉ đã lưu trong hồ sơ -->
                <div class="mb-5 p-3.5 sm:p-4 bg-washi/70 rounded-2xl border border-stone-200/90 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div class="flex items-start gap-2.5 min-w-0">
                    <div class="w-7 h-7 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0 border border-emerald-200/80">
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z"/>
                        <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z"/>
                      </svg>
                    </div>
                    <div class="text-xs min-w-0">
                      <div class="font-semibold text-ink">Địa chỉ đã lưu trong hồ sơ:</div>
                      <div class="text-stone-500 text-[11px] mt-0.5 truncate" title="${[currentUser.address, currentUser.ward, currentUser.district, currentUser.province].filter(Boolean).join(", ")}">
                        ${[currentUser.address, currentUser.ward, currentUser.district, currentUser.province].filter(Boolean).join(", ")}
                      </div>
                    </div>
                  </div>
                  <button type="button" id="btn-use-saved-address" class="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-ink text-white hover:bg-neutral-800 text-xs font-semibold transition cursor-pointer shadow-2xs shrink-0 active:scale-95">
                    <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12.75l6 6 9-13.5"/></svg>
                    <span>Dùng địa chỉ đã lưu trong hồ sơ</span>
                  </button>
                </div>
              `
                  : ""
              }

              <form id="checkout-form" class="space-y-4 select-none" novalidate>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label class="block text-xs font-medium text-ink mb-1.5">Họ và tên <span class="text-crimson">*</span></label>
                    <input type="text" id="cust-name" required value="${formVals.name}" placeholder="Nguyễn Văn A" 
                      class="w-full px-4 py-2.5 text-xs bg-washi/50 border border-stone-200 rounded-xl focus:bg-white focus:outline-none focus:border-ink transition" />
                  </div>
                  <div>
                    <label class="block text-xs font-medium text-ink mb-1.5">Số điện thoại nhận hàng <span class="text-crimson">*</span></label>
                    <input type="tel" id="cust-phone" required value="${formVals.phone}" placeholder="0912 345 678" 
                      class="w-full px-4 py-2.5 text-xs bg-washi/50 border border-stone-200 rounded-xl focus:bg-white focus:outline-none focus:border-ink transition font-mono" />
                  </div>
                </div>

                <div>
                  <label class="block text-xs font-medium text-ink mb-1.5">Địa chỉ Email (Nhận thông báo đơn hàng)</label>
                  <input type="email" id="cust-email" value="${formVals.email}" placeholder="example@email.com" 
                    class="w-full px-4 py-2.5 text-xs bg-washi/50 border border-stone-200 rounded-xl focus:bg-white focus:outline-none focus:border-ink transition" />
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                  <div>
                    <label class="block text-xs font-medium text-ink mb-1.5">Tỉnh / Thành phố <span class="text-crimson">*</span></label>
                    <select id="cust-province" required class="w-full px-3 py-2.5 text-xs bg-washi/50 border border-stone-200 rounded-xl focus:bg-white focus:outline-none focus:border-ink transition cursor-pointer">
                      <option value="" ${!formVals.province ? "selected" : ""}>Chọn Tỉnh / TP</option>
                      <option value="Hà Nội" ${formVals.province === "Hà Nội" ? "selected" : ""}>Hà Nội</option>
                      <option value="Hồ Chí Minh" ${formVals.province === "Hồ Chí Minh" ? "selected" : ""}>TP. Hồ Chí Minh</option>
                      <option value="Đà Nẵng" ${formVals.province === "Đà Nẵng" ? "selected" : ""}>Đà Nẵng</option>
                      <option value="Hải Phòng" ${formVals.province === "Hải Phòng" ? "selected" : ""}>Hải Phòng</option>
                      <option value="Cần Thơ" ${formVals.province === "Cần Thơ" ? "selected" : ""}>Cần Thơ</option>
                      <option value="Bình Dương" ${formVals.province === "Bình Dương" ? "selected" : ""}>Bình Dương</option>
                      <option value="Đồng Nai" ${formVals.province === "Đồng Nai" ? "selected" : ""}>Đồng Nai</option>
                      <option value="Quảng Ninh" ${formVals.province === "Quảng Ninh" ? "selected" : ""}>Quảng Ninh</option>
                      ${formVals.province && !["Hà Nội", "Hồ Chí Minh", "Đà Nẵng", "Hải Phòng", "Cần Thơ", "Bình Dương", "Đồng Nai", "Quảng Ninh", "Khác"].includes(formVals.province) ? `<option value="${formVals.province}" selected>${formVals.province}</option>` : ''}
                      <option value="Khác" ${formVals.province === "Khác" ? "selected" : ""}>Tỉnh / Thành khác</option>
                    </select>
                  </div>
                  <div>
                    <label class="block text-xs font-medium text-ink mb-1.5">Quận / Huyện <span class="text-crimson">*</span></label>
                    <input type="text" id="cust-district" required value="${formVals.district}" placeholder="Ví dụ: Cầu Giấy, Ba Đình, Hạ Long..." 
                      class="w-full px-4 py-2.5 text-xs bg-washi/50 border border-stone-200 rounded-xl focus:bg-white focus:outline-none focus:border-ink transition" />
                  </div>
                  <div>
                    <label class="block text-xs font-medium text-ink mb-1.5">Phường / Xã</label>
                    <input type="text" id="cust-ward" value="${formVals.ward}" placeholder="Ví dụ: Dịch Vọng, Bãi Cháy..." 
                      class="w-full px-4 py-2.5 text-xs bg-washi/50 border border-stone-200 rounded-xl focus:bg-white focus:outline-none focus:border-ink transition" />
                  </div>
                </div>

                <div>
                  <label class="block text-xs font-medium text-ink mb-1.5">Địa chỉ cụ thể (Số nhà, tên ngõ, đường) <span class="text-crimson">*</span></label>
                  <input type="text" id="cust-address" required value="${formVals.address}" placeholder="Số nhà, tên ngõ, tên đường..." 
                    class="w-full px-4 py-2.5 text-xs bg-washi/50 border border-stone-200 rounded-xl focus:bg-white focus:outline-none focus:border-ink transition" />
                </div>

                <div>
                  <label class="block text-xs font-medium text-ink mb-1.5">Ghi chú cho shipper (Tùy chọn)</label>
                  <textarea id="cust-notes" rows="2" placeholder="Giao giờ hành chính, gọi điện trước khi đến..." 
                    class="w-full px-4 py-2 text-xs bg-washi/50 border border-stone-200 rounded-xl focus:bg-white focus:outline-none focus:border-ink transition resize-none">${formVals.notes}</textarea>
                </div>
              </form>
            </section>

            <!-- 2. Shipping Method Selection -->
            <section class="bg-white rounded-3xl border border-stone-200/80 p-6 sm:p-8 shadow-xs">
              <div class="flex items-center gap-3 pb-4 mb-5 border-b border-stone-100">
                <span class="w-7 h-7 rounded-full bg-ink text-white flex items-center justify-center text-xs font-bold font-mono">2</span>
                <h2 class="text-base font-semibold text-ink">Phương Thức Vận Chuyển</h2>
              </div>

              <div class="space-y-3">
                <!-- Standard Shipping -->
                <label class="relative flex items-center justify-between p-4 rounded-2xl border ${state.shippingMethod === "standard" ? "border-ink bg-washi/60 ring-1 ring-ink" : "border-stone-200 hover:border-stone-300"} cursor-pointer transition">
                  <div class="flex items-center gap-3">
                    <input type="radio" name="shipping-option" value="standard" ${state.shippingMethod === "standard" ? "checked" : ""} class="w-4 h-4 text-ink focus:ring-ink" />
                    <div>
                      <div class="text-xs font-semibold text-ink flex items-center gap-2">
                        <span>Giao Hàng Tiêu Chuẩn Toàn Quốc</span>
                        ${subtotal >= cartService.FREE_SHIPPING_THRESHOLD ? '<span class="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full">FREESHIP</span>' : ""}
                      </div>
                      <div class="text-[11px] text-stone mt-0.5">Dự kiến nhận hàng sau 2 - 4 ngày làm việc</div>
                    </div>
                  </div>
                  <div class="text-right">
                    <span class="text-xs font-mono font-semibold ${subtotal >= cartService.FREE_SHIPPING_THRESHOLD ? "text-emerald-700 font-bold" : "text-ink"}">
                      ${subtotal >= cartService.FREE_SHIPPING_THRESHOLD ? "0₫ (Miễn phí)" : "30.000₫"}
                    </span>
                  </div>
                </label>

                <!-- Express 2H Shipping -->
                <label class="relative flex items-center justify-between p-4 rounded-2xl border ${state.shippingMethod === "express" ? "border-ink bg-washi/60 ring-1 ring-ink" : "border-stone-200 hover:border-stone-300"} cursor-pointer transition">
                  <div class="flex items-center gap-3">
                    <input type="radio" name="shipping-option" value="express" ${state.shippingMethod === "express" ? "checked" : ""} class="w-4 h-4 text-ink focus:ring-ink" />
                    <div>
                      <div class="text-xs font-semibold text-ink flex items-center gap-2">
                        <span>Giao Hỏa Tốc 2 Giờ</span>
                        <span class="bg-amber-100 text-amber-900 text-[10px] font-bold px-2 py-0.5 rounded-full">⚡ FAST</span>
                      </div>
                      <div class="text-[11px] text-stone mt-0.5">Áp dụng nội thành Hà Nội & TP. Hồ Chí Minh</div>
                    </div>
                  </div>
                  <div class="text-right">
                    <span class="text-xs font-mono font-semibold text-ink">
                      ${appliedVoucher?.code === "FREESHIP" ? "15.000₫" : "45.000₫"}
                    </span>
                  </div>
                </label>
              </div>
            </section>

            <!-- 3. Payment Method Selection -->
            <section class="bg-white rounded-3xl border border-stone-200/80 p-6 sm:p-8 shadow-xs">
              <div class="flex items-center gap-3 pb-4 mb-5 border-b border-stone-100">
                <span class="w-7 h-7 rounded-full bg-ink text-white flex items-center justify-center text-xs font-bold font-mono">3</span>
                <h2 class="text-base font-semibold text-ink">Phương Thức Thanh Toán</h2>
              </div>

              <div class="space-y-3">
                <!-- Option 1: COD -->
                <label class="relative flex items-start gap-3 p-4 rounded-2xl border ${state.paymentMethod === "cod" ? "border-ink bg-washi/60 ring-1 ring-ink" : "border-stone-200 hover:border-stone-300"} cursor-pointer transition">
                  <input type="radio" name="payment-option" value="cod" ${state.paymentMethod === "cod" ? "checked" : ""} class="mt-0.5 w-4 h-4 text-ink focus:ring-ink" />
                  <div class="flex-grow">
                    <div class="flex items-center justify-between">
                      <span class="text-xs font-semibold text-ink">Thanh toán tiền mặt khi nhận hàng (COD)</span>
                      <span class="text-[18px]">💵</span>
                    </div>
                    <p class="text-[11px] text-stone mt-0.5">Kiểm tra trang phục trước khi thanh toán cho nhân viên giao hàng.</p>
                  </div>
                </label>

                <!-- Option 2: VietQR Bank Transfer -->
                <div class="rounded-2xl border ${state.paymentMethod === "bank_transfer" ? "border-ink bg-washi/60 ring-1 ring-ink" : "border-stone-200 hover:border-stone-300"} transition overflow-hidden">
                  <label class="flex items-start gap-3 p-4 cursor-pointer">
                    <input type="radio" name="payment-option" value="bank_transfer" ${state.paymentMethod === "bank_transfer" ? "checked" : ""} class="mt-0.5 w-4 h-4 text-ink focus:ring-ink" />
                    <div class="flex-grow">
                      <div class="flex items-center justify-between">
                        <span class="text-xs font-semibold text-ink">Chuyển khoản QR Ngân hàng (VietQR Miễn Phí)</span>
                        <span class="text-[18px]">💳</span>
                      </div>
                      <p class="text-[11px] text-stone mt-0.5">Quét mã QR qua app ngân hàng bất kỳ, tự động điền số tiền và xác nhận tức thì.</p>
                    </div>
                  </label>

                  ${
                    state.paymentMethod === "bank_transfer"
                      ? `
                    <!-- VietQR Information Card Preview -->
                    <div class="px-5 pb-5 pt-1 border-t border-stone-200/60 bg-white m-3 rounded-xl border border-stone-200">
                      <div class="text-[11px] font-semibold text-ink uppercase tracking-wider mb-3 flex items-center gap-1.5">
                        <span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                        <span>Thông Tin Tài Khoản H2T LifeWear</span>
                      </div>
                      <div class="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                        <div class="sm:col-span-4 flex justify-center">
                          <!-- Mock Dynamic QR Code -->
                          <div class="p-2.5 bg-white border border-stone-200 rounded-xl shadow-xs text-center">
                            <img 
                              src="https://api.qrserver.com/v1/create-qr-code/?size=140x140&data=2|99|0912345678|H2T%20STORE|h2tstore@bank|0|0|${grandTotal}|H2T%20THANHTOAN" 
                              alt="VietQR Code" 
                              class="w-28 h-28 mx-auto"
                            />
                            <div class="text-[9px] text-stone-500 mt-1 font-mono">VietQR 24/7</div>
                          </div>
                        </div>
                        <div class="sm:col-span-8 text-xs space-y-1.5 font-mono">
                          <div class="text-stone">Ngân hàng: <strong class="text-ink font-sans">Vietcombank (Chi nhánh Sở Giao Dịch)</strong></div>
                          <div class="text-stone">Số tài khoản: <strong class="text-ink text-sm bg-neutral-100 px-2 py-0.5 rounded">1029384756</strong></div>
                          <div class="text-stone">Chủ tài khoản: <strong class="text-ink">H2T LIFEWEAR VIETNAM</strong></div>
                          <div class="text-stone">Số tiền: <strong class="text-crimson font-sans">${cartService.formatPrice(grandTotal)}</strong></div>
                          <div class="text-stone">Cú pháp: <strong class="text-ink bg-neutral-100 px-2 py-0.5 rounded">H2T [SĐT Của Bạn]</strong></div>
                        </div>
                      </div>
                    </div>
                  `
                      : ""
                  }
                </div>

                <!-- Option 3: MoMo Wallet -->
                <label class="relative flex items-start gap-3 p-4 rounded-2xl border ${state.paymentMethod === "momo" ? "border-ink bg-washi/60 ring-1 ring-ink" : "border-stone-200 hover:border-stone-300"} cursor-pointer transition">
                  <input type="radio" name="payment-option" value="momo" ${state.paymentMethod === "momo" ? "checked" : ""} class="mt-0.5 w-4 h-4 text-ink focus:ring-ink" />
                  <div class="flex-grow">
                    <div class="flex items-center justify-between">
                      <span class="text-xs font-semibold text-ink">Ví Điện Tử MoMo</span>
                      <span class="text-[18px]">📱</span>
                    </div>
                    <p class="text-[11px] text-stone mt-0.5">Thanh toán bảo mật một chạm qua ứng dụng Ví MoMo.</p>
                  </div>
                </label>
              </div>
            </section>

          </div>


          <!-- RIGHT COLUMN: Order Summary (5/12) -->
          <div class="lg:col-span-5 sticky top-28 space-y-6">
            
            <div class="bg-white rounded-3xl border border-stone-200/80 p-6 sm:p-7 shadow-sm">
              <div class="flex items-center justify-between pb-4 mb-4 border-b border-stone-100">
                <h2 class="text-base font-semibold text-ink flex items-center gap-2">
                  <span>Tóm Tắt Đơn Hàng</span>
                  <span class="text-xs font-normal text-stone bg-washi px-2 py-0.5 rounded-full border border-stone-200">${count} sản phẩm</span>
                </h2>
                ${
                  !isBuyNowMode && items.length > 1
                    ? `
                  <button type="button" id="checkout-clear-all-btn" class="text-xs text-stone-400 hover:text-crimson transition underline cursor-pointer">
                    Xóa tất cả
                  </button>
                `
                    : `
                  <a href="#cart" id="checkout-edit-cart-btn" class="text-xs text-stone hover:text-ink transition underline">
                    Sửa giỏ hàng
                  </a>
                `
                }
              </div>

              <!-- Mode Indicator Banner if Buy Now -->
              ${
                isBuyNowMode && buyNowItem
                  ? `
                <div class="flex items-center justify-between p-3 bg-amber-50/90 border border-amber-200 rounded-2xl mb-4 text-xs">
                  <div class="flex items-center gap-2 text-amber-900 font-medium">
                    <span class="w-5 h-5 rounded-full bg-amber-500 text-white flex items-center justify-center text-[10px] font-bold">⚡</span>
                    <span>Thanh toán Mua Ngay: <strong>1 món</strong></span>
                  </div>
                  <a href="./checkout.html" class="text-[11px] font-medium text-stone-600 hover:text-ink underline">
                    Thanh toán cả giỏ (${cartService.getCount()} món) &rarr;
                  </a>
                </div>
              `
                  : ""
              }

              <!-- Item Mini List with Delete Buttons -->
              <div class="max-h-64 overflow-y-auto divide-y divide-stone-100 pr-1 space-y-3 mb-6">
                ${items
                  .map(
                    (item) => `
                  <div class="flex items-center gap-3 pt-2 group/item">
                    <img src="${item.image}" alt="${item.name}" class="w-14 h-18 object-cover object-top rounded-lg bg-neutral-100 border border-stone-200/60 shrink-0" />
                    <div class="flex-grow min-w-0 text-xs">
                      <div class="flex items-start justify-between gap-1">
                        <div class="font-medium text-ink truncate">${item.name}</div>
                        <!-- Individual Delete Button -->
                        <button type="button" 
                          class="checkout-item-remove-btn text-stone-300 hover:text-crimson p-0.5 transition cursor-pointer shrink-0" 
                          data-id="${item.id}" 
                          data-size="${item.size}" 
                          data-color="${item.color}" 
                          title="Bỏ sản phẩm này">
                          <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/>
                          </svg>
                        </button>
                      </div>
                      <div class="text-[11px] text-stone flex items-center gap-2 mt-0.5">
                        <span>Size: <strong>${item.size}</strong></span>
                        <span class="inline-flex items-center gap-1">
                          <span class="w-2 h-2 rounded-full border border-black/20" style="background-color: ${item.color};"></span>
                          <span>${item.color}</span>
                        </span>
                      </div>
                      <div class="flex items-center justify-between mt-1 text-stone">
                        <span>SL: <strong>${item.quantity}</strong></span>
                        <span class="font-semibold text-ink font-mono">${cartService.formatPrice(item.price * item.quantity)}</span>
                      </div>
                    </div>
                  </div>
                `,
                  )
                  .join("")}
              </div>

              <!-- Voucher Entry & Wallet Section -->
              <div class="pt-4 border-t border-stone-100 mb-5">
                <div class="flex items-center justify-between mb-2.5">
                  <span class="text-xs font-semibold text-ink flex items-center gap-1.5">
                    <svg class="w-3.5 h-3.5 text-crimson" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M16.5 6v.75m0 3v.75m0 3v.75m0 3V18m-9-5.25h5.25M7.5 15h3M3.375 5.25c-.621 0-1.125.504-1.125 1.125v3.026a2.999 2.999 0 010 5.198v3.026c0 .621.504 1.125 1.125 1.125h17.25c.621 0 1.125-.504 1.125-1.125v-3.026a2.999 2.999 0 010-5.198V6.375c0-.621-.504-1.125-1.125-1.125H3.375z" />
                    </svg>
                    <span>Mã Ưu Đãi / Voucher</span>
                  </span>
                  ${
                    currentUser
                      ? `
                    <a href="./profile.html#vouchers" class="text-[11px] text-stone-400 hover:text-ink underline transition">
                      Ví của bạn (${userVouchersList.filter((v) => !v.isUsed).length}) &rarr;
                    </a>
                  `
                      : ""
                  }
                </div>

                ${
                  appliedVoucher
                    ? `
                  <div class="p-3.5 bg-emerald-50/90 border border-emerald-300 rounded-2xl text-xs space-y-1.5 shadow-2xs">
                    <div class="flex items-center justify-between">
                      <div class="flex items-center gap-2">
                        <span class="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[11px] font-bold shrink-0">✓</span>
                        <div class="font-mono font-bold text-emerald-950 uppercase tracking-wider bg-emerald-100 px-2 py-0.5 rounded-lg border border-emerald-300/80">
                          ${appliedVoucher.code}
                        </div>
                        <span class="text-[11px] font-semibold text-emerald-800">
                          ${appliedVoucher.code === "FREESHIP" ? "Miễn phí giao hàng" : (appliedVoucher.discountAmount ? `-${Number(appliedVoucher.discountAmount).toLocaleString('vi-VN')}₫` : (appliedVoucher.discount ? `-${appliedVoucher.discount}%` : "Đã áp dụng"))}
                        </span>
                      </div>
                      <button type="button" id="checkout-remove-voucher" class="text-xs text-stone-400 hover:text-crimson font-medium underline cursor-pointer p-1">
                        Gỡ bỏ
                      </button>
                    </div>
                    <p class="text-[11px] text-emerald-700 font-light pl-7">
                      ${appliedVoucher.description || appliedVoucher.title}
                    </p>
                  </div>
                `
                    : !currentUser
                    ? `
                  <div class="p-4 rounded-2xl bg-stone-50 border border-dashed border-stone-200 text-center space-y-2 select-none">
                    <div class="flex items-center justify-center gap-1.5 text-xs text-stone-700 font-medium">
                      <span>🎟️</span>
                      <span>Mã Ưu Đãi & Voucher H2T</span>
                    </div>
                    <p class="text-[11px] text-stone-500 font-light leading-relaxed">
                      Voucher chỉ áp dụng cho tài khoản thành viên. Vui lòng đăng nhập để sử dụng mã ưu đãi trong ví của bạn.
                    </p>
                    <button type="button" id="checkout-open-login-btn" class="inline-flex items-center gap-1.5 px-4 py-2 bg-ink hover:bg-neutral-800 text-white text-xs font-semibold rounded-xl transition cursor-pointer shadow-2xs">
                      <span>Đăng nhập để sử dụng mã ưu đãi</span>
                      <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"/></svg>
                    </button>
                  </div>
                `
                    : `
                  <div class="space-y-3">
                    <!-- Form nhập mã thủ công + Nút Dán nhanh -->
                    <div class="flex gap-2">
                      <div class="relative flex-grow">
                        <input type="text" id="checkout-voucher-input" placeholder="Nhập hoặc dán mã ưu đãi..." 
                          class="w-full pl-3.5 pr-8 py-2.5 text-xs bg-washi/50 border border-stone-200 rounded-xl uppercase tracking-wider font-mono focus:bg-white focus:outline-none focus:border-ink placeholder:normal-case placeholder:font-sans placeholder:tracking-normal transition" />
                        <button type="button" id="checkout-paste-voucher" title="Dán mã từ bộ nhớ tạm" class="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-ink transition cursor-pointer p-0.5">
                          <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M15.666 3.888A2.25 2.25 0 0013.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0c.055.194.084.4.084.612v0a.75.75 0 01-.75.75H9a.75.75 0 01-.75-.75v0c0-.212.03-.418.084-.612m7.332 0c.646.049 1.288.11 1.927.184 1.1.128 1.907 1.077 1.907 2.185V19.5a2.25 2.25 0 01-2.25 2.25H6.75A2.25 2.25 0 014.5 19.5V6.257c0-1.108.806-2.057 1.907-2.185a48.208 48.208 0 011.927-.184" />
                          </svg>
                        </button>
                      </div>
                      <button type="button" id="checkout-apply-voucher" 
                        class="px-4 py-2.5 bg-neutral-100 hover:bg-ink hover:text-white text-ink text-xs font-semibold rounded-xl border border-stone-200 transition shrink-0 cursor-pointer shadow-2xs active:scale-95">
                        Áp dụng
                      </button>
                    </div>

                    <!-- Danh sách Voucher trong ví (1-Click Apply) -->
                    <div class="space-y-1.5 pt-1">
                      <div class="text-[11px] font-medium text-stone-500 flex items-center justify-between">
                        <span>Kho ưu đãi của bạn:</span>
                        <span class="text-[10px] text-stone-400 font-light">Chạm để áp dụng nhanh</span>
                      </div>
                      <div class="grid grid-cols-1 gap-2 max-h-48 overflow-y-auto pr-0.5">
                        ${userVouchersList.filter(v => !v.isUsed).length === 0 ? `
                          <div class="p-3 text-center text-stone-400 text-xs font-light bg-stone-50 rounded-xl">
                            Ví của bạn chưa có voucher nào hoặc đã dùng hết
                          </div>
                        ` : ''}
                        ${userVouchersList
                          .map((v) => {
                            const minVal =
                              v.minOrderValue ||
                              (v.code === "FREESHIP"
                                ? 299000
                                : v.code === "H2TVIP"
                                  ? 399000
                                  : 0);
                            const isEligible = subtotal >= minVal;
                            const isUsed = !!v.isUsed;
                            const isApplied =
                              appliedVoucher &&
                              appliedVoucher.code.toUpperCase() ===
                                v.code.toUpperCase();

                            let themeStyle =
                              "bg-amber-50/70 border-amber-200 text-amber-900";
                            let codeBadgeStyle =
                              "bg-amber-100 text-amber-900 border-amber-300";
                            if (v.code === "FREESHIP") {
                              themeStyle =
                                "bg-emerald-50/70 border-emerald-200 text-emerald-900";
                              codeBadgeStyle =
                                "bg-emerald-100 text-emerald-900 border-emerald-300";
                            } else if (v.code === "H2TVIP") {
                              themeStyle =
                                "bg-purple-50/70 border-purple-200 text-purple-900";
                              codeBadgeStyle =
                                "bg-purple-100 text-purple-900 border-purple-300";
                            }

                            if (isUsed) {
                              return ""; // Đã dùng rồi thì ẩn đi theo yêu cầu
                            }

                            return `
                            <div class="voucher-wallet-card p-2.5 rounded-xl border transition cursor-pointer flex items-center justify-between gap-2 shadow-2xs group ${isApplied ? "ring-2 ring-emerald-600 border-emerald-500 bg-emerald-50/90" : isEligible ? `${themeStyle} hover:shadow-xs hover:border-ink/40` : "border-stone-200 bg-stone-50/50 opacity-70 cursor-not-allowed"}" 
                              data-code="${v.code}" 
                              data-eligible="${isEligible}">
                              <div class="flex items-center gap-2 min-w-0">
                                <span class="px-2 py-0.5 rounded-lg border font-mono font-bold text-[11px] tracking-wider shrink-0 ${codeBadgeStyle}">
                                  ${v.code}
                                </span>
                                <div class="min-w-0">
                                  <div class="text-xs font-semibold truncate flex items-center gap-1.5">
                                    <span>${v.discountLabel || (v.discountPercent ? `GIẢM ${v.discountPercent}%` : (v.code === "FREESHIP" ? "-30.000₫" : (v.discountAmount ? `-${Number(v.discountAmount).toLocaleString("vi-VN")}₫` : (v.discount ? `${v.discount}%` : "Ưu Đãi"))))}</span>
                                    <span class="text-[10px] font-normal text-stone-500 truncate hidden sm:inline">&bull; ${v.title}</span>
                                  </div>
                                  <div class="text-[10px] text-stone-500 font-light">
                                    ${isEligible ? v.minOrder || "Mọi đơn hàng" : `<span class="text-crimson font-medium">Cần mua thêm ${(minVal - subtotal).toLocaleString("vi-VN")}₫</span>`}
                                  </div>
                                </div>
                              </div>
                              <div class="shrink-0">
                                ${
                                  isApplied
                                    ? `
                                  <span class="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-1 rounded-lg border border-emerald-300">✓ Đang chọn</span>
                                `
                                    : isEligible
                                      ? `
                                  <button type="button" class="btn-quick-apply px-2.5 py-1 text-[11px] font-semibold rounded-lg bg-white border border-stone-300 hover:bg-ink hover:text-white hover:border-ink transition shadow-2xs">
                                    Áp dụng
                                  </button>
                                `
                                      : `
                                  <span class="text-[10px] text-stone-400 font-light">Chưa đủ ĐK</span>
                                `
                                }
                              </div>
                            </div>
                          `;
                          })
                          .join("")}
                      </div>
                    </div>
                  </div>
                `
                }
              </div>

              <!-- Cost Calculation -->
              <div class="space-y-2 text-xs text-stone pt-4 border-t border-stone-100">
                <div class="flex justify-between">
                  <span>Tạm tính tiền hàng:</span>
                  <span class="font-mono text-ink font-medium">${cartService.formatPrice(subtotal)}</span>
                </div>

                <div class="flex justify-between">
                  <span>Phí vận chuyển (${state.shippingMethod === "express" ? "Hỏa tốc 2H" : "Tiêu chuẩn"}):</span>
                  <span class="font-mono ${shippingFee === 0 ? "text-emerald-600 font-semibold" : "text-ink font-medium"}">
                    ${shippingFee === 0 ? "0₫ (Miễn phí)" : cartService.formatPrice(shippingFee)}
                  </span>
                </div>

                ${
                  discount > 0 && appliedVoucher
                    ? `
                  <div class="flex justify-between text-emerald-700 font-medium bg-emerald-50/80 px-2 py-1 rounded-lg border border-emerald-200">
                    <span>${appliedVoucher.code === "FREESHIP" ? "Mã miễn phí vận chuyển (FREESHIP):" : `Giảm giá voucher (${appliedVoucher.code}):`}</span>
                    <span class="font-mono">-${cartService.formatPrice(discount)}</span>
                  </div>
                `
                    : ""
                }

                <div class="flex justify-between items-baseline pt-3 border-t border-stone-200 text-ink">
                  <span class="text-sm font-semibold">Tổng số tiền thanh toán:</span>
                  <div class="text-right">
                    <span class="text-xl font-bold text-crimson font-mono tracking-tight">${cartService.formatPrice(grandTotal)}</span>
                    <div class="text-[10px] text-stone font-light mt-0.5">(Đã bao gồm VAT nếu có)</div>
                  </div>
                </div>
              </div>

              <!-- Submit Order Button -->
              <div class="pt-6">
                <button type="button" id="submit-order-btn" 
                  ${state.isSubmitting ? "disabled" : ""}
                  class="w-full py-4 bg-ink hover:bg-neutral-900 disabled:bg-stone-300 text-white font-semibold text-sm rounded-2xl flex items-center justify-center gap-2 transition shadow-md hover:shadow-xl active:scale-[0.99] cursor-pointer">
                  ${
                    state.isSubmitting
                      ? `
                    <svg class="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                      <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span>Đang xử lý đơn hàng...</span>
                  `
                      : `
                    <span>XÁC NHẬN ĐẶT HÀNG</span>
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"/>
                    </svg>
                  `
                  }
                </button>

                <p class="text-[11px] text-center text-stone mt-3 font-light leading-relaxed">
                  Bằng việc bấm Đặt hàng, bạn đồng ý với <button type="button" onclick="event.preventDefault(); window.openPolicyModal ? window.openPolicyModal('terms') : window.open('./faq.html');" class="underline hover:text-ink cursor-pointer font-medium">Điều khoản dịch vụ</button> và <button type="button" onclick="event.preventDefault(); window.openPolicyModal ? window.openPolicyModal('terms') : window.open('./faq.html');" class="underline hover:text-ink cursor-pointer font-medium">Chính sách đổi trả 30 ngày</button> của H2T LifeWear.
                </p>
              </div>

            </div>

            <!-- Trust Badges -->
            <div class="bg-washi/80 rounded-2xl p-4 border border-stone-200/60 space-y-3 text-xs text-stone">
              <div class="flex items-center gap-3">
                <span class="w-6 h-6 rounded-full bg-white flex items-center justify-center text-ink shadow-xs">🛡️</span>
                <span>Bảo hành đường may & cúc trọn đời miễn phí</span>
              </div>
              <div class="flex items-center gap-3">
                <span class="w-6 h-6 rounded-full bg-white flex items-center justify-center text-ink shadow-xs">📦</span>
                <span>Đổi size trong 30 ngày nếu không vừa vặn</span>
              </div>
              <div class="flex items-center gap-3">
                <span class="w-6 h-6 rounded-full bg-white flex items-center justify-center text-ink shadow-xs">🌿</span>
                <span>Chất liệu vải thân thiện môi trường, 100% tự nhiên</span>
              </div>
            </div>

          </div>

        </div>

      </div>
    `;

    attachEvents(items, isBuyNowMode, buyNowItem);
  }

  function attachEvents(items, isBuyNowMode, buyNowItem) {
    const currentUser = authService.getCurrentUser();

    // 0. Nút dùng địa chỉ đã lưu trong hồ sơ
    const useSavedBtn = root.querySelector("#btn-use-saved-address");
    if (useSavedBtn) {
      useSavedBtn.onclick = async () => {
        let user = authService.getCurrentUser();
        if (authService.fetchCurrentUser) {
          try {
            const fresh = await authService.fetchCurrentUser();
            if (fresh) user = fresh;
          } catch (e) {}
        }
        if (!user) return;

        const custName = root.querySelector("#cust-name");
        const custPhone = root.querySelector("#cust-phone");
        const custProvince = root.querySelector("#cust-province");
        const custDistrict = root.querySelector("#cust-district");
        const custWard = root.querySelector("#cust-ward");
        const custAddress = root.querySelector("#cust-address");

        if (custName && user.name) custName.value = user.name;
        if (custPhone && user.phone) custPhone.value = user.phone;

        if (custProvince) {
          const standardProvinces = ["Hà Nội", "Hồ Chí Minh", "Đà Nẵng", "Hải Phòng", "Cần Thơ", "Bình Dương", "Đồng Nai", "Quảng Ninh"];
          if (user.province && !standardProvinces.includes(user.province)) {
            let customOpt = custProvince.querySelector(`option[value="${user.province}"]`);
            if (!customOpt) {
              customOpt = document.createElement("option");
              customOpt.value = user.province;
              customOpt.textContent = user.province;
              custProvince.appendChild(customOpt);
            }
          }
          custProvince.value = user.province || "";
        }

        if (custDistrict) custDistrict.value = user.district || "";
        if (custWard) custWard.value = user.ward || "";
        if (custAddress) custAddress.value = user.address || "";

        state.currentFormVals = {
          name: user.name || (custName?.value || ""),
          phone: user.phone || (custPhone?.value || ""),
          email: root.querySelector("#cust-email")?.value || (user.email || ""),
          province: user.province || "",
          district: user.district || "",
          ward: user.ward || "",
          address: user.address || "",
          notes: root.querySelector("#cust-notes")?.value || "",
        };

        showToast({
          title: "Đã điền địa chỉ",
          message: "Đã điền thông tin địa chỉ từ hồ sơ của bạn! ✅",
          type: "success"
        });
      };
    }

    // 1. Thay đổi phương thức vận chuyển
    root.querySelectorAll('input[name="shipping-option"]').forEach((input) => {
      input.onchange = () => {
        state.shippingMethod = input.value;
        render();
      };
    });

    // 2. Thay đổi phương thức thanh toán
    root.querySelectorAll('input[name="payment-option"]').forEach((input) => {
      input.onchange = () => {
        state.paymentMethod = input.value;
        render();
      };
    });

    // 3. Nút sửa giỏ hàng (mở Cart Drawer)
    const editCartBtn = root.querySelector("#checkout-edit-cart-btn");
    if (editCartBtn) {
      editCartBtn.onclick = (e) => {
        e.preventDefault();
        window.dispatchEvent(new CustomEvent("h2t:open-cart-drawer"));
      };
    }

    // 4. Xóa từng sản phẩm ngay trên trang thanh toán
    root.querySelectorAll(".checkout-item-remove-btn").forEach((btn) => {
      btn.onclick = async () => {
        const id = btn.dataset.id;
        const size = btn.dataset.size;
        const color = btn.dataset.color;

        if (isBuyNowMode) {
          cartService.clearBuyNowItem();
          showToast({
            title: "Đã hủy món hàng",
            message: "Bạn đã hủy sản phẩm mua ngay",
            type: "info",
          });
          render();
        } else {
          await cartService.removeItem(id, size, color);
          showToast({
            title: "Đã bỏ sản phẩm",
            message: "Món đồ đã được bỏ khỏi thanh toán",
            type: "info",
          });
          render();
        }
      };
    });

    // 5. Nút xóa tất cả sản phẩm trong giỏ
    const clearAllBtn = root.querySelector("#checkout-clear-all-btn");
    if (clearAllBtn) {
      clearAllBtn.onclick = async () => {
        await cartService.clearCart();
        showToast({
          title: "Đã dọn sạch giỏ",
          message: "Tất cả sản phẩm đã được xóa khỏi giỏ hàng",
          type: "info",
        });
        render();
      };
    }

    // 6. Xử lý Voucher & Ví Ưu Đãi
    const voucherInput = root.querySelector("#checkout-voucher-input");
    const applyVoucherBtn = root.querySelector("#checkout-apply-voucher");
    const removeVoucherBtn = root.querySelector("#checkout-remove-voucher");
    const pasteVoucherBtn = root.querySelector("#checkout-paste-voucher");
    const openLoginBtn = root.querySelector("#checkout-open-login-btn");

    if (openLoginBtn) {
      openLoginBtn.onclick = () => {
        if (typeof window.openAuthModal === "function") {
          window.openAuthModal({ mode: "login" });
        } else {
          openAuthModal({ mode: "login" });
        }
      };
    }

    if (applyVoucherBtn && voucherInput) {
      applyVoucherBtn.onclick = async () => {
        const code = voucherInput.value;
        const res = await cartService.applyVoucher(code, subtotal);
        showToast({
          title: res.success ? "Áp dụng mã thành công" : "Không thể áp dụng",
          message: res.message,
          type: res.success ? "success" : "info",
        });
        render();
      };

      voucherInput.onkeydown = (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          applyVoucherBtn.click();
        }
      };
    }

    if (pasteVoucherBtn && voucherInput) {
      pasteVoucherBtn.onclick = async () => {
        try {
          if (navigator.clipboard && navigator.clipboard.readText) {
            const text = await navigator.clipboard.readText();
            if (text && text.trim()) {
              voucherInput.value = text.trim().toUpperCase();
              showToast({
                title: "Đã dán mã ưu đãi",
                message: `Đã dán "${voucherInput.value}" từ bộ nhớ tạm. Bấm Áp dụng ngay!`,
                type: "info",
              });
              voucherInput.focus();
              return;
            }
          }
        } catch (e) {
          // Trình duyệt chặn quyền đọc clipboard
        }
        voucherInput.focus();
        voucherInput.select();
      };
    }

    if (removeVoucherBtn) {
      removeVoucherBtn.onclick = () => {
        cartService.removeVoucher();
        showToast({
          title: "Đã gỡ mã giảm giá",
          message: "Mã khuyến mãi đã được bỏ khỏi đơn hàng",
          type: "info",
        });
        render();
      };
    }

    // Gán sự kiện cho các thẻ voucher trong ví
    root.querySelectorAll(".voucher-wallet-card").forEach((card) => {
      card.onclick = async (e) => {
        const code = card.getAttribute("data-code");
        const isEligible = card.getAttribute("data-eligible") === "true";

        if (!isEligible) {
          showToast({
            title: "Chưa đủ điều kiện",
            message: `Đơn hàng của bạn chưa đạt giá trị tối thiểu để áp dụng mã "${code}". Hãy mua thêm sản phẩm nhé!`,
            type: "info",
          });
          return;
        }

        const appliedVoucher = cartService.getAppliedVoucher();
        const isCurrentlyApplied =
          appliedVoucher &&
          (appliedVoucher.code || "").toUpperCase() ===
            (code || "").toUpperCase();
        if (isCurrentlyApplied) {
          cartService.removeVoucher();
          showToast({
            title: "Đã bỏ chọn mã",
            message: `Đã hủy áp dụng mã "${code}"`,
            type: "info",
          });
          render();
          return;
        }

        const res = await cartService.applyVoucher(code, subtotal);
        showToast({
          title: res.success ? "Áp dụng mã thành công" : "Không thể áp dụng",
          message: res.message,
          type: res.success ? "success" : "info",
        });
        render();
      };
    });

    // 7. Submit Order
    const submitBtn = root.querySelector("#submit-order-btn");
    if (submitBtn) {
      submitBtn.onclick = () =>
        handleOrderSubmit(items, isBuyNowMode, buyNowItem);
    }

    const checkoutForm = root.querySelector("#checkout-form");
    if (checkoutForm) {
      checkoutForm.onsubmit = (e) => {
        e.preventDefault();
        handleOrderSubmit(items, isBuyNowMode, buyNowItem);
      };
    }
  }

  /**
   * Cuộn mượt và làm nổi bật ô nhập liệu còn thiếu thông tin
   */
  function highlightFieldError(elementId, title, message) {
    const el = root.querySelector(elementId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setTimeout(() => {
        try { el.focus(); } catch {}
      }, 250);
      el.classList.add('!border-crimson', '!ring-2', '!ring-crimson/30', 'bg-rose-50/60');
      const clearHighlight = () => {
        el.classList.remove('!border-crimson', '!ring-2', '!ring-crimson/30', 'bg-rose-50/60');
        el.removeEventListener('input', clearHighlight);
        el.removeEventListener('change', clearHighlight);
      };
      el.addEventListener('input', clearHighlight);
      el.addEventListener('change', clearHighlight);
    }
    showToast({
      title,
      message,
      type: "error",
      duration: 4000,
    });
  }

  /**
   * Xử lý xác nhận đặt hàng
   */
  function handleOrderSubmit(items, isBuyNowMode, buyNowItem) {
    if (state.isSubmitting) return;

    // Đảm bảo có sản phẩm để thanh toán
    const validItems = items && items.length > 0 
      ? items 
      : (isBuyNowMode ? [cartService.getBuyNowItem()].filter(Boolean) : cartService.getItems());

    if (!validItems || validItems.length === 0) {
      showToast({
        title: "Không có sản phẩm nào",
        message: "Vui lòng chọn sản phẩm vào giỏ hoặc bấm Mua ngay trước khi thanh toán",
        type: "info",
      });
      return;
    }

    const currentUser = authService.getCurrentUser();
    const custName = root.querySelector("#cust-name")?.value?.trim();
    const custPhone = root.querySelector("#cust-phone")?.value?.trim();
    const custEmail = root.querySelector("#cust-email")?.value?.trim();
    const custProvince = root.querySelector("#cust-province")?.value;
    const custDistrict = root.querySelector("#cust-district")?.value?.trim();
    const custWard = root.querySelector("#cust-ward")?.value?.trim();
    const custAddress = root.querySelector("#cust-address")?.value?.trim();
    const custNotes = root.querySelector("#cust-notes")?.value?.trim();

    // 1. Kiểm tra họ và tên
    if (!custName) {
      highlightFieldError(
        "#cust-name",
        "Vui lòng nhập họ và tên",
        "Họ và tên người nhận là thông tin bắt buộc để lập đơn hàng"
      );
      return;
    }

    // 2. Kiểm tra số điện thoại (tối thiểu 9 số)
    if (!custPhone || custPhone.replace(/\D/g, "").length < 9) {
      highlightFieldError(
        "#cust-phone",
        "Số điện thoại chưa hợp lệ",
        "Vui lòng nhập số điện thoại nhận hàng chính xác (tối thiểu 9 số)"
      );
      return;
    }

    // 3. Kiểm tra Tỉnh / Thành phố
    if (!custProvince) {
      highlightFieldError(
        "#cust-province",
        "Vui lòng chọn Tỉnh / Thành phố",
        "Tỉnh / Thành phố là thông tin bắt buộc để tính phí và lập đơn hàng"
      );
      return;
    }

    // 4. Kiểm tra Quận / Huyện
    if (!custDistrict) {
      highlightFieldError(
        "#cust-district",
        "Vui lòng nhập Quận / Huyện",
        "Quận / Huyện là thông tin bắt buộc để shipper giao hàng"
      );
      return;
    }

    // 5. Kiểm tra địa chỉ cụ thể
    if (!custAddress) {
      highlightFieldError(
        "#cust-address",
        "Vui lòng nhập địa chỉ giao hàng",
        "Địa chỉ cụ thể (số nhà, tên đường, ngõ) là bắt buộc để shipper giao đồ"
      );
      return;
    }

    // Lấy thông tin chính xác từ form người dùng vừa nhập, TUYỆT ĐỐI KHÔNG fallback giá trị ngầm
    const finalName = custName;
    const finalPhone = custPhone;
    const finalEmail = custEmail || currentUser?.email || "";
    const finalProvince = custProvince;
    const finalDistrict = custDistrict;
    const finalWard = custWard || "";
    const finalAddress = custAddress;

    // Tự động đồng bộ số điện thoại và địa chỉ nhận hàng vào hồ sơ tài khoản để không phải nhập lại lần sau
    if (currentUser) {
      try {
        authService.updateProfile({
          name: finalName,
          phone: finalPhone,
          address: finalAddress,
          district: finalDistrict,
          ward: finalWard,
          province: finalProvince
        });
      } catch (e) {
        console.warn("Không thể đồng bộ hồ sơ người dùng:", e);
      }
    }

    // Cập nhật trạng thái loading trực tiếp trên nút bấm, TUYỆT ĐỐI KHÔNG gọi render() làm bay mất dữ liệu đã nhập
    state.isSubmitting = true;
    const submitBtn = root.querySelector("#submit-order-btn");
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = `
        <svg class="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        <span>Đang xử lý đơn hàng...</span>
      `;
    }

    setTimeout(async () => {
      try {
        const order = await orderService.createOrder({
          customer: {
            fullName: finalName,
            phone: finalPhone,
            email: finalEmail,
            province: finalProvince,
            district: finalDistrict,
            ward: finalWard,
            address: finalAddress,
            notes: custNotes || "",
            userId: currentUser?.id || null,
          },
          shippingMethod: state.shippingMethod,
          paymentMethod: state.paymentMethod,
          note: custNotes || "",
          customItems: validItems,
          isBuyNow: isBuyNowMode && !!buyNowItem,
        });

        // Lưu vết mã đơn hàng vừa tạo vào danh sách đơn gần đây để khách vãng lai cũng tra cứu được ngay
        try {
          const recentOrders = JSON.parse(
            localStorage.getItem("h2t_recent_order_ids") || "[]",
          );
          if (!recentOrders.includes(order.id)) {
            recentOrders.unshift(order.id);
            localStorage.setItem(
              "h2t_recent_order_ids",
              JSON.stringify(recentOrders.slice(0, 30)),
            );
          }
          sessionStorage.setItem("h2t_last_order", JSON.stringify(order));
        } catch {}

        // Đặt trạng thái thành công trước khi render màn hình Đặt Hàng Thành Công
        state.isSubmitting = false;
        state.orderSuccessData = order;
        render();

        // Cuộn mượt lên đầu trang để người dùng nhìn thấy thông báo thành công
        window.scrollTo({ top: 0, behavior: "smooth" });

        showToast({
          title: "Đặt hàng thành công!",
          message: `Mã đơn hàng: #${order.id}. Toàn bộ giỏ hàng đã được xử lý và làm sạch!`,
          type: "success",
          duration: 4500,
        });
      } catch (err) {
        state.isSubmitting = false;
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = `
            <span>XÁC NHẬN ĐẶT HÀNG</span>
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"/>
            </svg>
          `;
        }
        showToast({
          title: "Không thể tạo đơn hàng",
          message: err.message || "Vui lòng kiểm tra lại thông tin đơn hàng",
          type: "info",
        });
      }
    }, 450);
  }

  /**
   * Render màn hình đặt hàng thành công
   */
  function renderSuccessModal(order) {
    root.innerHTML = `
      <div class="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div class="bg-white rounded-3xl border border-stone-200/90 shadow-xl p-6 sm:p-10 text-center relative overflow-hidden">
          
          <!-- Top Decorative Accent -->
          <div class="absolute top-0 inset-x-0 h-2 bg-gradient-to-r from-sand via-ink to-crimson"></div>

          <!-- Celebration Icon -->
          <div class="w-20 h-20 rounded-full bg-emerald-50 border-2 border-emerald-500/30 text-emerald-600 flex items-center justify-center mx-auto mb-6 shadow-sm">
            <svg class="w-10 h-10" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12.75l6 6 9-13.5"/>
            </svg>
          </div>

          <div class="inline-flex items-center gap-2 mb-2">
            <span class="brand-badge !w-5 !h-5 !text-[9px]">H2T</span>
            <span class="text-[11px] font-mono tracking-widest uppercase text-stone">Order Confirmation</span>
          </div>

          <h1 class="font-editorial text-3xl sm:text-4xl font-light italic text-ink mb-2">
            Đặt Hàng Thành Công!
          </h1>
          <p class="text-xs text-stone max-w-lg mx-auto mb-6 leading-relaxed font-light">
            Cảm ơn bạn đã lựa chọn <strong>H2T LifeWear 2026</strong>. Chúng tôi đã nhận được đơn hàng của bạn và đang chuẩn bị đóng gói cẩn thận.
          </p>

          <!-- Order ID & Details Box -->
          <div class="bg-washi/70 rounded-2xl border border-stone-200/80 p-5 sm:p-6 mb-8 text-left space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-stone-200/70">
              <div>
                <div class="text-[11px] text-stone">MÃ ĐƠN HÀNG:</div>
                <div class="text-lg font-bold font-mono text-ink tracking-wide">#${order.id}</div>
              </div>
              <div class="text-right">
                <div class="text-[11px] text-stone">TỔNG THANH TOÁN:</div>
                <div class="text-lg font-bold font-mono text-crimson">${cartService.formatPrice(order.summary.total)}</div>
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-stone">
              <div>
                <span class="font-medium text-ink">Người nhận:</span> ${order.customer.fullName} (${order.customer.phone})
              </div>
              <div>
                <span class="font-medium text-ink">Thanh toán:</span> ${order.payment.label}
              </div>
              <div class="sm:col-span-2">
                <span class="font-medium text-ink">Địa chỉ giao:</span> ${order.customer.fullAddress}
              </div>
              <div class="sm:col-span-2">
                <span class="font-medium text-ink">Vận chuyển:</span> ${order.shipping.label} (Dự kiến: ${order.shipping.estimatedDays})
              </div>
            </div>

            <!-- List ordered items -->
            <div class="pt-3 border-t border-stone-200/70">
              <div class="text-[11px] text-stone mb-2">SẢN PHẨM ĐÃ ĐẶT (${order.items.length} món):</div>
              <div class="space-y-2">
                ${order.items
                  .map(
                    (i) => `
                  <div class="flex items-center justify-between text-xs">
                    <div class="flex items-center gap-2">
                      <img src="${i.image}" class="w-8 h-10 object-cover rounded bg-neutral-100 border border-stone-200" />
                      <span class="font-medium text-ink">${i.name} (Size ${i.size})</span>
                      <span class="text-stone">x${i.quantity}</span>
                    </div>
                    <span class="font-mono text-ink font-semibold">${cartService.formatPrice(i.price * i.quantity)}</span>
                  </div>
                `,
                  )
                  .join("")}
              </div>
            </div>

            ${
              order.summary.voucherCode
                ? `
              <div class="text-xs text-emerald-700 bg-emerald-50/80 p-2.5 rounded-xl border border-emerald-200/60 flex items-center gap-2">
                <span>🎁</span>
                <span>Đã áp dụng mã ưu đãi: <strong>${order.summary.voucherCode}</strong> (${order.summary.voucherTitle})</span>
              </div>
            `
                : ""
            }
          </div>

          <!-- Action Buttons -->
          <div class="flex flex-col sm:flex-row items-center justify-center gap-3.5">
            <a href="./orders.html" class="w-full sm:w-auto px-8 py-3.5 bg-ink hover:bg-neutral-900 text-white text-xs font-semibold rounded-full transition shadow-sm flex items-center justify-center gap-2 cursor-pointer">
              <span>📦 Xem Đơn Mua Của Tôi</span>
              <span>&rarr;</span>
            </a>
            <a href="../index.html" class="w-full sm:w-auto px-8 py-3.5 bg-white hover:bg-neutral-50 text-ink border border-stone-300 text-xs font-semibold rounded-full transition text-center">
              Tiếp Tục Mua Sắm
            </a>
          </div>

        </div>
      </div>
    `;
  }

  // Khởi chạy render ban đầu
  render();

  // Lắng nghe sự kiện giỏ hàng được cập nhật
  window.addEventListener("h2t:cart-updated", () => {
    if (!state.isSubmitting && !state.orderSuccessData) {
      render();
    }
  });

  // Lắng nghe sự kiện đăng nhập thay đổi để tự động mở khóa ví voucher không cần reload trang
  authService.onAuthChange(async (user) => {
    if (user) {
      await loadUserVouchers();
      render();
    } else {
      state.userVouchers = [];
      state.loadedVouchers = false;
      render();
    }
  });

  // Lắng nghe sự kiện mở Cart Drawer
  window.addEventListener("h2t:open-cart-drawer", () => {
    const cartBtn = document.querySelector('a[href="#cart"]');
    if (cartBtn) cartBtn.click();
  });
}

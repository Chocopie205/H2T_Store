/**
 * orders.js
 * Logic trang Đơn Mua Của Tôi (My Orders Page) - H2T LifeWear 2026:
 * - Hiển thị toàn bộ lịch sử đơn hàng của thành viên đã đăng nhập
 * - Bộ lọc trạng thái: Tất Cả, Chờ Xác Nhận, Đang Vận Chuyển, Đã Hoàn Tất
 * - Tìm kiếm đơn hàng theo mã đơn (#H2T-XXXXXX) hoặc tên trang phục
 * - Chi tiết từng đơn: Danh sách sản phẩm, voucher đã dùng, phương thức thanh toán, địa chỉ nhận
 * - Nút "Mua lại đơn này" 1-click thêm toàn bộ vào giỏ hàng và mở giỏ trượt
 */

import { orderService } from '../../services/orderService.js';
import { cartService } from '../../services/cartService.js';
import { authService } from '../../services/authService.js';
import { cartDrawer } from '../../components/cartDrawer.js';
import { openAuthModal } from '../../components/authModal.js';
import { showToast } from '../../components/toastNotification.js';
import { reviewModal } from '../../components/reviewModal.js';
import { formatProductVariant } from '../../utils/productHelpers.js';
import { formatVND } from '../../utils/formatters.js';

export function initOrdersPage(rootId = 'orders-root') {
  const root = document.getElementById(rootId);
  if (!root) {
    console.error(`Root #${rootId} không tồn tại`);
    return;
  }

  let activeFilter = 'all'; // 'all' | 'pending' | 'shipping' | 'completed'
  let searchQuery = '';
  let userOrdersFromDb = [];

  // Đồng bộ dữ liệu đơn hàng mới nhất từ SQLite database backend
  const currentUser = authService.getCurrentUser();
  if (currentUser) {
    orderService.syncMyOrders(currentUser).then((dbOrders) => {
      userOrdersFromDb = dbOrders || [];
      render();
    }).catch(() => {
      render();
    });
  } else {
    render();
  }

  function render() {
    const currentUser = authService.getCurrentUser();

    // Kiểm tra xem khách vãng lai có đơn hàng vừa đặt gần đây không
    let isGuestMode = false;
    let allOrders = [];
    if (currentUser) {
      allOrders = userOrdersFromDb;
    } else {
      try {
        const recentIds = JSON.parse(localStorage.getItem('h2t_recent_order_ids') || '[]');
        if (recentIds.length > 0) {
          const all = orderService.getAllOrders();
          allOrders = all.filter(o => recentIds.includes(o.id));
          if (allOrders.length > 0) {
            isGuestMode = true;
          }
        }
      } catch {}
    }

    // 1. Chưa đăng nhập & Không có đơn hàng nào vừa đặt -> Hiển thị màn hình đăng nhập
    if (!currentUser && !isGuestMode) {
      root.innerHTML = `
        <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 text-center select-none">
          <!-- Breadcrumb -->
          <nav class="flex items-center justify-center gap-2 text-xs text-stone mb-10" aria-label="Breadcrumb">
            <a href="../index.html" class="hover:text-ink transition">Trang chủ</a>
            <span class="text-stone-300">/</span>
            <span class="text-ink font-medium">Đơn mua của tôi</span>
          </nav>

          <!-- Empty User Icon -->
          <div class="w-20 h-20 rounded-full bg-washi border border-stone-200 flex items-center justify-center text-stone-400 mx-auto mb-5 shadow-xs">
            <svg class="w-9 h-9" fill="none" stroke="currentColor" stroke-width="1.3" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z"/>
            </svg>
          </div>

          <h1 class="font-editorial text-3xl sm:text-4xl font-light italic text-ink mb-3">
            Vui lòng đăng nhập tài khoản
          </h1>
          <p class="text-xs text-stone max-w-md mx-auto mb-8 font-light leading-relaxed">
            Đăng nhập để theo dõi trạng thái đơn hàng, tra cứu lịch sử mua sắm và tích lũy ưu đãi thành viên H2T LifeWear.
          </p>

          <div class="flex flex-col sm:flex-row items-center justify-center gap-3">
            <button type="button" id="orders-login-btn" class="inline-flex items-center justify-center gap-2 px-8 py-3.5 bg-ink hover:bg-neutral-800 text-white text-xs font-semibold rounded-full shadow-sm transition-all duration-200 cursor-pointer">
              <span>Đăng Nhập Ngay</span>
              <span>&rarr;</span>
            </button>
            <a href="./catalog.html" class="inline-flex items-center justify-center gap-2 px-8 py-3.5 bg-white hover:bg-stone-50 border border-stone-300 text-ink text-xs font-semibold rounded-full shadow-2xs transition-all duration-200">
              <span>Khám Phá Cửa Hàng</span>
            </a>
          </div>
        </div>
      `;

      const loginBtn = root.querySelector('#orders-login-btn');
      if (loginBtn) {
        loginBtn.onclick = () => openAuthModal({ mode: 'login' });
      }
      return;
    }

    const cartCount = cartService.getCount();

    // 3. Nếu người dùng chưa có đơn hàng nào -> Hiển thị Empty State chuẩn LifeWear giống hệt trang Yêu Thích
    if (allOrders.length === 0) {
      root.innerHTML = `
        <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 text-center select-none">
          <!-- Breadcrumb -->
          <nav class="flex items-center justify-center gap-2 text-xs text-stone mb-10" aria-label="Breadcrumb">
            <a href="../index.html" class="hover:text-ink transition">Trang chủ</a>
            <span class="text-stone-300">/</span>
            <span class="text-ink font-medium">Đơn mua của tôi</span>
          </nav>

          <!-- Empty Orders Icon (Túi mua sắm & Hộp kiện hàng LifeWear) -->
          <div class="w-20 h-20 rounded-full bg-washi border border-stone-200 flex items-center justify-center text-stone-400 mx-auto mb-5 shadow-xs">
            <svg class="w-9 h-9" fill="none" stroke="currentColor" stroke-width="1.3" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25c-.669 0-1.188-.578-1.119-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007zM8.625 10.5a.375.375 0 11-.75 0 .375.375 0 01.75 0zm7.5 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z"/>
            </svg>
          </div>

          <h1 class="font-editorial text-3xl sm:text-4xl font-light italic text-ink mb-3">
            Danh sách đơn hàng đang trống
          </h1>
          <p class="text-xs text-stone max-w-md mx-auto mb-8 font-light leading-relaxed">
            Bạn chưa có đơn hàng nào tại H2T LifeWear. Hãy khám phá các thiết kế trang phục tối giản mới nhất và trải nghiệm mua sắm ngay hôm nay!
          </p>

          <div class="flex flex-col sm:flex-row items-center justify-center gap-3.5">
            <a href="./catalog.html" class="inline-flex items-center justify-center gap-2 px-8 py-3.5 bg-ink hover:bg-neutral-800 text-white text-xs font-semibold rounded-full shadow-sm transition-all duration-200 group">
              <span>Khám Phá Bộ Sưu Tập Ngay</span>
              <span class="group-hover:translate-x-1 transition-transform">&rarr;</span>
            </a>
            ${cartCount > 0 ? `
              <a href="./checkout.html" class="inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-white hover:bg-stone-50 border border-stone-300 text-ink text-xs font-semibold rounded-full shadow-2xs transition-all duration-200">
                <span>Thanh toán giỏ hàng (${cartCount}) &rarr;</span>
              </a>
            ` : ''}
          </div>

          ${cartCount > 0 ? `
            <div class="mt-8 pt-6 border-t border-stone-200/60 max-w-md mx-auto flex items-center justify-center gap-2 text-xs text-stone-500 font-light">
              <span>🛒 Bạn đang có <strong class="text-ink font-medium">${cartCount} sản phẩm</strong> trong giỏ hàng. Bạn có thể <a href="./checkout.html" class="text-ink underline hover:text-neutral-700 font-medium">hoàn tất thanh toán</a> để tạo đơn ngay.</span>
            </div>
          ` : ''}
        </div>
      `;
      return;
    }

    // 4. Có đơn hàng -> Tính toán số lượng theo tab và lọc
    const pendingOrders = allOrders.filter(o => {
      const s = (o.status || '').toLowerCase();
      return s === 'pending' || s === 'confirmed';
    });
    const shippingOrders = allOrders.filter(o => (o.status || '').toLowerCase() === 'shipping');
    const completedOrders = allOrders.filter(o => (o.status || '').toLowerCase() === 'completed');

    // Lọc theo tab
    let filteredOrders = allOrders;
    if (activeFilter === 'pending') filteredOrders = pendingOrders;
    else if (activeFilter === 'shipping') filteredOrders = shippingOrders;
    else if (activeFilter === 'completed') filteredOrders = completedOrders;

    // Lọc theo từ khóa tìm kiếm
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      filteredOrders = filteredOrders.filter(o => {
        const matchId = (o.id || '').toLowerCase().includes(q);
        const matchItem = o.items?.some(i => (i.name || '').toLowerCase().includes(q));
        return matchId || matchItem;
      });
    }

    root.innerHTML = `
      <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        
        ${cartCount > 0 ? `
          <!-- Banner hỗ trợ khi còn sản phẩm trong giỏ hàng -->
          <div class="mb-6 p-4.5 rounded-2xl bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xs">
            <div class="flex items-center gap-3 text-amber-950 text-xs font-medium">
              <span class="w-10 h-10 rounded-xl bg-amber-200/80 flex items-center justify-center text-base shrink-0 shadow-2xs">🛒</span>
              <div>
                <span class="text-sm font-bold text-ink">Bạn đang có ${cartCount} sản phẩm trong giỏ hàng</span>
                <p class="text-[11px] text-stone-600 font-light mt-0.5 leading-relaxed">
                  Các món đồ đã chọn vẫn được lưu trong giỏ. Bạn có thể nhấn <strong>"Tạo Đơn & Dọn Sạch Giỏ"</strong> để hoàn tất mua ngay và xuất hiện tại danh sách đơn hàng bên dưới.
                </p>
              </div>
            </div>
            <div class="flex items-center gap-2.5 shrink-0 w-full sm:w-auto">
              <button type="button" id="btn-quick-convert-order" class="flex-1 sm:flex-none px-4 py-2.5 bg-ink hover:bg-neutral-800 text-white text-xs font-semibold rounded-xl shadow-xs transition cursor-pointer flex items-center justify-center gap-1.5">
                <span>⚡ Tạo Đơn & Dọn Sạch Giỏ Ngay</span>
              </button>
              <a href="./checkout.html" class="flex-1 sm:flex-none px-4 py-2.5 bg-white hover:bg-stone-50 border border-amber-300 text-amber-900 text-xs font-semibold rounded-xl transition text-center">
                Trang thanh toán &rarr;
              </a>
            </div>
          </div>
        ` : ''}

        ${isGuestMode ? `
          <!-- Banner thông báo chế độ khách vãng lai -->
          <div class="mb-6 p-4.5 rounded-2xl bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200/90 text-emerald-950 text-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3.5 shadow-xs">
            <div class="flex items-center gap-3">
              <span class="w-10 h-10 rounded-xl bg-emerald-200/80 flex items-center justify-center text-base shrink-0 shadow-2xs">📦</span>
              <div>
                <span class="text-sm font-bold text-ink">Đơn hàng vừa đặt thành công của bạn</span>
                <p class="text-[11px] text-stone-600 font-light mt-0.5 leading-relaxed">
                  Bạn đang theo dõi đơn hàng với tư cách khách mua hàng nhanh. Hãy đăng nhập hoặc đăng ký tài khoản để lưu trữ vĩnh viễn và tích điểm thành viên LifeWear!
                </p>
              </div>
            </div>
            <button type="button" id="guest-orders-login-btn" class="px-5 py-2.5 bg-ink hover:bg-neutral-800 text-white text-xs font-semibold rounded-xl shrink-0 transition cursor-pointer">
              Đăng Nhập / Đăng Ký &rarr;
            </button>
          </div>
        ` : ''}
        
        <!-- Breadcrumb -->
        <nav class="flex items-center gap-2 text-xs text-stone mb-6" aria-label="Breadcrumb">
          <a href="../index.html" class="hover:text-ink transition">Trang chủ</a>
          <span class="text-stone-300">/</span>
          <a href="./login.html" class="hover:text-ink transition">Tài khoản</a>
          <span class="text-stone-300">/</span>
          <span class="text-ink font-medium">Đơn mua của tôi</span>
        </nav>

        <!-- Page Header Section -->
        <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 mb-8 border-b border-stone-200/80">
          <div>
            <div class="inline-flex items-center gap-2 mb-2">
              <span class="brand-badge !w-5 !h-5 !text-[9px]">H2T</span>
              <span class="text-[11px] font-mono tracking-widest uppercase text-stone">Order History & Tracking</span>
            </div>
            <h1 class="font-editorial text-3xl sm:text-4xl text-ink font-light italic">
              Đơn Mua Của Tôi
            </h1>
            <p class="text-xs text-stone mt-1 font-light">
              Xin chào <strong>${currentUser ? currentUser.name : 'Quý Khách'}</strong>, tại đây bạn có thể quản lý và theo dõi toàn bộ đơn hàng của mình.
            </p>
          </div>

          <!-- Quick Navigation to Profile & Complete Orders (Test Helper) -->
          <div class="flex items-center gap-2 shrink-0">
            <button type="button" id="complete-all-orders-btn" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium transition shadow-xs cursor-pointer">
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12.75l6 6 9-13.5"/></svg>
              <span>Hoàn Tất Đơn Hàng</span>
            </button>
            <a href="./login.html" class="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-washi hover:bg-stone-200/70 border border-stone-200 text-xs font-medium text-ink transition">
              <svg class="w-3.5 h-3.5 text-stone" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z"/></svg>
              <span>Xem Hồ Sơ Cá Nhân</span>
            </a>
          </div>
        </div>

        <!-- Filter Navigation Tabs & Search Bar -->
        <div class="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 mb-8">
          
          <!-- Segmented Filter Tabs -->
          <div class="flex items-center p-1 bg-washi rounded-2xl border border-stone-200/80 overflow-x-auto select-none">
            <button type="button" class="order-tab-btn flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer shrink-0 ${activeFilter === 'all' ? 'bg-white text-ink shadow-xs' : 'text-stone hover:text-ink'}" data-filter="all">
              <span>Tất Cả</span>
              <span class="text-[10px] font-mono px-1.5 py-0.2 rounded-full ${allOrders.length > 0 ? 'bg-ink text-white' : 'bg-stone-200 text-stone-600'}">${allOrders.length}</span>
            </button>
            <button type="button" class="order-tab-btn flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer shrink-0 ${activeFilter === 'pending' ? 'bg-white text-ink shadow-xs' : 'text-stone hover:text-ink'}" data-filter="pending">
              <span>Chờ Xác Nhận</span>
              ${pendingOrders.length > 0 ? `<span class="text-[10px] font-mono font-bold px-1.5 py-0.2 rounded-full bg-amber-100 text-amber-800">${pendingOrders.length}</span>` : ''}
            </button>
            <button type="button" class="order-tab-btn flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer shrink-0 ${activeFilter === 'shipping' ? 'bg-white text-ink shadow-xs' : 'text-stone hover:text-ink'}" data-filter="shipping">
              <span>Đang Vận Chuyển</span>
              ${shippingOrders.length > 0 ? `<span class="text-[10px] font-mono font-bold px-1.5 py-0.2 rounded-full bg-sky-100 text-sky-800">${shippingOrders.length}</span>` : ''}
            </button>
            <button type="button" class="order-tab-btn flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer shrink-0 ${activeFilter === 'completed' ? 'bg-white text-ink shadow-xs' : 'text-stone hover:text-ink'}" data-filter="completed">
              <span>Đã Giao</span>
              ${completedOrders.length > 0 ? `<span class="text-[10px] font-mono font-bold px-1.5 py-0.2 rounded-full bg-emerald-100 text-emerald-800">${completedOrders.length}</span>` : ''}
            </button>
          </div>

          <!-- Quick Search Box -->
          <div class="relative w-full md:w-72">
            <input type="text" id="order-search-input" value="${searchQuery}" placeholder="Tìm theo mã đơn hoặc sản phẩm..." 
              class="w-full pl-9 pr-4 py-2 text-xs bg-white border border-stone-200 rounded-xl focus:outline-none focus:border-ink transition placeholder:text-stone-400" />
            <svg class="w-4 h-4 text-stone-400 absolute left-3 top-2.5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"/>
            </svg>
            ${searchQuery ? `
              <button type="button" id="clear-search-btn" class="absolute right-3 top-2 text-stone-400 hover:text-ink text-xs p-0.5">✕</button>
            ` : ''}
          </div>

        </div>

        <!-- Orders List Stage -->
        ${filteredOrders.length === 0 ? `
          <!-- Empty State -->
          <div class="bg-white rounded-3xl border border-stone-200/80 p-12 text-center select-none shadow-xs">
            <div class="w-20 h-20 rounded-full bg-washi border border-stone-200 flex items-center justify-center text-stone-400 mx-auto mb-4">
              <svg class="w-10 h-10" fill="none" stroke="currentColor" stroke-width="1.2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z"/>
              </svg>
            </div>
            <h3 class="font-editorial text-2xl sm:text-3xl font-light italic text-ink mb-2">
              ${searchQuery ? 'Không tìm thấy đơn hàng phù hợp' : 'Chưa có đơn hàng trong mục này'}
            </h3>
            <p class="text-xs text-stone max-w-sm mx-auto mb-6 font-light leading-relaxed">
              ${searchQuery ? 'Thử tìm kiếm với từ khóa khác hoặc xóa bộ lọc tìm kiếm.' : 'Hãy khám phá những thiết kế LifeWear tối giản và lựa chọn trang phục ưng ý.'}
            </p>
            <a href="./catalog.html" class="inline-flex items-center gap-2 px-8 py-3 bg-ink text-white text-xs font-semibold rounded-full hover:bg-neutral-800 transition shadow-sm group">
              <span>Khám Phá Cửa Hàng Ngay</span>
              <span class="group-hover:translate-x-1 transition-transform">&rarr;</span>
            </a>
          </div>
        ` : `
          <!-- List of Order Cards -->
          <div class="space-y-6">
            ${filteredOrders.map(order => `
              <div class="bg-white rounded-3xl border border-stone-200/90 shadow-xs hover:shadow-md transition-all duration-300 overflow-hidden">
                
                <!-- Order Card Top Bar -->
                <div class="px-6 py-4 bg-[#fcfbf9] border-b border-stone-200/70 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div class="flex items-center gap-3">
                    <div class="w-8 h-8 rounded-full bg-ink text-white flex items-center justify-center font-bold text-xs font-mono">
                      #
                    </div>
                    <div>
                      <div class="font-bold font-mono text-ink text-sm sm:text-base tracking-wide">${order.id}</div>
                      <div class="text-[11px] text-stone">Đặt lúc: ${new Date(order.createdAt).toLocaleString('vi-VN')}</div>
                    </div>
                  </div>

                  <div class="flex items-center gap-2.5">
                    ${(() => {
                      const s = (order.status || '').toLowerCase();
                      const isCompleted = s === 'completed';
                      const isShipping = s === 'shipping';
                      const isConfirmed = s === 'confirmed';
                      const isCancelled = s === 'cancelled';
                      const badgeClass = isCompleted ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                                         (isShipping ? 'bg-sky-50 text-sky-700 border-sky-200' :
                                         (isConfirmed ? 'bg-blue-50 text-blue-700 border-blue-200' :
                                         (isCancelled ? 'bg-rose-50 text-rose-700 border-rose-200' :
                                         'bg-amber-50 text-amber-800 border-amber-200')));
                      const dotClass = isCompleted ? 'bg-emerald-500' :
                                       (isShipping ? 'bg-sky-500' :
                                       (isConfirmed ? 'bg-blue-500' :
                                       (isCancelled ? 'bg-rose-500' :
                                       'bg-amber-500 animate-pulse')));
                      const label = order.statusLabel || (isCompleted ? 'Đã giao thành công' :
                                    (isShipping ? 'Đang giao hàng' :
                                    (isConfirmed ? 'Đã xác nhận' :
                                    (isCancelled ? 'Đã hủy' : 'Chờ xác nhận'))));
                      return `
                        <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${badgeClass}">
                          <span class="w-1.5 h-1.5 rounded-full ${dotClass}"></span>
                          <span>${label}</span>
                        </span>
                      `;
                    })()}

                    ${(order.status || '').toLowerCase() !== 'completed' && (order.status || '').toLowerCase() !== 'cancelled' ? `
                      <button type="button" class="order-mark-completed-btn px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-medium rounded-full transition shadow-2xs flex items-center gap-1 cursor-pointer" data-order-id="${order.id}">
                        <span>✓</span>
                        <span>Đã nhận hàng</span>
                      </button>
                    ` : ''}
                  </div>
                </div>

                <!-- Order Card Body (Items & Delivery Info) -->
                <div class="p-6 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
                  
                  <!-- Items Column (7/12) -->
                  <div class="lg:col-span-7 divide-y divide-stone-100 flex flex-col justify-center">
                    ${(order.items || []).map(item => `
                      <div class="flex items-center justify-between gap-4 py-3.5 first:pt-0 last:pb-0">
                        <!-- Thumbnail & Info -->
                        <div class="flex items-center gap-3.5 min-w-0">
                          <a href="./product-detail.html?id=${item.id}" class="w-16 h-20 sm:w-18 sm:h-22 rounded-xl overflow-hidden bg-neutral-100 border border-stone-200/80 shrink-0 block group/thumb shadow-2xs">
                            <img src="${item.image || ''}" alt="${item.name || ''}" class="w-full h-full object-cover object-top group-hover/thumb:scale-105 transition duration-300" loading="lazy" />
                          </a>

                          <div class="min-w-0 space-y-1">
                            <a href="./product-detail.html?id=${item.id}" class="font-medium text-xs sm:text-sm text-ink hover:text-crimson transition line-clamp-1 block">
                              ${item.name || 'Sản phẩm LifeWear'}
                            </a>
                            <div class="flex flex-wrap items-center gap-2 text-[11px] text-stone">
                              <span class="bg-washi px-2 py-0.5 rounded-md border border-stone-200 font-medium text-ink">
                                Size: ${item.size || 'M'}
                              </span>
                              <span class="inline-flex items-center gap-1 bg-washi px-2 py-0.5 rounded-md border border-stone-200">
                                <span class="w-2 h-2 rounded-full border border-black/20" style="background-color: ${item.color || '#1A1A1A'};"></span>
                                <span class="text-[10px] uppercase font-mono">${item.color || '#1A1A1A'}</span>
                              </span>
                              <span class="text-stone">Số lượng: <strong class="text-ink">x${item.quantity || 1}</strong></span>
                            </div>
                            <div class="text-[11px] text-stone font-mono">
                              Đơn giá: ${formatVND(item.price)}
                            </div>
                          </div>
                        </div>

                        <!-- Subtotal per item -->
                        <div class="text-right shrink-0 pl-2 font-mono">
                          <span class="font-bold text-ink text-sm sm:text-base">
                            ${formatVND((item.price || 0) * (item.quantity || 1))}
                          </span>
                        </div>
                      </div>
                    `).join('')}
                  </div>

                  <!-- Delivery & Payment Info Column (5/12) -->
                  <div class="lg:col-span-5 bg-[#faf9f6] rounded-2xl p-5 border border-stone-200/90 flex flex-col justify-between text-xs space-y-4 shadow-2xs">
                    
                    <div class="space-y-3.5">
                      <!-- Card Header -->
                      <div class="flex items-center justify-between pb-2.5 border-b border-stone-200">
                        <div class="flex items-center gap-2 text-ink font-bold uppercase tracking-wider text-[11px]">
                          <svg class="w-4 h-4 text-stone-600" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 01-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 00-3.213-9.193 2.056 2.056 0 00-1.58-.86H14.25M16.5 18.75h-2.25m0-11.25V4.125C14.25 3.504 13.746 3 13.125 3H4.875C4.254 3 3.75 3.504 3.75 4.125v10.5c0 .621.504 1.125 1.125 1.125h1.5"/>
                          </svg>
                          <span>Thông Tin Giao Hàng</span>
                        </div>
                        <span class="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-stone-200/80 text-stone-700">
                          ${order.shipping?.label ? order.shipping.label.split('(')[0].trim() : 'Tiêu chuẩn'}
                        </span>
                      </div>

                      <!-- Recipient -->
                      <div class="flex items-start gap-2.5">
                        <div class="w-6 h-6 rounded-full bg-white border border-stone-200 flex items-center justify-center text-stone-500 shrink-0 mt-0.5 shadow-2xs">
                          <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z"/></svg>
                        </div>
                        <div class="min-w-0">
                          <div class="text-[10px] uppercase font-semibold tracking-wider text-stone-400">Người nhận</div>
                          <div class="text-xs font-bold text-ink mt-0.5">
                            ${order.customer?.fullName || 'Khách hàng'} 
                            <span class="font-mono text-stone-600 font-normal ml-1">(${order.customer?.phone || ''})</span>
                          </div>
                        </div>
                      </div>

                      <!-- Address -->
                      <div class="flex items-start gap-2.5">
                        <div class="w-6 h-6 rounded-full bg-white border border-stone-200 flex items-center justify-center text-stone-500 shrink-0 mt-0.5 shadow-2xs">
                          <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z"/><path stroke-linecap="round" stroke-linejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z"/></svg>
                        </div>
                        <div class="min-w-0">
                          <div class="text-[10px] uppercase font-semibold tracking-wider text-stone-400">Địa chỉ giao hàng</div>
                          <div class="text-xs text-ink leading-relaxed font-normal mt-0.5">
                            ${order.customer?.fullAddress || 'Chưa có thông tin địa chỉ'}
                          </div>
                        </div>
                      </div>

                      <!-- Delivery Note if any -->
                      ${order.customer?.notes ? `
                        <div class="flex items-start gap-2.5">
                          <div class="w-6 h-6 rounded-full bg-white border border-stone-200 flex items-center justify-center text-stone-500 shrink-0 mt-0.5 shadow-2xs">
                            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.129.166 2.27.293 3.423.379.35.026.67.21.865.501L12 21l2.755-4.133a1.14 1.14 0 01.865-.501 48.172 48.172 0 003.423-.379c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0012 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v4.018z"/></svg>
                          </div>
                          <div class="min-w-0">
                            <div class="text-[10px] uppercase font-semibold tracking-wider text-stone-400">Ghi chú giao hàng</div>
                            <div class="text-xs italic text-stone-700 bg-white px-2.5 py-1.5 rounded-lg border border-stone-200/80 mt-0.5">
                              "${order.customer.notes}"
                            </div>
                          </div>
                        </div>
                      ` : ''}
                    </div>

                    <!-- Payment Method in Footer of Card -->
                    <div class="pt-3 border-t border-stone-200 flex items-center justify-between">
                      <div class="flex items-center gap-2">
                        <div class="w-6 h-6 rounded-full bg-white border border-stone-200 flex items-center justify-center text-stone-500 shrink-0 shadow-2xs">
                          <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15A2.25 2.25 0 002.25 6.75v10.5A2.25 2.25 0 004.5 19.5z"/></svg>
                        </div>
                        <div>
                          <div class="text-[10px] uppercase font-semibold tracking-wider text-stone-400">Thanh toán</div>
                          <div class="text-xs font-semibold text-ink">${order.payment?.label?.split('(')[0] || 'COD'}</div>
                        </div>
                      </div>
                      <span class="text-[10px] font-mono font-semibold px-2.5 py-0.5 rounded-full bg-white border border-stone-200 text-stone-700">
                        ${order.payment?.method === 'vnpay' ? 'VietQR / CK' : order.payment?.method === 'momo' ? 'MoMo' : 'Tiền mặt'}
                      </span>
                    </div>

                  </div>

                </div>

                <!-- Order Card Footer (Financial Breakdown & Reorder Actions) -->
                <div class="px-6 py-4 bg-white border-t border-stone-200/70 flex flex-wrap items-center justify-between gap-4">
                  
                  <!-- Left: Voucher Applied Notice -->
                  <div class="text-xs">
                    ${order.summary?.voucherCode ? `
                      <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 font-medium">
                        <span>🎁</span>
                        <span>Đã áp dụng mã: <strong>${order.summary.voucherCode}</strong> (Tiết kiệm ${formatVND(order.summary.discount)})</span>
                      </div>
                    ` : `
                      <span class="text-stone text-[11px] font-light">Đơn hàng nguyên giá, hỗ trợ đổi trả 30 ngày.</span>
                    `}
                  </div>

                  <!-- Right: Total & Actions -->
                  <div class="flex items-center gap-4">
                    <div class="text-right">
                      <span class="text-[11px] text-stone">Tổng thanh toán:</span>
                      <div class="text-lg font-bold font-mono text-crimson leading-tight">
                        ${formatVND(order.summary?.total)}
                      </div>
                    </div>

                    ${(order.status !== 'completed' && order.status !== 'cancelled') ? `
                      <button type="button" 
                        class="order-mark-completed-btn px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-xl transition shadow-xs flex items-center gap-1.5 cursor-pointer active:scale-95"
                        data-order-id="${order.id}">
                        <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12.75l6 6 9-13.5"/></svg>
                        <span>Đã Nhận Hàng</span>
                      </button>
                    ` : ''}

                    <button type="button" 
                      class="order-review-action-btn px-4 py-2.5 ${order.status === 'completed' ? 'bg-amber-500 hover:bg-amber-600 text-white font-bold' : 'bg-white border border-stone-300 hover:border-ink text-ink font-medium'} text-xs rounded-xl transition shadow-xs flex items-center gap-1.5 cursor-pointer active:scale-95"
                      data-order-id="${order.id}">
                      <span>⭐ Viết Đánh Giá Sản Phẩm</span>
                    </button>

                    <button type="button" 
                      class="order-reorder-action-btn px-5 py-2.5 bg-ink hover:bg-neutral-800 text-white text-xs font-semibold rounded-xl transition shadow-xs flex items-center gap-1.5 cursor-pointer active:scale-95"
                      data-order-id="${order.id}">
                      <svg class="w-3.5 h-3.5 text-stone-300" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99"/>
                      </svg>
                      <span>Mua Lại Đơn Này</span>
                    </button>
                  </div>

                </div>

              </div>
            `).join('')}
          </div>
        `}

      </div>
    `;

    attachEvents(allOrders);
  }

  function attachEvents(allOrders) {
    // 1. Chuyển đổi tab lọc trạng thái
    root.querySelectorAll('.order-tab-btn').forEach(btn => {
      btn.onclick = () => {
        activeFilter = btn.dataset.filter;
        render();
      };
    });

    // 2. Nút Hoàn tất tất cả đơn hàng (Đồng bộ SQLite CSDL)
    const completeAllBtn = root.querySelector('#complete-all-orders-btn');
    if (completeAllBtn) {
      completeAllBtn.onclick = async () => {
        completeAllBtn.disabled = true;
        const originalText = completeAllBtn.innerHTML;
        completeAllBtn.innerHTML = `<span>Đang xử lý...</span>`;
        try {
          await orderService.completeAllOrders();
          showToast({
            title: 'Đã hoàn tất tất cả đơn hàng! 🎉',
            message: 'Tất cả đơn hàng của bạn đã chuyển sang "Đã Giao", bạn có thể bấm đánh giá ngay!',
            type: 'success',
            duration: 3500
          });
          const currentUser = authService.getCurrentUser();
          if (currentUser) {
            userOrdersFromDb = await orderService.syncMyOrders(currentUser);
          }
          activeFilter = 'completed';
          render();
        } catch (err) {
          console.error(err);
          showToast({
            title: 'Lỗi cập nhật',
            message: 'Không thể cập nhật đơn hàng lúc này.',
            type: 'error'
          });
          completeAllBtn.disabled = false;
          completeAllBtn.innerHTML = originalText;
        }
      };
    }

    // 3. Xác nhận đã nhận hàng cho 1 đơn cụ thể (Đồng bộ SQLite CSDL)
    root.querySelectorAll('.order-mark-completed-btn').forEach(btn => {
      btn.onclick = async () => {
        const id = btn.dataset.orderId;
        btn.disabled = true;
        const originalText = btn.innerHTML;
        btn.innerHTML = `<span>Đang cập nhật...</span>`;
        try {
          await orderService.confirmOrderReceived(id);
          showToast({
            title: 'Đã nhận hàng thành công! 🎉',
            message: `Đơn hàng #${id} đã chuyển sang Đã Giao. Mời bạn viết đánh giá sản phẩm!`,
            type: 'success',
            duration: 3500
          });
          const currentUser = authService.getCurrentUser();
          if (currentUser) {
            userOrdersFromDb = await orderService.syncMyOrders(currentUser);
          }
          activeFilter = 'completed';
          render();
        } catch (err) {
          console.error('Lỗi khi xác nhận nhận hàng:', err);
          showToast({
            title: 'Thao tác thất bại ❌',
            message: err.response?.data?.message || err.message || 'Không thể xác nhận nhận hàng lúc này.',
            type: 'error'
          });
          btn.disabled = false;
          btn.innerHTML = originalText;
        }
      };
    });

    // 3.5. Chuyển đổi giỏ hàng sang đơn mua ngay lập tức và dọn sạch giỏ
    const convertBtn = root.querySelector('#btn-quick-convert-order');
    if (convertBtn) {
      convertBtn.onclick = () => {
        try {
          const items = cartService.getItems();
          if (!items || items.length === 0) {
            showToast({ title: 'Giỏ hàng trống', message: 'Không có sản phẩm nào trong giỏ.', type: 'info' });
            return;
          }
            showToast({ title: 'Chuyển đến thanh toán', message: 'Đang chuyển hướng đến trang thanh toán...', type: 'info' });
            window.location.href = './checkout.html';
            return;
        } catch (e) {
          console.error(e);
          showToast({ title: 'Lỗi', message: e.message || 'Không thể tạo đơn hàng', type: 'error' });
        }
      };
    }

    // 4. Tìm kiếm đơn hàng
    const searchInput = root.querySelector('#order-search-input');
    const clearSearchBtn = root.querySelector('#clear-search-btn');

    if (searchInput) {
      searchInput.oninput = (e) => {
        searchQuery = e.target.value;
        render();
        // giữ focus vào ô tìm kiếm sau khi re-render
        const newSearch = root.querySelector('#order-search-input');
        if (newSearch) {
          newSearch.focus();
          newSearch.setSelectionRange(searchQuery.length, searchQuery.length);
        }
      };
    }

    if (clearSearchBtn) {
      clearSearchBtn.onclick = () => {
        searchQuery = '';
        render();
      };
    }

    // 5. Mua lại đơn hàng
    root.querySelectorAll('.order-reorder-action-btn').forEach(btn => {
      btn.onclick = () => {
        const id = btn.dataset.orderId;
        const targetOrder = allOrders.find(o => o.id === id);
        if (targetOrder && targetOrder.items) {
          targetOrder.items.forEach(item => {
            cartService.addItem({
              id: item.id,
              name: item.name,
              price: item.price,
              image: item.image,
              size: item.size,
              color: item.color,
              quantity: item.quantity
            });
          });

          showToast({
            title: 'Đã thêm vào giỏ hàng',
            message: `Tất cả sản phẩm của đơn #${id} đã được thêm vào giỏ hàng.`,
            type: 'success',
            duration: 3000
          });

          cartDrawer.open();
        }
      };
    });

    // 6. Viết đánh giá sản phẩm
    root.querySelectorAll('.order-review-action-btn').forEach(btn => {
      btn.onclick = () => {
        const id = btn.dataset.orderId;
        let targetOrder = allOrders.find(o => o.id === id);
        if (targetOrder && targetOrder.status !== 'completed') {
          targetOrder = orderService.updateOrderStatus(id, 'completed', 'Đã giao thành công') || targetOrder;
        }
        if (targetOrder && targetOrder.items && targetOrder.items.length > 0) {
          const firstItem = targetOrder.items[0];
          reviewModal.open({
            productId: firstItem.id,
            productName: firstItem.name,
            productImage: firstItem.image,
            variant: formatProductVariant(firstItem.color, firstItem.size),
            onSubmitted: () => {
              btn.innerHTML = '<span>✓ Đã Đánh Giá</span>';
              btn.className = 'px-4 py-2.5 bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold rounded-xl flex items-center gap-1.5 pointer-events-none';
              showToast({
                title: 'Đánh giá thành công!',
                message: 'Cảm ơn bạn! Bạn nhận được +50 điểm thưởng H2T Club.',
                type: 'success',
                duration: 4000
              });
            }
          });
        }
      };
    });

    // 7. Nút đăng nhập/đăng ký cho khách vãng lai
    const guestOrdersLoginBtn = root.querySelector('#guest-orders-login-btn');
    if (guestOrdersLoginBtn) {
      guestOrdersLoginBtn.onclick = () => openAuthModal({ mode: 'login' });
    }
  }

  authService.onAuthChange(() => {
    const user = authService.getCurrentUser();
    if (user) {
      orderService.syncMyOrders(user).then(res => {
        userOrdersFromDb = res || [];
        render();
      });
    } else {
      render();
    }
  });

  window.addEventListener('h2t:order-created', () => {
    const user = authService.getCurrentUser();
    if (user) {
      orderService.syncMyOrders(user).then(res => {
        userOrdersFromDb = res || [];
        render();
      });
    } else {
      render();
    }
  });

  window.addEventListener('h2t:order-updated', () => {
    const user = authService.getCurrentUser();
    if (user) {
      orderService.syncMyOrders(user).then(res => {
        userOrdersFromDb = res || [];
        render();
      });
    } else {
      render();
    }
  });

  window.addEventListener('storage', (e) => {
    if (e.key === 'h2t_order_sync_trigger') {
      const user = authService.getCurrentUser();
      if (user) {
        orderService.syncMyOrders(user).then(res => {
          userOrdersFromDb = res || [];
          render();
        });
      } else {
        render();
      }
    }
  });

  render();
}

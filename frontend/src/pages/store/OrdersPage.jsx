import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { orderService } from '../../services/orderService';
import { cartService } from '../../services/cartService';
import { authService } from '../../services/authService';
import { inventoryService } from '../../services/inventoryService';
import { showToast } from '../../utils/toast';
import { formatProductVariant } from '../../utils/productHelpers';
import { formatVND } from '../../utils/formatters';
import usePageMeta from '../../hooks/usePageMeta';
import ReviewModal from '../../components/ReviewModal';

export default function OrdersPage() {
  usePageMeta({
    title: 'Đơn Mua Của Tôi | H2T LifeWear 2026',
    description:
      'Quản lý và tra cứu lịch sử đơn hàng của bạn tại H2T LifeWear. Theo dõi trạng thái vận chuyển, chi tiết kiện hàng và mua lại sản phẩm nhanh chóng.',
    htmlClass: 'scroll-smooth',
    bodyClass:
      'bg-[#FAFAF9] text-ink font-sans antialiased selection:bg-sand/20 selection:text-ink min-h-screen flex flex-col',
  });

  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(authService.getCurrentUser());
  const [userOrdersFromDb, setUserOrdersFromDb] = useState([]);
  const [activeFilter, setActiveFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [cartCount, setCartCount] = useState(cartService.getCount());
  const [reviewState, setReviewState] = useState({
    isOpen: false,
    orderId: null,
    productId: null,
    productName: '',
    productImage: '',
    variant: '',
  });
  const [reviewedOrders, setReviewedOrders] = useState({});

  const syncOrders = async () => {
    const user = authService.getCurrentUser();
    setCurrentUser(user);
    if (user) {
      try {
        const dbOrders = await orderService.syncMyOrders(user);
        setUserOrdersFromDb(dbOrders || []);
      } catch (err) {
        console.error('Lỗi sync đơn hàng:', err);
      }
    }
  };

  useEffect(() => {
    syncOrders();

    const onCartUpdated = () => setCartCount(cartService.getCount());
    const onOrderCreated = () => syncOrders();
    const onOrderUpdated = () => syncOrders();
    const unsubAuth = authService.onAuthChange(() => syncOrders());

    window.addEventListener('h2t:cart-updated', onCartUpdated);
    window.addEventListener('h2t:order-created', onOrderCreated);
    window.addEventListener('h2t:order-updated', onOrderUpdated);

    return () => {
      window.removeEventListener('h2t:cart-updated', onCartUpdated);
      window.removeEventListener('h2t:order-created', onOrderCreated);
      window.removeEventListener('h2t:order-updated', onOrderUpdated);
      if (typeof unsubAuth === 'function') unsubAuth();
    };
  }, []);

  // Determine orders to show
  let isGuestMode = false;
  let allOrders = [];
  if (currentUser) {
    allOrders = userOrdersFromDb;
  } else {
    try {
      const recentIds = JSON.parse(localStorage.getItem('h2t_recent_order_ids') || '[]');
      if (recentIds.length > 0) {
        const all = orderService.getAllOrders();
        allOrders = all.filter((o) => recentIds.includes(o.id));
        if (allOrders.length > 0) {
          isGuestMode = true;
        }
      }
    } catch {}
  }

  // Action: Hoàn tất tất cả đơn hàng
  const handleCompleteAll = async () => {
    try {
      if (Array.isArray(allOrders)) {
        for (const o of allOrders) {
          if (o.status !== 'completed' && o.items && o.items.length > 0) {
            await inventoryService.deductOrderItems(o.items, o.id);
          }
        }
      }
      await orderService.completeAllOrders();
      showToast({
        title: 'Đã hoàn tất tất cả đơn hàng! 🎉',
        message: 'Tất cả đơn hàng của bạn đã chuyển sang "Đã Giao", bạn có thể bấm đánh giá ngay!',
        type: 'success',
        duration: 3500,
      });
      await syncOrders();
      setActiveFilter('completed');
    } catch (err) {
      console.error(err);
      showToast({
        title: 'Lỗi cập nhật',
        message: 'Không thể cập nhật đơn hàng lúc này.',
        type: 'error',
      });
    }
  };

  // Action: Xác nhận đã nhận hàng cho 1 đơn cụ thể
  const handleConfirmReceived = async (id) => {
    try {
      const targetOrder = allOrders.find((o) => o.id === id);
      if (targetOrder && targetOrder.items && targetOrder.items.length > 0) {
        await inventoryService.deductOrderItems(targetOrder.items, id);
      }
      await orderService.confirmOrderReceived(id);
      showToast({
        title: 'Đã nhận hàng thành công! 🎉',
        message: `Đơn hàng #${id} đã chuyển sang Đã Giao. Mời bạn viết đánh giá sản phẩm!`,
        type: 'success',
        duration: 3500,
      });
      await syncOrders();
      setActiveFilter('completed');
    } catch (err) {
      console.error('Lỗi khi xác nhận nhận hàng:', err);
      showToast({
        title: 'Thao tác thất bại ❌',
        message:
          err.response?.data?.message || err.message || 'Không thể xác nhận nhận hàng lúc này.',
        type: 'error',
      });
    }
  };

  // Action: Mua lại đơn hàng
  const handleReorder = (order) => {
    if (order && order.items) {
      order.items.forEach((item) => {
        cartService.addItem({
          id: item.id,
          name: item.name,
          price: item.price,
          image: item.image,
          size: item.size,
          color: item.color,
          quantity: item.quantity,
        });
      });

      showToast({
        title: 'Đã thêm vào giỏ hàng',
        message: `Tất cả sản phẩm của đơn #${order.id} đã được thêm vào giỏ hàng.`,
        type: 'success',
        duration: 3000,
      });

      window.dispatchEvent(new CustomEvent('h2t:open-cart-drawer'));
    }
  };

  // Action: Viết đánh giá sản phẩm
  const handleOpenReview = (order) => {
    if (order && order.items && order.items.length > 0) {
      const firstItem = order.items[0];
      setReviewState({
        isOpen: true,
        orderId: order.id,
        productId: firstItem.id,
        productName: firstItem.name,
        productImage: firstItem.image,
        variant: formatProductVariant(firstItem.color, firstItem.size),
      });
    }
  };

  // Action: Chuyển đổi giỏ hàng sang checkout
  const handleQuickConvert = () => {
    const items = cartService.getItems();
    if (!items || items.length === 0) {
      showToast({
        title: 'Giỏ hàng trống',
        message: 'Không có sản phẩm nào trong giỏ.',
        type: 'info',
      });
      return;
    }
    showToast({
      title: 'Chuyển đến thanh toán',
      message: 'Đang chuyển hướng đến trang thanh toán...',
      type: 'info',
    });
    navigate('/checkout');
  };

  // 1. Chưa đăng nhập & không có đơn hàng vãng lai
  if (!currentUser && !isGuestMode) {
    return (
      <main id="orders-root" className="flex-grow pt-20 sm:pt-24 pb-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 text-center select-none">
          <nav
            className="flex items-center justify-center gap-2 text-xs text-stone mb-10"
            aria-label="Breadcrumb"
          >
            <Link to="/" className="hover:text-ink transition">
              Trang chủ
            </Link>
            <span className="text-stone-300">/</span>
            <span className="text-ink font-medium">Đơn mua của tôi</span>
          </nav>

          <div className="w-20 h-20 rounded-full bg-washi border border-stone-200 flex items-center justify-center text-stone-400 mx-auto mb-5 shadow-xs">
            <svg
              className="w-9 h-9"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.3"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z"
              />
            </svg>
          </div>

          <h1 className="font-editorial text-3xl sm:text-4xl font-light italic text-ink mb-3">
            Vui lòng đăng nhập tài khoản
          </h1>
          <p className="text-xs text-stone max-w-md mx-auto mb-8 font-light leading-relaxed">
            Đăng nhập để theo dõi trạng thái đơn hàng, tra cứu lịch sử mua sắm và tích lũy ưu đãi
            thành viên H2T LifeWear.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              type="button"
              id="orders-login-btn"
              onClick={() =>
                window.dispatchEvent(
                  new CustomEvent('h2t:open-auth-modal', {
                    detail: { mode: 'login' },
                  })
                )
              }
              className="inline-flex items-center justify-center gap-2 px-8 py-3.5 bg-ink hover:bg-neutral-800 text-white text-xs font-semibold rounded-full shadow-sm transition-all duration-200 cursor-pointer"
            >
              <span>Đăng Nhập Ngay</span>
              <span>→</span>
            </button>
            <Link
              to="/catalog"
              className="inline-flex items-center justify-center gap-2 px-8 py-3.5 bg-white hover:bg-stone-50 border border-stone-300 text-ink text-xs font-semibold rounded-full shadow-2xs transition-all duration-200"
            >
              <span>Khám Phá Cửa Hàng</span>
            </Link>
          </div>
        </div>
      </main>
    );
  }

  // 2. Nếu người dùng chưa có đơn hàng nào
  if (allOrders.length === 0) {
    return (
      <main id="orders-root" className="flex-grow pt-20 sm:pt-24 pb-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 text-center select-none">
          <nav
            className="flex items-center justify-center gap-2 text-xs text-stone mb-10"
            aria-label="Breadcrumb"
          >
            <Link to="/" className="hover:text-ink transition">
              Trang chủ
            </Link>
            <span className="text-stone-300">/</span>
            <span className="text-ink font-medium">Đơn mua của tôi</span>
          </nav>

          <div className="w-20 h-20 rounded-full bg-washi border border-stone-200 flex items-center justify-center text-stone-400 mx-auto mb-5 shadow-xs">
            <svg
              className="w-9 h-9"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.3"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25c-.669 0-1.188-.578-1.119-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007zM8.625 10.5a.375.375 0 11-.75 0 .375.375 0 01.75 0zm7.5 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z"
              />
            </svg>
          </div>

          <h1 className="font-editorial text-3xl sm:text-4xl font-light italic text-ink mb-3">
            Danh sách đơn hàng đang trống
          </h1>
          <p className="text-xs text-stone max-w-md mx-auto mb-8 font-light leading-relaxed">
            Bạn chưa có đơn hàng nào tại H2T LifeWear. Hãy khám phá các thiết kế trang phục tối giản
            mới nhất và trải nghiệm mua sắm ngay hôm nay!
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5">
            <Link
              to="/catalog"
              className="inline-flex items-center justify-center gap-2 px-8 py-3.5 bg-ink hover:bg-neutral-800 text-white text-xs font-semibold rounded-full shadow-sm transition-all duration-200 group"
            >
              <span>Khám Phá Bộ Sưu Tập Ngay</span>
              <span className="group-hover:translate-x-1 transition-transform">→</span>
            </Link>
            {cartCount > 0 && (
              <Link
                to="/checkout"
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-white hover:bg-stone-50 border border-stone-300 text-ink text-xs font-semibold rounded-full shadow-2xs transition-all duration-200"
              >
                <span>Thanh toán giỏ hàng ({cartCount}) →</span>
              </Link>
            )}
          </div>

          {cartCount > 0 && (
            <div className="mt-8 pt-6 border-t border-stone-200/60 max-w-md mx-auto flex items-center justify-center gap-2 text-xs text-stone-500 font-light">
              <span>
                🛍️ Bạn đang có{' '}
                <strong className="text-ink font-medium">{cartCount} sản phẩm</strong> trong giỏ
                hàng. Bạn có thể{' '}
                <Link
                  to="/checkout"
                  className="text-ink underline hover:text-neutral-700 font-medium"
                >
                  hoàn tất thanh toán
                </Link>{' '}
                để tạo đơn ngay.
              </span>
            </div>
          )}
        </div>
      </main>
    );
  }

  // 3. Có đơn hàng -> Tính toán tabs
  const pendingOrders = allOrders.filter((o) => {
    const s = (o.status || '').toLowerCase();
    return s === 'pending' || s === 'confirmed';
  });
  const shippingOrders = allOrders.filter((o) => (o.status || '').toLowerCase() === 'shipping');
  const completedOrders = allOrders.filter((o) => (o.status || '').toLowerCase() === 'completed');

  let filteredOrders = allOrders;
  if (activeFilter === 'pending') filteredOrders = pendingOrders;
  else if (activeFilter === 'shipping') filteredOrders = shippingOrders;
  else if (activeFilter === 'completed') filteredOrders = completedOrders;

  if (searchQuery.trim()) {
    const q = searchQuery.toLowerCase().trim();
    filteredOrders = filteredOrders.filter((o) => {
      const matchId = (o.id || '').toLowerCase().includes(q);
      const matchItem = o.items?.some((i) => (i.name || '').toLowerCase().includes(q));
      return matchId || matchItem;
    });
  }

  return (
    <main id="orders-root" className="flex-grow pt-20 sm:pt-24 pb-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {cartCount > 0 && (
          <div className="mb-6 p-4.5 rounded-2xl bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xs">
            <div className="flex items-center gap-3 text-amber-950 text-xs font-medium">
              <span className="w-10 h-10 rounded-xl bg-amber-200/80 flex items-center justify-center text-base shrink-0 shadow-2xs">
                🛍️
              </span>
              <div>
                <span className="text-sm font-bold text-ink">
                  Bạn đang có {cartCount} sản phẩm trong giỏ hàng
                </span>
                <p className="text-[11px] text-stone-600 font-light mt-0.5 leading-relaxed">
                  Các món đồ đã chọn vẫn được lưu trong giỏ. Bạn có thể nhấn{' '}
                  <strong>"Tạo Đơn & Dọn Sạch Giỏ"</strong> để hoàn tất mua ngay và xuất hiện tại
                  danh sách đơn hàng bên dưới.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2.5 shrink-0 w-full sm:w-auto">
              <button
                type="button"
                id="btn-quick-convert-order"
                onClick={handleQuickConvert}
                className="flex-1 sm:flex-none px-4 py-2.5 bg-ink hover:bg-neutral-800 text-white text-xs font-semibold rounded-xl shadow-xs transition cursor-pointer flex items-center justify-center gap-1.5"
              >
                <span>⚡ Tạo Đơn & Dọn Sạch Giỏ Ngay</span>
              </button>
              <Link
                to="/checkout"
                className="flex-1 sm:flex-none px-4 py-2.5 bg-white hover:bg-stone-50 border border-amber-300 text-amber-900 text-xs font-semibold rounded-xl transition text-center"
              >
                Trang thanh toán →
              </Link>
            </div>
          </div>
        )}

        {isGuestMode && (
          <div className="mb-6 p-4.5 rounded-2xl bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200/90 text-emerald-950 text-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3.5 shadow-xs">
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-xl bg-emerald-200/80 flex items-center justify-center text-base shrink-0 shadow-2xs">
                📦
              </span>
              <div>
                <span className="text-sm font-bold text-ink">
                  Đơn hàng vừa đặt thành công của bạn
                </span>
                <p className="text-[11px] text-stone-600 font-light mt-0.5 leading-relaxed">
                  Bạn đang theo dõi đơn hàng với tư cách khách mua hàng nhanh. Hãy đăng nhập hoặc
                  đăng ký tài khoản để lưu trữ vĩnh viễn và tích điểm thành viên LifeWear!
                </p>
              </div>
            </div>
            <button
              type="button"
              id="guest-orders-login-btn"
              onClick={() =>
                window.dispatchEvent(
                  new CustomEvent('h2t:open-auth-modal', {
                    detail: { mode: 'login' },
                  })
                )
              }
              className="px-5 py-2.5 bg-ink hover:bg-neutral-800 text-white text-xs font-semibold rounded-xl shrink-0 transition cursor-pointer"
            >
              Đăng Nhập / Đăng Ký →
            </button>
          </div>
        )}

        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-stone mb-6" aria-label="Breadcrumb">
          <Link to="/" className="hover:text-ink transition">
            Trang chủ
          </Link>
          <span className="text-stone-300">/</span>
          <Link to="/login" className="hover:text-ink transition">
            Tài khoản
          </Link>
          <span className="text-stone-300">/</span>
          <span className="text-ink font-medium">Đơn mua của tôi</span>
        </nav>

        {/* Page Header Section */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 mb-8 border-b border-stone-200/80">
          <div>
            <div className="inline-flex items-center gap-2 mb-2">
              <span className="brand-badge !w-5 !h-5 !text-[9px]">H2T</span>
              <span className="text-[11px] font-mono tracking-widest uppercase text-stone">
                Order History & Tracking
              </span>
            </div>
            <h1 className="font-editorial text-3xl sm:text-4xl text-ink font-light italic">
              Đơn Mua Của Tôi
            </h1>
            <p className="text-xs text-stone mt-1 font-light">
              Xin chào <strong>{currentUser ? currentUser.name : 'Quý Khách'}</strong>, tại đây bạn
              có thể quản lý và theo dõi toàn bộ đơn hàng của mình.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              id="complete-all-orders-btn"
              onClick={handleCompleteAll}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium transition shadow-xs cursor-pointer"
            >
              <svg
                className="w-3.5 h-3.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
              </svg>
              <span>Hoàn Tất Đơn Hàng</span>
            </button>
            <Link
              to="/profile"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-washi hover:bg-stone-200/70 border border-stone-200 text-xs font-medium text-ink transition"
            >
              <svg
                className="w-3.5 h-3.5 text-stone"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z"
                />
              </svg>
              <span>Xem Hồ Sơ Cá Nhân</span>
            </Link>
          </div>
        </div>

        {/* Filter Navigation Tabs & Search Bar */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 mb-8">
          {/* Segmented Filter Tabs */}
          <div className="flex items-center p-1 bg-washi rounded-2xl border border-stone-200/80 overflow-x-auto select-none">
            <button
              type="button"
              onClick={() => setActiveFilter('all')}
              className={`order-tab-btn flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer shrink-0 ${
                activeFilter === 'all' ? 'bg-white text-ink shadow-xs' : 'text-stone hover:text-ink'
              }`}
            >
              <span>Tất Cả</span>
              <span
                className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full ${
                  allOrders.length > 0 ? 'bg-ink text-white' : 'bg-stone-200 text-stone-600'
                }`}
              >
                {allOrders.length}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setActiveFilter('pending')}
              className={`order-tab-btn flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer shrink-0 ${
                activeFilter === 'pending'
                  ? 'bg-white text-ink shadow-xs'
                  : 'text-stone hover:text-ink'
              }`}
            >
              <span>Chờ Xác Nhận</span>
              {pendingOrders.length > 0 && (
                <span className="text-[10px] font-mono font-bold px-1.5 py-0.2 rounded-full bg-amber-100 text-amber-800">
                  {pendingOrders.length}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setActiveFilter('shipping')}
              className={`order-tab-btn flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer shrink-0 ${
                activeFilter === 'shipping'
                  ? 'bg-white text-ink shadow-xs'
                  : 'text-stone hover:text-ink'
              }`}
            >
              <span>Đang Vận Chuyển</span>
              {shippingOrders.length > 0 && (
                <span className="text-[10px] font-mono font-bold px-1.5 py-0.2 rounded-full bg-sky-100 text-sky-800">
                  {shippingOrders.length}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setActiveFilter('completed')}
              className={`order-tab-btn flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer shrink-0 ${
                activeFilter === 'completed'
                  ? 'bg-white text-ink shadow-xs'
                  : 'text-stone hover:text-ink'
              }`}
            >
              <span>Đã Giao</span>
              {completedOrders.length > 0 && (
                <span className="text-[10px] font-mono font-bold px-1.5 py-0.2 rounded-full bg-emerald-100 text-emerald-800">
                  {completedOrders.length}
                </span>
              )}
            </button>
          </div>

          {/* Quick Search Box */}
          <div className="relative w-full md:w-72">
            <input
              type="text"
              id="order-search-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm theo mã đơn hoặc sản phẩm..."
              className="w-full pl-9 pr-4 py-2 text-xs bg-white border border-stone-200 rounded-xl focus:outline-none focus:border-ink transition placeholder:text-stone-400"
            />
            <svg
              className="w-4 h-4 text-stone-400 absolute left-3 top-2.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"
              />
            </svg>
            {searchQuery && (
              <button
                type="button"
                id="clear-search-btn"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-2 text-stone-400 hover:text-ink text-xs p-0.5"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {/* List of Order Cards */}
        <div className="space-y-6">
          {filteredOrders.map((order) => {
            const s = (order.status || '').toLowerCase();
            const isCompleted = s === 'completed';
            const isShipping = s === 'shipping';
            const isConfirmed = s === 'confirmed';
            const isCancelled = s === 'cancelled';
            const badgeClass = isCompleted
              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
              : isShipping
                ? 'bg-sky-50 text-sky-700 border-sky-200'
                : isConfirmed
                  ? 'bg-blue-50 text-blue-700 border-blue-200'
                  : isCancelled
                    ? 'bg-rose-50 text-rose-700 border-rose-200'
                    : 'bg-amber-50 text-amber-800 border-amber-200';

            const dotClass = isCompleted
              ? 'bg-emerald-500'
              : isShipping
                ? 'bg-sky-500'
                : isConfirmed
                  ? 'bg-blue-500'
                  : isCancelled
                    ? 'bg-rose-500'
                    : 'bg-amber-500 animate-pulse';

            const label =
              order.statusLabel ||
              (isCompleted
                ? 'Đã giao thành công'
                : isShipping
                  ? 'Đang giao hàng'
                  : isConfirmed
                    ? 'Đã xác nhận'
                    : isCancelled
                      ? 'Đã hủy'
                      : 'Chờ xác nhận');

            const isReviewed = reviewedOrders[order.id];

            return (
              <div
                key={order.id}
                className="bg-white rounded-3xl border border-stone-200/90 shadow-xs hover:shadow-md transition-all duration-300 overflow-hidden"
              >
                {/* Order Card Top Bar */}
                <div className="px-6 py-4 bg-[#fcfbf9] border-b border-stone-200/70 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-ink text-white flex items-center justify-center font-bold text-xs font-mono">
                      #
                    </div>
                    <div>
                      <div className="font-bold font-mono text-ink text-sm sm:text-base tracking-wide">
                        {order.id}
                      </div>
                      <div className="text-[11px] text-stone">
                        Đặt lúc: {new Date(order.createdAt).toLocaleString('vi-VN')}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${badgeClass}`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${dotClass}`}></span>
                      <span>{label}</span>
                    </span>

                    {!isCompleted && !isCancelled && (
                      <button
                        type="button"
                        onClick={() => handleConfirmReceived(order.id)}
                        className="order-mark-completed-btn px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-medium rounded-full transition shadow-2xs flex items-center gap-1 cursor-pointer"
                      >
                        <span>✓</span>
                        <span>Đã nhận hàng</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Order Card Body (Items & Delivery Info) */}
                <div className="p-6 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
                  {/* Items Column (7/12) */}
                  <div className="lg:col-span-7 divide-y divide-stone-100 flex flex-col justify-center">
                    {(order.items || []).map((item, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between gap-4 py-3.5 first:pt-0 last:pb-0"
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <Link
                            to={`/product-detail?id=${item.id}`}
                            className="w-16 h-20 sm:w-18 sm:h-22 rounded-xl overflow-hidden bg-neutral-100 border border-stone-200/80 shrink-0 block group/thumb shadow-2xs"
                          >
                            <img
                              src={item.image || ''}
                              alt={item.name || ''}
                              className="w-full h-full object-cover object-top group-hover/thumb:scale-105 transition duration-300"
                              loading="lazy"
                            />
                          </Link>

                          <div className="min-w-0 space-y-1">
                            <Link
                              to={`/product-detail?id=${item.id}`}
                              className="font-medium text-xs sm:text-sm text-ink hover:text-crimson transition line-clamp-1 block"
                            >
                              {item.name || 'Sản phẩm LifeWear'}
                            </Link>
                            <div className="flex flex-wrap items-center gap-2 text-[11px] text-stone">
                              <span className="bg-washi px-2 py-0.5 rounded-md border border-stone-200 font-medium text-ink">
                                Size: {item.size || 'M'}
                              </span>
                              <span className="inline-flex items-center gap-1 bg-washi px-2 py-0.5 rounded-md border border-stone-200">
                                <span
                                  className="w-2 h-2 rounded-full border border-black/20"
                                  style={{
                                    backgroundColor: item.color || '#1A1A1A',
                                  }}
                                ></span>
                                <span className="text-[10px] uppercase font-mono">
                                  {item.color || '#1A1A1A'}
                                </span>
                              </span>
                            </div>
                            <div className="text-xs text-stone font-mono">
                              {item.quantity || 1} × {formatVND(item.price)}
                            </div>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <span className="font-bold text-ink text-sm font-mono block">
                            {formatVND((item.price || 0) * (item.quantity || 1))}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Delivery Info Column (5/12) */}
                  <div className="lg:col-span-5 bg-[#faf9f6] rounded-2xl p-5 border border-stone-200/90 flex flex-col justify-between text-xs space-y-4 shadow-2xs">
                    <div className="space-y-3.5">
                      <div className="flex items-center justify-between pb-2.5 border-b border-stone-200">
                        <div className="flex items-center gap-2 text-ink font-bold uppercase tracking-wider text-[11px]">
                          <svg
                            className="w-4 h-4 text-stone-600"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 01-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 00-3.213-9.193 2.056 2.056 0 00-1.58-.86H14.25M16.5 18.75h-2.25m0-11.25V4.125C14.25 3.504 13.746 3 13.125 3H4.875C4.254 3 3.75 3.504 3.75 4.125v10.5c0 .621.504 1.125 1.125 1.125h1.5"
                            />
                          </svg>
                          <span>Thông Tin Giao Hàng</span>
                        </div>
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-stone-200/80 text-stone-700">
                          {order.shipping?.label
                            ? order.shipping.label.split('(')[0].trim()
                            : 'Tiêu chuẩn'}
                        </span>
                      </div>

                      <div className="flex items-start gap-2.5">
                        <div className="w-6 h-6 rounded-full bg-white border border-stone-200 flex items-center justify-center text-stone-500 shrink-0 mt-0.5 shadow-2xs">
                          <svg
                            className="w-3.5 h-3.5"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z"
                            />
                          </svg>
                        </div>
                        <div className="min-w-0">
                          <div className="text-[10px] uppercase font-semibold tracking-wider text-stone-400">
                            Người nhận
                          </div>
                          <div className="text-xs font-bold text-ink mt-0.5">
                            {order.customer?.fullName || 'Khách hàng'}{' '}
                            <span className="font-mono text-stone-600 font-normal ml-1">
                              ({order.customer?.phone || ''})
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-start gap-2.5">
                        <div className="w-6 h-6 rounded-full bg-white border border-stone-200 flex items-center justify-center text-stone-500 shrink-0 mt-0.5 shadow-2xs">
                          <svg
                            className="w-3.5 h-3.5"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z"
                            />
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z"
                            />
                          </svg>
                        </div>
                        <div className="min-w-0">
                          <div className="text-[10px] uppercase font-semibold tracking-wider text-stone-400">
                            Địa chỉ giao hàng
                          </div>
                          <div className="text-xs text-ink leading-relaxed font-normal mt-0.5">
                            {order.customer?.fullAddress || 'Chưa có thông tin địa chỉ'}
                          </div>
                        </div>
                      </div>

                      {order.customer?.notes && (
                        <div className="flex items-start gap-2.5">
                          <div className="w-6 h-6 rounded-full bg-white border border-stone-200 flex items-center justify-center text-stone-500 shrink-0 mt-0.5 shadow-2xs">
                            <svg
                              className="w-3.5 h-3.5"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.8"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.129.166 2.27.293 3.423.379.35.026.67.21.865.501L12 21l2.755-4.133a1.14 1.14 0 01.865-.501 48.172 48.172 0 003.423-.379c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0012 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v4.018z"
                              />
                            </svg>
                          </div>
                          <div className="min-w-0">
                            <div className="text-[10px] uppercase font-semibold tracking-wider text-stone-400">
                              Ghi chú giao hàng
                            </div>
                            <div className="text-xs italic text-stone-700 bg-white px-2.5 py-1.5 rounded-lg border border-stone-200/80 mt-0.5">
                              "{order.customer.notes}"
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="pt-3 border-t border-stone-200 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-white border border-stone-200 flex items-center justify-center text-stone-500 shrink-0 shadow-2xs">
                          <svg
                            className="w-3.5 h-3.5"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15A2.25 2.25 0 002.25 6.75v10.5A2.25 2.25 0 004.5 19.5z"
                            />
                          </svg>
                        </div>
                        <div>
                          <div className="text-[10px] uppercase font-semibold tracking-wider text-stone-400">
                            Thanh toán
                          </div>
                          <div className="text-xs font-semibold text-ink">
                            {order.payment?.label?.split('(')[0] || 'COD'}
                          </div>
                        </div>
                      </div>
                      <span className="text-[10px] font-mono font-semibold px-2.5 py-0.5 rounded-full bg-white border border-stone-200 text-stone-700">
                        {order.payment?.method === 'vnpay'
                          ? 'VietQR / CK'
                          : order.payment?.method === 'momo'
                            ? 'MoMo'
                            : 'Tiền mặt'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Order Card Footer */}
                <div className="px-6 py-4 bg-white border-t border-stone-200/70 flex flex-wrap items-center justify-between gap-4">
                  <div className="text-xs">
                    {order.summary?.voucherCode ? (
                      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 font-medium">
                        <span>🎁</span>
                        <span>
                          Đã áp dụng mã: <strong>{order.summary.voucherCode}</strong> (Tiết kiệm{' '}
                          {formatVND(order.summary.discount)})
                        </span>
                      </div>
                    ) : (
                      <span className="text-stone text-[11px] font-light">
                        Đơn hàng nguyên giá, hỗ trợ đổi trả 30 ngày.
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <span className="text-[11px] text-stone">Tổng thanh toán:</span>
                      <div className="text-lg font-bold font-mono text-crimson leading-tight">
                        {formatVND(order.summary?.total)}
                      </div>
                    </div>

                    {!isCompleted && !isCancelled && (
                      <button
                        type="button"
                        onClick={() => handleConfirmReceived(order.id)}
                        className="order-mark-completed-btn px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-xl transition shadow-xs flex items-center gap-1.5 cursor-pointer active:scale-95"
                      >
                        <svg
                          className="w-3.5 h-3.5"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M4.5 12.75l6 6 9-13.5"
                          />
                        </svg>
                        <span>Đã Nhận Hàng</span>
                      </button>
                    )}

                    <button
                      type="button"
                      disabled={isReviewed}
                      onClick={() => handleOpenReview(order)}
                      className={`order-review-action-btn px-4 py-2.5 ${
                        isReviewed
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold rounded-xl flex items-center gap-1.5 pointer-events-none'
                          : isCompleted
                            ? 'bg-amber-500 hover:bg-amber-600 text-white font-bold'
                            : 'bg-white border border-stone-300 hover:border-ink text-ink font-medium'
                      } text-xs rounded-xl transition shadow-xs flex items-center gap-1.5 cursor-pointer active:scale-95`}
                    >
                      <span>{isReviewed ? '✓ Đã Đánh Giá' : '★ Viết Đánh Giá Sản Phẩm'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleReorder(order)}
                      className="order-reorder-action-btn px-5 py-2.5 bg-ink hover:bg-neutral-800 text-white text-xs font-semibold rounded-xl transition shadow-xs flex items-center gap-1.5 cursor-pointer active:scale-95"
                    >
                      <svg
                        className="w-3.5 h-3.5 text-stone-300"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99"
                        />
                      </svg>
                      <span>Mua Lại Đơn Này</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Review Modal */}
      {reviewState.isOpen && (
        <ReviewModal
          isOpen={reviewState.isOpen}
          productId={reviewState.productId}
          productName={reviewState.productName}
          productImage={reviewState.productImage}
          variant={reviewState.variant}
          onClose={() => setReviewState((prev) => ({ ...prev, isOpen: false }))}
          onSubmitted={() => {
            if (reviewState.orderId) {
              setReviewedOrders((prev) => ({
                ...prev,
                [reviewState.orderId]: true,
              }));
            }
            setReviewState((prev) => ({ ...prev, isOpen: false }));
            showToast({
              title: 'Đánh giá thành công!',
              message: 'Cảm ơn bạn! Bạn nhận được +50 điểm thưởng H2T Club.',
              type: 'success',
              duration: 4000,
            });
          }}
        />
      )}
    </main>
  );
}

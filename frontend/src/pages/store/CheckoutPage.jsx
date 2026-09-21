import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { cartService } from '../../services/cartService.js';
import { authService } from '../../services/authService.js';
import { orderService } from '../../services/orderService.js';
import { apiClient } from '../../services/apiClient.js';
import { inventoryService } from '../../services/inventoryService.js';
import { showToast } from '../../utils/toast.js';
import { usePageMeta } from '../../hooks/usePageMeta.js';

export default function CheckoutPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const isBuyNowMode = searchParams.get('mode') === 'buy_now';

  const [shippingMethod, setShippingMethod] = useState('standard');
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderSuccessData, setOrderSuccessData] = useState(null);
  const [userVouchers, setUserVouchers] = useState([]);
  const [cartItems, setCartItems] = useState(() =>
    isBuyNowMode ? [cartService.getBuyNowItem()].filter(Boolean) : cartService.getItems()
  );
  const [appliedVoucher, setAppliedVoucher] = useState(() => cartService.getAppliedVoucher());
  const [voucherInput, setVoucherInput] = useState('');

  const currentUser = authService.getCurrentUser();

  // Form state
  const [formData, setFormData] = useState(() => ({
    name: currentUser?.name || '',
    phone: currentUser?.phone || '',
    email: currentUser?.email || '',
    province: currentUser?.province || '',
    district: currentUser?.district || '',
    ward: currentUser?.ward || '',
    address: currentUser?.address || '',
    notes: '',
  }));

  usePageMeta({
    title: 'Thanh Toán Đơn Hàng | H2T LifeWear 2026',
    description:
      'Thanh toán đơn hàng thời trang H2T LifeWear. Miễn phí giao hàng toàn quốc từ 499.000₫, hỗ trợ thanh toán COD, chuyển khoản QR VietQR hoặc ví MoMo.',
    htmlClass: 'scroll-smooth',
    bodyClass:
      'bg-[#FAFAF9] text-ink font-sans antialiased selection:bg-sand/20 selection:text-ink min-h-screen flex flex-col',
  });

  const loadUserVouchers = async () => {
    const user = authService.getCurrentUser();
    if (!user) {
      setUserVouchers([]);
      return;
    }

    try {
      const res = await apiClient.get('/vouchers/my');
      const list = Array.isArray(res.data) ? res.data : res.data?.data || [];
      if (Array.isArray(list)) {
        const formatted = list.map((v) => ({
          code: v.code,
          discount: v.discountPercent || v.discountAmount,
          discountPercent: v.discountPercent,
          discountAmount: v.discountAmount,
          discountLabel: v.discountPercent
            ? `GIẢM ${v.discountPercent}%`
            : `-${Number(v.discountAmount || 0).toLocaleString('vi-VN')}₫`,
          title: v.title,
          description: v.description,
          minOrder: v.minOrderValue
            ? `Đơn hàng từ ${Number(v.minOrderValue).toLocaleString('vi-VN')}₫`
            : 'Áp dụng mọi giá trị đơn',
          minOrderValue: v.minOrderValue || 0,
          expiry: v.expiry || '31/12/2026',
          isUsed: !!v.isUsed,
          tag: v.discountPercent ? 'Giảm %' : 'Giảm tiền',
        }));
        setUserVouchers(formatted);

        const applied = cartService.getAppliedVoucher();
        if (applied && formatted.length > 0) {
          const found = formatted.find(
            (v) => v.code.toUpperCase() === (applied.code || '').toUpperCase()
          );
          if (found && found.isUsed) {
            cartService.removeVoucher();
            setAppliedVoucher(null);
          }
        }
      }
    } catch {
      setUserVouchers([]);
    }
  };

  useEffect(() => {
    loadUserVouchers();

    const handleCartUpdated = () => {
      if (!isBuyNowMode) {
        setCartItems([...cartService.getItems()]);
      }
      setAppliedVoucher(cartService.getAppliedVoucher());
    };

    window.addEventListener('h2t:cart-updated', handleCartUpdated);
    const unbindAuth = authService.onAuthChange((user) => {
      if (user) {
        loadUserVouchers();
      } else {
        setUserVouchers([]);
      }
    });

    return () => {
      window.removeEventListener('h2t:cart-updated', handleCartUpdated);
      if (typeof unbindAuth === 'function') unbindAuth();
    };
  }, [isBuyNowMode]);

  const items = isBuyNowMode ? [cartService.getBuyNowItem()].filter(Boolean) : cartItems;
  const count = items.reduce((acc, i) => acc + (Number(i.quantity) || 1), 0);
  const subtotal = cartService.getSubtotal(items);
  const discount = cartService.getDiscountAmount(subtotal, shippingMethod);
  const shippingFee = cartService.getShippingFee(subtotal, shippingMethod);
  const grandTotal = Math.max(0, subtotal - discount + shippingFee);

  const hasSavedAddress = Boolean(
    currentUser &&
    (currentUser.address?.trim() || currentUser.province?.trim() || currentUser.district?.trim())
  );

  const handleUseSavedAddress = async () => {
    let user = authService.getCurrentUser();
    if (authService.fetchCurrentUser) {
      try {
        const fresh = await authService.fetchCurrentUser();
        if (fresh) user = fresh;
      } catch {}
    }
    if (!user) return;

    setFormData((prev) => ({
      ...prev,
      name: user.name || prev.name,
      phone: user.phone || prev.phone,
      email: user.email || prev.email,
      province: user.province || prev.province,
      district: user.district || prev.district,
      ward: user.ward || prev.ward,
      address: user.address || prev.address,
    }));

    showToast({
      title: 'Đã điền địa chỉ',
      message: 'Đã điền thông tin địa chỉ từ hồ sơ của bạn! ✅',
      type: 'success',
    });
  };

  const handleRemoveItem = async (item) => {
    if (isBuyNowMode) {
      cartService.clearBuyNowItem();
      setCartItems([]);
      showToast({
        title: 'Đã hủy món hàng',
        message: 'Bạn đã hủy sản phẩm mua ngay',
        type: 'info',
      });
    } else {
      await cartService.removeItem(item.id, item.size, item.color);
      setCartItems([...cartService.getItems()]);
      showToast({
        title: 'Đã bỏ sản phẩm',
        message: 'Món đồ đã được bỏ khỏi thanh toán',
        type: 'info',
      });
    }
  };

  const handleClearAll = async () => {
    await cartService.clearCart();
    setCartItems([]);
    showToast({
      title: 'Đã dọn sạch giỏ',
      message: 'Tất cả sản phẩm đã được xóa khỏi giỏ hàng',
      type: 'info',
    });
  };

  const handleApplyVoucher = async (codeToApply) => {
    const code = (codeToApply || voucherInput || '').trim();
    if (!code) {
      showToast({
        title: 'Chưa nhập mã',
        message: 'Vui lòng nhập hoặc dán mã ưu đãi trước khi bấm Áp dụng!',
        type: 'warning',
      });
      return;
    }

    const res = await cartService.applyVoucher(code, subtotal);
    showToast({
      title: res.success ? 'Áp dụng mã thành công' : 'Không thể áp dụng',
      message: res.message,
      type: res.success ? 'success' : 'info',
    });
    setAppliedVoucher(cartService.getAppliedVoucher());
  };

  const handleRemoveVoucher = () => {
    cartService.removeVoucher();
    setAppliedVoucher(null);
    showToast({
      title: 'Đã gỡ mã giảm giá',
      message: 'Mã khuyến mãi đã được bỏ khỏi đơn hàng',
      type: 'info',
    });
  };

  const handlePasteVoucher = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.readText) {
        const text = await navigator.clipboard.readText();
        if (text && text.trim()) {
          const upper = text.trim().toUpperCase();
          setVoucherInput(upper);
          showToast({
            title: 'Đã dán mã ưu đãi',
            message: `Đã dán "${upper}" từ bộ nhớ tạm. Bấm Áp dụng ngay!`,
            type: 'info',
          });
        }
      }
    } catch {}
  };

  const handleOrderSubmit = () => {
    if (isSubmitting) return;

    const validItems =
      items && items.length > 0
        ? items
        : isBuyNowMode
          ? [cartService.getBuyNowItem()].filter(Boolean)
          : cartService.getItems();

    if (!validItems || validItems.length === 0) {
      showToast({
        title: 'Không có sản phẩm nào',
        message: 'Vui lòng chọn sản phẩm vào giỏ hoặc bấm Mua ngay trước khi thanh toán',
        type: 'info',
      });
      return;
    }

    if (!formData.name?.trim()) {
      showToast({
        title: 'Vui lòng nhập họ và tên',
        message: 'Họ và tên người nhận là thông tin bắt buộc để lập đơn hàng',
        type: 'error',
      });
      document.getElementById('cust-name')?.focus();
      return;
    }

    if (!formData.phone?.trim() || formData.phone.replace(/\D/g, '').length < 9) {
      showToast({
        title: 'Số điện thoại chưa hợp lệ',
        message: 'Vui lòng nhập số điện thoại nhận hàng chính xác (tối thiểu 9 số)',
        type: 'error',
      });
      document.getElementById('cust-phone')?.focus();
      return;
    }

    if (!formData.province) {
      showToast({
        title: 'Vui lòng chọn Tỉnh / Thành phố',
        message: 'Tỉnh / Thành phố là thông tin bắt buộc để tính phí và lập đơn hàng',
        type: 'error',
      });
      document.getElementById('cust-province')?.focus();
      return;
    }

    if (!formData.district?.trim()) {
      showToast({
        title: 'Vui lòng nhập Quận / Huyện',
        message: 'Quận / Huyện là thông tin bắt buộc để shipper giao hàng',
        type: 'error',
      });
      document.getElementById('cust-district')?.focus();
      return;
    }

    if (!formData.address?.trim()) {
      showToast({
        title: 'Vui lòng nhập địa chỉ giao hàng',
        message: 'Địa chỉ cụ thể (số nhà, tên đường, ngõ) là bắt buộc để shipper giao đồ',
        type: 'error',
      });
      document.getElementById('cust-address')?.focus();
      return;
    }

    if (currentUser) {
      try {
        authService.updateProfile({
          name: formData.name,
          phone: formData.phone,
          address: formData.address,
          district: formData.district,
          ward: formData.ward,
          province: formData.province,
        });
      } catch {}
    }

    setIsSubmitting(true);

    setTimeout(async () => {
      try {
        const order = await orderService.createOrder({
          customer: {
            fullName: formData.name,
            phone: formData.phone,
            email: formData.email || currentUser?.email || '',
            province: formData.province,
            district: formData.district,
            ward: formData.ward,
            address: formData.address,
            notes: formData.notes || '',
            userId: currentUser?.id || null,
          },
          shippingMethod: shippingMethod,
          paymentMethod: paymentMethod,
          note: formData.notes || '',
          customItems: validItems,
          isBuyNow: isBuyNowMode && Boolean(cartService.getBuyNowItem()),
        });

        try {
          inventoryService.deductOrderItems(validItems, order.id);
        } catch (invErr) {
          console.warn('Lỗi trừ kho đơn hàng:', invErr);
        }

        try {
          const recentOrders = JSON.parse(localStorage.getItem('h2t_recent_order_ids') || '[]');
          if (!recentOrders.includes(order.id)) {
            recentOrders.unshift(order.id);
            localStorage.setItem('h2t_recent_order_ids', JSON.stringify(recentOrders.slice(0, 30)));
          }
          sessionStorage.setItem('h2t_last_order', JSON.stringify(order));
        } catch {}

        setIsSubmitting(false);
        setOrderSuccessData(order);
        window.scrollTo({ top: 0, behavior: 'smooth' });

        showToast({
          title: 'Đặt hàng thành công!',
          message: `Mã đơn hàng: #${order.id}. Toàn bộ giỏ hàng đã được xử lý và làm sạch!`,
          type: 'success',
          duration: 4500,
        });
      } catch (err) {
        setIsSubmitting(false);
        showToast({
          title: 'Không thể tạo đơn hàng',
          message: err.message || 'Vui lòng kiểm tra lại thông tin đơn hàng',
          type: 'info',
        });
      }
    }, 450);
  };

  // If no items
  if (items.length === 0 && !orderSuccessData) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <div className="w-20 h-20 rounded-full bg-washi border border-stone-200/80 flex items-center justify-center text-stone-400 mx-auto mb-5">
          <svg
            className="w-10 h-10"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25c-.67 0-1.19-.578-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007z"
            />
          </svg>
        </div>
        <h2 className="font-editorial text-3xl font-light italic text-ink mb-2">
          Chưa có sản phẩm để thanh toán
        </h2>
        <p className="text-xs text-stone max-w-md mx-auto mb-8 font-light leading-relaxed">
          Bạn chưa chọn món đồ nào để thanh toán. Hãy ghé thăm danh mục sản phẩm LifeWear để lựa
          chọn những trang phục yêu thích.
        </p>
        <Link
          to="/catalog"
          className="inline-flex items-center gap-2 px-8 py-3.5 bg-ink text-white text-xs font-semibold rounded-full hover:bg-neutral-800 transition shadow-sm"
        >
          <span>Khám Phá Danh Mục Sản Phẩm</span>
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"
            />
          </svg>
        </Link>
      </div>
    );
  }

  // If order success
  if (orderSuccessData) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div className="bg-white rounded-3xl border border-stone-200/90 shadow-xl p-6 sm:p-10 text-center relative overflow-hidden">
          <div className="absolute top-0 inset-x-0 h-2 bg-gradient-to-r from-sand via-ink to-crimson"></div>

          <div className="w-20 h-20 rounded-full bg-emerald-50 border-2 border-emerald-500/30 text-emerald-600 flex items-center justify-center mx-auto mb-6 shadow-sm">
            <svg
              className="w-10 h-10"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
            </svg>
          </div>

          <div className="inline-flex items-center gap-2 mb-2">
            <span className="brand-badge !w-5 !h-5 !text-[9px]">H2T</span>
            <span className="text-[11px] font-mono tracking-widest uppercase text-stone">
              Order Confirmation
            </span>
          </div>

          <h1 className="font-editorial text-3xl sm:text-4xl font-light italic text-ink mb-2">
            Đặt Hàng Thành Công!
          </h1>
          <p className="text-xs text-stone max-w-lg mx-auto mb-6 leading-relaxed font-light">
            Cảm ơn bạn đã lựa chọn <strong>H2T LifeWear 2026</strong>. Chúng tôi đã nhận được đơn
            hàng của bạn và đang chuẩn bị đóng gói cẩn thận.
          </p>

          <div className="bg-washi/70 rounded-2xl border border-stone-200/80 p-5 sm:p-6 mb-8 text-left space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-stone-200/70">
              <div>
                <div className="text-[11px] text-stone">MÃ ĐƠN HÀNG:</div>
                <div className="text-lg font-bold font-mono text-ink tracking-wide">
                  #{orderSuccessData.id}
                </div>
              </div>
              <div className="text-right">
                <div className="text-[11px] text-stone">TỔNG THANH TOÁN:</div>
                <div className="text-lg font-bold font-mono text-crimson">
                  {cartService.formatPrice(orderSuccessData.summary.total)}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-stone">
              <div>
                <span className="font-medium text-ink">Người nhận:</span>{' '}
                {orderSuccessData.customer.fullName} ({orderSuccessData.customer.phone})
              </div>
              <div>
                <span className="font-medium text-ink">Thanh toán:</span>{' '}
                {orderSuccessData.payment.label}
              </div>
              <div className="sm:col-span-2">
                <span className="font-medium text-ink">Địa chỉ giao:</span>{' '}
                {orderSuccessData.customer.fullAddress}
              </div>
              <div className="sm:col-span-2">
                <span className="font-medium text-ink">Vận chuyển:</span>{' '}
                {orderSuccessData.shipping.label} (Dự kiến:{' '}
                {orderSuccessData.shipping.estimatedDays})
              </div>
            </div>

            <div className="pt-3 border-t border-stone-200/70">
              <div className="text-[11px] text-stone mb-2">
                SẢN PHẨM ĐÃ ĐẶT ({orderSuccessData.items.length} món):
              </div>
              <div className="space-y-2">
                {orderSuccessData.items.map((i, idx) => (
                  <div key={idx} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <img
                        src={i.image}
                        className="w-8 h-10 object-cover rounded bg-neutral-100 border border-stone-200"
                        alt={i.name}
                      />
                      <span className="font-medium text-ink">
                        {i.name} (Size {i.size})
                      </span>
                      <span className="text-stone">x{i.quantity}</span>
                    </div>
                    <span className="font-mono text-ink font-semibold">
                      {cartService.formatPrice(i.price * i.quantity)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {orderSuccessData.summary.voucherCode && (
              <div className="text-xs text-emerald-700 bg-emerald-50/80 p-2.5 rounded-xl border border-emerald-200/60 flex items-center gap-2">
                <span>🎁</span>
                <span>
                  Đã áp dụng mã ưu đãi: <strong>{orderSuccessData.summary.voucherCode}</strong> (
                  {orderSuccessData.summary.voucherTitle})
                </span>
              </div>
            )}
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5">
            <Link
              to="/orders"
              className="w-full sm:w-auto px-8 py-3.5 bg-ink hover:bg-neutral-900 text-white text-xs font-semibold rounded-full transition shadow-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>📦 Xem Đơn Mua Của Tôi</span>
              <span>&rarr;</span>
            </Link>
            <Link
              to="/"
              className="w-full sm:w-auto px-8 py-3.5 bg-white hover:bg-neutral-50 text-ink border border-stone-300 text-xs font-semibold rounded-full transition text-center"
            >
              Tiếp Tục Mua Sắm
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const standardProvinces = [
    'Hà Nội',
    'Hồ Chí Minh',
    'Đà Nẵng',
    'Hải Phòng',
    'Cần Thơ',
    'Bình Dương',
    'Đồng Nai',
    'Quảng Ninh',
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Breadcrumb Navigation */}
      <nav className="flex items-center gap-2 text-xs text-stone mb-8" aria-label="Breadcrumb">
        <Link to="/" className="hover:text-ink transition">
          Trang chủ
        </Link>
        <span className="text-stone-300">/</span>
        <Link to="/catalog" className="hover:text-ink transition">
          Cửa hàng
        </Link>
        <span className="text-stone-300">/</span>
        <span className="text-ink font-medium">Thanh toán đơn hàng</span>
      </nav>

      {/* Page Header */}
      <div className="mb-8">
        <div className="inline-flex items-center gap-2 mb-2">
          <span className="w-2 h-2 rounded-full bg-crimson"></span>
          <span className="text-[11px] font-mono uppercase tracking-widest text-stone">
            Secure Checkout Flow
          </span>
        </div>
        <h1 className="font-editorial text-3xl sm:text-4xl text-ink font-light italic">
          Thanh Toán Đơn Hàng
        </h1>
        <p className="text-xs text-stone mt-1 font-light">
          Vui lòng kiểm tra thông tin nhận hàng và chọn phương thức thanh toán phù hợp.
        </p>
      </div>

      {/* 2-Column Checkout Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* LEFT COLUMN: Input Forms (7/12) */}
        <div className="lg:col-span-7 space-y-8">
          {/* 1. Customer Shipping Info */}
          <section className="bg-white rounded-3xl border border-stone-200/80 p-6 sm:p-8 shadow-xs">
            <div className="flex items-center justify-between pb-4 mb-6 border-b border-stone-100">
              <div className="flex items-center gap-3">
                <span className="w-7 h-7 rounded-full bg-ink text-white flex items-center justify-center text-xs font-bold font-mono">
                  1
                </span>
                <h2 className="text-base font-semibold text-ink">Thông Tin Người Nhận</h2>
              </div>
              {currentUser ? (
                <span className="inline-flex items-center gap-1 text-[11px] text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200 font-medium">
                  <svg
                    className="w-3.5 h-3.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                  </svg>
                  <span>Đã đăng nhập ({currentUser.name})</span>
                </span>
              ) : (
                <Link
                  to="/login?redirect=checkout.html"
                  className="text-xs text-crimson hover:underline font-medium"
                >
                  Đăng nhập để tích điểm
                </Link>
              )}
            </div>

            {hasSavedAddress && (
              <div className="mb-5 p-3.5 sm:p-4 bg-washi/70 rounded-2xl border border-stone-200/90 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-2.5 min-w-0">
                  <div className="w-7 h-7 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0 border border-emerald-200/80">
                    <svg
                      className="w-4 h-4"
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
                  <div className="text-xs min-w-0">
                    <div className="font-semibold text-ink">Địa chỉ đã lưu trong hồ sơ:</div>
                    <div
                      className="text-stone-500 text-[11px] mt-0.5 truncate"
                      title={[
                        currentUser.address,
                        currentUser.ward,
                        currentUser.district,
                        currentUser.province,
                      ]
                        .filter(Boolean)
                        .join(', ')}
                    >
                      {[
                        currentUser.address,
                        currentUser.ward,
                        currentUser.district,
                        currentUser.province,
                      ]
                        .filter(Boolean)
                        .join(', ')}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  id="btn-use-saved-address"
                  onClick={handleUseSavedAddress}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-ink text-white hover:bg-neutral-800 text-xs font-semibold transition cursor-pointer shadow-2xs shrink-0 active:scale-95"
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
                  <span>Dùng địa chỉ đã lưu trong hồ sơ</span>
                </button>
              </div>
            )}

            <form
              id="checkout-form"
              className="space-y-4 select-none"
              onSubmit={(e) => {
                e.preventDefault();
                handleOrderSubmit();
              }}
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-ink mb-1.5">
                    Họ và tên <span className="text-crimson">*</span>
                  </label>
                  <input
                    type="text"
                    id="cust-name"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Nguyễn Văn A"
                    className="w-full px-4 py-2.5 text-xs bg-washi/50 border border-stone-200 rounded-xl focus:bg-white focus:outline-none focus:border-ink transition"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-ink mb-1.5">
                    Số điện thoại nhận hàng <span className="text-crimson">*</span>
                  </label>
                  <input
                    type="tel"
                    id="cust-phone"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="0912 345 678"
                    className="w-full px-4 py-2.5 text-xs bg-washi/50 border border-stone-200 rounded-xl focus:bg-white focus:outline-none focus:border-ink transition font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-ink mb-1.5">
                  Địa chỉ Email (Nhận thông báo đơn hàng)
                </label>
                <input
                  type="email"
                  id="cust-email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="example@email.com"
                  className="w-full px-4 py-2.5 text-xs bg-washi/50 border border-stone-200 rounded-xl focus:bg-white focus:outline-none focus:border-ink transition"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                <div>
                  <label className="block text-xs font-medium text-ink mb-1.5">
                    Tỉnh / Thành phố <span className="text-crimson">*</span>
                  </label>
                  <select
                    id="cust-province"
                    required
                    value={formData.province}
                    onChange={(e) => setFormData({ ...formData, province: e.target.value })}
                    className="w-full px-3 py-2.5 text-xs bg-washi/50 border border-stone-200 rounded-xl focus:bg-white focus:outline-none focus:border-ink transition cursor-pointer"
                  >
                    <option value="">Chọn Tỉnh / TP</option>
                    {standardProvinces.map((p) => (
                      <option key={p} value={p}>
                        {p === 'Hồ Chí Minh' ? 'TP. Hồ Chí Minh' : p}
                      </option>
                    ))}
                    {formData.province &&
                      !standardProvinces.includes(formData.province) &&
                      formData.province !== 'Khác' && (
                        <option value={formData.province}>{formData.province}</option>
                      )}
                    <option value="Khác">Tỉnh / Thành khác</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-ink mb-1.5">
                    Quận / Huyện <span className="text-crimson">*</span>
                  </label>
                  <input
                    type="text"
                    id="cust-district"
                    required
                    value={formData.district}
                    onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                    placeholder="Ví dụ: Cầu Giấy, Ba Đình, Hạ Long..."
                    className="w-full px-4 py-2.5 text-xs bg-washi/50 border border-stone-200 rounded-xl focus:bg-white focus:outline-none focus:border-ink transition"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-ink mb-1.5">Phường / Xã</label>
                  <input
                    type="text"
                    id="cust-ward"
                    value={formData.ward}
                    onChange={(e) => setFormData({ ...formData, ward: e.target.value })}
                    placeholder="Ví dụ: Dịch Vọng, Bãi Cháy..."
                    className="w-full px-4 py-2.5 text-xs bg-washi/50 border border-stone-200 rounded-xl focus:bg-white focus:outline-none focus:border-ink transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-ink mb-1.5">
                  Địa chỉ cụ thể (Số nhà, tên ngõ, đường) <span className="text-crimson">*</span>
                </label>
                <input
                  type="text"
                  id="cust-address"
                  required
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="Số nhà, tên ngõ, tên đường..."
                  className="w-full px-4 py-2.5 text-xs bg-washi/50 border border-stone-200 rounded-xl focus:bg-white focus:outline-none focus:border-ink transition"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-ink mb-1.5">
                  Ghi chú cho shipper (Tùy chọn)
                </label>
                <textarea
                  id="cust-notes"
                  rows="2"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Giao giờ hành chính, gọi điện trước khi đến..."
                  className="w-full px-4 py-2 text-xs bg-washi/50 border border-stone-200 rounded-xl focus:bg-white focus:outline-none focus:border-ink transition resize-none"
                ></textarea>
              </div>
            </form>
          </section>

          {/* 2. Shipping Method Selection */}
          <section className="bg-white rounded-3xl border border-stone-200/80 p-6 sm:p-8 shadow-xs">
            <div className="flex items-center gap-3 pb-4 mb-5 border-b border-stone-100">
              <span className="w-7 h-7 rounded-full bg-ink text-white flex items-center justify-center text-xs font-bold font-mono">
                2
              </span>
              <h2 className="text-base font-semibold text-ink">Phương Thức Vận Chuyển</h2>
            </div>

            <div className="space-y-3">
              <label
                className={`relative flex items-center justify-between p-4 rounded-2xl border ${
                  shippingMethod === 'standard'
                    ? 'border-ink bg-washi/60 ring-1 ring-ink'
                    : 'border-stone-200 hover:border-stone-300'
                } cursor-pointer transition`}
              >
                <div className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="shipping-option"
                    value="standard"
                    checked={shippingMethod === 'standard'}
                    onChange={() => setShippingMethod('standard')}
                    className="w-4 h-4 text-ink focus:ring-ink"
                  />
                  <div>
                    <div className="text-xs font-semibold text-ink flex items-center gap-2">
                      <span>Giao Hàng Tiêu Chuẩn Toàn Quốc</span>
                      {subtotal >= cartService.FREE_SHIPPING_THRESHOLD && (
                        <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                          FREESHIP
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-stone mt-0.5">
                      Dự kiến nhận hàng sau 2 - 4 ngày làm việc
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <span
                    className={`text-xs font-mono font-semibold ${subtotal >= cartService.FREE_SHIPPING_THRESHOLD ? 'text-emerald-700 font-bold' : 'text-ink'}`}
                  >
                    {subtotal >= cartService.FREE_SHIPPING_THRESHOLD ? '0₫ (Miễn phí)' : '30.000₫'}
                  </span>
                </div>
              </label>

              <label
                className={`relative flex items-center justify-between p-4 rounded-2xl border ${
                  shippingMethod === 'express'
                    ? 'border-ink bg-washi/60 ring-1 ring-ink'
                    : 'border-stone-200 hover:border-stone-300'
                } cursor-pointer transition`}
              >
                <div className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="shipping-option"
                    value="express"
                    checked={shippingMethod === 'express'}
                    onChange={() => setShippingMethod('express')}
                    className="w-4 h-4 text-ink focus:ring-ink"
                  />
                  <div>
                    <div className="text-xs font-semibold text-ink flex items-center gap-2">
                      <span>Giao Hỏa Tốc 2 Giờ</span>
                      <span className="bg-amber-100 text-amber-900 text-[10px] font-bold px-2 py-0.5 rounded-full">
                        ⚡ FAST
                      </span>
                    </div>
                    <div className="text-[11px] text-stone mt-0.5">
                      Áp dụng nội thành Hà Nội & TP. Hồ Chí Minh
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-xs font-mono font-semibold text-ink">
                    {appliedVoucher?.code === 'FREESHIP' ? '15.000₫' : '45.000₫'}
                  </span>
                </div>
              </label>
            </div>
          </section>

          {/* 3. Payment Method Selection */}
          <section className="bg-white rounded-3xl border border-stone-200/80 p-6 sm:p-8 shadow-xs">
            <div className="flex items-center gap-3 pb-4 mb-5 border-b border-stone-100">
              <span className="w-7 h-7 rounded-full bg-ink text-white flex items-center justify-center text-xs font-bold font-mono">
                3
              </span>
              <h2 className="text-base font-semibold text-ink">Phương Thức Thanh Toán</h2>
            </div>

            <div className="space-y-3">
              {/* Option 1: COD */}
              <label
                className={`relative flex items-start gap-3 p-4 rounded-2xl border ${
                  paymentMethod === 'cod'
                    ? 'border-ink bg-washi/60 ring-1 ring-ink'
                    : 'border-stone-200 hover:border-stone-300'
                } cursor-pointer transition`}
              >
                <input
                  type="radio"
                  name="payment-option"
                  value="cod"
                  checked={paymentMethod === 'cod'}
                  onChange={() => setPaymentMethod('cod')}
                  className="mt-0.5 w-4 h-4 text-ink focus:ring-ink"
                />
                <div className="flex-grow">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-ink">
                      Thanh toán tiền mặt khi nhận hàng (COD)
                    </span>
                    <span className="text-[18px]">💵</span>
                  </div>
                  <p className="text-[11px] text-stone mt-0.5">
                    Kiểm tra trang phục trước khi thanh toán cho nhân viên giao hàng.
                  </p>
                </div>
              </label>

              {/* Option 2: VietQR Bank Transfer */}
              <div
                className={`rounded-2xl border ${paymentMethod === 'bank_transfer' ? 'border-ink bg-washi/60 ring-1 ring-ink' : 'border-stone-200 hover:border-stone-300'} transition overflow-hidden`}
              >
                <label className="flex items-start gap-3 p-4 cursor-pointer">
                  <input
                    type="radio"
                    name="payment-option"
                    value="bank_transfer"
                    checked={paymentMethod === 'bank_transfer'}
                    onChange={() => setPaymentMethod('bank_transfer')}
                    className="mt-0.5 w-4 h-4 text-ink focus:ring-ink"
                  />
                  <div className="flex-grow">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-ink">
                        Chuyển khoản QR Ngân hàng (VietQR Miễn Phí)
                      </span>
                      <span className="text-[18px]">💳</span>
                    </div>
                    <p className="text-[11px] text-stone mt-0.5">
                      Quét mã QR qua app ngân hàng bất kỳ, tự động điền số tiền và xác nhận tức thì.
                    </p>
                  </div>
                </label>

                {paymentMethod === 'bank_transfer' && (
                  <div className="px-5 pb-5 pt-1 border-t border-stone-200/60 bg-white m-3 rounded-xl border border-stone-200">
                    <div className="text-[11px] font-semibold text-ink uppercase tracking-wider mb-3 flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                      <span>Thông Tin Tài Khoản H2T LifeWear</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                      <div className="sm:col-span-4 flex justify-center">
                        <div className="p-2.5 bg-white border border-stone-200 rounded-xl shadow-xs text-center">
                          <img
                            src={`https://api.qrserver.com/v1/create-qr-code/?size=140x140&data=2|99|0912345678|H2T%20STORE|h2tstore@bank|0|0|${grandTotal}|H2T%20THANHTOAN`}
                            alt="VietQR Code"
                            className="w-28 h-28 mx-auto"
                          />
                          <div className="text-[9px] text-stone-500 mt-1 font-mono">
                            VietQR 24/7
                          </div>
                        </div>
                      </div>
                      <div className="sm:col-span-8 text-xs space-y-1.5 font-mono">
                        <div className="text-stone">
                          Ngân hàng:{' '}
                          <strong className="text-ink font-sans">
                            Vietcombank (Chi nhánh Sở Giao Dịch)
                          </strong>
                        </div>
                        <div className="text-stone">
                          Số tài khoản:{' '}
                          <strong className="text-ink text-sm bg-neutral-100 px-2 py-0.5 rounded">
                            1029384756
                          </strong>
                        </div>
                        <div className="text-stone">
                          Chủ tài khoản: <strong className="text-ink">H2T LIFEWEAR VIETNAM</strong>
                        </div>
                        <div className="text-stone">
                          Số tiền:{' '}
                          <strong className="text-crimson font-sans">
                            {cartService.formatPrice(grandTotal)}
                          </strong>
                        </div>
                        <div className="text-stone">
                          Cú pháp:{' '}
                          <strong className="text-ink bg-neutral-100 px-2 py-0.5 rounded">
                            H2T [SĐT Của Bạn]
                          </strong>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Option 3: MoMo Wallet */}
              <label
                className={`relative flex items-start gap-3 p-4 rounded-2xl border ${
                  paymentMethod === 'momo'
                    ? 'border-ink bg-washi/60 ring-1 ring-ink'
                    : 'border-stone-200 hover:border-stone-300'
                } cursor-pointer transition`}
              >
                <input
                  type="radio"
                  name="payment-option"
                  value="momo"
                  checked={paymentMethod === 'momo'}
                  onChange={() => setPaymentMethod('momo')}
                  className="mt-0.5 w-4 h-4 text-ink focus:ring-ink"
                />
                <div className="flex-grow">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-ink">Ví Điện Tử MoMo</span>
                    <span className="text-[18px]">📱</span>
                  </div>
                  <p className="text-[11px] text-stone mt-0.5">
                    Thanh toán bảo mật một chạm qua ứng dụng Ví MoMo.
                  </p>
                </div>
              </label>
            </div>
          </section>
        </div>

        {/* RIGHT COLUMN: Order Summary (5/12) */}
        <div className="lg:col-span-5 sticky top-28 space-y-6">
          <div className="bg-white rounded-3xl border border-stone-200/80 p-6 sm:p-7 shadow-sm">
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-stone-100">
              <h2 className="text-base font-semibold text-ink flex items-center gap-2">
                <span>Tóm Tắt Đơn Hàng</span>
                <span className="text-xs font-normal text-stone bg-washi px-2 py-0.5 rounded-full border border-stone-200">
                  {count} sản phẩm
                </span>
              </h2>
              {!isBuyNowMode && items.length > 1 ? (
                <button
                  type="button"
                  id="checkout-clear-all-btn"
                  onClick={handleClearAll}
                  className="text-xs text-stone-400 hover:text-crimson transition underline cursor-pointer"
                >
                  Xóa tất cả
                </button>
              ) : (
                <a
                  href="#cart"
                  id="checkout-edit-cart-btn"
                  onClick={(e) => {
                    e.preventDefault();
                    window.dispatchEvent(new CustomEvent('h2t:open-cart-drawer'));
                  }}
                  className="text-xs text-stone hover:text-ink transition underline"
                >
                  Sửa giỏ hàng
                </a>
              )}
            </div>

            {/* Mode Indicator Banner if Buy Now */}
            {isBuyNowMode && cartService.getBuyNowItem() && (
              <div className="flex items-center justify-between p-3 bg-amber-50/90 border border-amber-200 rounded-2xl mb-4 text-xs">
                <div className="flex items-center gap-2 text-amber-900 font-medium">
                  <span className="w-5 h-5 rounded-full bg-amber-500 text-white flex items-center justify-center text-[10px] font-bold">
                    ⚡
                  </span>
                  <span>
                    Thanh toán Mua Ngay: <strong>1 món</strong>
                  </span>
                </div>
                <Link
                  to="/checkout"
                  className="text-[11px] font-medium text-stone-600 hover:text-ink underline"
                >
                  Thanh toán cả giỏ ({cartService.getCount()} món) &rarr;
                </Link>
              </div>
            )}

            {/* Item Mini List with Delete Buttons */}
            <div className="max-h-64 overflow-y-auto divide-y divide-stone-100 pr-1 space-y-3 mb-6">
              {items.map((item, idx) => (
                <div key={idx} className="flex items-center gap-3 pt-2 group/item">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-14 h-18 object-cover object-top rounded-lg bg-neutral-100 border border-stone-200/60 shrink-0"
                  />
                  <div className="flex-grow min-w-0 text-xs">
                    <div className="flex items-start justify-between gap-1">
                      <div className="font-medium text-ink truncate">{item.name}</div>
                      <button
                        type="button"
                        onClick={() => handleRemoveItem(item)}
                        className="checkout-item-remove-btn text-stone-300 hover:text-crimson p-0.5 transition cursor-pointer shrink-0"
                        title="Bỏ sản phẩm này"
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
                            d="M6 18L18 6M6 6l12 12"
                          />
                        </svg>
                      </button>
                    </div>
                    <div className="text-[11px] text-stone flex items-center gap-2 mt-0.5">
                      <span>
                        Size: <strong>{item.size}</strong>
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <span
                          className="w-2 h-2 rounded-full border border-black/20"
                          style={{ backgroundColor: item.color }}
                        ></span>
                        <span>{item.color}</span>
                      </span>
                    </div>
                    <div className="flex items-center justify-between mt-1 text-stone">
                      <span>
                        SL: <strong>{item.quantity}</strong>
                      </span>
                      <span className="font-semibold text-ink font-mono">
                        {cartService.formatPrice(item.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Voucher Entry & Wallet Section */}
            <div className="pt-4 border-t border-stone-100 mb-5">
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-xs font-semibold text-ink flex items-center gap-1.5">
                  <svg
                    className="w-3.5 h-3.5 text-crimson"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M16.5 6v.75m0 3v.75m0 3v.75m0 3V18m-9-5.25h5.25M7.5 15h3M3.375 5.25c-.621 0-1.125.504-1.125 1.125v3.026a2.999 2.999 0 010 5.198v3.026c0 .621.504 1.125 1.125 1.125h17.25c.621 0 1.125-.504 1.125-1.125v-3.026a2.999 2.999 0 010-5.198V6.375c0-.621-.504-1.125-1.125-1.125H3.375z"
                    />
                  </svg>
                  <span>Mã Ưu Đãi / Voucher</span>
                </span>
                {currentUser && (
                  <Link
                    to="/profile#vouchers"
                    className="text-[11px] text-stone-400 hover:text-ink underline transition"
                  >
                    Ví của bạn ({userVouchers.filter((v) => !v.isUsed).length}) &rarr;
                  </Link>
                )}
              </div>

              {appliedVoucher ? (
                <div className="p-3.5 bg-emerald-50/90 border border-emerald-300 rounded-2xl text-xs space-y-1.5 shadow-2xs">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[11px] font-bold shrink-0">
                        ✓
                      </span>
                      <div className="font-mono font-bold text-emerald-950 uppercase tracking-wider bg-emerald-100 px-2 py-0.5 rounded-lg border border-emerald-300/80">
                        {appliedVoucher.code}
                      </div>
                      <span className="text-[11px] font-semibold text-emerald-800">
                        {appliedVoucher.code === 'FREESHIP'
                          ? 'Miễn phí giao hàng'
                          : appliedVoucher.discountAmount
                            ? `-${Number(appliedVoucher.discountAmount).toLocaleString('vi-VN')}₫`
                            : appliedVoucher.discount
                              ? `-${appliedVoucher.discount}%`
                              : 'Đã áp dụng'}
                      </span>
                    </div>
                    <button
                      type="button"
                      id="checkout-remove-voucher"
                      onClick={handleRemoveVoucher}
                      className="text-xs text-stone-400 hover:text-crimson font-medium underline cursor-pointer p-1"
                    >
                      Gỡ bỏ
                    </button>
                  </div>
                  <p className="text-[11px] text-emerald-700 font-light pl-7">
                    {appliedVoucher.description || appliedVoucher.title}
                  </p>
                </div>
              ) : !currentUser ? (
                <div className="p-4 rounded-2xl bg-stone-50 border border-dashed border-stone-200 text-center space-y-2 select-none">
                  <div className="flex items-center justify-center gap-1.5 text-xs text-stone-700 font-medium">
                    <span>🎟️</span>
                    <span>Mã Ưu Đãi & Voucher H2T</span>
                  </div>
                  <p className="text-[11px] text-stone-500 font-light leading-relaxed">
                    Voucher chỉ áp dụng cho tài khoản thành viên. Vui lòng đăng nhập để sử dụng mã
                    ưu đãi trong ví của bạn.
                  </p>
                  <button
                    type="button"
                    id="checkout-open-login-btn"
                    onClick={() => {
                      if (typeof window.openAuthModal === 'function') {
                        window.openAuthModal({ mode: 'login' });
                      }
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-ink hover:bg-neutral-800 text-white text-xs font-semibold rounded-xl transition cursor-pointer shadow-2xs"
                  >
                    <span>Đăng nhập để sử dụng mã ưu đãi</span>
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
                        d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"
                      />
                    </svg>
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex gap-2">
                    <div className="relative flex-grow">
                      <input
                        type="text"
                        id="checkout-voucher-input"
                        value={voucherInput}
                        onChange={(e) => setVoucherInput(e.target.value.toUpperCase())}
                        onKeyDown={(e) =>
                          e.key === 'Enter' && (e.preventDefault(), handleApplyVoucher())
                        }
                        placeholder="Nhập hoặc dán mã ưu đãi..."
                        className="w-full pl-3.5 pr-8 py-2.5 text-xs bg-washi/50 border border-stone-200 rounded-xl uppercase tracking-wider font-mono focus:bg-white focus:outline-none focus:border-ink placeholder:normal-case placeholder:font-sans placeholder:tracking-normal transition"
                      />
                      <button
                        type="button"
                        id="checkout-paste-voucher"
                        onClick={handlePasteVoucher}
                        title="Dán mã từ bộ nhớ tạm"
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-ink transition cursor-pointer p-0.5"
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
                            d="M15.666 3.888A2.25 2.25 0 0013.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0c.055.194.084.4.084.612v0a.75.75 0 01-.75.75H9a.75.75 0 01-.75-.75v0c0-.212.03-.418.084-.612m7.332 0c.646.049 1.288.11 1.927.184 1.1.128 1.907 1.077 1.907 2.185V19.5a2.25 2.25 0 01-2.25 2.25H6.75A2.25 2.25 0 014.5 19.5V6.257c0-1.108.806-2.057 1.907-2.185a48.208 48.208 0 011.927-.184"
                          />
                        </svg>
                      </button>
                    </div>
                    <button
                      type="button"
                      id="checkout-apply-voucher"
                      onClick={() => handleApplyVoucher()}
                      className="px-4 py-2.5 bg-neutral-100 hover:bg-ink hover:text-white text-ink text-xs font-semibold rounded-xl border border-stone-200 transition shrink-0 cursor-pointer shadow-2xs active:scale-95"
                    >
                      Áp dụng
                    </button>
                  </div>

                  {/* Wallet list */}
                  <div className="space-y-1.5 pt-1">
                    <div className="text-[11px] font-medium text-stone-500 flex items-center justify-between">
                      <span>Kho ưu đãi của bạn:</span>
                      <span className="text-[10px] text-stone-400 font-light">
                        Chạm để áp dụng nhanh
                      </span>
                    </div>
                    <div className="grid grid-cols-1 gap-2 max-h-48 overflow-y-auto pr-0.5">
                      {userVouchers.filter((v) => !v.isUsed).length === 0 ? (
                        <div className="p-3 text-center text-stone-400 text-xs font-light bg-stone-50 rounded-xl">
                          Ví của bạn chưa có voucher nào hoặc đã dùng hết
                        </div>
                      ) : (
                        userVouchers
                          .filter((v) => !v.isUsed)
                          .map((v) => {
                            const minVal =
                              v.minOrderValue ||
                              (v.code === 'FREESHIP' ? 299000 : v.code === 'H2TVIP' ? 399000 : 0);
                            const isEligible = subtotal >= minVal;
                            const isApplied =
                              appliedVoucher &&
                              appliedVoucher.code.toUpperCase() === v.code.toUpperCase();

                            let themeStyle = 'bg-amber-50/70 border-amber-200 text-amber-900';
                            let codeBadgeStyle = 'bg-amber-100 text-amber-900 border-amber-300';
                            if (v.code === 'FREESHIP') {
                              themeStyle = 'bg-emerald-50/70 border-emerald-200 text-emerald-900';
                              codeBadgeStyle = 'bg-emerald-100 text-emerald-900 border-emerald-300';
                            } else if (v.code === 'H2TVIP') {
                              themeStyle = 'bg-purple-50/70 border-purple-200 text-purple-900';
                              codeBadgeStyle = 'bg-purple-100 text-purple-900 border-purple-300';
                            }

                            return (
                              <div
                                key={v.code}
                                onClick={() =>
                                  isEligible &&
                                  (isApplied ? handleRemoveVoucher() : handleApplyVoucher(v.code))
                                }
                                className={`voucher-wallet-card p-2.5 rounded-xl border transition cursor-pointer flex items-center justify-between gap-2 shadow-2xs group ${
                                  isApplied
                                    ? 'ring-2 ring-emerald-600 border-emerald-500 bg-emerald-50/90'
                                    : isEligible
                                      ? `${themeStyle} hover:shadow-xs hover:border-ink/40`
                                      : 'border-stone-200 bg-stone-50/50 opacity-70 cursor-not-allowed'
                                }`}
                              >
                                <div className="flex items-center gap-2 min-w-0">
                                  <span
                                    className={`px-2 py-0.5 rounded-lg border font-mono font-bold text-[11px] tracking-wider shrink-0 ${codeBadgeStyle}`}
                                  >
                                    {v.code}
                                  </span>
                                  <div className="min-w-0">
                                    <div className="text-xs font-semibold truncate flex items-center gap-1.5">
                                      <span>
                                        {v.discountLabel ||
                                          (v.discountPercent
                                            ? `GIẢM ${v.discountPercent}%`
                                            : v.code === 'FREESHIP'
                                              ? '-30.000₫'
                                              : v.discountAmount
                                                ? `-${Number(v.discountAmount).toLocaleString('vi-VN')}₫`
                                                : v.discount
                                                  ? `${v.discount}%`
                                                  : 'Ưu Đãi')}
                                      </span>
                                      <span className="text-[10px] font-normal text-stone-500 truncate hidden sm:inline">
                                        &bull; {v.title}
                                      </span>
                                    </div>
                                    <div className="text-[10px] text-stone-500 font-light">
                                      {isEligible ? (
                                        v.minOrder || 'Mọi đơn hàng'
                                      ) : (
                                        <span className="text-crimson font-medium">
                                          Cần mua thêm {(minVal - subtotal).toLocaleString('vi-VN')}
                                          ₫
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                </div>
                                <div className="shrink-0">
                                  {isApplied ? (
                                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-1 rounded-lg border border-emerald-300">
                                      ✓ Đang chọn
                                    </span>
                                  ) : isEligible ? (
                                    <button
                                      type="button"
                                      className="btn-quick-apply px-2.5 py-1 text-[11px] font-semibold rounded-lg bg-white border border-stone-300 hover:bg-ink hover:text-white hover:border-ink transition shadow-2xs"
                                    >
                                      Áp dụng
                                    </button>
                                  ) : (
                                    <span className="text-[10px] text-stone-400 font-light">
                                      Chưa đủ ĐK
                                    </span>
                                  )}
                                </div>
                              </div>
                            );
                          })
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Cost Calculation */}
            <div className="space-y-2 text-xs text-stone pt-4 border-t border-stone-100">
              <div className="flex justify-between">
                <span>Tạm tính tiền hàng:</span>
                <span className="font-mono text-ink font-medium">
                  {cartService.formatPrice(subtotal)}
                </span>
              </div>

              <div className="flex justify-between">
                <span>
                  Phí vận chuyển ({shippingMethod === 'express' ? 'Hỏa tốc 2H' : 'Tiêu chuẩn'}):
                </span>
                <span
                  className={`font-mono ${shippingFee === 0 ? 'text-emerald-600 font-semibold' : 'text-ink font-medium'}`}
                >
                  {shippingFee === 0 ? '0₫ (Miễn phí)' : cartService.formatPrice(shippingFee)}
                </span>
              </div>

              {discount > 0 && appliedVoucher && (
                <div className="flex justify-between text-emerald-700 font-medium bg-emerald-50/80 px-2 py-1 rounded-lg border border-emerald-200">
                  <span>
                    {appliedVoucher.code === 'FREESHIP'
                      ? 'Mã miễn phí vận chuyển (FREESHIP):'
                      : `Giảm giá voucher (${appliedVoucher.code}):`}
                  </span>
                  <span className="font-mono">-{cartService.formatPrice(discount)}</span>
                </div>
              )}

              <div className="flex justify-between items-baseline pt-3 border-t border-stone-200 text-ink">
                <span className="text-sm font-semibold">Tổng số tiền thanh toán:</span>
                <div className="text-right">
                  <span className="text-xl font-bold text-crimson font-mono tracking-tight">
                    {cartService.formatPrice(grandTotal)}
                  </span>
                  <div className="text-[10px] text-stone font-light mt-0.5">
                    (Đã bao gồm VAT nếu có)
                  </div>
                </div>
              </div>
            </div>

            {/* Submit Order Button */}
            <div className="pt-6">
              <button
                type="button"
                id="submit-order-btn"
                disabled={isSubmitting}
                onClick={handleOrderSubmit}
                className="w-full py-4 bg-ink hover:bg-neutral-900 disabled:bg-stone-300 text-white font-semibold text-sm rounded-2xl flex items-center justify-center gap-2 transition shadow-md hover:shadow-xl active:scale-[0.99] cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <svg
                      className="animate-spin h-5 w-5 text-white"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    <span>Đang xử lý đơn hàng...</span>
                  </>
                ) : (
                  <>
                    <span>XÁC NHẬN ĐẶT HÀNG</span>
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"
                      />
                    </svg>
                  </>
                )}
              </button>

              <p className="text-[11px] text-center text-stone mt-3 font-light leading-relaxed">
                Bằng việc bấm Đặt hàng, bạn đồng ý với{' '}
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    if (window.openPolicyModal) window.openPolicyModal('terms');
                    else navigate('/faq');
                  }}
                  className="underline hover:text-ink cursor-pointer font-medium"
                >
                  Điều khoản dịch vụ
                </button>{' '}
                và{' '}
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    if (window.openPolicyModal) window.openPolicyModal('terms');
                    else navigate('/faq');
                  }}
                  className="underline hover:text-ink cursor-pointer font-medium"
                >
                  Chính sách đổi trả 30 ngày
                </button>{' '}
                của H2T LifeWear.
              </p>
            </div>
          </div>

          {/* Trust Badges */}
          <div className="bg-washi/80 rounded-2xl p-4 border border-stone-200/60 space-y-3 text-xs text-stone">
            <div className="flex items-center gap-3">
              <span className="w-6 h-6 rounded-full bg-white flex items-center justify-center text-ink shadow-xs">
                🛡️
              </span>
              <span>Bảo hành đường may & cúc trọn đời miễn phí</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="w-6 h-6 rounded-full bg-white flex items-center justify-center text-ink shadow-xs">
                📦
              </span>
              <span>Đổi size trong 30 ngày nếu không vừa vặn</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="w-6 h-6 rounded-full bg-white flex items-center justify-center text-ink shadow-xs">
                🌿
              </span>
              <span>Chất liệu vải thân thiện môi trường, 100% tự nhiên</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

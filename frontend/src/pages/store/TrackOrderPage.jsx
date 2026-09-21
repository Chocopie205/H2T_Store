import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { apiClient } from '../../services/apiClient';
import { orderService } from '../../services/orderService';
import { cartService } from '../../services/cartService';
import { showToast } from '../../utils/toast';
import usePageMeta from '../../hooks/usePageMeta';

export default function TrackOrderPage() {
  usePageMeta({
    title: 'Tra Cứu Đơn Hàng | H2T LifeWear 2026',
    description:
      'Tra cứu hành trình vận chuyển kiện hàng H2T nhanh chóng và chuẩn xác. Theo dõi bưu tá giao hàng, tiến độ đóng gói và thời gian nhận hàng dự kiến.',
    htmlClass: 'scroll-smooth',
    bodyClass:
      'bg-[#FAFAF9] text-ink font-sans antialiased selection:bg-sand/20 selection:text-ink min-h-screen flex flex-col',
  });

  const [searchParams] = useSearchParams();
  const initialOrderId = searchParams.get('orderId') || searchParams.get('code') || '';

  const [orderCode, setOrderCode] = useState(initialOrderId);
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [order, setOrder] = useState(null);
  const [searched, setSearched] = useState(false);
  const [confirming, setConfirming] = useState(false);

  const getLocalOrders = () => {
    try {
      return JSON.parse(localStorage.getItem('h2t_orders') || '[]');
    } catch {
      return [];
    }
  };

  const handleSearch = async (targetCode, targetPhone, isSilent = false) => {
    const rawCleanCode = (targetCode || '').trim().toUpperCase();
    const cleanCode = rawCleanCode.replace(/^#/, '');
    const cleanPhone = (targetPhone || '').trim().replace(/\D/g, '');

    if (!cleanCode && !cleanPhone) {
      showToast('Vui lòng nhập Mã đơn hàng hoặc Số điện thoại để tra cứu!', 'warning');
      return;
    }

    if (!isSilent) {
      setLoading(true);
      setSearched(true);
    }

    let foundOrder = null;

    // 1. Ưu tiên tra cứu trực tiếp từ SQLite backend qua API
    if (cleanCode) {
      try {
        const resp = await apiClient.get(
          `/orders/track/${encodeURIComponent(cleanCode)}?_t=${Date.now()}`
        );
        const bo = resp.data?.data || resp.data;
        if (bo && bo.id) {
          const rawStatus = (bo.status || 'PENDING').toUpperCase();
          const isCompleted = rawStatus === 'COMPLETED';
          const isShipping = rawStatus === 'SHIPPING';
          const isConfirmed = rawStatus === 'CONFIRMED';
          const isCancelled = rawStatus === 'CANCELLED';

          const statusColor = isCompleted
            ? 'text-emerald-700 bg-emerald-50 border-emerald-200'
            : isShipping
              ? 'text-sky-700 bg-sky-50 border-sky-200'
              : isConfirmed
                ? 'text-blue-700 bg-blue-50 border-blue-200'
                : isCancelled
                  ? 'text-rose-700 bg-rose-50 border-rose-200'
                  : 'text-amber-700 bg-amber-50 border-amber-200';

          foundOrder = {
            id: bo.id.startsWith('#') ? bo.id : `#${bo.id}`,
            createdAt: bo.createdAt
              ? new Date(bo.createdAt).toLocaleString('vi-VN')
              : new Date().toLocaleString('vi-VN'),
            status: rawStatus,
            rawStatus: rawStatus,
            statusLabel: isCompleted
              ? 'Đã hoàn tất'
              : isShipping
                ? 'Đang vận chuyển'
                : isConfirmed
                  ? 'Đã xác nhận & Đóng gói'
                  : isCancelled
                    ? 'Đã hủy'
                    : 'Chờ xác nhận',
            statusColor: statusColor,
            recipient: bo.customer?.fullName || 'Quý Khách Hàng',
            phone: bo.customer?.phone || cleanPhone || 'Chưa cập nhật',
            address:
              bo.customer?.fullAddress ||
              [
                bo.customer?.address,
                bo.customer?.ward,
                bo.customer?.district,
                bo.customer?.province,
              ]
                .filter(Boolean)
                .join(', ') ||
              'Chưa cập nhật',
            carrier: 'Giao Hàng Nhanh Express (GHN)',
            trackingCode: `GHN-${bo.id.replace(/\D/g, '') || '246188'}`,
            estimatedDate: isCompleted
              ? 'Đã hoàn tất'
              : isShipping
                ? 'Dự kiến hôm nay hoặc ngày mai'
                : isConfirmed
                  ? 'Dự kiến 1 - 2 ngày tới'
                  : 'Đang xử lý trong kho',
            shipper: {
              name: 'Nguyễn Văn Hùng (Bưu tá GHN)',
              phone: '0912 345 678',
            },
            items:
              bo.items && bo.items.length > 0
                ? bo.items.map((it) => ({
                    id: it.productId,
                    name: it.name,
                    price: it.price,
                    quantity: it.quantity || 1,
                    size: it.size || 'M',
                    color: it.color || 'Tiêu chuẩn',
                    image:
                      it.image ||
                      'https://images.unsplash.com/photo-1544441893-675973e31985?q=80&w=600&auto=format&fit=crop',
                  }))
                : [
                    {
                      name: 'Sản phẩm H2T LifeWear',
                      price: bo.summary?.total || 784000,
                      quantity: 1,
                      size: 'M',
                      color: 'Tiêu chuẩn',
                      image:
                        'https://images.unsplash.com/photo-1544441893-675973e31985?q=80&w=600&auto=format&fit=crop',
                    },
                  ],
            total: bo.summary?.total || 0,
            paymentMethod: bo.payment?.method || 'cod',
          };
        }
      } catch (err) {
        console.warn('Backend tracking lookup error:', err);
      }
    }

    // 2. Tra cứu từ bộ nhớ cục bộ nếu API backend chưa tìm thấy
    if (!foundOrder) {
      const orders = getLocalOrders();
      if (cleanCode) {
        foundOrder = orders.find((o) => {
          const rawId = (o.id || '').toUpperCase().replace(/^#/, '');
          return rawId === cleanCode || rawId.includes(cleanCode) || cleanCode.includes(rawId);
        });
      }

      if (!foundOrder && cleanPhone) {
        foundOrder = orders.find((o) => {
          const rawPhone = (o.customer?.phone || o.phone || '').replace(/\D/g, '');
          return rawPhone && (rawPhone.includes(cleanPhone) || cleanPhone.includes(rawPhone));
        });
      }
    }

    setOrder(foundOrder);
    setLoading(false);
  };

  useEffect(() => {
    if (initialOrderId) {
      handleSearch(initialOrderId, '');
    }
  }, [initialOrderId]);

  const onSubmit = (e) => {
    e.preventDefault();
    handleSearch(orderCode, phone);
  };

  const handleConfirmReceived = async () => {
    if (!order) return;
    const cleanOrderId = (order.id || '').replace(/^#/, '');
    if (
      !window.confirm(
        `Bạn xác nhận đã nhận đầy đủ kiện hàng #${cleanOrderId}?\nHệ thống sẽ cập nhật trạng thái Hoàn Tất vào Cơ Sở Dữ Liệu và cộng điểm tích lũy thành viên cho bạn.`
      )
    ) {
      return;
    }

    try {
      setConfirming(true);
      await orderService.confirmOrderReceived(cleanOrderId);
      showToast(`Đơn hàng #${cleanOrderId} đã xác nhận nhận hàng thành công!`, 'success');
      await handleSearch(cleanOrderId, order.phone, true);
    } catch (err) {
      console.error(err);
      showToast(err.message || 'Không thể cập nhật đơn hàng lúc này', 'error');
    } finally {
      setConfirming(false);
    }
  };

  const handleReorder = () => {
    if (!order) return;
    (order.items || []).forEach((item) => {
      cartService.addItem({
        id: item.id || 'prod-01',
        name: item.name,
        price: item.price,
        size: item.size || 'M',
        color: item.color || 'Tiêu chuẩn',
        image: item.image,
        quantity: item.quantity || 1,
      });
    });
    showToast('Đã thêm sản phẩm vào giỏ hàng!', 'success');
    window.dispatchEvent(new CustomEvent('h2t:open-cart-drawer'));
  };

  // State calculations for order
  let statusKey = (order?.rawStatus || order?.status || '').toUpperCase();
  if (
    statusKey.includes('COMPLETED') ||
    statusKey.includes('HOÀN TẤT') ||
    statusKey.includes('GIAO THÀNH CÔNG') ||
    statusKey.includes('DELIVERED') ||
    statusKey.includes('ĐÃ GIAO')
  ) {
    statusKey = 'COMPLETED';
  } else if (
    statusKey.includes('SHIPPING') ||
    statusKey.includes('VẬN CHUYỂN') ||
    statusKey.includes('ĐANG GIAO') ||
    statusKey.includes('GIAO HÀNG')
  ) {
    statusKey = 'SHIPPING';
  } else if (
    statusKey.includes('CONFIRMED') ||
    statusKey.includes('XÁC NHẬN') ||
    statusKey.includes('ĐÓNG GÓI')
  ) {
    statusKey = 'CONFIRMED';
  } else if (statusKey.includes('CANCELLED') || statusKey.includes('HỦY')) {
    statusKey = 'CANCELLED';
  } else {
    statusKey = 'PENDING';
  }

  const isCompleted = statusKey === 'COMPLETED';
  const isShipping = statusKey === 'SHIPPING';
  const isConfirmed = statusKey === 'CONFIRMED';
  const isCancelled = statusKey === 'CANCELLED';

  let progressWidth = '15%';
  if (isCompleted) progressWidth = '100%';
  else if (isShipping) progressWidth = '70%';
  else if (isConfirmed) progressWidth = '40%';
  else if (isCancelled) progressWidth = '0%';

  const statusLabel = isCompleted
    ? 'Đã hoàn tất'
    : isShipping
      ? 'Đang vận chuyển'
      : isConfirmed
        ? 'Đã xác nhận & Đóng gói'
        : isCancelled
          ? 'Đã hủy'
          : 'Đã đặt hàng';

  const badgeClass = isCompleted
    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
    : isShipping
      ? 'bg-sky-50 text-sky-800 border-sky-200'
      : isConfirmed
        ? 'bg-blue-50 text-blue-800 border-blue-200'
        : isCancelled
          ? 'bg-rose-50 text-rose-800 border-rose-200'
          : 'bg-amber-50 text-amber-800 border-amber-200';

  const cleanOrderId = (order?.id || '').replace(/^#/, '');
  const formattedTotal = (order?.total || 0).toLocaleString('vi-VN') + '₫';
  const paymentMethodText =
    order?.paymentMethod === 'vnpay'
      ? 'Thanh toán qua VNPAY-QR'
      : 'Thanh toán tiền mặt khi nhận hàng (COD)';

  return (
    <main id="track-order-root" className="flex-grow pt-16 sm:pt-20">
      {/* HEADER */}
      <section className="bg-washi border-b border-subtle py-12 sm:py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <span className="text-xs uppercase tracking-[0.25em] text-sand font-semibold block mb-2">
            Hệ Thống Vận Chuyển H2T
          </span>
          <h1 className="text-3xl sm:text-5xl font-light text-ink tracking-tight mb-4">
            Tra Cứu Tiến Trình Đơn Hàng
          </h1>
          <p className="text-stone text-xs sm:text-sm max-w-xl mx-auto leading-relaxed">
            Kiểm tra hành trình kiện hàng, bưu tá giao hàng và thời gian nhận hàng dự kiến theo thời
            gian thực kết nối trực tiếp CSDL.
          </p>
        </div>
      </section>

      {/* SEARCH FORM & RESULT STAGE */}
      <section className="py-12 sm:py-16 bg-white min-h-[600px]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          {/* Search Card */}
          <div className="bg-washi/50 rounded-3xl border border-subtle p-6 sm:p-8 mb-10 shadow-xs">
            <form
              id="track-order-form"
              onSubmit={onSubmit}
              className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end"
            >
              <div className="sm:col-span-5">
                <label
                  htmlFor="track-order-id"
                  className="block text-xs font-semibold text-ink uppercase tracking-wider mb-2"
                >
                  Mã đơn hàng
                </label>
                <input
                  type="text"
                  id="track-order-id"
                  placeholder="Ví dụ: #H2T-246188 hoặc H2T-246188"
                  value={orderCode}
                  onChange={(e) => setOrderCode(e.target.value)}
                  className="w-full bg-white border border-subtle rounded-xl px-4 py-3 text-xs text-ink placeholder-neutral-400 focus:outline-none focus:border-ink"
                  required
                />
              </div>

              <div className="sm:col-span-4">
                <label
                  htmlFor="track-order-phone"
                  className="block text-xs font-semibold text-ink uppercase tracking-wider mb-2"
                >
                  Số điện thoại đặt hàng
                </label>
                <input
                  type="tel"
                  id="track-order-phone"
                  placeholder="09xx xxx xxx"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-white border border-subtle rounded-xl px-4 py-3 text-xs text-ink placeholder-neutral-400 focus:outline-none focus:border-ink"
                />
              </div>

              <div className="sm:col-span-3">
                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-ink text-white text-xs font-semibold uppercase tracking-wider hover:bg-neutral-800 transition cursor-pointer shadow-sm"
                >
                  Tra Cứu Ngay
                </button>
              </div>
            </form>

            <div className="mt-4 flex items-center justify-between text-[11px] text-stone">
              <span>💡 Dữ liệu tra cứu được liên kết trực tiếp từ CSDL thời gian thực.</span>
              <Link to="/orders" className="hover:text-ink underline">
                Xem danh sách đơn của bạn →
              </Link>
            </div>
          </div>

          {/* Result Container */}
          <div id="track-result-container" className="space-y-8">
            {loading && (
              <div className="text-center py-16 bg-washi/30 rounded-3xl border border-subtle">
                <div className="w-12 h-12 border-3 border-ink border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                <p className="text-xs text-stone font-medium">
                  Đang truy vấn dữ liệu đơn hàng từ CSDL...
                </p>
              </div>
            )}

            {!loading && searched && !order && (
              <div className="text-center py-16 bg-washi/30 rounded-3xl border border-subtle">
                <div className="w-16 h-16 rounded-full bg-white text-stone flex items-center justify-center mx-auto mb-4 text-2xl border border-subtle">
                  🔍
                </div>
                <h3 className="text-base font-medium text-ink mb-1">Không Tìm Thấy Đơn Hàng</h3>
                <p className="text-xs text-stone max-w-sm mx-auto mb-6">
                  Không tìm thấy thông tin cho mã "{orderCode || phone}". Vui lòng kiểm tra lại Mã
                  đơn hàng hoặc Số điện thoại.
                </p>
                <Link
                  to="/contact"
                  className="px-6 py-2.5 rounded-full bg-ink text-white text-xs font-semibold uppercase tracking-wider hover:bg-neutral-800 transition inline-block"
                >
                  Liên Hệ CSKH
                </Link>
              </div>
            )}

            {!loading && order && (
              <>
                {/* 1. Header Card: Status & Carrier Details */}
                <div className="rounded-2xl border border-subtle bg-white p-6 sm:p-8 shadow-xs">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-subtle">
                    <div>
                      <span className="text-[11px] text-stone uppercase tracking-wider">
                        Đơn hàng
                      </span>
                      <h2 className="text-xl sm:text-2xl font-bold text-ink tracking-tight flex items-center gap-3 flex-wrap">
                        <span>{order.id}</span>
                        <span
                          className={`text-xs font-semibold px-3 py-1 rounded-full border ${badgeClass}`}
                        >
                          {statusLabel}
                        </span>
                        <button
                          type="button"
                          id="btn-refresh-status"
                          onClick={() => handleSearch(cleanOrderId, order.phone, true)}
                          title="Cập nhật trạng thái mới nhất từ CSDL"
                          className="text-xs text-stone hover:text-ink px-2.5 py-1 rounded-lg border border-subtle hover:bg-neutral-50 transition inline-flex items-center gap-1 cursor-pointer"
                        >
                          🔄 <span className="hidden sm:inline">Cập nhật liên tục</span>
                        </button>
                      </h2>
                      <p className="text-xs text-stone mt-1">Đặt lúc: {order.createdAt}</p>
                    </div>

                    <div className="sm:text-right">
                      <span className="text-[11px] text-stone uppercase tracking-wider block">
                        Dự kiến giao hàng
                      </span>
                      <span
                        className={`text-sm font-semibold ${isCompleted ? 'text-emerald-700' : 'text-ink'} block`}
                      >
                        {isCompleted ? 'Đã hoàn tất' : order.estimatedDate}
                      </span>
                      <span className="text-xs text-stone">
                        Đơn vị: {order.carrier} ({order.trackingCode})
                      </span>
                    </div>
                  </div>

                  {/* 2. Visual Timeline (Thanh tiến trình chuẩn 4 bước kết nối trực tiếp DB) */}
                  <div className="py-8">
                    <div className="relative flex items-center justify-between">
                      {/* Background track */}
                      <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-1 bg-subtle z-0"></div>
                      {/* Active progress track */}
                      <div
                        className={`absolute left-0 top-1/2 -translate-y-1/2 h-1 ${isCompleted ? 'bg-emerald-600' : 'bg-ink'} z-0 transition-all duration-700 ease-out`}
                        style={{ width: progressWidth }}
                      ></div>

                      {/* Step 1: Đã Đặt Hàng */}
                      <div className="relative z-10 flex flex-col items-center">
                        <div
                          className={`w-8 h-8 rounded-full ${
                            isCancelled
                              ? 'bg-rose-500 text-white'
                              : isCompleted
                                ? 'bg-emerald-600 text-white'
                                : 'bg-ink text-white'
                          } flex items-center justify-center text-xs font-bold shadow-xs`}
                        >
                          {isCancelled ? '✕' : '✓'}
                        </div>
                        <span className="text-xs font-semibold text-ink mt-2">Đã Đặt Hàng</span>
                        <span className="text-[10px] text-stone">
                          {isCancelled ? 'Đã hủy đơn' : 'Đã xác thực'}
                        </span>
                      </div>

                      {/* Step 2: Đóng Gói */}
                      <div className="relative z-10 flex flex-col items-center">
                        <div
                          className={`w-8 h-8 rounded-full ${
                            isConfirmed || isShipping || isCompleted
                              ? isCompleted
                                ? 'bg-emerald-600 text-white'
                                : 'bg-ink text-white'
                              : 'bg-white border-2 border-subtle text-stone'
                          } flex items-center justify-center text-xs font-bold shadow-xs transition-colors`}
                        >
                          {isConfirmed || isShipping || isCompleted ? '✓' : '2'}
                        </div>
                        <span
                          className={`text-xs font-semibold ${
                            isConfirmed || isShipping || isCompleted ? 'text-ink' : 'text-stone'
                          } mt-2`}
                        >
                          Đóng Gói
                        </span>
                        <span className="text-[10px] text-stone">Kho H2T HN</span>
                      </div>

                      {/* Step 3: Đang Giao */}
                      <div className="relative z-10 flex flex-col items-center">
                        <div
                          className={`w-8 h-8 rounded-full ${
                            isCompleted
                              ? 'bg-emerald-600 text-white shadow-xs'
                              : isShipping
                                ? 'bg-sky-600 text-white ring-4 ring-sky-100 animate-bounce shadow-md'
                                : 'bg-white border-2 border-subtle text-stone'
                          } flex items-center justify-center text-xs font-bold transition-all`}
                        >
                          {isCompleted ? '✓' : isShipping ? '🚚' : '3'}
                        </div>
                        <span
                          className={`text-xs font-semibold ${
                            isCompleted
                              ? 'text-ink'
                              : isShipping
                                ? 'text-sky-700 font-bold'
                                : 'text-stone'
                          } mt-2`}
                        >
                          Đang Giao
                        </span>
                        <span className="text-[10px] text-stone">
                          {isCompleted
                            ? 'Đã vận chuyển'
                            : isShipping
                              ? 'Shipper đang tới'
                              : 'Chờ giao'}
                        </span>
                      </div>

                      {/* Step 4: Giao Thành Công */}
                      <div className="relative z-10 flex flex-col items-center">
                        <div
                          className={`w-8 h-8 rounded-full ${
                            isCompleted
                              ? 'bg-emerald-600 text-white shadow-xs'
                              : 'bg-white border-2 border-subtle text-stone'
                          } flex items-center justify-center text-xs font-bold transition-colors`}
                        >
                          {isCompleted ? '✓' : '4'}
                        </div>
                        <span
                          className={`text-xs font-semibold ${
                            isCompleted ? 'text-emerald-700' : 'text-stone'
                          } mt-2`}
                        >
                          Giao Thành Công
                        </span>
                        <span className="text-[10px] text-stone">
                          {isCompleted ? 'Đã nhận hàng' : 'Đích đến'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Customer Received Confirmation Banner */}
                  {!isCompleted && !isCancelled && (
                    <div className="mb-6 p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold shrink-0">
                          ✓
                        </div>
                        <div>
                          <span className="text-emerald-950 font-semibold block">
                            Bạn đã nhận được kiện hàng này?
                          </span>
                          <span className="text-emerald-800 text-[11px]">
                            Bấm xác nhận để hoàn tất đơn hàng và tích lũy điểm thăng hạng ngay vào
                            tài khoản.
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        id="btn-confirm-received-track"
                        disabled={confirming}
                        onClick={handleConfirmReceived}
                        className="w-full sm:w-auto px-5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold transition cursor-pointer flex items-center justify-center gap-1.5 shadow-xs shrink-0 disabled:opacity-75"
                      >
                        {confirming ? (
                          <span>Đang lưu vào CSDL...</span>
                        ) : (
                          <span>✓ Tôi Đã Nhận Được Hàng</span>
                        )}
                      </button>
                    </div>
                  )}

                  {/* 3. Shipper Call Box */}
                  <div className="p-4 rounded-xl bg-washi/70 border border-subtle flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-white border border-subtle flex items-center justify-center text-lg shrink-0">
                        🛵
                      </div>
                      <div>
                        <span className="text-ink font-semibold block">
                          {order.shipper?.name || 'Bưu tá giao hàng H2T'}
                        </span>
                        <span className="text-stone text-[11px]">
                          {isCompleted
                            ? 'Kiện hàng đã được bàn giao thành công'
                            : 'Đang giữ kiện hàng và liên hệ trước khi giao'}
                        </span>
                      </div>
                    </div>
                    <a
                      href={`tel:${order.shipper?.phone || '0912345678'}`}
                      className="px-4 py-2 rounded-lg bg-white border border-subtle text-ink font-medium hover:border-ink transition inline-flex items-center gap-1.5 shadow-xs"
                    >
                      📞 Gọi Bưu Tá ({order.shipper?.phone || '0912 345 678'})
                    </a>
                  </div>
                </div>

                {/* 4. Package Info & Items List */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                  {/* Left 7 cols: Items */}
                  <div className="md:col-span-7 rounded-2xl border border-subtle bg-white p-6 shadow-xs">
                    <h3 className="text-sm font-semibold text-ink mb-4 uppercase tracking-wider">
                      Chi Tiết Sản Phẩm Trong Kiện Hàng
                    </h3>
                    <div className="divide-y divide-subtle">
                      {(order.items || []).map((item, idx) => (
                        <div
                          key={idx}
                          className="py-4 first:pt-0 last:pb-0 flex items-center gap-4"
                        >
                          <img
                            src={
                              item.image ||
                              'https://images.unsplash.com/photo-1544441893-675973e31985?q=80&w=200&auto=format&fit=crop'
                            }
                            alt={item.name}
                            className="w-16 h-20 object-cover rounded-lg bg-stone/10 shrink-0"
                          />
                          <div className="flex-grow">
                            <h4 className="text-xs font-medium text-ink mb-1">{item.name}</h4>
                            <p className="text-[11px] text-stone">
                              Phân loại: Size {item.size || 'M'} • {item.color || 'Tiêu chuẩn'}
                            </p>
                            <p className="text-xs font-semibold text-ink mt-1">
                              Số lượng: {item.quantity || 1} ×{' '}
                              {(item.price || 0).toLocaleString('vi-VN')}₫
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Right 5 cols: Address & Total */}
                  <div className="md:col-span-5 rounded-2xl border border-subtle bg-white p-6 shadow-xs flex flex-col justify-between">
                    <div>
                      <h3 className="text-sm font-semibold text-ink mb-4 uppercase tracking-wider">
                        Địa Chỉ Nhận Hàng
                      </h3>
                      <div className="text-xs text-stone space-y-2 leading-relaxed">
                        <p>
                          <strong className="text-ink">Người nhận:</strong> {order.recipient}
                        </p>
                        <p>
                          <strong className="text-ink">Số điện thoại:</strong> {order.phone}
                        </p>
                        <p>
                          <strong className="text-ink">Địa chỉ:</strong> {order.address}
                        </p>
                      </div>

                      <div className="mt-6 pt-4 border-t border-subtle text-xs space-y-2">
                        <div className="flex justify-between text-stone">
                          <span>Tổng giá trị kiện hàng:</span>
                          <span className="font-bold text-ink text-sm">{formattedTotal}</span>
                        </div>
                        <div className="flex justify-between text-stone text-[11px]">
                          <span>Hình thức:</span>
                          <span className="text-ink">{paymentMethodText}</span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-6 pt-4 border-t border-subtle">
                      <button
                        type="button"
                        id="btn-reorder-track"
                        onClick={handleReorder}
                        className="w-full py-2.5 rounded-xl bg-washi border border-subtle text-ink text-xs font-medium hover:border-ink transition cursor-pointer"
                      >
                        🛍️ Mua Lại Sản Phẩm Này
                      </button>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}

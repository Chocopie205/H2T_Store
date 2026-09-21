import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { cartService } from '../services/cartService.js';
import { authService } from '../services/authService.js';
import { showToast } from '../utils/toast.js';

export default function CartDrawer() {
  const [isOpen, setIsOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [count, setCount] = useState(0);
  const [subtotal, setSubtotal] = useState(0);
  const [appliedVoucher, setAppliedVoucher] = useState(null);
  const [voucherInput, setVoucherInput] = useState('');
  const [currentUser, setCurrentUser] = useState(null);

  const syncState = () => {
    setItems(cartService.getItems());
    setCount(cartService.getCount());
    const sub = cartService.getSubtotal();
    setSubtotal(sub);
    setAppliedVoucher(cartService.getAppliedVoucher());
    setCurrentUser(authService.getCurrentUser());
  };

  useEffect(() => {
    syncState();

    const handleCartUpdated = () => {
      syncState();
    };

    const handleAuthChanged = () => {
      syncState();
    };

    const handleOpenDrawer = () => {
      setIsOpen(true);
      document.body.classList.add('overflow-hidden');
    };

    window.addEventListener('h2t:cart-updated', handleCartUpdated);
    window.addEventListener('h2t:auth-changed', handleAuthChanged);
    window.addEventListener('h2t:open-cart-drawer', handleOpenDrawer);

    window.cartDrawer = {
      open: () => {
        setIsOpen(true);
        syncState();
        document.body.classList.add('overflow-hidden');
      },
      close: () => {
        setIsOpen(false);
        document.body.classList.remove('overflow-hidden');
      },
      toggle: () => {
        setIsOpen((prev) => {
          const next = !prev;
          if (next) {
            document.body.classList.add('overflow-hidden');
            syncState();
          } else {
            document.body.classList.remove('overflow-hidden');
          }
          return next;
        });
      },
    };

    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
        document.body.classList.remove('overflow-hidden');
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('h2t:cart-updated', handleCartUpdated);
      window.removeEventListener('h2t:auth-changed', handleAuthChanged);
      window.removeEventListener('h2t:open-cart-drawer', handleOpenDrawer);
      window.removeEventListener('keydown', handleKeyDown);
      delete window.cartDrawer;
    };
  }, [isOpen]);

  const handleClose = () => {
    setIsOpen(false);
    document.body.classList.remove('overflow-hidden');
  };

  const handleUpdateQuantity = async (id, size, color, newQty) => {
    await cartService.updateQuantity(id, size, color, newQty);
    syncState();
  };

  const handleRemoveItem = async (id, size, color) => {
    await cartService.removeItem(id, size, color);
    showToast({
      title: 'Đã xóa sản phẩm',
      message: 'Món đồ đã được bỏ khỏi giỏ hàng',
      type: 'info',
      duration: 2000,
    });
    syncState();
  };

  const handleApplyVoucher = async (codeToApply) => {
    const code = (codeToApply !== undefined ? codeToApply : voucherInput).trim();
    if (!code) return;
    const res = await cartService.applyVoucher(code);
    showToast({
      title: res.success ? 'Áp dụng mã thành công' : 'Không thể áp dụng',
      message: res.message,
      type: res.success ? 'success' : 'info',
    });
    setVoucherInput('');
    syncState();
  };

  const handleRemoveVoucher = () => {
    cartService.removeVoucher();
    showToast({
      title: 'Đã gỡ mã giảm giá',
      message: 'Mã khuyến mãi đã được bỏ khỏi đơn hàng',
      type: 'info',
      duration: 2000,
    });
    syncState();
  };

  const threshold = cartService.FREE_SHIPPING_THRESHOLD;
  const progressPercent = Math.min(100, Math.round((subtotal / threshold) * 100));
  const remainingForFreeShip = Math.max(0, threshold - subtotal);
  const isFreeShipEligible =
    subtotal >= threshold || (appliedVoucher && appliedVoucher.code === 'FREESHIP');

  const discount = cartService.getDiscountAmount(subtotal);
  const total = Math.max(0, subtotal - discount);

  const hasUnusedWelcomeVoucher =
    currentUser && currentUser.vouchers?.some((v) => v.code === 'THANHVIENMOI' && !v.isUsed);

  return (
    <div id="cart-drawer-root">
      {/* Backdrop Overlay */}
      <div
        id="cart-drawer-backdrop"
        onClick={handleClose}
        className={`fixed inset-0 z-[990] bg-black/50 backdrop-blur-xs transition-opacity duration-300 ${
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        aria-hidden="true"
      />

      {/* Side Slide-over Panel */}
      <aside
        id="cart-drawer-panel"
        className={`fixed top-0 right-0 bottom-0 z-[991] w-full max-w-md sm:max-w-lg bg-white shadow-2xl flex flex-col transform transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
        role="dialog"
        aria-modal="true"
        aria-label="Túi Mua Sắm"
      >
        {/* 1. Drawer Header */}
        <div className="px-6 py-4.5 border-b border-stone-200/80 flex items-center justify-between bg-white shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-ink text-white flex items-center justify-center text-xs font-bold shadow-xs">
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25c-.67 0-1.19-.578-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007z"
                />
              </svg>
            </div>
            <div>
              <h2 className="font-sans font-semibold text-base sm:text-lg text-ink flex items-center gap-2">
                <span>Túi Mua Sắm</span>
                <span className="text-xs font-normal text-stone bg-washi px-2 py-0.5 rounded-full border border-stone-200">
                  {count} món
                </span>
              </h2>
            </div>
          </div>

          {/* Close Button */}
          <button
            id="cart-drawer-close-btn"
            onClick={handleClose}
            className="w-10 h-10 min-w-[40px] min-h-[40px] rounded-full hover:bg-stone-100 flex items-center justify-center text-stone hover:text-ink transition cursor-pointer"
            title="Đóng giỏ hàng"
            aria-label="Đóng"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* 2. Free Shipping Progress Bar */}
        <div className="px-6 py-3 bg-washi/70 border-b border-stone-200/60 shrink-0">
          <div className="flex items-center justify-between text-xs mb-1.5 font-medium">
            {isFreeShipEligible ? (
              <span className="text-emerald-700 flex items-center gap-1.5">
                <svg
                  className="w-4 h-4 text-emerald-600 shrink-0"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <span>
                  Bạn đã được <strong>Miễn Phí Giao Hàng</strong> toàn quốc!
                </span>
              </span>
            ) : (
              <span className="text-stone">
                Mua thêm{' '}
                <strong className="text-crimson">
                  {cartService.formatPrice(remainingForFreeShip)}
                </strong>{' '}
                để được <strong className="text-ink">Freeship</strong>
              </span>
            )}
            <span
              className={
                isFreeShipEligible
                  ? 'text-emerald-600 font-bold'
                  : 'text-stone-500 font-mono text-[11px]'
              }
            >
              {progressPercent}%
            </span>
          </div>
          <div className="w-full h-1.5 bg-stone-200/80 rounded-full overflow-hidden">
            <div
              className={`h-full ${isFreeShipEligible ? 'bg-emerald-500' : 'bg-ink'} transition-all duration-500 ease-out rounded-full`}
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* 3. Scrollable Items Container */}
        <div className="flex-grow overflow-y-auto px-6 py-4 divide-y divide-stone-100">
          {items.length === 0 ? (
            /* Empty Cart View */
            <div className="h-full flex flex-col items-center justify-center text-center py-12 px-4 select-none">
              <div className="w-20 h-20 rounded-full bg-washi border border-stone-200/80 flex items-center justify-center text-stone-400 mb-4">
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
              <h3 className="text-base font-semibold text-ink mb-1">Túi đồ của bạn đang trống</h3>
              <p className="text-xs text-stone max-w-xs leading-relaxed mb-6 font-light">
                Khám phá bộ sưu tập trang phục LifeWear tối giản, chất liệu cao cấp và thiết kế vượt
                thời gian.
              </p>
              <Link
                to="/catalog"
                id="cart-drawer-explore-btn"
                onClick={handleClose}
                className="px-6 py-2.5 bg-ink text-white text-xs font-semibold rounded-full hover:bg-neutral-800 transition shadow-sm"
              >
                Khám Phá Sản Phẩm Ngay
              </Link>
            </div>
          ) : (
            /* Items List */
            <div className="space-y-4 pt-1 pb-4">
              {items.map((item) => (
                <div
                  key={`${item.id}-${item.size}-${item.color}`}
                  className="flex gap-4 group py-2 items-start"
                  data-item-id={item.id}
                  data-item-size={item.size}
                  data-item-color={item.color}
                >
                  {/* Thumbnail */}
                  <Link
                    to={`/product-detail?id=${item.id}`}
                    onClick={handleClose}
                    className="w-18 h-24 sm:w-20 sm:h-26 shrink-0 rounded-xl overflow-hidden bg-neutral-100 border border-stone-200/60 block relative"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover object-top group-hover:scale-105 transition duration-300"
                      loading="lazy"
                    />
                  </Link>

                  {/* Details */}
                  <div className="flex-grow flex flex-col justify-between min-h-[96px]">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          to={`/product-detail?id=${item.id}`}
                          onClick={handleClose}
                          className="text-xs sm:text-sm font-medium text-ink hover:text-crimson transition line-clamp-1 leading-snug"
                        >
                          {item.name}
                        </Link>
                        {/* Delete Button */}
                        <button
                          type="button"
                          onClick={() => handleRemoveItem(item.id, item.size, item.color)}
                          className="cart-item-remove-btn text-stone-400 hover:text-crimson p-1 transition cursor-pointer shrink-0"
                          title="Xóa khỏi giỏ hàng"
                        >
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
                              d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"
                            />
                          </svg>
                        </button>
                      </div>

                      {/* Variant Meta (Size + Color) */}
                      <div className="flex items-center gap-2 mt-1 text-[11px] text-stone">
                        <span className="bg-washi px-2 py-0.5 rounded-md border border-stone-200/80 font-medium text-ink">
                          Size: {item.size}
                        </span>
                        <span className="inline-flex items-center gap-1 bg-washi px-2 py-0.5 rounded-md border border-stone-200/80">
                          <span
                            className="w-2.5 h-2.5 rounded-full border border-black/20"
                            style={{ backgroundColor: item.color }}
                          />
                          <span className="text-[10px] uppercase font-mono">{item.color}</span>
                        </span>
                      </div>
                    </div>

                    {/* Price & Quantity Stepper */}
                    <div className="flex items-center justify-between mt-3">
                      <div className="font-semibold text-sm text-ink font-mono">
                        {cartService.formatPrice(item.price)}
                      </div>

                      {/* Quantity Stepper */}
                      <div className="inline-flex items-center border border-stone-200 rounded-lg bg-washi overflow-hidden">
                        <button
                          type="button"
                          onClick={() =>
                            handleUpdateQuantity(item.id, item.size, item.color, item.quantity - 1)
                          }
                          className="cart-qty-btn w-8 h-8 min-w-[32px] min-h-[32px] flex items-center justify-center text-stone hover:text-ink hover:bg-stone-200 transition text-xs font-bold cursor-pointer"
                          title="Giảm 1"
                        >
                          -
                        </button>
                        <span className="w-8 text-center text-xs font-semibold text-ink font-mono select-none">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            handleUpdateQuantity(item.id, item.size, item.color, item.quantity + 1)
                          }
                          className="cart-qty-btn w-8 h-8 min-w-[32px] min-h-[32px] flex items-center justify-center text-stone hover:text-ink hover:bg-stone-200 transition text-xs font-bold cursor-pointer"
                          title="Tăng 1"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 4. Voucher & Order Summary Footer */}
        {items.length > 0 && (
          <div className="px-6 py-4.5 bg-white border-t border-stone-200/80 space-y-4 shrink-0 shadow-[0_-8px_20px_rgba(0,0,0,0.03)]">
            {/* Voucher Section */}
            <div className="space-y-2">
              {appliedVoucher ? (
                <div className="flex items-center justify-between p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs">
                  <div className="flex items-center gap-2 text-emerald-800 font-medium">
                    <span className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[10px] font-bold">
                      ✓
                    </span>
                    <span>
                      Mã <strong>{appliedVoucher.code}</strong> (
                      {appliedVoucher.type === 'percentage'
                        ? `-${appliedVoucher.discount}%`
                        : `-${cartService.formatPrice(appliedVoucher.discount)}`}
                      )
                    </span>
                  </div>
                  <button
                    type="button"
                    id="cart-drawer-remove-voucher"
                    onClick={handleRemoveVoucher}
                    className="text-stone-400 hover:text-crimson transition p-1 text-[11px] font-medium underline"
                    title="Gỡ mã"
                  >
                    Gỡ bỏ
                  </button>
                </div>
              ) : !currentUser ? (
                <div className="p-2.5 bg-washi rounded-xl border border-subtle text-xs text-stone flex items-center justify-between">
                  <span>Đăng nhập để nhận voucher giảm 20%</span>
                  <button
                    type="button"
                    id="cart-drawer-login-btn"
                    onClick={() => {
                      handleClose();
                      if (window.openAuthModal) window.openAuthModal({ mode: 'login' });
                    }}
                    className="text-ink font-semibold underline hover:text-crimson transition cursor-pointer"
                  >
                    Đăng nhập
                  </button>
                </div>
              ) : (
                <>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      id="cart-drawer-voucher-input"
                      value={voucherInput}
                      onChange={(e) => setVoucherInput(e.target.value.toUpperCase())}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleApplyVoucher();
                        }
                      }}
                      placeholder="Nhập mã ưu đãi..."
                      className="flex-1 px-3.5 py-2 text-xs bg-washi rounded-xl border border-stone-200 uppercase focus:outline-none focus:border-ink font-mono"
                    />
                    <button
                      type="button"
                      id="cart-drawer-apply-voucher"
                      onClick={() => handleApplyVoucher()}
                      className="px-4 py-2 bg-ink hover:bg-neutral-800 text-white text-xs font-semibold rounded-xl transition cursor-pointer shrink-0"
                    >
                      Áp Dụng
                    </button>
                  </div>

                  {hasUnusedWelcomeVoucher && (
                    <div className="flex items-center gap-1.5 pt-1">
                      <span className="text-[11px] text-stone">Gợi ý:</span>
                      <button
                        type="button"
                        id="cart-quick-voucher-btn"
                        onClick={() => handleApplyVoucher('THANHVIENMOI')}
                        className="px-2 py-0.5 bg-rose-50 hover:bg-rose-100 text-crimson text-[11px] font-bold rounded-md border border-rose-200 transition cursor-pointer inline-flex items-center gap-1"
                      >
                        <span>🎁 THANHVIENMOI (-20%)</span>
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Price Summary Breakdown */}
            <div className="space-y-1.5 text-xs text-stone pt-2 border-t border-stone-100">
              <div className="flex justify-between">
                <span>Tạm tính:</span>
                <span className="font-mono text-ink font-medium">
                  {cartService.formatPrice(subtotal)}
                </span>
              </div>

              {discount > 0 && (
                <div className="flex justify-between text-emerald-600 font-medium">
                  <span>Giảm giá voucher:</span>
                  <span className="font-mono">-{cartService.formatPrice(discount)}</span>
                </div>
              )}

              <div className="flex justify-between items-baseline pt-2 border-t border-stone-200/60">
                <span className="text-sm font-semibold text-ink">Tổng thanh toán:</span>
                <div className="text-right">
                  <span className="text-lg font-bold text-crimson font-mono tracking-tight">
                    {cartService.formatPrice(total)}
                  </span>
                  <div className="text-[10px] text-stone-400 font-light">
                    (Chưa bao gồm phí ship nếu có)
                  </div>
                </div>
              </div>
            </div>

            {/* Primary Checkout CTA Button */}
            <div className="space-y-2 pt-1">
              <Link
                to="/checkout"
                id="cart-drawer-checkout-btn"
                onClick={handleClose}
                className="w-full min-h-[48px] py-3.5 bg-ink hover:bg-neutral-900 text-white font-semibold text-sm rounded-2xl flex items-center justify-center gap-2 transition shadow-md hover:shadow-lg active:scale-[0.99] cursor-pointer"
              >
                <span>Tiến Hành Thanh Toán</span>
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

              <button
                type="button"
                id="cart-drawer-continue-btn"
                onClick={handleClose}
                className="w-full py-2.5 text-center text-xs text-stone hover:text-ink transition cursor-pointer"
              >
                Hoặc tiếp tục mua sắm
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}

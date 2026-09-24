import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { cartService } from '../services/cartService.js';
import { authService } from '../services/authService.js';
import { showToast } from '../utils/toast.js';

const COLOR_NAMES = {
  '#FFFFFF': 'Trắng',
  '#1A1A1A': 'Đen',
  '#222222': 'Đen Than',
  '#2C2C2C': 'Đen Khói',
  '#2D3748': 'Xanh Than',
  '#1F2937': 'Xanh Midnight',
  '#8FA89B': 'Xanh Sage',
  '#A8D5BA': 'Xanh Bạc Hà',
  '#5A4638': 'Nâu Đất',
  '#5C4033': 'Nâu Gỗ',
  '#8B5A2B': 'Nâu Caramel',
  '#9E8A78': 'Be Sand',
  '#BFA588': 'Be Sữa',
  '#D3C5B4': 'Trắng Kem',
  '#D6D6D6': 'Xám Bạc',
  '#767676': 'Xám Xi Măng',
  '#F3C4C8': 'Hồng Pastel',
  '#EFEFEA': 'Trắng Ngà',
  '#EDEBE8': 'Trắng Linen',
  '#DCD6CD': 'Be Mộc',
  '#F7F7F5': 'Trắng Sữa',
  '#2E2E2E': 'Đen Tuyển',
  '#C2B280': 'Vàng Cát',
  '#2E4A3E': 'Xanh Rêu',
  '#242C3D': 'Xanh Navy',
  '#3D3D3D': 'Xám Đậm',
  '#B8A696': 'Nâu Nhạt',
  '#C4B7A6': 'Be Vintage',
  '#808080': 'Xám Tiêu Chuẩn',
};

function getColorName(hex) {
  if (!hex) return 'Tiêu chuẩn';
  const upper = String(hex).toUpperCase().trim();
  return COLOR_NAMES[upper] || hex;
}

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
        <div className="px-6 py-4 border-b border-subtle flex items-center justify-between bg-white shrink-0">
          <div className="flex items-center gap-3">
            {/* Official H2T Brand Shopping Bag Icon */}
            <div className="relative inline-flex flex-col items-center justify-center shrink-0 select-none group pt-1">
              {/* Bag Handle */}
              <svg
                className="w-5 h-2.5 -mb-0.5 text-ink relative z-0"
                viewBox="0 0 20 10"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M5 10V4C5 1.79086 7.23858 0 10 0C12.7614 0 15 1.79086 15 4V10"
                  stroke="#1A1A1A"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
              </svg>
              {/* Official H2T Brand Logo Badge */}
              <div className="w-8 h-8 rounded-[8px] bg-crimson text-white font-extrabold text-[12px] flex items-center justify-center shadow-[0_2px_6px_rgba(230,0,18,0.25)] tracking-[0.02em] leading-none relative z-10 transition-transform group-hover:scale-105">
                <span>H2T</span>
              </div>
            </div>
            <div>
              <h2 className="font-sans font-bold text-base sm:text-lg text-ink flex items-center gap-2.5 tracking-tight">
                <span>Túi Mua Sắm</span>
                <span className="text-xs font-bold text-ink bg-stone-100/90 px-2.5 py-0.5 rounded-full border border-stone-200/90 shadow-2xs">
                  {count} món
                </span>
              </h2>
            </div>
          </div>

          {/* Close Button */}
          <button
            id="cart-drawer-close-btn"
            onClick={handleClose}
            className="w-9 h-9 rounded-full bg-stone-100/70 hover:bg-stone-200/80 flex items-center justify-center text-stone-500 hover:text-ink transition cursor-pointer shadow-2xs active:scale-95"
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

        {/* 2. Free Shipping Progress Milestone Banner */}
        <div className="px-5 py-3.5 bg-gradient-to-r from-emerald-50/90 via-teal-50/40 to-emerald-50/90 border-b border-emerald-100 shrink-0">
          <div className="flex items-center justify-between text-xs mb-2">
            {isFreeShipEligible ? (
              <span className="text-emerald-900 font-semibold flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-xs text-[11px] shrink-0">
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                  </svg>
                </span>
                <span>
                  Bạn đã được <strong className="font-bold text-emerald-950 underline decoration-emerald-500">Miễn Phí Giao Hàng</strong> toàn quốc!
                </span>
              </span>
            ) : (
              <span className="text-stone-700 font-medium flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-stone-200 text-stone-600 flex items-center justify-center text-[10px] shrink-0">
                  🚚
                </span>
                <span>
                  Mua thêm <strong className="text-ink font-bold">{cartService.formatPrice(remainingForFreeShip)}</strong> để nhận <strong className="text-emerald-700 font-bold">Freeship</strong>
                </span>
              </span>
            )}
            <span
              className={
                isFreeShipEligible
                  ? 'text-emerald-800 font-bold font-mono text-xs bg-emerald-100/90 px-2 py-0.5 rounded-full border border-emerald-200/80 shadow-2xs'
                  : 'text-stone-600 font-bold font-mono text-xs bg-stone-100 px-2 py-0.5 rounded-full border border-stone-200'
              }
            >
              {progressPercent}%
            </span>
          </div>
          <div className="w-full h-2 bg-emerald-100/70 rounded-full overflow-hidden p-0.5">
            <div
              className={`h-full ${
                isFreeShipEligible
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-500'
                  : 'bg-gradient-to-r from-amber-500 to-emerald-500'
              } transition-all duration-500 ease-out rounded-full shadow-2xs`}
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* 3. Scrollable Items Container */}
        <div className="flex-grow overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            /* Empty Cart View with Official H2T Brand Bag */
            <div className="h-full flex flex-col items-center justify-center text-center py-12 px-4 select-none">
              <div className="relative inline-flex flex-col items-center justify-center shrink-0 mb-4 select-none group pt-2">
                {/* Large Bag Handle */}
                <svg
                  className="w-8 h-4 -mb-1 text-ink relative z-0"
                  viewBox="0 0 24 12"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M6 12V5C6 2.23858 8.68629 0 12 0C15.3137 0 18 2.23858 18 5V12"
                    stroke="#1A1A1A"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                </svg>
                {/* Large Brand Logo Body */}
                <div className="w-14 h-14 rounded-[12px] bg-crimson text-white font-extrabold text-xl flex items-center justify-center shadow-[0_4px_12px_rgba(230,0,18,0.3)] tracking-[0.02em] leading-none relative z-10 transition-transform group-hover:scale-105">
                  <span>H2T</span>
                </div>
              </div>
              <h3 className="text-base font-bold text-ink mb-1">Túi đồ của bạn đang trống</h3>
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
            /* Items List with Elevated Cards */
            <div className="space-y-3 pt-1 pb-4">
              {items.map((item) => (
                <div
                  key={`${item.id}-${item.size}-${item.color}`}
                  className="bg-stone-50/70 hover:bg-white rounded-[16px] p-3.5 border border-stone-200/90 hover:border-stone-300 shadow-[0_2px_8px_rgba(0,0,0,0.02)] hover:shadow-[0_4px_16px_rgba(0,0,0,0.06)] transition-all duration-200 flex gap-3.5 items-start group"
                  data-item-id={item.id}
                  data-item-size={item.size}
                  data-item-color={item.color}
                >
                  {/* Thumbnail */}
                  <Link
                    to={`/product-detail?id=${item.id}`}
                    onClick={handleClose}
                    className="w-20 h-26 sm:w-22 sm:h-28 shrink-0 rounded-[12px] overflow-hidden bg-neutral-100 border border-stone-200/80 block relative shadow-2xs group-hover:border-stone-400 transition"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300"
                      loading="lazy"
                    />
                  </Link>

                  {/* Details */}
                  <div className="flex-grow flex flex-col justify-between min-h-[104px]">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          to={`/product-detail?id=${item.id}`}
                          onClick={handleClose}
                          className="text-xs sm:text-sm font-bold text-ink hover:text-sand-dark transition line-clamp-1 leading-snug"
                        >
                          {item.name}
                        </Link>
                        {/* Delete Button */}
                        <button
                          type="button"
                          onClick={() => handleRemoveItem(item.id, item.size, item.color)}
                          className="cart-item-remove-btn w-7 h-7 rounded-full text-stone-400 hover:text-rose-600 hover:bg-rose-50 flex items-center justify-center transition cursor-pointer shrink-0 -mr-1 -mt-1"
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

                      {/* Variant Meta (Size + Color Name) */}
                      <div className="flex flex-wrap items-center gap-1.5 mt-2">
                        <span className="inline-flex items-center bg-white px-2.5 py-0.5 rounded-full border border-stone-200/90 text-[11px] font-semibold text-stone-700 shadow-2xs">
                          Size: {item.size}
                        </span>
                        <span className="inline-flex items-center gap-1.5 bg-white px-2.5 py-0.5 rounded-full border border-stone-200/90 text-[11px] font-semibold text-stone-700 shadow-2xs">
                          <span
                            className="w-2.5 h-2.5 rounded-full border border-black/20 shadow-2xs shrink-0"
                            style={{ backgroundColor: item.color }}
                          />
                          <span className="text-stone-700">{getColorName(item.color)}</span>
                        </span>
                      </div>
                    </div>

                    {/* Price & Quantity Stepper */}
                    <div className="flex items-center justify-between mt-3 pt-2 border-t border-stone-200/60">
                      <div className="font-extrabold text-base text-ink tracking-tight font-sans">
                        {cartService.formatPrice(item.price)}
                      </div>

                      {/* Quantity Stepper */}
                      <div className="inline-flex items-center bg-white border border-stone-200/90 rounded-full p-0.5 shadow-2xs">
                        <button
                          type="button"
                          onClick={() =>
                            handleUpdateQuantity(item.id, item.size, item.color, item.quantity - 1)
                          }
                          className="cart-qty-btn w-7 h-7 rounded-full flex items-center justify-center text-stone-600 hover:text-ink hover:bg-stone-100 transition text-xs font-bold active:scale-95 cursor-pointer"
                          title="Giảm 1"
                        >
                          -
                        </button>
                        <span className="w-7 text-center text-xs font-bold text-ink select-none">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            handleUpdateQuantity(item.id, item.size, item.color, item.quantity + 1)
                          }
                          className="cart-qty-btn w-7 h-7 rounded-full flex items-center justify-center text-stone-600 hover:text-ink hover:bg-stone-100 transition text-xs font-bold active:scale-95 cursor-pointer"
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
          <div className="px-5 py-4 bg-white border-t border-stone-200/90 space-y-3.5 shrink-0 shadow-[0_-10px_30px_rgba(0,0,0,0.04)]">
            {/* Voucher Section */}
            <div className="space-y-2">
              {appliedVoucher ? (
                <div className="flex items-center justify-between p-3 bg-emerald-50/90 border border-emerald-200/90 rounded-[14px] text-xs shadow-2xs">
                  <div className="flex items-center gap-2 text-emerald-800 font-semibold">
                    <span className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[11px] font-bold shadow-2xs">
                      ✓
                    </span>
                    <span>
                      Mã <span className="font-mono font-bold text-emerald-950 underline">{appliedVoucher.code}</span> (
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
                    className="text-stone-400 hover:text-crimson transition px-2 py-1 text-[11px] font-medium hover:bg-rose-50 rounded-md cursor-pointer"
                    title="Gỡ mã"
                  >
                    Gỡ bỏ
                  </button>
                </div>
              ) : !currentUser ? (
                <div className="p-3 bg-stone-50/80 rounded-[14px] border border-stone-200/80 text-xs text-stone-600 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <span>🎁</span>
                    <span>Đăng nhập để nhận voucher <strong>-20%</strong></span>
                  </span>
                  <button
                    type="button"
                    id="cart-drawer-login-btn"
                    onClick={() => {
                      handleClose();
                      if (window.openAuthModal) window.openAuthModal({ mode: 'login' });
                    }}
                    className="text-ink font-bold underline hover:text-sand-dark transition cursor-pointer text-xs"
                  >
                    Đăng nhập
                  </button>
                </div>
              ) : (
                <>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <span className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-stone-400">
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M9.568 3H5.25A2.25 2.25 0 003 5.25v4.318c0 .597.237 1.17.659 1.591l9.581 9.581c.699.699 1.78.872 2.607.386l5.456-3.21a2.25 2.25 0 00.772-1.077l1.79-5.37a2.25 2.25 0 00-.548-2.285l-9.58-9.58A2.25 2.25 0 0013.182 3H9.568z" />
                          <circle cx="7.5" cy="7.5" r="1.5" fill="currentColor" />
                        </svg>
                      </span>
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
                        placeholder="NHẬP MÃ ƯU ĐÃI..."
                        className="w-full pl-9 pr-3 py-2.5 text-xs bg-stone-50/90 rounded-[12px] border border-stone-200/90 placeholder:text-stone-400 focus:outline-none focus:border-ink focus:bg-white font-sans uppercase font-medium transition"
                      />
                    </div>
                    <button
                      type="button"
                      id="cart-drawer-apply-voucher"
                      onClick={() => handleApplyVoucher()}
                      className="px-4 py-2.5 bg-ink hover:bg-neutral-800 text-white text-xs font-semibold rounded-[12px] transition cursor-pointer shrink-0 shadow-2xs active:scale-95"
                    >
                      Áp Dụng
                    </button>
                  </div>

                  {hasUnusedWelcomeVoucher && (
                    <div className="flex items-center gap-1.5 pt-0.5">
                      <span className="text-[11px] text-stone-500 font-medium">Gợi ý:</span>
                      <button
                        type="button"
                        id="cart-quick-voucher-btn"
                        onClick={() => handleApplyVoucher('THANHVIENMOI')}
                        className="px-2.5 py-1 bg-amber-50 hover:bg-amber-100/80 text-amber-900 text-[11px] font-semibold rounded-lg border border-amber-200/80 transition cursor-pointer inline-flex items-center gap-1.5 shadow-2xs"
                      >
                        <span>🎁 THANHVIENMOI (-20%)</span>
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Dedicated Summary Card Box */}
            <div className="bg-stone-50/90 rounded-[16px] p-3.5 border border-stone-200/80 space-y-2 shadow-2xs">
              <div className="flex justify-between items-center text-xs text-stone-600">
                <span>Tạm tính:</span>
                <span className="text-ink font-semibold font-mono text-sm">
                  {cartService.formatPrice(subtotal)}
                </span>
              </div>

              {discount > 0 && (
                <div className="flex justify-between items-center text-xs text-emerald-700 font-semibold">
                  <span>Giảm giá voucher:</span>
                  <span className="font-mono text-sm">-{cartService.formatPrice(discount)}</span>
                </div>
              )}

              <div className="flex justify-between items-center text-xs text-stone-600">
                <span>Vận chuyển:</span>
                <span className={isFreeShipEligible ? 'text-emerald-700 font-bold' : 'text-stone-700 font-medium'}>
                  {isFreeShipEligible ? 'Miễn phí toàn quốc' : 'Tính ở bước thanh toán'}
                </span>
              </div>

              <div className="pt-2 border-t border-stone-200 flex justify-between items-baseline">
                <div>
                  <span className="text-sm font-bold text-ink block">Tổng thanh toán:</span>
                  <span className="text-[10px] text-stone-400 font-normal">
                    (Đã bao gồm thuế GTGT nếu có)
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-2xl font-black text-ink tracking-tight font-sans">
                    {cartService.formatPrice(total)}
                  </span>
                </div>
              </div>
            </div>

            {/* Primary Checkout CTA Button */}
            <div className="space-y-2 pt-1">
              <Link
                to="/checkout"
                id="cart-drawer-checkout-btn"
                onClick={handleClose}
                className="w-full min-h-[48px] py-3.5 bg-gradient-to-r from-ink via-stone-900 to-ink hover:from-black hover:to-neutral-900 text-white font-bold text-sm rounded-[14px] flex items-center justify-center gap-2.5 transition-all shadow-md hover:shadow-lg active:scale-[0.99] cursor-pointer group"
              >
                <span>Tiến Hành Thanh Toán</span>
                <svg
                  className="w-4 h-4 transform group-hover:translate-x-1 transition-transform"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"
                  />
                </svg>
              </Link>

              {/* Trust Badges */}
              <div className="flex items-center justify-center gap-3 pt-1 text-[10px] text-stone-400">
                <span className="flex items-center gap-1">🔒 Bảo mật thanh toán</span>
                <span>•</span>
                <span className="flex items-center gap-1">🚚 Giao nhanh toàn quốc</span>
                <span>•</span>
                <span className="flex items-center gap-1">✨ Đổi trả 30 ngày</span>
              </div>

              <button
                type="button"
                id="cart-drawer-continue-btn"
                onClick={handleClose}
                className="w-full py-1 text-center text-xs text-stone hover:text-ink transition cursor-pointer"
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

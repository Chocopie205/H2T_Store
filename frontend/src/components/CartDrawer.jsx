import React, { useState } from 'react';
import { useShop } from '../context/ShopContext';
import { X, Trash2, ShoppingBag, ArrowRight, Truck } from 'lucide-react';

export default function CartDrawer() {
  const {
    isCartOpen,
    setIsCartOpen,
    cart,
    removeFromCart,
    updateCartQuantity,
    cartTotal,
    formatVND,
    navigateTo,
    showToast,
    language
  } = useShop();

  const [promoCode, setPromoCode] = useState('');
  const [discount, setDiscount] = useState(0);

  if (!isCartOpen) return null;

  const FREE_SHIPPING_THRESHOLD = 1500000;
  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - cartTotal);
  const freeShippingProgress = Math.min(100, (cartTotal / FREE_SHIPPING_THRESHOLD) * 100);

  const handleApplyPromo = (e) => {
    e.preventDefault();
    if (promoCode.trim().toUpperCase() === 'H2TEDITORIAL') {
      setDiscount(0.1);
      showToast(language === 'vi' ? 'ĐÃ ÁP DỤNG MÃ GIẢM GIÁ (GIẢM 10%)' : 'PROMO CODE APPLIED (10% OFF)');
    } else {
      showToast(language === 'vi' ? 'MÃ GIẢM GIÁ KHÔNG HỢP LỆ' : 'INVALID PROMO CODE');
    }
  };

  const discountAmount = cartTotal * discount;
  const finalTotal = cartTotal - discountAmount;

  return (
    <div className="fixed inset-0 z-50 flex justify-end font-sans">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/70 backdrop-blur-sm transition-opacity animate-fadeIn"
        onClick={() => setIsCartOpen(false)}
      />

      {/* Cart Drawer Panel */}
      <div className="relative bg-white w-full max-w-[420px] h-full shadow-2xl z-10 flex flex-col justify-between border-l border-neutral-200 animate-fadeIn text-black">
        
        {/* Header */}
        <div className="p-6 border-b border-neutral-200 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <ShoppingBag size={20} className="text-black" />
            <h2 className="text-sm font-extrabold uppercase tracking-[0.25em] text-black" id="cartTitle">
              {language === 'vi' ? `GIỎ HÀNG (${cart.length})` : `YOUR BAG (${cart.length})`}
            </h2>
          </div>
          <button
            id="btnCloseCart"
            onClick={() => setIsCartOpen(false)}
            className="p-2 text-black hover:text-neutral-500 transition"
          >
            <X size={20} />
          </button>
        </div>

        {/* Free Shipping Progress Bar */}
        <div className="bg-neutral-50 p-4 border-b border-neutral-200 text-center" id="freeShippingBanner">
          <div className="flex items-center justify-center space-x-2 text-[11px] font-bold uppercase tracking-widest text-black mb-2">
            <Truck size={16} className="text-black" />
            <span id="freeShippingText">
              {remainingForFreeShipping > 0
                ? (language === 'vi'
                    ? `MUA THÊM ${formatVND(remainingForFreeShipping)} ĐỂ ĐƯỢC MIỄN PHÍ VẬN CHUYỂN`
                    : `ADD ${formatVND(remainingForFreeShipping)} FOR COMPLIMENTARY SHIPPING`)
                : (language === 'vi' ? 'BẠN ĐÃ ĐỦ ĐIỀU KIỆN MIỄN PHÍ VẬN CHUYỂN' : 'ELIGIBLE FOR COMPLIMENTARY SHIPPING')}
            </span>
          </div>
          <div className="w-full bg-neutral-200 h-1.5 overflow-hidden">
            <div
              id="freeShippingProgressBar"
              className="bg-black h-full transition-all duration-500"
              style={{ width: `${freeShippingProgress}%` }}
            />
          </div>
        </div>

        {/* Cart Items List */}
        <div className="flex-1 overflow-y-auto p-6 divide-y divide-neutral-200" id="cartItemList">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center text-neutral-500 space-y-4" id="emptyCartMessage">
              <ShoppingBag size={48} className="stroke-[1] text-black" />
              <p className="text-xs uppercase tracking-widest font-bold text-black">
                {language === 'vi' ? 'GIỎ HÀNG CỦA BẠN ĐANG TRỐNG' : 'YOUR BAG IS CURRENTLY EMPTY'}
              </p>
              <button
                id="btnExploreProducts"
                onClick={() => {
                  setIsCartOpen(false);
                  navigateTo('catalog', 'all');
                }}
                className="bg-black text-white py-3.5 px-8 text-xs font-extrabold uppercase tracking-[0.2em] hover:bg-neutral-800 transition-all duration-300"
              >
                {language === 'vi' ? 'KHÁM PHÁ SẢN PHẨM' : 'EXPLORE COLLECTION'}
              </button>
            </div>
          ) : (
            cart.map((item) => (
              <div key={item.cartItemId} id={`cart_item_${item.cartItemId}`} className="py-4 flex gap-4">
                {/* Item Thumbnail */}
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-20 h-24 object-cover object-center bg-[#F5F5F3] shrink-0 border border-neutral-200"
                />

                {/* Item Info */}
                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-black line-clamp-1">
                        {item.name}
                      </h3>
                      <button
                        id={`btn_remove_${item.cartItemId}`}
                        onClick={() => removeFromCart(item.cartItemId)}
                        className="text-neutral-400 hover:text-red-600 transition"
                        title="Xóa sản phẩm"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>

                    <div className="text-[10px] text-neutral-500 uppercase tracking-widest mt-1 space-x-2 font-medium">
                      <span>{language === 'vi' ? 'MÀU:' : 'COLOR:'} <strong className="text-black">{item.selectedColor}</strong></span>
                      <span>SIZE: <strong className="text-black">{item.selectedSize}</strong></span>
                    </div>
                  </div>

                  {/* Quantity & Price row */}
                  <div className="flex items-center justify-between mt-2">
                    <div className="flex border border-neutral-200">
                      <button
                        id={`btn_decrease_${item.cartItemId}`}
                        onClick={() => updateCartQuantity(item.cartItemId, item.quantity - 1)}
                        className="px-2.5 py-0.5 text-xs text-black hover:bg-neutral-100 font-bold"
                      >
                        -
                      </button>
                      <span id={`quantity_${item.cartItemId}`} className="px-3 py-0.5 text-xs font-bold">{item.quantity}</span>
                      <button
                        id={`btn_increase_${item.cartItemId}`}
                        onClick={() => updateCartQuantity(item.cartItemId, item.quantity + 1)}
                        className="px-2.5 py-0.5 text-xs text-black hover:bg-neutral-100 font-bold"
                      >
                        +
                      </button>
                    </div>

                    <span className="text-xs font-extrabold text-black" id={`price_${item.cartItemId}`}>
                      {formatVND(item.price * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer & Checkout CTA */}
        {cart.length > 0 && (
          <div className="p-6 border-t border-neutral-200 bg-white space-y-4" id="cartSummarySection">
            {/* Promo Code Form */}
            <form onSubmit={handleApplyPromo} className="flex gap-2">
              <input
                id="couponCode"
                name="couponCode"
                type="text"
                placeholder={language === 'vi' ? 'MÃ GIẢM GIÁ (VD: H2TEDITORIAL)' : 'PROMO CODE (E.G. H2TEDITORIAL)'}
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value)}
                className="flex-1 border-b border-neutral-300 text-xs px-2 py-1.5 uppercase placeholder-neutral-400 focus:border-black focus:outline-none"
              />
              <button
                id="btnApplyCoupon"
                type="submit"
                className="border border-black px-3.5 text-[11px] font-bold uppercase tracking-wider hover:bg-black hover:text-white transition"
              >
                {language === 'vi' ? 'ÁP DỤNG' : 'APPLY'}
              </button>
            </form>

            {/* Calculations */}
            <div className="space-y-1.5 text-xs pt-2">
              <div className="flex justify-between text-neutral-500 font-medium uppercase tracking-wider">
                <span>{language === 'vi' ? 'TẠM TÍNH:' : 'SUBTOTAL:'}</span>
                <span id="subtotal">{formatVND(cartTotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-red-600 font-bold uppercase tracking-wider">
                  <span>{language === 'vi' ? 'GIẢM GIÁ (10%):' : 'DISCOUNT (10%):'}</span>
                  <span id="discountAmount">-{formatVND(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-sm font-black text-black pt-2 border-t border-neutral-200 uppercase tracking-widest">
                <span>{language === 'vi' ? 'TỔNG CỘNG:' : 'TOTAL:'}</span>
                <span id="finalTotal">{formatVND(finalTotal)}</span>
              </div>
            </div>

            {/* Action Buttons: VIEW BAG & CHECKOUT */}
            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                id="btnViewBag"
                onClick={() => {
                  setIsCartOpen(false);
                  navigateTo('catalog', 'all');
                }}
                className="border border-black text-black py-3.5 px-4 text-xs font-extrabold uppercase tracking-widest hover:bg-black hover:text-white transition-all duration-300"
              >
                {language === 'vi' ? 'XEM SẢN PHẨM' : 'VIEW BAG'}
              </button>

              <button
                id="btnCheckout"
                onClick={() => {
                  setIsCartOpen(false);
                  navigateTo('checkout');
                }}
                className="bg-black text-white py-3.5 px-4 text-xs font-extrabold uppercase tracking-widest hover:bg-neutral-800 transition-all duration-300 flex items-center justify-center gap-1.5 shadow-md"
              >
                {language === 'vi' ? 'THANH TOÁN' : 'CHECKOUT'} <ArrowRight size={14} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

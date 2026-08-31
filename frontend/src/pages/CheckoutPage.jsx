import React, { useState } from 'react';
import { useShop } from '../context/ShopContext';
import {
  Check,
  ShieldCheck,
  ArrowRight,
  Truck,
  CreditCard,
  QrCode,
  Building,
  CheckCircle2,
  Sparkles,
  ShoppingBag,
  Tag,
  Clock,
  ArrowLeft
} from 'lucide-react';

export default function CheckoutPage() {
  const { cart, cartTotal, clearCart, formatVND, navigateTo, showToast, language, user, addOrder } = useShop();

  const [step, setStep] = useState(1); // 1: Shipping info | 2: Payment | 3: Success modal
  const [paymentMethod, setPaymentMethod] = useState('COD'); // 'COD' | 'BANK' | 'CARD'
  const [voucherCode, setVoucherCode] = useState('');
  const [discountAmount, setDiscountAmount] = useState(0);
  const [appliedVoucher, setAppliedVoucher] = useState(null);
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  // Shipping form fields
  const [formData, setFormData] = useState({
    fullName: user?.name || '',
    phone: user?.phone || '',
    email: user?.email || '',
    address: user?.address || '',
    city: 'Hà Nội',
    district: 'Đống Đa',
    notes: ''
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleShippingSubmit = (e) => {
    e.preventDefault();
    if (!formData.fullName.trim() || !formData.phone.trim() || !formData.address.trim()) {
      showToast(language === 'vi' ? 'VUI LÒNG ĐIỀN ĐẦY ĐỦ CÁC TRƯỜNG THÔNG TIN BẮT BUỘC' : 'PLEASE FILL ALL REQUIRED FIELDS');
      return;
    }
    setStep(2);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleApplyVoucher = (e) => {
    e.preventDefault();
    const code = voucherCode.trim().toUpperCase();
    if (!code) return;

    if (code === 'H2TNEW10' || code === 'H2TVIP10') {
      const disc = Math.round(cartTotal * 0.1);
      setDiscountAmount(disc);
      setAppliedVoucher(code);
      showToast(language === 'vi' ? `ĐÃ ÁP DỤNG MÃ ${code} GIẢM 10% (-${formatVND(disc)})` : `VOUCHER ${code} APPLIED (-10%)`);
    } else if (code === 'FREESHIP') {
      setDiscountAmount(35000);
      setAppliedVoucher('FREESHIP');
      showToast(language === 'vi' ? 'ĐÃ ÁP DỤNG MÃ MIỄN PHÍ VẬN CHUYỂN (-35.000₫)' : 'FREESHIP APPLIED');
    } else {
      showToast(language === 'vi' ? 'MÃ VOUCHER KHÔNG HỢP LỆ HOẶC ĐÃ HẾT HẠN' : 'INVALID OR EXPIRED VOUCHER CODE');
    }
  };

  const shippingFee = cartTotal >= 1500000 || appliedVoucher === 'FREESHIP' ? 0 : 35000;
  const finalTotal = Math.max(0, cartTotal + shippingFee - discountAmount);

  const handleCompleteOrder = () => {
    const shippingFeeVal = cartTotal >= 1500000 || appliedVoucher === 'FREESHIP' ? 0 : 35000;
    const finalTotalVal = Math.max(0, cartTotal + shippingFeeVal - discountAmount);
    const orderId = `H2T-${Math.floor(10000 + Math.random() * 90000)}`;

    const itemsSummary = cart.map(item => `${item.name} (${item.size || 'M'}) x${item.quantity}`).join(', ');

    const newOrderObj = {
      id: orderId,
      userId: user?.id || user?.email || 'guest',
      customer: (formData.fullName || user?.name || 'Khách hàng H2T').toUpperCase(),
      email: formData.email || user?.email || `${formData.phone || '0988776655'}@h2t.vn`,
      phone: formData.phone || user?.phone || '0988776655',
      address: `${formData.address || '51 Chùa Bộc'}, ${formData.district || 'Đống Đa'}, ${formData.city || 'Hà Nội'}`,
      date: new Date().toLocaleDateString('vi-VN'),
      total: finalTotalVal,
      subtotal: cartTotal,
      shippingFee: shippingFeeVal,
      discount: discountAmount,
      status: 'PROCESSING',
      paymentMethod: paymentMethod,
      items: itemsSummary,
      itemsList: [...cart]
    };

    addOrder(newOrderObj);
    setConfirmedOrder(newOrderObj);
    setStep(3);
    clearCart();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast(
      language === 'vi'
        ? `ĐẶT HÀNG THÀNH CÔNG! ĐƠN HÀNG #${orderId} ĐÃ ĐƯỢC LƯU VÀO HỆ THỐNG.`
        : `ORDER PLACED! #${orderId} SAVED TO SYSTEM.`
    );
  };

  return (
    <div className="bg-[#F8F9FB] text-neutral-900 min-h-screen font-sans selection:bg-black selection:text-white pb-24">
      
      {/* 1. HERO HEADER - LIGHT LUXURY */}
      <div className="relative bg-gradient-to-b from-[#FFFDF9] via-[#FAF6F0] to-[#F4EFE6] text-neutral-900 pt-12 pb-20 px-4 md:px-8 border-b border-amber-200/60 overflow-hidden shadow-xs">
        <div className="max-w-[1240px] mx-auto text-center relative z-10 space-y-4">
          <div className="inline-flex items-center gap-2 bg-amber-100/90 text-amber-950 border border-amber-300/80 px-4 py-1.5 rounded-full text-[11px] font-black uppercase tracking-[0.25em] shadow-2xs">
            <Sparkles size={13} className="text-amber-600" />
            <span>SECURE ENCRYPTED CHECKOUT</span>
          </div>

          <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black uppercase tracking-tight text-neutral-950">
            {language === 'vi' ? 'THANH TOÁN ĐƠN HÀNG' : 'ORDER CHECKOUT'}
          </h1>

          {/* Stepper */}
          <div className="flex items-center justify-center space-x-4 sm:space-x-8 pt-2">
            <div className={`flex items-center space-x-2 text-xs font-bold uppercase tracking-wider ${step >= 1 ? 'text-black' : 'text-neutral-400'}`}>
              <span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-mono font-black ${step >= 1 ? 'bg-black text-white shadow-xs' : 'bg-neutral-200 text-neutral-500'}`}>1</span>
              <span>{language === 'vi' ? 'Thông Tin Giao Hàng' : 'Shipping Info'}</span>
            </div>
            <span className="text-neutral-300">—</span>
            <div className={`flex items-center space-x-2 text-xs font-bold uppercase tracking-wider ${step >= 2 ? 'text-black' : 'text-neutral-400'}`}>
              <span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-mono font-black ${step >= 2 ? 'bg-black text-white shadow-xs' : 'bg-neutral-200 text-neutral-500'}`}>2</span>
              <span>{language === 'vi' ? 'Phương Thức Thanh Toán' : 'Payment Method'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. MAIN CHECKOUT CONTENT */}
      <div className="max-w-[1240px] mx-auto px-4 md:px-8 -mt-8 relative z-20">
        
        {step === 3 ? (
          /* Order Success Confirmation Screen */
          <div className="bg-white p-8 sm:p-14 rounded-3xl border border-neutral-200/80 shadow-xl text-center space-y-6 max-w-2xl mx-auto">
            <div className="w-20 h-20 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
              <CheckCircle2 size={42} />
            </div>

            <div className="space-y-2">
              <span className="text-[10px] font-black uppercase tracking-widest text-emerald-700 bg-emerald-100 px-3 py-1 rounded-full inline-block">
                ORDER CONFIRMED
              </span>
              <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-neutral-950">
                {language === 'vi' ? 'ĐẶT HÀNG THÀNH CÔNG!' : 'THANK YOU FOR YOUR ORDER!'}
              </h2>
              <p className="text-xs text-neutral-600 max-w-md mx-auto leading-relaxed font-medium">
                {language === 'vi'
                  ? 'Cảm ơn bạn đã lựa chọn H2T FASHION. Mã đơn hàng của bạn là '
                  : 'Your bespoke order has been processed. Order reference: '}
                <strong className="text-black font-mono">#{confirmedOrder?.id || 'H2T-88291'}</strong>.
                {language === 'vi' ? ' Đội ngũ CSKH sẽ liên hệ xác nhận trong 15 phút.' : ' Our concierge team will contact you shortly.'}
              </p>
            </div>

            {/* Detailed Order Breakdown Card */}
            <div className="bg-neutral-50 p-6 rounded-2xl border border-neutral-200/80 text-left space-y-4 text-xs">
              <div className="flex justify-between border-b border-neutral-200 pb-2.5">
                <span className="text-neutral-500">{language === 'vi' ? 'Người nhận:' : 'Recipient:'}</span>
                <span className="font-bold text-neutral-900">{confirmedOrder?.customer} ({confirmedOrder?.phone})</span>
              </div>
              <div className="flex justify-between border-b border-neutral-200 pb-2.5">
                <span className="text-neutral-500">{language === 'vi' ? 'Địa chỉ giao hàng:' : 'Address:'}</span>
                <span className="font-bold text-neutral-900 max-w-xs text-right">{confirmedOrder?.address}</span>
              </div>
              <div className="flex justify-between border-b border-neutral-200 pb-2.5">
                <span className="text-neutral-500">{language === 'vi' ? 'Phương thức thanh toán:' : 'Payment:'}</span>
                <span className="font-bold text-neutral-900">
                  {confirmedOrder?.paymentMethod === 'COD'
                    ? (language === 'vi' ? 'Thanh toán khi nhận hàng (COD)' : 'Cash on Delivery (COD)')
                    : confirmedOrder?.paymentMethod === 'BANK'
                    ? (language === 'vi' ? 'Chuyển khoản VietQR' : 'VietQR Bank Transfer')
                    : (language === 'vi' ? 'Thẻ Tín Dụng Quốc Tế' : 'Credit Card')}
                </span>
              </div>

              {/* Items List */}
              {confirmedOrder?.itemsList && confirmedOrder.itemsList.length > 0 && (
                <div className="border-b border-neutral-200 pb-3 space-y-2">
                  <span className="text-neutral-500 block font-bold">{language === 'vi' ? 'Sản phẩm đã đặt:' : 'Ordered Items:'}</span>
                  {confirmedOrder.itemsList.map((item, idx) => (
                    <div key={idx} className="flex justify-between items-center text-xs">
                      <div className="flex items-center gap-2">
                        {item.image && (
                          <img src={item.image} alt={item.name} className="w-9 h-11 object-cover rounded-md border border-neutral-200" />
                        )}
                        <div>
                          <span className="font-bold text-black block">{item.name}</span>
                          <span className="text-[10px] text-neutral-400">Size: {item.size || 'M'} • SL: {item.quantity}</span>
                        </div>
                      </div>
                      <span className="font-mono font-bold text-neutral-800">{formatVND(item.price * item.quantity)}</span>
                    </div>
                  ))}
                </div>
              )}

              <div className="space-y-1.5 pt-1">
                <div className="flex justify-between text-neutral-500 text-[11px]">
                  <span>{language === 'vi' ? 'Tạm tính:' : 'Subtotal:'}</span>
                  <span className="font-mono">{formatVND(confirmedOrder?.subtotal || 0)}</span>
                </div>
                <div className="flex justify-between text-neutral-500 text-[11px]">
                  <span>{language === 'vi' ? 'Phí vận chuyển:' : 'Shipping:'}</span>
                  <span className="font-mono">{confirmedOrder?.shippingFee === 0 ? (language === 'vi' ? 'MIỄN PHÍ' : 'FREE') : formatVND(confirmedOrder?.shippingFee || 35000)}</span>
                </div>
                {confirmedOrder?.discount > 0 && (
                  <div className="flex justify-between text-amber-700 font-bold text-[11px]">
                    <span>{language === 'vi' ? 'Giảm giá Voucher:' : 'Discount:'}</span>
                    <span className="font-mono">-{formatVND(confirmedOrder.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between border-t border-neutral-300 pt-2 text-sm font-black text-black">
                  <span>{language === 'vi' ? 'Tổng thanh toán:' : 'Total Amount:'}</span>
                  <span className="font-mono text-base text-amber-900">{formatVND(confirmedOrder?.total || 0)}</span>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <button
                onClick={() => navigateTo('profile')}
                className="w-full sm:w-auto bg-black hover:bg-neutral-800 text-white px-8 py-3.5 rounded-xl text-xs font-black uppercase tracking-widest transition shadow-md hover:scale-105"
              >
                {language === 'vi' ? 'XEM LỊCH SỬ ĐƠN HÀNG' : 'VIEW MY ORDERS'}
              </button>

              <button
                onClick={() => navigateTo('catalog')}
                className="w-full sm:w-auto bg-white hover:bg-neutral-100 text-neutral-900 border border-neutral-300 px-8 py-3.5 rounded-xl text-xs font-black uppercase tracking-widest transition"
              >
                {language === 'vi' ? 'TIẾP TỤC MUA SẮM' : 'CONTINUE SHOPPING'}
              </button>
            </div>
          </div>
        ) : (
          /* Standard Checkout Form Grid */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Left Column: Multi-Step Forms (7 Cols) */}
            <div className="lg:col-span-7 space-y-6">
              
              {step === 1 && (
                <form onSubmit={handleShippingSubmit} className="bg-white p-7 sm:p-10 rounded-3xl border border-neutral-200/80 shadow-md space-y-6">
                  <div className="border-b border-neutral-100 pb-4">
                    <h3 className="text-base font-black uppercase tracking-tight text-neutral-950">
                      {language === 'vi' ? '1. THÔNG TIN GIAO HÀNG' : '1. SHIPPING ADDRESS'}
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-black uppercase tracking-wider text-neutral-600 mb-1">
                        {language === 'vi' ? 'HỌ VÀ TÊN *' : 'FULL NAME *'}
                      </label>
                      <input
                        type="text"
                        name="fullName"
                        required
                        value={formData.fullName}
                        onChange={handleInputChange}
                        placeholder={language === 'vi' ? 'Nguyễn Văn A' : 'John Doe'}
                        className="w-full bg-neutral-50 border border-neutral-300 focus:border-black focus:bg-white p-3.5 rounded-xl text-xs font-bold uppercase transition outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-black uppercase tracking-wider text-neutral-600 mb-1">
                        {language === 'vi' ? 'SỐ ĐIỆN THOẠI *' : 'PHONE NUMBER *'}
                      </label>
                      <input
                        type="tel"
                        name="phone"
                        required
                        value={formData.phone}
                        onChange={handleInputChange}
                        placeholder="0988 776 655"
                        className="w-full bg-neutral-50 border border-neutral-300 focus:border-black focus:bg-white p-3.5 rounded-xl text-xs font-mono font-bold transition outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-wider text-neutral-600 mb-1">
                      {language === 'vi' ? 'EMAIL NHẬN HÓA ĐƠN' : 'EMAIL ADDRESS'}
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      placeholder="email@domain.com"
                      className="w-full bg-neutral-50 border border-neutral-300 focus:border-black focus:bg-white p-3.5 rounded-xl text-xs font-medium transition outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-wider text-neutral-600 mb-1">
                      {language === 'vi' ? 'ĐỊA CHỈ NHẬN HÀNG (SỐ NHÀ, TÊN ĐƯỜNG) *' : 'STREET ADDRESS *'}
                    </label>
                    <input
                      type="text"
                      name="address"
                      required
                      value={formData.address}
                      onChange={handleInputChange}
                      placeholder={language === 'vi' ? 'Số 51 Chùa Bộc, Phường Quang Trung...' : '123 Luxury Blvd...'}
                      className="w-full bg-neutral-50 border border-neutral-300 focus:border-black focus:bg-white p-3.5 rounded-xl text-xs font-medium transition outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-black uppercase tracking-wider text-neutral-600 mb-1">
                        {language === 'vi' ? 'TỈNH / THÀNH PHỐ' : 'CITY'}
                      </label>
                      <select
                        name="city"
                        value={formData.city}
                        onChange={handleInputChange}
                        className="w-full bg-neutral-50 border border-neutral-300 focus:border-black focus:bg-white p-3.5 rounded-xl text-xs font-bold transition outline-none"
                      >
                        <option value="Hà Nội">Hà Nội</option>
                        <option value="TP. Hồ Chí Minh">TP. Hồ Chí Minh</option>
                        <option value="Đà Nẵng">Đà Nẵng</option>
                        <option value="Hải Phòng">Hải Phòng</option>
                        <option value="Cần Thơ">Cần Thơ</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] font-black uppercase tracking-wider text-neutral-600 mb-1">
                        {language === 'vi' ? 'GHI CHÚ GIAO HÀNG' : 'DELIVERY NOTES'}
                      </label>
                      <input
                        type="text"
                        name="notes"
                        value={formData.notes}
                        onChange={handleInputChange}
                        placeholder={language === 'vi' ? 'Giao giờ hành chính...' : 'Leave at door...'}
                        className="w-full bg-neutral-50 border border-neutral-300 focus:border-black focus:bg-white p-3.5 rounded-xl text-xs font-medium transition outline-none"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-black hover:bg-neutral-800 text-white py-4 rounded-xl text-xs font-black uppercase tracking-widest transition shadow-md flex items-center justify-center gap-2 hover:scale-[1.01]"
                  >
                    <span>{language === 'vi' ? 'TIẾP TỤC ĐẾN BƯỚC THANH TOÁN' : 'PROCEED TO PAYMENT'}</span>
                    <ArrowRight size={15} />
                  </button>
                </form>
              )}

              {step === 2 && (
                <div className="bg-white p-7 sm:p-10 rounded-3xl border border-neutral-200/80 shadow-md space-y-6">
                  <div className="flex items-center justify-between border-b border-neutral-100 pb-4">
                    <h3 className="text-base font-black uppercase tracking-tight text-neutral-950">
                      {language === 'vi' ? '2. PHƯƠNG THỨC THANH TOÁN' : '2. PAYMENT METHOD'}
                    </h3>
                    <button
                      onClick={() => setStep(1)}
                      className="text-xs font-bold text-neutral-500 hover:text-black flex items-center gap-1"
                    >
                      <ArrowLeft size={13} /> {language === 'vi' ? 'Sửa địa chỉ' : 'Edit info'}
                    </button>
                  </div>

                  {/* Payment Options */}
                  <div className="space-y-3">
                    
                    {/* COD Option */}
                    <div
                      onClick={() => setPaymentMethod('COD')}
                      className={`p-5 rounded-2xl border-2 cursor-pointer transition-all flex items-center justify-between ${
                        paymentMethod === 'COD'
                          ? 'border-black bg-neutral-50 shadow-sm'
                          : 'border-neutral-200 hover:border-neutral-300'
                      }`}
                    >
                      <div className="flex items-center gap-3.5">
                        <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
                          <Truck size={20} />
                        </div>
                        <div>
                          <span className="text-xs font-black uppercase text-neutral-950 block">
                            {language === 'vi' ? 'Thanh Toán Khi Nhận Hàng (COD)' : 'Cash on Delivery (COD)'}
                          </span>
                          <span className="text-[11px] text-neutral-500">
                            {language === 'vi' ? 'Được kiểm tra và thử đồ trước khi thanh toán' : 'Try-on and inspect garments before payment'}
                          </span>
                        </div>
                      </div>
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${paymentMethod === 'COD' ? 'border-black bg-black' : 'border-neutral-300'}`}>
                        {paymentMethod === 'COD' && <div className="w-2 h-2 rounded-full bg-white" />}
                      </div>
                    </div>

                    {/* VietQR Bank Transfer */}
                    <div
                      onClick={() => setPaymentMethod('BANK')}
                      className={`p-5 rounded-2xl border-2 cursor-pointer transition-all flex items-center justify-between ${
                        paymentMethod === 'BANK'
                          ? 'border-black bg-neutral-50 shadow-sm'
                          : 'border-neutral-200 hover:border-neutral-300'
                      }`}
                    >
                      <div className="flex items-center gap-3.5">
                        <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
                          <QrCode size={20} />
                        </div>
                        <div>
                          <span className="text-xs font-black uppercase text-neutral-950 block">
                            {language === 'vi' ? 'Chuyển Khoản Ngân Hàng Tức Thì (VietQR)' : 'Instant VietQR Transfer'}
                          </span>
                          <span className="text-[11px] text-neutral-500">
                            {language === 'vi' ? 'Quét mã QR 24/7 tự động xác nhận trong 3 giây' : 'Scan dynamic QR code with any banking app'}
                          </span>
                        </div>
                      </div>
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${paymentMethod === 'BANK' ? 'border-black bg-black' : 'border-neutral-300'}`}>
                        {paymentMethod === 'BANK' && <div className="w-2 h-2 rounded-full bg-white" />}
                      </div>
                    </div>

                    {/* Credit Card */}
                    <div
                      onClick={() => setPaymentMethod('CARD')}
                      className={`p-5 rounded-2xl border-2 cursor-pointer transition-all flex items-center justify-between ${
                        paymentMethod === 'CARD'
                          ? 'border-black bg-neutral-50 shadow-sm'
                          : 'border-neutral-200 hover:border-neutral-300'
                      }`}
                    >
                      <div className="flex items-center gap-3.5">
                        <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
                          <CreditCard size={20} />
                        </div>
                        <div>
                          <span className="text-xs font-black uppercase text-neutral-950 block">
                            {language === 'vi' ? 'Thẻ Quốc Tế (Visa / Mastercard / JCB)' : 'International Credit Cards'}
                          </span>
                          <span className="text-[11px] text-neutral-500">
                            {language === 'vi' ? 'Bảo mật chuẩn mã hóa SSL 256-bit' : '256-bit SSL encrypted gateway'}
                          </span>
                        </div>
                      </div>
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${paymentMethod === 'CARD' ? 'border-black bg-black' : 'border-neutral-300'}`}>
                        {paymentMethod === 'CARD' && <div className="w-2 h-2 rounded-full bg-white" />}
                      </div>
                    </div>

                  </div>

                  <button
                    type="button"
                    onClick={handleCompleteOrder}
                    className="w-full bg-black hover:bg-neutral-800 text-white py-4 rounded-xl text-xs font-black uppercase tracking-widest transition shadow-md flex items-center justify-center gap-2 hover:scale-[1.01]"
                  >
                    <span>{language === 'vi' ? 'HOÀN TẤT ĐẶT HÀNG' : 'PLACE ORDER NOW'}</span>
                    <Check size={16} />
                  </button>
                </div>
              )}

            </div>

            {/* Right Column: Order Summary (5 Cols) */}
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-white p-7 rounded-3xl border border-neutral-200/80 shadow-md space-y-6 sticky top-24">
                
                <h3 className="text-sm font-black uppercase tracking-wider text-neutral-950 border-b border-neutral-100 pb-3 flex items-center justify-between">
                  <span>{language === 'vi' ? 'TÓM TẮT ĐƠN HÀNG' : 'ORDER SUMMARY'}</span>
                  <span className="text-xs font-bold text-neutral-500">({cart.length} {language === 'vi' ? 'mục' : 'items'})</span>
                </h3>

                {/* Items preview */}
                <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                  {cart.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-3 text-xs border-b border-neutral-100 pb-3">
                      <div className="w-14 h-16 rounded-lg bg-neutral-100 overflow-hidden shrink-0 border border-neutral-200">
                        <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold text-neutral-900 truncate">{item.name}</h4>
                        <span className="text-[11px] text-neutral-500 block">
                          Size: {item.selectedSize} • {item.selectedColor} • x{item.quantity}
                        </span>
                        <span className="font-mono font-black text-neutral-950 text-xs">
                          {formatVND(item.price * item.quantity)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Voucher Promo Input */}
                <form onSubmit={handleApplyVoucher} className="flex gap-2">
                  <input
                    type="text"
                    value={voucherCode}
                    onChange={(e) => setVoucherCode(e.target.value)}
                    placeholder="H2TNEW10, FREESHIP..."
                    className="flex-1 bg-neutral-50 border border-neutral-300 focus:border-black p-2.5 rounded-xl text-xs font-mono uppercase font-bold outline-none"
                  />
                  <button
                    type="submit"
                    className="bg-black hover:bg-neutral-800 text-white px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition"
                  >
                    {language === 'vi' ? 'ÁP DỤNG' : 'APPLY'}
                  </button>
                </form>

                {/* Pricing Calculation */}
                <div className="space-y-2 text-xs border-t border-neutral-100 pt-3">
                  <div className="flex justify-between text-neutral-600">
                    <span>{language === 'vi' ? 'Tạm tính:' : 'Subtotal:'}</span>
                    <span className="font-mono font-bold">{formatVND(cartTotal)}</span>
                  </div>

                  <div className="flex justify-between text-neutral-600">
                    <span>{language === 'vi' ? 'Phí vận chuyển hỏa tốc:' : 'Express Delivery:'}</span>
                    <span className="font-mono font-bold">
                      {shippingFee === 0 ? (language === 'vi' ? 'MIỄN PHÍ' : 'FREE') : formatVND(shippingFee)}
                    </span>
                  </div>

                  {discountAmount > 0 && (
                    <div className="flex justify-between text-emerald-700 font-bold">
                      <span>{language === 'vi' ? 'Giảm giá Voucher:' : 'Voucher Discount:'}</span>
                      <span className="font-mono">-{formatVND(discountAmount)}</span>
                    </div>
                  )}

                  <div className="flex justify-between text-base font-black text-neutral-950 border-t border-neutral-200 pt-3">
                    <span>{language === 'vi' ? 'TỔNG CỘNG:' : 'GRAND TOTAL:'}</span>
                    <span className="font-mono text-xl">{formatVND(finalTotal)}</span>
                  </div>
                </div>

              </div>
            </div>

          </div>
        )}

      </div>

    </div>
  );
}

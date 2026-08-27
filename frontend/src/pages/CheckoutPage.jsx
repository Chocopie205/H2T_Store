import React, { useState } from 'react';
import { useShop } from '../context/ShopContext';
import { Check, ShieldCheck, ArrowRight, Truck, CreditCard, QrCode, Building, CheckCircle2 } from 'lucide-react';

export default function CheckoutPage() {
  const { cart, cartTotal, clearCart, formatVND, navigateTo } = useShop();

  const [step, setStep] = useState(1); // 1: Shipping info | 2: Payment | 3: Success modal
  const [paymentMethod, setPaymentMethod] = useState('COD'); // 'COD' | 'BANK' | 'CARD'

  // Shipping form fields
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    email: '',
    address: '',
    city: 'Hà Nội',
    district: 'Ba Đình',
    notes: ''
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleShippingSubmit = (e) => {
    e.preventDefault();
    if (!formData.fullName || !formData.phone || !formData.address) {
      alert('Vui lòng điền đầy đủ các thông tin giao hàng bắt buộc.');
      return;
    }
    setStep(2);
  };

  const handleCompleteOrder = () => {
    setStep(3);
    clearCart();
  };

  const shippingFee = cartTotal >= 1500000 ? 0 : 35000;
  const finalTotal = cartTotal + shippingFee;

  return (
    <div className="max-w-[1440px] mx-auto px-4 md:px-8 py-10">
      {/* Checkout Header */}
      <div className="mb-10 text-center pb-8 border-b border-h2t-border">
        <span className="text-[10px] font-bold tracking-[0.3em] uppercase text-h2t-gray block mb-2">
          H2T FASHION EDITORIAL CHECKOUT
        </span>
        <h1 className="text-3xl font-black uppercase tracking-wider text-h2t-dark">
          Thanh Toán Đơn Hàng
        </h1>
        
        {/* Step Indicator */}
        <div className="flex items-center justify-center space-x-8 mt-6">
          <div className={`flex items-center space-x-2 text-xs font-bold uppercase tracking-editorial ${step >= 1 ? 'text-h2t-dark' : 'text-gray-400'}`}>
            <span className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] ${step >= 1 ? 'bg-h2t-dark text-white' : 'bg-gray-200 text-gray-500'}`}>1</span>
            <span>Thông Tin Giao Hàng</span>
          </div>
          <span className="text-gray-300">—</span>
          <div className={`flex items-center space-x-2 text-xs font-bold uppercase tracking-editorial ${step >= 2 ? 'text-h2t-dark' : 'text-gray-400'}`}>
            <span className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] ${step >= 2 ? 'bg-h2t-dark text-white' : 'bg-gray-200 text-gray-500'}`}>2</span>
            <span>Phương Thức Thanh Toán</span>
          </div>
        </div>
      </div>

      {step === 3 ? (
        /* Order Success Screen */
        <div id="orderSuccessModal" className="max-w-2xl mx-auto bg-white border border-h2t-border p-8 md:p-12 text-center space-y-6">
          <div className="w-16 h-16 bg-green-100 text-green-700 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle2 size={40} />
          </div>
          <h2 className="text-2xl font-black uppercase tracking-wider text-h2t-dark" id="orderSuccessTitle">
            Đặt Hàng Thành Công!
          </h2>
          <p className="text-xs text-h2t-gray max-w-md mx-auto leading-relaxed">
            Cảm ơn bạn đã tin tưởng lựa chọn H2T FASHION. Mã đơn hàng của bạn là <strong className="text-h2t-dark" id="orderIdDisplay">#H2T-{Math.floor(100000 + Math.random() * 900000)}</strong>. Đội ngũ CSKH sẽ liên hệ xác nhận trong thời gian sớm nhất.
          </p>
          <div className="pt-4 border-t border-h2t-border">
            <button
              id="btnBackToHome"
              onClick={() => navigateTo('home')}
              className="bg-h2t-dark text-white py-3.5 px-8 text-xs font-bold uppercase tracking-editorial hover:bg-gray-800 transition"
            >
              Trở Về Trang Chủ
            </button>
          </div>
        </div>
      ) : (
        /* Standard 2-Step Checkout Grid */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Left Main Form (7 Cols) */}
          <div className="lg:col-span-7 space-y-8">
            {step === 1 && (
              <form id="formShipping" onSubmit={handleShippingSubmit} className="space-y-6 bg-white p-6 border border-h2t-border">
                <h3 className="text-sm font-bold uppercase tracking-editorial text-h2t-dark border-b border-h2t-border pb-3">
                  Thông Tin Người Nhận
                </h3>

                <div className="space-y-4 text-xs">
                  <div>
                    <label className="block uppercase font-bold text-h2t-dark mb-1">
                      Họ Và Tên Khách Hàng *
                    </label>
                    <input
                      id="txtName"
                      type="text"
                      name="fullName"
                      placeholder="VD: NGUYỄN VĂN A"
                      value={formData.fullName}
                      onChange={handleInputChange}
                      required
                      className="w-full border-b border-h2t-border py-2 text-xs uppercase focus:border-h2t-dark focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block uppercase font-bold text-h2t-dark mb-1">
                        Số Điện Thoại *
                      </label>
                      <input
                        id="txtPhone"
                        type="tel"
                        name="phone"
                        placeholder="VD: 0988 123 456"
                        value={formData.phone}
                        onChange={handleInputChange}
                        required
                        className="w-full border-b border-h2t-border py-2 text-xs uppercase focus:border-h2t-dark focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block uppercase font-bold text-h2t-dark mb-1">
                        Địa Chỉ Email
                      </label>
                      <input
                        id="txtEmail"
                        type="email"
                        name="email"
                        placeholder="VD: EMAIL@EXAMPLE.COM"
                        value={formData.email}
                        onChange={handleInputChange}
                        className="w-full border-b border-h2t-border py-2 text-xs uppercase focus:border-h2t-dark focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block uppercase font-bold text-h2t-dark mb-1">
                      Địa Chỉ Nhận Hàng Chi Tiết *
                    </label>
                    <input
                      id="txtAddress"
                      type="text"
                      name="address"
                      placeholder="Số nhà, Tên đường, Phường/Xã..."
                      value={formData.address}
                      onChange={handleInputChange}
                      required
                      className="w-full border-b border-h2t-border py-2 text-xs focus:border-h2t-dark focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block uppercase font-bold text-h2t-dark mb-1">
                        Tỉnh / Thành Phố
                      </label>
                      <select
                        id="selectCity"
                        name="city"
                        value={formData.city}
                        onChange={handleInputChange}
                        className="w-full border-b border-h2t-border py-2 text-xs focus:border-h2t-dark focus:outline-none uppercase"
                      >
                        <option value="Hà Nội">Hà Nội</option>
                        <option value="TP. Hồ Chí Minh">TP. Hồ Chí Minh</option>
                        <option value="Đà Nẵng">Đà Nẵng</option>
                        <option value="Hải Phòng">Hải Phòng</option>
                      </select>
                    </div>
                    <div>
                      <label className="block uppercase font-bold text-h2t-dark mb-1">
                        Ghi Chú Đơn Hàng (Nếu Có)
                      </label>
                      <input
                        id="txtNotes"
                        type="text"
                        name="notes"
                        placeholder="Ghi chú cho shipper..."
                        value={formData.notes}
                        onChange={handleInputChange}
                        className="w-full border-b border-h2t-border py-2 text-xs focus:border-h2t-dark focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-h2t-border flex justify-end">
                  <button
                    id="btnToPayment"
                    type="submit"
                    className="bg-h2t-dark text-white py-3.5 px-8 text-xs font-bold uppercase tracking-editorial hover:bg-gray-800 transition flex items-center gap-2"
                  >
                    Tiếp Tục Chọn Thanh Toán <ArrowRight size={16} />
                  </button>
                </div>
              </form>
            )}

            {step === 2 && (
              <div className="space-y-6 bg-white p-6 border border-h2t-border" id="sectionPayment">
                <div className="flex justify-between items-center border-b border-h2t-border pb-3">
                  <h3 className="text-sm font-bold uppercase tracking-editorial text-h2t-dark">
                    Phương Thức Thanh Toán
                  </h3>
                  <button
                    id="btnBackToShipping"
                    onClick={() => setStep(1)}
                    className="text-xs text-h2t-gray hover:text-h2t-dark underline font-bold uppercase"
                  >
                    Sửa Thông Tin Vận Chuyển
                  </button>
                </div>

                {/* Methods options */}
                <div className="space-y-3" id="paymentMethodList">
                  {/* COD */}
                  <label
                    id="radioCOD"
                    data-method="COD"
                    onClick={() => setPaymentMethod('COD')}
                    className={`flex items-center justify-between p-4 border cursor-pointer transition ${
                      paymentMethod === 'COD' ? 'border-h2t-dark bg-h2t-secondary' : 'border-h2t-border hover:border-gray-400'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <Truck size={20} className="text-h2t-dark" />
                      <div>
                        <span className="text-xs font-bold uppercase text-h2t-dark block">
                          Thanh Toán Khi Nhận Hàng (COD)
                        </span>
                        <span className="text-[11px] text-h2t-gray block">
                          Khách hàng kiểm tra sản phẩm trước khi thanh toán cho Shipper.
                        </span>
                      </div>
                    </div>
                    {paymentMethod === 'COD' && <Check size={18} className="text-h2t-dark" />}
                  </label>

                  {/* Bank Transfer / VietQR */}
                  <label
                    id="radioBanking"
                    data-method="BANK"
                    onClick={() => setPaymentMethod('BANK')}
                    className={`flex items-center justify-between p-4 border cursor-pointer transition ${
                      paymentMethod === 'BANK' ? 'border-h2t-dark bg-h2t-secondary' : 'border-h2t-border hover:border-gray-400'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <QrCode size={20} className="text-h2t-dark" />
                      <div>
                        <span className="text-xs font-bold uppercase text-h2t-dark block">
                          Chuyển Khoản Ngân Hàng Quick QR
                        </span>
                        <span className="text-[11px] text-h2t-gray block">
                          Quét mã QR VietQR tự động qua ứng dụng Mobile Banking.
                        </span>
                      </div>
                    </div>
                    {paymentMethod === 'BANK' && <Check size={18} className="text-h2t-dark" />}
                  </label>

                  {/* Credit Card */}
                  <label
                    id="radioCard"
                    data-method="CARD"
                    onClick={() => setPaymentMethod('CARD')}
                    className={`flex items-center justify-between p-4 border cursor-pointer transition ${
                      paymentMethod === 'CARD' ? 'border-h2t-dark bg-h2t-secondary' : 'border-h2t-border hover:border-gray-400'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <CreditCard size={20} className="text-h2t-dark" />
                      <div>
                        <span className="text-xs font-bold uppercase text-h2t-dark block">
                          Thẻ Quốc Tế (Visa / Mastercard / JCB)
                        </span>
                        <span className="text-[11px] text-h2t-gray block">
                          Cổng thanh toán bảo mật tiêu chuẩn quốc tế.
                        </span>
                      </div>
                    </div>
                    {paymentMethod === 'CARD' && <Check size={18} className="text-h2t-dark" />}
                  </label>
                </div>

                {/* Final Order CTA */}
                <div className="pt-4 border-t border-h2t-border flex justify-between items-center">
                  <button
                    id="btnBackToStep1"
                    onClick={() => setStep(1)}
                    className="text-xs font-bold uppercase text-h2t-gray hover:text-h2t-dark"
                  >
                    Quay Lại
                  </button>

                  <button
                    id="btnPlaceOrder"
                    onClick={handleCompleteOrder}
                    className="bg-h2t-dark text-white py-3.5 px-8 text-xs font-bold uppercase tracking-editorial hover:bg-gray-800 transition"
                  >
                    Xác Nhận &amp; Đặt Hàng ({formatVND(finalTotal)})
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right Sidebar: Order Items Summary (5 Cols) */}
          <div className="lg:col-span-5 bg-white p-6 border border-h2t-border h-fit space-y-6" id="orderSummaryContainer">
            <h3 className="text-sm font-bold uppercase tracking-editorial text-h2t-dark border-b border-h2t-border pb-3">
              Tóm Tắt Đơn Hàng ({cart.length})
            </h3>

            {/* List */}
            <div className="divide-y divide-h2t-border max-h-80 overflow-y-auto pr-1" id="orderSummaryItems">
              {cart.map((item) => (
                <div key={item.cartItemId} className="py-3 flex gap-3">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-14 h-18 object-cover border border-h2t-border bg-h2t-secondary shrink-0"
                  />
                  <div className="flex-1 flex flex-col justify-between text-xs">
                    <div>
                      <h4 className="font-bold uppercase text-h2t-dark line-clamp-1">{item.name}</h4>
                      <p className="text-[11px] text-h2t-gray mt-0.5">
                        Màu: {item.selectedColor} | Size: {item.selectedSize} | SL: {item.quantity}
                      </p>
                    </div>
                    <span className="font-bold text-h2t-dark text-right">
                      {formatVND(item.price * item.quantity)}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Pricing Details */}
            <div className="pt-4 border-t border-h2t-border space-y-2 text-xs" id="orderSummaryPricing">
              <div className="flex justify-between text-h2t-gray">
                <span>Tạm Tính:</span>
                <span id="orderSummarySubtotal">{formatVND(cartTotal)}</span>
              </div>
              <div className="flex justify-between text-h2t-gray">
                <span>Phí Vận Chuyển:</span>
                <span id="orderSummaryShippingFee">{shippingFee === 0 ? 'MIỄN PHÍ' : formatVND(shippingFee)}</span>
              </div>
              <div className="flex justify-between text-sm font-extrabold text-h2t-dark pt-3 border-t border-h2t-border">
                <span className="uppercase tracking-editorial">TỔNG THANH TOÁN:</span>
                <span id="orderSummaryFinalTotal">{formatVND(finalTotal)}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

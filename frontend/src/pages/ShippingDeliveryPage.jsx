import React, { useState } from 'react';
import { useShop } from '../context/ShopContext';
import {
  Truck,
  Clock,
  ShieldCheck,
  MapPin,
  Sparkles,
  PackageCheck,
  Search,
  CheckCircle2,
  Gift,
  ArrowRight,
  Phone,
  AlertCircle
} from 'lucide-react';

export default function ShippingDeliveryPage() {
  const { navigateTo, showToast, language } = useShop();

  const [orderCode, setOrderCode] = useState('');
  const [trackedOrder, setTrackedOrder] = useState(null);

  const handleTrackOrder = (e) => {
    e.preventDefault();
    if (!orderCode.trim()) {
      showToast(language === 'vi' ? 'VUI LÒNG NHẬP MÃ ĐƠN HÀNG' : 'PLEASE ENTER ORDER CODE');
      return;
    }

    // Mock tracking result
    setTrackedOrder({
      id: orderCode.trim().toUpperCase(),
      status: language === 'vi' ? 'Đang trên đường giao hàng' : 'Out for delivery',
      estimatedDate: language === 'vi' ? 'Hôm nay (Trước 18:00)' : 'Today (Before 18:00)',
      carrier: 'H2T Express Priority',
      shipperPhone: '0988 776 655',
      steps: [
        { title: language === 'vi' ? 'Đã xác nhận đơn hàng' : 'Order Confirmed', time: '08:30 - Hôm qua', done: true },
        { title: language === 'vi' ? 'Đóng gói hộp quà Editorial' : 'Signature Packaging', time: '14:15 - Hôm qua', done: true },
        { title: language === 'vi' ? 'Đang vận chuyển hỏa tốc' : 'Out for Delivery', time: '09:00 - Hôm nay', done: true },
        { title: language === 'vi' ? 'Giao tận tay quý khách' : 'Delivered to Client', time: 'Dự kiến 16:30', done: false }
      ]
    });

    showToast(language === 'vi' ? 'ĐÃ TÌM THẤY THÔNG TIN ĐƠN HÀNG' : 'ORDER DETAILS FOUND');
  };

  const deliveryTiers = [
    {
      badge: language === 'vi' ? 'VIP HỎA TỐC' : 'VIP EXPRESS',
      title: language === 'vi' ? 'Giao Hỏa Tốc 2 - 4 Giờ' : '2 - 4 Hour Same-Day Express',
      time: language === 'vi' ? 'Nhận hàng ngay trong 2 - 4h' : 'Delivered within 2 - 4 hours',
      fee: language === 'vi' ? '30.000₫ (Miễn phí từ 2.000.000₫)' : '30.000₫ (Free over 2.000.000₫)',
      desc: language === 'vi'
        ? 'Áp dụng cho khu vực nội thành Hà Nội & TP. Hồ Chí Minh. Shipper chuyên nghiệp giao tận cửa.'
        : 'Available in central Hanoi & Ho Chi Minh City with white-glove direct delivery.'
    },
    {
      badge: language === 'vi' ? 'TIÊU CHUẨN CAO CẤP' : 'STANDARD PRIORITY',
      title: language === 'vi' ? 'Chuyển Phát Nhanh 24h' : '24h Priority Express',
      time: language === 'vi' ? '1 - 2 ngày làm việc' : '1 - 2 business days',
      fee: language === 'vi' ? 'MIỄN PHÍ ĐƠN TỪ 1.500.000₫' : 'FREE OVER 1.500.000₫',
      desc: language === 'vi'
        ? 'Áp dụng trên toàn quốc. Đóng gói hộp cứng cao cấp kèm túi chống bụi và thư cảm ơn.'
        : 'Available nationwide with complimentary shipping on qualifying orders.'
    },
    {
      badge: language === 'vi' ? 'THỬ ĐỒ TẬN NHÀ' : 'AT-HOME FITTING',
      title: language === 'vi' ? 'Đồng Kiểm & Thử Đồ Tận Nơi' : 'Doorstep Try-On Service',
      time: language === 'vi' ? '15 phút đợi thử đồ' : '15 min try-on window',
      fee: language === 'vi' ? 'HOÀN TOÀN MIỄN PHÍ' : '100% COMPLIMENTARY',
      desc: language === 'vi'
        ? 'Quý khách được mở hộp kiểm tra và thử đồ trước khi thanh toán. Đổi size ngay tại chỗ.'
        : 'Inspect and try on your garments upon delivery with immediate size exchange.'
    }
  ];

  return (
    <div className="bg-[#F8F9FB] text-neutral-900 min-h-screen font-sans selection:bg-black selection:text-white pb-24">
      
      {/* 1. HERO HEADER - LIGHT LUXURY */}
      <div className="relative bg-gradient-to-b from-[#FFFDF9] via-[#FAF6F0] to-[#F4EFE6] text-neutral-900 pt-16 pb-28 px-4 md:px-8 border-b border-amber-200/60 overflow-hidden shadow-xs">
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-amber-200/40 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-10 w-80 h-80 bg-orange-100/50 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-[1240px] mx-auto text-center relative z-10 space-y-4">
          <div className="inline-flex items-center gap-2 bg-amber-100/90 text-amber-950 border border-amber-300/80 px-4 py-1.5 rounded-full text-[11px] font-black uppercase tracking-[0.25em] shadow-2xs">
            <Sparkles size={13} className="text-amber-600" />
            <span>WHITE-GLOVE CONCIERGE LOGISTICS</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black uppercase tracking-tight text-neutral-950 leading-tight">
            {language === 'vi' ? 'VẬN CHUYỂN & GIAO NHẬN CAO CẤP' : 'SHIPPING & LUXURY LOGISTICS'}
          </h1>

          <p className="text-xs sm:text-sm text-neutral-600 max-w-2xl mx-auto leading-relaxed font-medium">
            {language === 'vi'
              ? 'Trải nghiệm dịch vụ giao hàng hỏa tốc và đóng gói hộp quà chuẩn Editorial. Miễn phí vận chuyển toàn quốc cho đơn hàng từ 1.500.000₫.'
              : 'Seamless priority courier delivery packaged in our signature luxury presentation box. Complimentary shipping on orders over 1.500.000₫.'}
          </p>
        </div>
      </div>

      {/* 2. INTERACTIVE ORDER TRACKING SEARCH (FLOATING CARD) */}
      <div className="max-w-[1240px] mx-auto px-4 md:px-8 -mt-14 relative z-20 mb-16">
        <div className="bg-white p-7 sm:p-10 rounded-3xl border border-neutral-200/80 shadow-xl space-y-6">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <span className="text-[10px] font-black uppercase tracking-[0.25em] text-amber-700">
              TRACK YOUR SHIPMENT
            </span>
            <h2 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-neutral-950">
              {language === 'vi' ? 'TRA CỨU HÀNH TRÌNH ĐƠN HÀNG' : 'REAL-TIME SHIPMENT TRACKER'}
            </h2>
            <p className="text-xs text-neutral-500 font-medium">
              {language === 'vi' ? 'Nhập mã đơn hàng của bạn (ví dụ: H2T-8892) để theo dõi tiến trình giao' : 'Enter your order ID (e.g. H2T-8892)'}
            </p>
          </div>

          <form onSubmit={handleTrackOrder} className="max-w-2xl mx-auto flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              required
              value={orderCode}
              onChange={(e) => setOrderCode(e.target.value)}
              placeholder={language === 'vi' ? 'Nhập mã đơn hàng (ví dụ: H2T-8892)...' : 'Enter order code (e.g. H2T-8892)...'}
              className="flex-1 bg-neutral-50 border border-neutral-300 focus:border-black focus:bg-white p-3.5 rounded-xl text-xs font-mono font-bold uppercase transition outline-none"
            />
            <button
              type="submit"
              className="bg-black hover:bg-neutral-800 text-white px-8 py-3.5 rounded-xl text-xs font-black uppercase tracking-wider transition shadow-md flex items-center justify-center gap-2 hover:scale-[1.02]"
            >
              <Search size={15} />
              <span>{language === 'vi' ? 'TRA CỨU NGAY' : 'TRACK ORDER'}</span>
            </button>
          </form>

          {/* Tracking Result Display */}
          {trackedOrder && (
            <div className="bg-neutral-50 p-6 sm:p-8 rounded-2xl border border-neutral-200/80 space-y-6 animate-fadeIn max-w-2xl mx-auto">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-200 pb-4">
                <div>
                  <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block">MÃ ĐƠN HÀNG</span>
                  <span className="font-mono text-base font-black text-black">#{trackedOrder.id}</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block">TRẠNG THÁI</span>
                  <span className="text-xs font-black uppercase bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full inline-block">
                    {trackedOrder.status}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block">DỰ KIẾN NHẬN</span>
                  <span className="text-xs font-bold text-neutral-900">{trackedOrder.estimatedDate}</span>
                </div>
              </div>

              {/* Progress Steps */}
              <div className="space-y-4">
                {trackedOrder.steps.map((step, idx) => (
                  <div key={idx} className="flex items-center gap-3">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${
                      step.done ? 'bg-black text-white' : 'bg-neutral-200 text-neutral-400'
                    }`}>
                      {step.done ? <CheckCircle2 size={14} /> : idx + 1}
                    </div>
                    <div className="flex-1 flex justify-between items-center text-xs">
                      <span className={`font-bold ${step.done ? 'text-black' : 'text-neutral-400'}`}>{step.title}</span>
                      <span className="font-mono text-neutral-500 text-[11px]">{step.time}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      </div>

      {/* 3. 3 DELIVERY TIERS */}
      <div className="max-w-[1240px] mx-auto px-4 md:px-8 space-y-16">
        
        <div className="space-y-6">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <span className="text-[10px] font-black uppercase tracking-[0.25em] text-neutral-400">
              SERVICE TIERS
            </span>
            <h3 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-neutral-950">
              {language === 'vi' ? 'CÁC GÓI DỊCH VỤ GIAO NHẬN' : 'DELIVERY OPTIONS & RATES'}
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {deliveryTiers.map((t, i) => (
              <div
                key={i}
                className="bg-white p-8 rounded-3xl border border-neutral-200/80 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 space-y-4 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <span className="text-[10px] font-black uppercase tracking-widest bg-amber-100 text-amber-900 px-3 py-1 rounded-full inline-block">
                    {t.badge}
                  </span>
                  <h4 className="text-base font-black uppercase tracking-wide text-neutral-950">
                    {t.title}
                  </h4>
                  <div className="text-sm font-black text-amber-700 font-mono">
                    {t.fee}
                  </div>
                  <p className="text-xs text-neutral-600 leading-relaxed font-normal">
                    {t.desc}
                  </p>
                </div>

                <div className="pt-3 border-t border-neutral-100 text-xs font-bold text-neutral-500 flex items-center gap-1.5">
                  <Clock size={13} className="text-neutral-400" />
                  <span>{t.time}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 4. UNBOXING EXPERIENCE & SIGNATURE PACKAGING */}
        <div className="bg-white p-8 sm:p-12 rounded-3xl border border-neutral-200/80 shadow-md">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            
            <div className="lg:col-span-6 space-y-5">
              <span className="text-[10px] font-black uppercase tracking-[0.25em] text-amber-700 block">
                UNBOXING EXCELLENCE
              </span>
              <h3 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-neutral-950">
                {language === 'vi' ? 'QUY TRÌNH ĐÓNG GÓI CHUẨN HỘP QUÀ EDITORIAL' : 'SIGNATURE LUXURY UNBOXING EXPERIENCE'}
              </h3>
              <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed font-normal">
                {language === 'vi'
                  ? 'Mỗi đơn hàng H2T đều được bao bọc tỉ mỉ trong hộp carton dập nổi logo vàng, bọc giấy nến thơm chống ẩm và đính kèm thiệp cảm ơn riêng biệt, đảm bảo sản phẩm luôn phẳng phiu và hoàn mỹ khi đến tay bạn.'
                  : 'Every H2T order arrives in our gold-foiled rigid luxury presentation box with scented parchment and bespoke correspondence card.'}
              </p>
              <div className="space-y-2.5 pt-2 text-xs font-bold text-neutral-800">
                <div className="flex items-center gap-2"><CheckCircle2 size={15} className="text-emerald-600" /> Hộp carton cứng cáp chống va đập 100%</div>
                <div className="flex items-center gap-2"><CheckCircle2 size={15} className="text-emerald-600" /> Túi bảo quản chống bụi sinh học tái chế</div>
                <div className="flex items-center gap-2"><CheckCircle2 size={15} className="text-emerald-600" /> Miễn phí đổi hàng tận nhà 15 ngày</div>
              </div>
            </div>

            <div className="lg:col-span-6 relative aspect-[16/10] rounded-2xl overflow-hidden shadow-xl border border-neutral-200">
              <img
                src="https://images.unsplash.com/photo-1549465220-1a8b9238cd48?q=80&w=1200&auto=format&fit=crop"
                alt="Signature Packaging"
                className="w-full h-full object-cover"
              />
            </div>

          </div>
        </div>

      </div>

    </div>
  );
}

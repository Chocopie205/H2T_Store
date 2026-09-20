import React, { useState } from 'react';
import { useShop } from '../context/ShopContext';
import {
  RotateCcw,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Sparkles,
  Truck,
  ArrowRight,
  Clock,
  HelpCircle,
  Phone
} from 'lucide-react';

export default function ReturnsExchangesPage() {
  const { navigateTo, showToast, language } = useShop();

  const steps = [
    {
      num: '01',
      title: language === 'vi' ? 'Gửi Yêu Cầu Đổi Hàng' : 'Submit Exchange Request',
      desc: language === 'vi'
        ? 'Liên hệ hotline 1900 633 826, chat Zalo hoặc vào trang cá nhân chọn mục "Lịch sử đơn hàng" để yêu cầu đổi size/mẫu.'
        : 'Contact our concierge hotline or visit your profile order history to initiate a size or style exchange.'
    },
    {
      num: '02',
      title: language === 'vi' ? 'Shipper Đổi Tận Nhà' : 'Doorstep Courier Swap',
      desc: language === 'vi'
        ? 'Nhân viên giao hàng sẽ mang sản phẩm mới tới tận nhà bạn và nhận lại món đồ cần đổi. Bạn không cần ra bưu cục.'
        : 'Our priority courier brings the replacement directly to your door and collects the returned piece seamlessly.'
    },
    {
      num: '03',
      title: language === 'vi' ? 'Hoàn Tất Trong 24 - 48h' : 'Completed in 24 - 48h',
      desc: language === 'vi'
        ? 'Toàn bộ quy trình hoàn tất nhanh chóng và miễn phí 100% chi phí vận chuyển nếu sản phẩm có lỗi từ nhà sản xuất.'
        : 'Fast resolution with 100% complimentary courier fee for any manufacturing discrepancies.'
    }
  ];

  const acceptedCases = [
    language === 'vi' ? 'Sản phẩm không vừa size (chật/rộng) muốn đổi size khác' : 'Wrong size (too tight or loose) requiring size exchange',
    language === 'vi' ? 'Muốn đổi sang màu sắc hoặc mẫu sản phẩm khác ưng ý hơn' : 'Desire to exchange for another color or collection piece',
    language === 'vi' ? 'Sản phẩm có lỗi chỉ may hoặc lỗi từ nhà sản xuất H2T' : 'Minor manufacturing or stitching defects',
    language === 'vi' ? 'Còn nguyên tem mác, hoá đơn và quà tặng kèm theo' : 'Intact original tags, dust bags, and presentation box'
  ];

  const rejectedCases = [
    language === 'vi' ? 'Sản phẩm đã qua sử dụng, có mùi nước hoa, giặt ủi hoặc dính bẩn' : 'Worn, washed, perfumed, or soiled items',
    language === 'vi' ? 'Sản phẩm bị rách, xước do tác động ngoại lực sau khi nhận' : 'Damaged, torn, or altered after delivery receipt',
    language === 'vi' ? 'Đã quá thời hạn 15 ngày kể từ ngày giao hàng thành công' : 'Exceeded the 15-day return window from delivery date',
    language === 'vi' ? 'Sản phẩm thuộc danh mục xả hàng Clearance Final Sale' : 'Final sale or sample clearance special items'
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
            <span>15-DAY COMPLIMENTARY EXCHANGE GUARANTEE</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black uppercase tracking-tight text-neutral-950 leading-tight">
            {language === 'vi' ? 'ĐỔI TRẢ & BẢO HÀNH TRANG PHỤC' : 'EXCHANGES & GARMENT GUARANTEE'}
          </h1>

          <p className="text-xs sm:text-sm text-neutral-600 max-w-2xl mx-auto leading-relaxed font-medium">
            {language === 'vi'
              ? 'H2T cam kết mang lại sự hài lòng tuyệt đối với chính sách đổi hàng miễn phí 15 ngày tận nhà và hỗ trợ chỉnh gấu may đo trọn đời.'
              : 'Shop with absolute peace of mind. Enjoy 15-day complimentary at-home exchanges and lifetime garment alteration services.'}
          </p>
        </div>
      </div>

      {/* 2. 3-STEP EXCHANGE PROCESS CARDS */}
      <div className="max-w-[1240px] mx-auto px-4 md:px-8 -mt-14 relative z-20 mb-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {steps.map((s, idx) => (
            <div
              key={idx}
              className="bg-white p-8 rounded-3xl border border-neutral-200/80 shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-300 space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-3xl font-black text-amber-600">{s.num}</span>
                  <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center">
                    <RotateCcw size={18} />
                  </div>
                </div>
                <h3 className="text-base font-black uppercase tracking-wide text-neutral-950">
                  {s.title}
                </h3>
                <p className="text-xs text-neutral-600 leading-relaxed font-normal">
                  {s.desc}
                </p>
              </div>

              <div className="pt-2 border-t border-neutral-100 text-[11px] font-bold text-neutral-400 uppercase">
                {language === 'vi' ? 'Bước ' + (idx + 1) : 'Step ' + (idx + 1)}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3. ACCEPTED VS REJECTED CONDITIONS */}
      <div className="max-w-[1240px] mx-auto px-4 md:px-8 space-y-16">
        
        <div className="bg-white p-8 sm:p-12 rounded-3xl border border-neutral-200/80 shadow-md space-y-8">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <span className="text-[10px] font-black uppercase tracking-[0.25em] text-neutral-400">
              POLICY CHECKLIST
            </span>
            <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-neutral-950">
              {language === 'vi' ? 'ĐIỀU KIỆN ĐỔI SẢN PHẨM H2T' : 'EXCHANGE ELIGIBILITY CRITERIA'}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            
            {/* Accepted Box */}
            <div className="bg-emerald-50/70 p-6 sm:p-8 rounded-2xl border border-emerald-200/80 space-y-4">
              <h3 className="text-sm font-black uppercase tracking-wider text-emerald-950 flex items-center gap-2">
                <CheckCircle2 size={18} className="text-emerald-700" />
                <span>{language === 'vi' ? 'TRƯỜNG HỢP ĐƯỢC CHẤP NHẬN ĐỔI' : 'ELIGIBLE FOR EXCHANGE'}</span>
              </h3>
              <div className="space-y-3">
                {acceptedCases.map((c, i) => (
                  <div key={i} className="flex items-start gap-2.5 text-xs text-emerald-900 font-medium leading-relaxed">
                    <span className="text-emerald-700 font-bold">✓</span>
                    <span>{c}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Rejected Box */}
            <div className="bg-red-50/70 p-6 sm:p-8 rounded-2xl border border-red-200/80 space-y-4">
              <h3 className="text-sm font-black uppercase tracking-wider text-red-950 flex items-center gap-2">
                <XCircle size={18} className="text-red-700" />
                <span>{language === 'vi' ? 'TRƯỜNG HỢP KHÔNG ÁP DỤNG' : 'NON-ELIGIBLE CASES'}</span>
              </h3>
              <div className="space-y-3">
                {rejectedCases.map((c, i) => (
                  <div key={i} className="flex items-start gap-2.5 text-xs text-red-900 font-medium leading-relaxed">
                    <span className="text-red-700 font-bold">✕</span>
                    <span>{c}</span>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>

        {/* 4. INSTANT ACTION BANNER */}
        <div className="bg-gradient-to-r from-[#FFFDF9] via-[#FAF7F2] to-[#F5EFEB] p-8 sm:p-10 rounded-3xl border border-amber-200/80 shadow-md flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-1.5 text-center md:text-left">
            <span className="text-[10px] font-black uppercase tracking-[0.25em] text-amber-700 flex items-center justify-center md:justify-start gap-1.5">
              <ShieldCheck size={14} /> DEDICATED CONCIERGE ASSISTANCE
            </span>
            <h4 className="text-lg font-black uppercase text-neutral-950">
              {language === 'vi' ? 'BẠN CẦN ĐỔI HÀNG NGAY HÔM NAY?' : 'NEED ASSISTANCE WITH AN EXCHANGE?'}
            </h4>
            <p className="text-xs text-neutral-600 max-w-lg font-medium">
              {language === 'vi'
                ? 'Gọi ngay tổng đài 1900 633 826 hoặc gửi yêu cầu để shipper H2T giao hàng mới đến tận nhà bạn trong 24h.'
                : 'Call our hotline or submit an inquiry to have our courier exchange your item at your doorstep within 24 hours.'}
            </p>
          </div>
          <button
            onClick={() => navigateTo('contact-us')}
            className="bg-black hover:bg-neutral-800 text-white px-7 py-3.5 rounded-xl text-xs font-black uppercase tracking-widest transition shadow-md whitespace-nowrap flex items-center gap-2 hover:scale-[1.02]"
          >
            <span>{language === 'vi' ? 'YÊU CẦU ĐỔI HÀNG' : 'REQUEST EXCHANGE'}</span>
            <ArrowRight size={14} />
          </button>
        </div>

      </div>

    </div>
  );
}

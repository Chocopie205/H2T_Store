import React from 'react';
import { useShop } from '../context/ShopContext';
import { RotateCcw, ShieldCheck, CheckCircle2 } from 'lucide-react';

export default function ReturnsExchangesPage() {
  const { language } = useShop();

  return (
    <div className="bg-[#F8F8F6] text-h2t-dark min-h-screen font-sans">
      <div className="bg-[#111111] text-white py-20 px-4 text-center">
        <span className="text-[10px] font-extrabold uppercase tracking-[0.3em] text-neutral-400 block mb-2">
          CUSTOMER SERVICE
        </span>
        <h1 className="text-3xl md:text-5xl font-black uppercase tracking-normal leading-[1.4] py-1">
          {language === 'vi' ? 'ĐỔI TRẢ & HOÀN TIỀN' : 'RETURNS & EXCHANGES'}
        </h1>
        <p className="text-xs text-gray-300 uppercase tracking-widest max-w-xl mx-auto mt-2">
          {language === 'vi'
            ? 'Cam kết trải nghiệm mua sắm an tâm tuyệt đối trong vòng 15 ngày.'
            : 'Guaranteed seamless shopping experience with 15-day exchange policy.'}
        </p>
      </div>

      <div className="max-w-[1000px] mx-auto px-4 py-16 space-y-8">
        <div className="bg-white p-8 border border-neutral-200 space-y-6">
          <h2 className="text-lg font-black uppercase tracking-wider text-black border-b border-neutral-200 pb-3">
            {language === 'vi' ? 'CHÍNH SÁCH ĐỔI HÀNG TRONG 15 NGÀY' : '15-DAY EXCHANGE POLICY'}
          </h2>
          <div className="space-y-3 text-xs text-neutral-600 leading-relaxed">
            <div className="flex items-start gap-2">
              <CheckCircle2 size={16} className="text-black shrink-0 mt-0.5" />
              <span>
                {language === 'vi'
                  ? 'Hỗ trợ đổi size, đổi màu hoặc đổi sang sản phẩm khác có giá trị tương đương hoặc cao hơn trong vòng 15 ngày kể từ khi nhận hàng.'
                  : 'Free size or color exchange for any item of equal or higher value within 15 days of delivery.'}
              </span>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle2 size={16} className="text-black shrink-0 mt-0.5" />
              <span>
                {language === 'vi'
                  ? 'Sản phẩm đổi trả phải còn nguyên tem mác, chưa qua sử dụng, chưa qua giặt tẩy và không có mùi lạ.'
                  : 'Items must be unworn, unwashed, unaltered, and with all original tags attached.'}
              </span>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle2 size={16} className="text-black shrink-0 mt-0.5" />
              <span>
                {language === 'vi'
                  ? 'Miễn phí 100% chi phí vận chuyển đổi hàng nếu lỗi đến từ nhà sản xuất H2T.'
                  : '100% complimentary shipping for exchanges due to manufacturing defects.'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

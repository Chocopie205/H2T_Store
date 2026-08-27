import React from 'react';
import { useShop } from '../context/ShopContext';
import { Sparkles, ArrowRight, ShieldCheck, Heart } from 'lucide-react';

export default function OurStoryPage() {
  const { navigateTo, language } = useShop();

  return (
    <div className="bg-[#F8F8F6] text-h2t-dark min-h-screen font-sans">
      {/* Hero Banner */}
      <div className="relative bg-[#111111] text-white py-24 px-4 md:px-8 text-center overflow-hidden">
        <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#C9A227_1px,transparent_1px)] [background-size:16px_16px]"></div>
        <div className="relative max-w-4xl mx-auto space-y-6">
          <span className="text-[11px] font-extrabold uppercase tracking-[0.3em] text-neutral-400 block">
            ESTABLISHED IN 2026
          </span>
          <h1 className="text-4xl md:text-6xl font-black tracking-normal uppercase leading-[1.4] py-1 font-serif">
            {language === 'vi' ? 'CÂU CHUYỆN THƯƠNG HIỆU H2T' : 'THE H2T BRAND STORY'}
          </h1>
          <p className="text-xs md:text-sm text-gray-300 uppercase tracking-widest font-medium max-w-2xl mx-auto leading-relaxed">
            {language === 'vi'
              ? 'H2T FASHION đại diện cho tinh thần Minimal Luxury — nơi sự đơn giản gặp gỡ phong cách thời trang may đo cao cấp.'
              : 'H2T FASHION represents Minimal Luxury — where refined simplicity meets bespoke high-fashion tailoring.'}
          </p>
        </div>
      </div>

      {/* Main Narrative Section */}
      <div className="max-w-[1200px] mx-auto px-4 md:px-8 py-20 space-y-24">
        {/* Section 1 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <span className="text-[10px] font-extrabold uppercase tracking-[0.25em] text-neutral-500 block">
              {language === 'vi' ? 'TRIẾT LÝ THIẾT KẾ' : 'DESIGN PHILOSOPHY'}
            </span>
            <h2 className="text-2xl md:text-3xl font-black uppercase tracking-normal leading-[1.4] py-1">
              {language === 'vi' ? 'Ít Hơn Để Sang Trọng Hơn' : 'Less is More: Pure Elegance'}
            </h2>
            <p className="text-xs md:text-sm text-neutral-600 leading-relaxed font-normal">
              {language === 'vi'
                ? 'Chúng tôi tin rằng sự tinh tế không đến từ việc thêm thắt các chi tiết rườm rà, mà đến từ sự tối giản hoàn hảo trong từng phom dáng, chất liệu sợi Supima Cotton, Silk Satin nguyên bản và các đường may đo chuẩn xác.'
                : 'We believe true sophistication lies not in superfluous ornamentation, but in flawless minimal silhouettes, organic Supima cotton, pure silk satin, and immaculate precision tailoring.'}
            </p>
            <p className="text-xs md:text-sm text-neutral-600 leading-relaxed font-normal">
              {language === 'vi'
                ? 'Mỗi sản phẩm H2T là một tuyên ngôn về vẻ đẹp vượt thời gian — hiện đại, thanh lịch và trường tồn qua mọi xu hướng biến đổi.'
                : 'Every H2T garment is a statement of timeless beauty — contemporary, elegant, and enduring beyond transient trends.'}
            </p>
          </div>
          <div className="relative aspect-[4/5] bg-gray-200 overflow-hidden border border-neutral-200 shadow-xl">
            <img
              src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?q=80&w=1200&auto=format&fit=crop"
              alt="H2T Brand Philosophy"
              className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-700"
            />
          </div>
        </div>

        {/* Core Values 3 Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white p-8 border border-neutral-200 space-y-4">
            <div className="w-12 h-12 bg-[#111111] text-white flex items-center justify-center font-bold">
              01
            </div>
            <h3 className="text-sm font-black uppercase tracking-wider">
              {language === 'vi' ? 'Chất Liệu Thượng Hạng' : 'Exquisite Materials'}
            </h3>
            <p className="text-xs text-neutral-600 leading-relaxed font-normal">
              {language === 'vi'
                ? '100% sợi Supima Cotton cao cấp từ các trang trại chuẩn mực, cam kết trải nghiệm êm ái và thoải mái tuyệt đối cho làn da.'
                : '100% organic Supima Cotton and fine silks sourced from ethically certified farms, ensuring absolute softness and breathability.'}
            </p>
          </div>

          <div className="bg-white p-8 border border-neutral-200 space-y-4">
            <div className="w-12 h-12 bg-[#111111] text-white flex items-center justify-center font-bold">
              02
            </div>
            <h3 className="text-sm font-black uppercase tracking-wider">
              {language === 'vi' ? 'Kỹ Thuật May Đo Nghệ Thuật' : 'Artisanal Tailoring'}
            </h3>
            <p className="text-xs text-neutral-600 leading-relaxed font-normal">
              {language === 'vi'
                ? 'Từng nếp gấp, đường kim mũi chỉ đều được chế tác bởi các nghệ nhân giàu kinh nghiệm với phom dáng chuẩn Editorial.'
                : 'Every seam, pleat, and stitch is meticulously handcrafted by master artisans to achieve runway-worthy editorial fits.'}
            </p>
          </div>

          <div className="bg-white p-8 border border-neutral-200 space-y-4">
            <div className="w-12 h-12 bg-[#111111] text-white flex items-center justify-center font-bold">
              03
            </div>
            <h3 className="text-sm font-black uppercase tracking-wider">
              {language === 'vi' ? 'Trách Nhiệm Bền Vững' : 'Sustainable Commitment'}
            </h3>
            <p className="text-xs text-neutral-600 leading-relaxed font-normal">
              {language === 'vi'
                ? 'Ứng dụng quy trình sản xuất xanh, cắt giảm chất thải vải thừa và sử dụng bao bì tái chế bảo vệ môi trường.'
                : 'Adopting zero-waste production principles, recycled minimalist packaging, and eco-friendly dyeing processes.'}
            </p>
          </div>
        </div>

        {/* CTA Banner */}
        <div className="bg-[#111111] text-white p-12 text-center space-y-6">
          <h2 className="text-2xl font-black uppercase tracking-normal leading-[1.4] py-1">
            {language === 'vi' ? 'KHÁM PHÁ BỘ SƯU TẬP 2026' : 'EXPLORE THE 2026 COLLECTION'}
          </h2>
          <p className="text-xs text-gray-400 uppercase tracking-widest max-w-md mx-auto">
            {language === 'vi' ? 'Trải nghiệm phong cách Minimalism hiện đại ngay hôm nay.' : 'Experience contemporary minimalism tailored for your elevated lifestyle.'}
          </p>
          <button
            onClick={() => navigateTo('catalog', 'all')}
            className="bg-white text-black px-8 py-4 text-xs font-black uppercase tracking-[0.25em] hover:bg-black hover:text-white border border-white transition duration-300 inline-flex items-center gap-2"
          >
            {language === 'vi' ? 'MUA BỘ SƯU TẬP NGAY' : 'SHOP COLLECTION NOW'} <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}

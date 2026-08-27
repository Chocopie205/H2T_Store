import React from 'react';
import { useShop } from '../context/ShopContext';
import { Leaf, Recycle, ShieldCheck, Heart, ArrowRight } from 'lucide-react';

export default function SustainabilityPage() {
  const { navigateTo, language } = useShop();

  return (
    <div className="bg-[#F8F8F6] text-h2t-dark min-h-screen font-sans">
      {/* Banner */}
      <div className="bg-[#111111] text-white py-20 px-4 md:px-8 text-center">
        <div className="max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-emerald-950 text-emerald-400 rounded-full mb-2">
            <Leaf size={24} />
          </div>
          <span className="text-[10px] font-extrabold uppercase tracking-[0.3em] text-emerald-400 block">
            SUSTAINABILITY COMMITMENT
          </span>
          <h1 className="text-3xl md:text-5xl font-black uppercase tracking-normal leading-[1.4] py-1">
            {language === 'vi' ? 'PHÁT TRIỂN BỀN VỮNG' : 'SUSTAINABLE DEVELOPMENT'}
          </h1>
          <p className="text-xs text-gray-300 uppercase tracking-widest max-w-xl mx-auto leading-relaxed">
            {language === 'vi'
              ? 'H2T cam kết xây dựng chuỗi cung ứng xanh, bảo vệ hệ sinh thái và tôn trọng nguồn tài nguyên thiên nhiên.'
              : 'H2T is committed to building a green supply chain, protecting ecosystems, and respecting natural resources.'}
          </p>
        </div>
      </div>

      {/* Content grid */}
      <div className="max-w-[1100px] mx-auto px-4 md:px-8 py-16 space-y-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white p-8 border border-neutral-200 space-y-4 shadow-sm">
            <div className="p-3 bg-emerald-50 text-emerald-600 w-fit">
              <Leaf size={24} />
            </div>
            <h3 className="text-sm font-black uppercase tracking-wider">100% Organic & Supima</h3>
            <p className="text-xs text-neutral-600 leading-relaxed">
              {language === 'vi'
                ? 'Nguyên liệu bông Supima và vải sợi tự nhiên được trồng không sử dụng hóa chất độc hại, bảo vệ đất và nguồn nước.'
                : 'Organic Supima cotton and natural fibers cultivated without harmful chemicals to preserve soil and water.'}
            </p>
          </div>

          <div className="bg-white p-8 border border-neutral-200 space-y-4 shadow-sm">
            <div className="p-3 bg-emerald-50 text-emerald-600 w-fit">
              <Recycle size={24} />
            </div>
            <h3 className="text-sm font-black uppercase tracking-wider">
              {language === 'vi' ? 'Bao Bì Tái Chế 100%' : '100% Recycled Packaging'}
            </h3>
            <p className="text-xs text-neutral-600 leading-relaxed">
              {language === 'vi'
                ? 'Tất cả hộp đóng gói, túi giấy và nhãn mác của H2T đều sử dụng chất liệu tái chế sinh học không chứa nhựa bọc.'
                : 'All H2T packaging boxes, paper bags, and tags use plastic-free biodegradable recycled materials.'}
            </p>
          </div>

          <div className="bg-white p-8 border border-neutral-200 space-y-4 shadow-sm">
            <div className="p-3 bg-emerald-50 text-emerald-600 w-fit">
              <ShieldCheck size={24} />
            </div>
            <h3 className="text-sm font-black uppercase tracking-wider">Zero Waste Production</h3>
            <p className="text-xs text-neutral-600 leading-relaxed">
              {language === 'vi'
                ? 'Tái sử dụng 98% mảnh vải thừa trong quá trình cắt may để làm các phụ kiện quà tặng nhỏ cho khách hàng.'
                : 'Upcycling 98% of fabric scraps from production into eco-friendly gift accessories for customers.'}
            </p>
          </div>
        </div>

        <div className="bg-white p-10 border border-neutral-200 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="space-y-2">
            <h3 className="text-lg font-black uppercase tracking-wider">
              {language === 'vi' ? 'CÙNG H2T BẢO VỆ MÔI TRƯỜNG' : 'JOIN H2T IN PROTECTING THE PLANET'}
            </h3>
            <p className="text-xs text-neutral-600">
              {language === 'vi'
                ? 'Mỗi đơn hàng của bạn góp 1% doanh thu vào quỹ trồng rừng Việt Nam 2026.'
                : '1% of every order revenue is donated to the Vietnam Reforestation Fund 2026.'}
            </p>
          </div>
          <button
            onClick={() => navigateTo('catalog', 'all')}
            className="bg-black text-white px-8 py-3.5 text-xs font-black uppercase tracking-[0.2em] hover:bg-neutral-800 transition"
          >
            {language === 'vi' ? 'KHÁM PHÁ SẢN PHẨM XANH' : 'EXPLORE ECO PRODUCTS'}
          </button>
        </div>
      </div>
    </div>
  );
}

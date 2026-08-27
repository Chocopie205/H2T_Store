import React from 'react';
import { useShop } from '../context/ShopContext';
import { ArrowRight, Eye, Camera, Layers } from 'lucide-react';

export default function Editorial2026Page() {
  const { navigateTo, language } = useShop();

  const looks = [
    {
      id: 1,
      title: 'LOOK 01 — THE MONOCHROME STRUCTURE',
      image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?q=80&w=1000&auto=format&fit=crop',
      descVi: 'Áo Blazer Tailored phom rộng kết hợp cùng quần âu suông màu đen tuyền xa xỉ.',
      descEn: 'Tailored oversized blazer paired with fluid onyx black trousers for minimalist luxury.'
    },
    {
      id: 2,
      title: 'LOOK 02 — URBAN SILK SATIN',
      image: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?q=80&w=1000&auto=format&fit=crop',
      descVi: 'Chất liệu lụa satin cao cấp với bề mặt bắt sáng tự nhiên, tôn vinh đường nét tinh tế.',
      descEn: 'Premium silk satin with natural luminous surface enhancing clean sophisticated lines.'
    },
    {
      id: 3,
      title: 'LOOK 03 — MINIMALIST DENIM EDIT',
      image: 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?q=80&w=1000&auto=format&fit=crop',
      descVi: 'Thiết kế denim màu chàm nguyên bản Indigo mang tinh thần phóng khoáng.',
      descEn: 'Raw indigo denim structured jacket embodying effortless architectural form.'
    }
  ];

  return (
    <div className="bg-[#111111] text-white min-h-screen font-sans">
      {/* Editorial Header */}
      <div className="py-24 px-4 md:px-8 text-center border-b border-gray-800">
        <span className="text-[10px] font-extrabold uppercase tracking-[0.4em] text-neutral-400 block mb-3">
          SEASONAL LOOKBOOK
        </span>
        <h1 className="text-4xl md:text-7xl font-black uppercase tracking-normal mb-4 font-serif leading-[1.3] py-1">
          EDITORIAL 2026
        </h1>
        <p className="text-xs md:text-sm text-gray-400 uppercase tracking-widest max-w-xl mx-auto font-medium">
          {language === 'vi'
            ? 'Cảm hứng thời trang đương đại — Góc nhìn tạp chí nghệ thuật cao cấp từ H2T FASHION.'
            : 'Contemporary editorial inspiration — High fashion magazine perspectives by H2T FASHION.'}
        </p>
      </div>

      {/* Lookbook Gallery */}
      <div className="max-w-[1200px] mx-auto px-4 md:px-8 py-20 space-y-24">
        {looks.map((look, index) => (
          <div
            key={look.id}
            className={`grid grid-cols-1 md:grid-cols-12 gap-8 items-center ${
              index % 2 === 1 ? 'md:flex-row-reverse' : ''
            }`}
          >
            <div className={`md:col-span-7 ${index % 2 === 1 ? 'md:order-2' : 'md:order-1'}`}>
              <div className="relative aspect-[3/4] bg-gray-900 overflow-hidden border border-neutral-700 group">
                <img
                  src={look.image}
                  alt={look.title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute top-4 left-4 bg-[#111111]/80 backdrop-blur-md px-3 py-1.5 text-[10px] font-mono text-white uppercase tracking-widest border border-neutral-700">
                  LOOK #{index + 1}
                </div>
              </div>
            </div>

            <div className={`md:col-span-5 space-y-6 ${index % 2 === 1 ? 'md:order-1' : 'md:order-2'}`}>
              <span className="text-[10px] font-mono text-neutral-400 uppercase tracking-[0.3em] block">
                SPRING / SUMMER 2026
              </span>
              <h2 className="text-2xl font-black uppercase tracking-wider text-white">
                {look.title}
              </h2>
              <p className="text-xs text-gray-400 leading-relaxed font-medium">
                {language === 'vi' ? look.descVi : look.descEn}
              </p>
              <button
                onClick={() => navigateTo('catalog', 'all')}
                className="border-b-2 border-white text-white pb-1 text-xs font-bold uppercase tracking-[0.2em] hover:text-neutral-400 hover:border-neutral-400 transition duration-300 inline-flex items-center gap-2"
              >
                {language === 'vi' ? 'KHÁM PHÁ BỘ SƯU TẬP' : 'EXPLORE COLLECTION'} <ArrowRight size={14} />
              </button>
            </div>
          </div>
        ))}

        {/* Footer Quote */}
        <div className="text-center py-16 border-t border-gray-800 space-y-6">
          <p className="text-lg md:text-xl text-gray-300 font-serif italic max-w-2xl mx-auto">
            "Fashion passes, style remains. H2T Editorial defines modern luxury."
          </p>
          <button
            onClick={() => navigateTo('catalog', 'all')}
            className="bg-white text-black px-10 py-4 text-xs font-black uppercase tracking-[0.25em] hover:bg-neutral-800 hover:text-white transition duration-300 border border-white"
          >
            {language === 'vi' ? 'XEM TOÀN BỘ SẢN PHẨM' : 'VIEW FULL COLLECTION'}
          </button>
        </div>
      </div>
    </div>
  );
}

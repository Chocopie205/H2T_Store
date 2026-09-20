import React, { useState } from 'react';
import { useShop } from '../context/ShopContext';
import {
  Sparkles,
  ArrowRight,
  Eye,
  Camera,
  Layers,
  ShoppingBag,
  Heart,
  ChevronRight,
  Maximize2
} from 'lucide-react';

export default function Editorial2026Page() {
  const { navigateTo, viewProductDetail, language } = useShop();

  const [activeSeason, setActiveSeason] = useState('ALL'); // 'ALL' | 'SS26' | 'MONOCHROME' | 'DENIM'

  const looks = [
    {
      id: 1,
      season: 'SS26',
      number: '01',
      title: 'THE MONOCHROME ARCHITECTURE',
      subtitle: language === 'vi' ? 'Bộ Sưu Tập Blazer Cấu Trúc & Quần Âu Suông' : 'Structured Wool Blazer & Fluid Onyx Trousers',
      image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?q=80&w=1000&auto=format&fit=crop',
      descVi: 'Phom dáng áo blazer tailored vai vuông kết hợp hoàn hảo cùng quần âu ống rộng lụa satin màu đen tuyền xa xỉ, định hình phong thái thanh lịch hiện đại.',
      descEn: 'Architectural squared-shoulder tailored blazer paired with fluid onyx black satin trousers for effortless modern presence.',
      featuredProducts: [
        { name: language === 'vi' ? 'Áo Blazer Wool Tailored' : 'Wool Tailored Blazer', price: '1.450.000₫' },
        { name: language === 'vi' ? 'Quần Âu Wide Leg Onyx' : 'Onyx Wide Leg Trousers', price: '950.000₫' }
      ]
    },
    {
      id: 2,
      season: 'SS26',
      number: '02',
      title: 'URBAN SILK SATIN ESSENCE',
      subtitle: language === 'vi' ? 'Sơ Mi Lụa Silk & Quần Tây Xếp Ly' : 'Pure Silk Satin Shirt & Pleated Chinos',
      image: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?q=80&w=1000&auto=format&fit=crop',
      descVi: 'Chất liệu lụa satin cao cấp với bề mặt bóng bắt sáng tự nhiên, tôn vinh từng cử động nhẹ nhàng và mang lại sự thoáng mát tuyệt đối.',
      descEn: 'Luminous pure silk satin featuring subtle natural sheen, engineered for exquisite fluid drape and breathable comfort.',
      featuredProducts: [
        { name: language === 'vi' ? 'Sơ Mi Lụa Silk Regular' : 'Silk Satin Regular Shirt', price: '1.000.000₫' },
        { name: language === 'vi' ? 'Quần Tây Pleated Kaki' : 'Pleated Tailored Chinos', price: '850.000₫' }
      ]
    },
    {
      id: 3,
      season: 'DENIM',
      number: '03',
      title: 'MINIMALIST RAW DENIM EDIT',
      subtitle: language === 'vi' ? 'Áo Khoác Denim Chàm & Quần Jeans Wide Leg' : 'Raw Indigo Denim Jacket & Wide Leg Jeans',
      image: 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?q=80&w=1000&auto=format&fit=crop',
      descVi: 'Thiết kế denim màu chàm nguyên bản Indigo 13.5oz không wash hóa chất, giữ trọn độ cứng cáp và nét đẹp phóng khoáng đậm chất thời trang đường phố.',
      descEn: 'Authentic 13.5oz raw indigo selvedge denim crafted without chemical washes, embodying timeless street-couture confidence.',
      featuredProducts: [
        { name: language === 'vi' ? 'Áo Khoác Raw Denim Indigo' : 'Raw Indigo Denim Jacket', price: '1.250.000₫' },
        { name: language === 'vi' ? 'Quần Jeans Wide Leg Indigo' : 'Wide Leg Indigo Jeans', price: '980.000₫' }
      ]
    }
  ];

  const filteredLooks = activeSeason === 'ALL'
    ? looks
    : looks.filter((l) => l.season === activeSeason);

  return (
    <div className="bg-[#F8F9FB] text-neutral-900 min-h-screen font-sans selection:bg-black selection:text-white pb-24">
      
      {/* 1. HERO HEADER - LIGHT LUXURY */}
      <div className="relative bg-gradient-to-b from-[#FFFDF9] via-[#FAF6F0] to-[#F4EFE6] text-neutral-900 pt-16 pb-28 px-4 md:px-8 border-b border-amber-200/60 overflow-hidden shadow-xs">
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-amber-200/40 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-10 w-80 h-80 bg-orange-100/50 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-[1240px] mx-auto text-center relative z-10 space-y-4">
          <div className="inline-flex items-center gap-2 bg-amber-100/90 text-amber-950 border border-amber-300/80 px-4 py-1.5 rounded-full text-[11px] font-black uppercase tracking-[0.25em] shadow-2xs">
            <Sparkles size={13} className="text-amber-600" />
            <span>SEASONAL EDITORIAL • LOOKBOOK 2026</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black uppercase tracking-tight text-neutral-950 leading-tight">
            {language === 'vi' ? 'BỘ SƯU TẬP EDITORIAL 2026' : 'EDITORIAL LOOKBOOK 2026'}
          </h1>

          <p className="text-xs sm:text-sm text-neutral-600 max-w-2xl mx-auto leading-relaxed font-medium">
            {language === 'vi'
              ? 'Góc nhìn tạp chí nghệ thuật thời trang cao cấp từ H2T Fashion — Khám phá các thiết kế may đo đương đại và phong cách tối giản đầy cuốn hút.'
              : 'High-fashion editorial perspective by H2T Fashion — Explore contemporary silhouettes, quiet luxury tailoring, and runway inspirations.'}
          </p>
        </div>
      </div>

      {/* 2. SEASON FILTER TABS (FLOATING BAR) */}
      <div className="max-w-[1240px] mx-auto px-4 md:px-8 -mt-14 relative z-20 mb-16">
        <div className="bg-white p-3 rounded-2xl border border-neutral-200/80 shadow-lg flex flex-wrap items-center justify-center gap-2">
          <button
            onClick={() => setActiveSeason('ALL')}
            className={`px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition ${
              activeSeason === 'ALL' ? 'bg-black text-white shadow-md' : 'text-neutral-700 hover:text-black'
            }`}
          >
            {language === 'vi' ? 'TẤT CẢ LOOKBOOK' : 'ALL LOOKS'} ({looks.length})
          </button>
          <button
            onClick={() => setActiveSeason('SS26')}
            className={`px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition ${
              activeSeason === 'SS26' ? 'bg-black text-white shadow-md' : 'text-neutral-700 hover:text-black'
            }`}
          >
            Spring / Summer 2026
          </button>
          <button
            onClick={() => setActiveSeason('DENIM')}
            className={`px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition ${
              activeSeason === 'DENIM' ? 'bg-black text-white shadow-md' : 'text-neutral-700 hover:text-black'
            }`}
          >
            Minimalist Denim
          </button>
        </div>
      </div>

      {/* 3. LOOKBOOK GALLERY CARDS */}
      <div className="max-w-[1240px] mx-auto px-4 md:px-8 space-y-16">
        {filteredLooks.map((look, idx) => (
          <div
            key={look.id}
            className="bg-white p-8 sm:p-12 rounded-3xl border border-neutral-200/80 shadow-md"
          >
            <div className={`grid grid-cols-1 lg:grid-cols-12 gap-10 items-center ${
              idx % 2 === 1 ? 'lg:flex-row-reverse' : ''
            }`}>
              
              {/* Image Preview (7 cols) */}
              <div className={`lg:col-span-7 ${idx % 2 === 1 ? 'lg:order-2' : 'lg:order-1'}`}>
                <div className="relative aspect-[4/5] sm:aspect-[16/11] rounded-2xl overflow-hidden shadow-2xl border border-neutral-200 group bg-neutral-100">
                  <img
                    src={look.image}
                    alt={look.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute top-4 left-4 bg-black/80 backdrop-blur-md px-3.5 py-1.5 rounded-full text-[10px] font-mono font-bold text-white uppercase tracking-widest border border-white/20">
                    LOOK #{look.number}
                  </div>
                </div>
              </div>

              {/* Look Info & Shop The Look (5 cols) */}
              <div className={`lg:col-span-5 space-y-6 ${idx % 2 === 1 ? 'lg:order-1' : 'lg:order-2'}`}>
                <div className="space-y-2">
                  <span className="text-[10px] font-mono font-bold uppercase tracking-[0.25em] text-amber-700 block">
                    EDITORIAL 2026 • {look.season}
                  </span>
                  <h3 className="text-xl sm:text-3xl font-black uppercase tracking-tight text-neutral-950 leading-snug">
                    {look.title}
                  </h3>
                  <p className="text-xs font-bold text-neutral-500 uppercase tracking-wider">
                    {look.subtitle}
                  </p>
                </div>

                <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed font-normal">
                  {language === 'vi' ? look.descVi : look.descEn}
                </p>

                {/* Products in this look */}
                <div className="space-y-2.5 pt-2 border-t border-neutral-100">
                  <span className="text-[10px] font-black uppercase tracking-widest text-neutral-400 block">
                    {language === 'vi' ? 'SẢN PHẨM TRONG SET ĐỒ NÀY:' : 'GARMENTS IN THIS LOOK:'}
                  </span>
                  <div className="space-y-2">
                    {look.featuredProducts.map((p, pIdx) => (
                      <div key={pIdx} className="bg-neutral-50 p-3 rounded-xl flex items-center justify-between text-xs border border-neutral-100">
                        <span className="font-bold text-neutral-900">{p.name}</span>
                        <span className="font-mono font-black text-neutral-950">{p.price}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    onClick={() => navigateTo('catalog', 'all')}
                    className="w-full bg-black hover:bg-neutral-800 text-white py-3.5 rounded-xl text-xs font-black uppercase tracking-widest transition shadow-md flex items-center justify-center gap-2 hover:scale-[1.01]"
                  >
                    <ShoppingBag size={15} />
                    <span>{language === 'vi' ? 'MUA TRỌN BỘ SET ĐỒ NÀY' : 'SHOP THIS COMPLETE LOOK'}</span>
                  </button>
                </div>
              </div>

            </div>
          </div>
        ))}
      </div>

    </div>
  );
}

import React from 'react';
import { useShop } from '../context/ShopContext';
import {
  Leaf,
  Recycle,
  ShieldCheck,
  Heart,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  Globe,
  Sun,
  Droplets
} from 'lucide-react';

export default function SustainabilityPage() {
  const { navigateTo, language } = useShop();

  const pillars = [
    {
      icon: <Leaf size={24} className="text-emerald-700" />,
      title: '100% Organic & Supima Cotton',
      tag: language === 'vi' ? 'NÔNG NGHIỆP TỰ NHIÊN' : 'ETHICAL FARMING',
      desc: language === 'vi'
        ? 'Tất cả các sợi vải bông Supima được canh tác tại các nông trại được chứng nhận quốc tế, không sử dụng thuốc trừ sâu độc hại và tiết kiệm 60% lượng nước tưới tiêu.'
        : 'Organically grown Supima cotton certified by global standards, conserving 60% water and completely free from harmful pesticides.'
    },
    {
      icon: <Recycle size={24} className="text-emerald-700" />,
      title: language === 'vi' ? 'Bao Bì Sinh Học Không Nhựa' : '100% Plastic-Free Packaging',
      tag: language === 'vi' ? 'BAO BÌ TÁI CHẾ' : 'BIODEGRADABLE',
      desc: language === 'vi'
        ? 'Túi đựng, hộp quà cứng và nhãn mác H2T đều sử dụng 100% giấy kraft tái chế và mực in gốc nước tự nhiên, phân hủy sinh học hoàn toàn trong 180 ngày.'
        : 'All luxury boxes, shopping bags, and garment tags are 100% plastic-free, made from FSC-certified recycled paper and vegetable-based inks.'
    },
    {
      icon: <ShieldCheck size={24} className="text-emerald-700" />,
      title: language === 'vi' ? 'Sản Xuất Tuần Hoàn Zero-Waste' : 'Zero-Waste Circular Model',
      tag: language === 'vi' ? 'TÁI CHẾ 98%' : '98% UPCYCLING',
      desc: language === 'vi'
        ? '98% mảnh vải vụn sau quá trình may đo được thu hồi để dệt thành phụ kiện thời trang nhỏ hoặc quyên góp cho các làng nghề thủ công truyền thống.'
        : '98% of fabric scraps are collected and re-spun into eco accessories or donated to local artisanal craft communities.'
    },
    {
      icon: <Globe size={24} className="text-emerald-700" />,
      title: language === 'vi' ? 'Quỹ Phủ Xanh Rừng Việt Nam' : '1% for Vietnam Reforestation',
      tag: language === 'vi' ? 'TRÁCH NHIỆM XÃ HỘI' : 'COMMUNITY IMPACT',
      desc: language === 'vi'
        ? 'H2T trích 1% doanh thu từ mỗi đơn hàng để cùng các tổ chức sinh thái trồng và chăm sóc rừng phòng hộ đầu nguồn tại Việt Nam.'
        : '1% of all revenue is directly invested into native reforestation projects across protected watershed zones in Vietnam.'
    }
  ];

  return (
    <div className="bg-[#F8F9FB] text-neutral-900 min-h-screen font-sans selection:bg-black selection:text-white pb-24">
      
      {/* 1. HERO HEADER - LIGHT LUXURY */}
      <div className="relative bg-gradient-to-b from-[#FFFDF9] via-[#FAF6F0] to-[#F4EFE6] text-neutral-900 pt-16 pb-28 px-4 md:px-8 border-b border-amber-200/60 overflow-hidden shadow-xs">
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-emerald-200/40 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-10 w-80 h-80 bg-amber-100/50 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-[1240px] mx-auto text-center relative z-10 space-y-4">
          <div className="inline-flex items-center gap-2 bg-emerald-100/90 text-emerald-950 border border-emerald-300/80 px-4 py-1.5 rounded-full text-[11px] font-black uppercase tracking-[0.25em] shadow-2xs">
            <Leaf size={13} className="text-emerald-700" />
            <span>ECO-RESPONSIBLE LUXURY • CIRCULAR FASHION</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black uppercase tracking-tight text-neutral-950 leading-tight">
            {language === 'vi' ? 'PHÁT TRIỂN BỀN VỮNG & THỜI TRANG XANH' : 'SUSTAINABLE LUXURY & CIRCULAR DESIGN'}
          </h1>

          <p className="text-xs sm:text-sm text-neutral-600 max-w-2xl mx-auto leading-relaxed font-medium">
            {language === 'vi'
              ? 'H2T cam kết xây dựng chuỗi cung ứng minh bạch, tôn trọng nguồn tài nguyên thiên nhiên và gìn giữ hành tinh xanh cho thế hệ mai sau.'
              : 'Our pledge towards uncompromising ethical sourcing, carbon-conscious manufacturing, and preserving our planet for future generations.'}
          </p>
        </div>
      </div>

      {/* 2. 4 ECO PILLARS CARDS */}
      <div className="max-w-[1240px] mx-auto px-4 md:px-8 -mt-14 relative z-20 mb-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {pillars.map((p, idx) => (
            <div
              key={idx}
              className="bg-white p-7 rounded-3xl border border-neutral-200/80 shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-300 space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-center">
                    {p.icon}
                  </div>
                  <span className="text-[9px] font-black uppercase tracking-widest bg-emerald-100 text-emerald-900 px-2.5 py-0.5 rounded-full">
                    {p.tag}
                  </span>
                </div>

                <h3 className="text-base font-black uppercase tracking-wide text-neutral-950">
                  {p.title}
                </h3>

                <p className="text-xs text-neutral-600 leading-relaxed font-normal">
                  {p.desc}
                </p>
              </div>

              <div className="pt-2 border-t border-neutral-100 text-[11px] font-bold text-emerald-800 flex items-center gap-1.5">
                <CheckCircle2 size={13} />
                <span>{language === 'vi' ? 'Chứng nhận chuẩn quốc tế' : 'Verified Standard'}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3. SUSTAINABLE MATERIALS SHOWCASE */}
      <div className="max-w-[1240px] mx-auto px-4 md:px-8 space-y-16">
        
        <div className="bg-white p-8 sm:p-12 rounded-3xl border border-neutral-200/80 shadow-md">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            
            <div className="lg:col-span-6 space-y-6">
              <span className="text-[10px] font-black uppercase tracking-[0.25em] text-emerald-800 block">
                ORGANIC MATERIAL ROADMAP
              </span>
              <h2 className="text-2xl sm:text-4xl font-black uppercase tracking-tight text-neutral-950 leading-snug">
                {language === 'vi' ? 'Nguyên Liệu Xanh Thượng Hạng' : 'Nature Meets Master Craftsmanship'}
              </h2>
              <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed font-normal">
                {language === 'vi'
                  ? 'Mỗi mét vải tại H2T đều trải qua quy trình dệt nhuộm không sử dụng phẩm màu kim loại nặng độc hại, an toàn tuyệt đối cho sức khỏe làn da người mặc và giảm thiểu tối đa xả thải ra môi trường nước.'
                  : 'All H2T textiles undergo eco-friendly dye processes completely free of heavy metals, ensuring pure comfort for your skin and safeguarding water ecosystems.'}
              </p>

              <div className="grid grid-cols-2 gap-4 pt-2 text-xs">
                <div className="bg-neutral-50 p-4 rounded-2xl border border-neutral-200/80">
                  <span className="font-bold text-neutral-950 block mb-1">🌿 Supima Cotton Organic</span>
                  <span className="text-neutral-500 text-[11px]">Sợi dài gấp 1.5 lần, siêu mềm & bền màu.</span>
                </div>
                <div className="bg-neutral-50 p-4 rounded-2xl border border-neutral-200/80">
                  <span className="font-bold text-neutral-950 block mb-1">💧 Tencel Modal Gỗ Sồi</span>
                  <span className="text-neutral-500 text-[11px]">Thoáng khí, thấm hút mồ hôi vượt trội.</span>
                </div>
              </div>

              <div className="pt-2">
                <button
                  onClick={() => navigateTo('catalog', 'all')}
                  className="bg-black hover:bg-neutral-800 text-white px-7 py-3.5 rounded-xl text-xs font-black uppercase tracking-widest transition shadow-md flex items-center gap-2 hover:scale-[1.02]"
                >
                  <span>{language === 'vi' ? 'MUA SẮM SẢN PHẨM XANH' : 'EXPLORE ECO COLLECTION'}</span>
                  <ArrowRight size={14} />
                </button>
              </div>
            </div>

            <div className="lg:col-span-6 relative aspect-[4/3] rounded-2xl overflow-hidden shadow-2xl border border-neutral-200">
              <img
                src="https://images.unsplash.com/photo-1544441893-675973e31985?q=80&w=1200&auto=format&fit=crop"
                alt="Sustainable Fabrics"
                className="w-full h-full object-cover"
              />
            </div>

          </div>
        </div>

      </div>

    </div>
  );
}

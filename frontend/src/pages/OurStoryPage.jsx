import React from 'react';
import { useShop } from '../context/ShopContext';
import {
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Heart,
  Award,
  Layers,
  Feather,
  Compass,
  CheckCircle2,
  Users,
  MapPin,
  Clock
} from 'lucide-react';

export default function OurStoryPage() {
  const { navigateTo, language } = useShop();

  const milestones = [
    {
      year: '2016',
      title: language === 'vi' ? 'Khởi Nguồn Đam Mê' : 'The Genesis',
      desc: language === 'vi'
        ? 'Bắt đầu từ xưởng may đo thủ công nhỏ tại Hà Nội với khát vọng tôn vinh vẻ đẹp tối giản và tinh tế của thời trang Việt.'
        : 'Originated from a boutique atelier in Hanoi with a passion for minimal silhouettes and exquisite Vietnamese craftsmanship.'
    },
    {
      year: '2020',
      title: language === 'vi' ? 'Chuẩn Hóa Sợi Supima Cotton' : 'Supima Organic Standard',
      desc: language === 'vi'
        ? 'Hợp tác cùng các nhà dệt chuẩn quốc tế, đưa 100% sợi Supima Cotton hữu cơ vào toàn bộ dòng sản phẩm signature.'
        : 'Partnered with international ethical mills to incorporate 100% organic Supima Cotton into all signature collections.'
    },
    {
      year: '2023',
      title: language === 'vi' ? 'Mở Rộng Flagship Toàn Quốc' : 'Nationwide Flagships',
      desc: language === 'vi'
        ? 'Khai trương liên tiếp các showroom trải nghiệm cao cấp tại các vị trí trung tâm Hà Nội, TP.HCM và Đà Nẵng.'
        : 'Launched immersive multi-level flagship boutiques across prime locations in Hanoi, Ho Chi Minh City, and Da Nang.'
    },
    {
      year: '2026',
      title: language === 'vi' ? 'Kỷ Nguyên Editorial Luxury' : 'The Editorial Luxury Era',
      desc: language === 'vi'
        ? 'Định hình phong cách thời trang may đo đương đại, phát triển nền tảng mua sắm kỹ thuật số và dịch vụ VIP Concierge tận nơi.'
        : 'Defining contemporary bespoke high-fashion, omni-channel shopping, and personalized at-home VIP Concierge services.'
    }
  ];

  const coreValues = [
    {
      icon: <Feather size={26} className="text-amber-700" />,
      num: '01',
      title: language === 'vi' ? 'Chất Liệu Thượng Hạng' : 'Exquisite Materials',
      desc: language === 'vi'
        ? 'Chắt lọc từ 100% sợi Supima Cotton, lụa Silk Satin tự nhiên và wool thượng hạng, mang lại cảm giác mềm mượt và êm ái trọn vẹn.'
        : 'Crafted with premium organic Supima Cotton, pure silk satin, and fine tailored wools for sublime tactile comfort.'
    },
    {
      icon: <Layers size={26} className="text-amber-700" />,
      num: '02',
      title: language === 'vi' ? 'May Đo Nghệ Thuật' : 'Artisanal Tailoring',
      desc: language === 'vi'
        ? 'Từng đường kim mũi chỉ, phom dáng và ve áo đều được chăm chút bởi nghệ nhân giàu kinh nghiệm, đạt chuẩn runway quốc tế.'
        : 'Every contour, pleat, and seam is finessed by master craftsmen to deliver pristine runway-ready editorial structure.'
    },
    {
      icon: <ShieldCheck size={26} className="text-amber-700" />,
      num: '03',
      title: language === 'vi' ? 'Trách Nhiệm Bền Vững' : 'Zero-Waste Future',
      desc: language === 'vi'
        ? 'Tiên phong sản xuất tuần hoàn, sử dụng 100% bao bì sinh học không nhựa và tái chế 98% mảnh vải thừa trong quá trình cắt may.'
        : 'Leading circular fashion with 100% biodegradable packaging and 98% upcycled fabric scraps repurposed into gift accessories.'
    }
  ];

  return (
    <div className="bg-[#F8F9FB] text-neutral-900 min-h-screen font-sans selection:bg-black selection:text-white pb-24">
      
      {/* 1. HERO HEADER - BRIGHT LUXURY */}
      <div className="relative bg-gradient-to-b from-[#FFFDF9] via-[#FAF6F0] to-[#F4EFE6] text-neutral-900 pt-16 pb-28 px-4 md:px-8 border-b border-amber-200/60 overflow-hidden shadow-xs">
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-amber-200/40 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-10 w-80 h-80 bg-orange-100/50 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-[1240px] mx-auto text-center relative z-10 space-y-4">
          <div className="inline-flex items-center gap-2 bg-amber-100/90 text-amber-950 border border-amber-300/80 px-4 py-1.5 rounded-full text-[11px] font-black uppercase tracking-[0.25em] shadow-2xs">
            <Sparkles size={13} className="text-amber-600" />
            <span>ESTABLISHED IN 2026 • MINIMAL LUXURY HERITAGE</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black uppercase tracking-tight text-neutral-950 leading-tight">
            {language === 'vi' ? 'CÂU CHUYỆN THƯƠNG HIỆU H2T' : 'THE H2T BRAND STORY'}
          </h1>

          <p className="text-xs sm:text-sm text-neutral-600 max-w-2xl mx-auto leading-relaxed font-medium">
            {language === 'vi'
              ? 'H2T FASHION đại diện cho tinh thần Minimal Luxury — nơi sự đơn giản gặp gỡ phong cách thời trang may đo cao cấp và triết lý thẩm mỹ vượt thời gian.'
              : 'H2T FASHION embodies Minimal Luxury — where timeless understated elegance meets master tailoring and sustainable innovation.'}
          </p>
        </div>
      </div>

      {/* 2. STATS MILESTONE BAR */}
      <div className="max-w-[1240px] mx-auto px-4 md:px-8 -mt-14 relative z-20 mb-16">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          
          <div className="bg-white p-6 rounded-2xl border border-neutral-200/80 shadow-md text-center space-y-1 hover:shadow-lg transition">
            <span className="text-3xl sm:text-4xl font-black text-neutral-950 font-mono tracking-tight block">500K+</span>
            <span className="text-[10px] font-black text-neutral-400 uppercase tracking-widest block">
              {language === 'vi' ? 'KHÁCH HÀNG TIN CHỌN' : 'HAPPY CLIENTS'}
            </span>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-neutral-200/80 shadow-md text-center space-y-1 hover:shadow-lg transition">
            <span className="text-3xl sm:text-4xl font-black text-neutral-950 font-mono tracking-tight block">8</span>
            <span className="text-[10px] font-black text-neutral-400 uppercase tracking-widest block">
              {language === 'vi' ? 'FLAGSHIP SHOWROOM' : 'FLAGSHIP BOUTIQUES'}
            </span>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-neutral-200/80 shadow-md text-center space-y-1 hover:shadow-lg transition">
            <span className="text-3xl sm:text-4xl font-black text-amber-600 font-mono tracking-tight block">99.4%</span>
            <span className="text-[10px] font-black text-neutral-400 uppercase tracking-widest block">
              {language === 'vi' ? 'ĐÁNH GIÁ HÀI LÒNG' : 'SATISFACTION RATE'}
            </span>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-neutral-200/80 shadow-md text-center space-y-1 hover:shadow-lg transition">
            <span className="text-3xl sm:text-4xl font-black text-emerald-600 font-mono tracking-tight block">100%</span>
            <span className="text-[10px] font-black text-neutral-400 uppercase tracking-widest block">
              {language === 'vi' ? 'SỢI HỮU CƠ ORGANIC' : 'ORGANIC MATERIALS'}
            </span>
          </div>

        </div>
      </div>

      {/* 3. DESIGN PHILOSOPHY MAIN SECTION */}
      <div className="max-w-[1240px] mx-auto px-4 md:px-8 space-y-20">
        
        <div className="bg-white p-8 sm:p-12 rounded-3xl border border-neutral-200/80 shadow-md">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-1.5 text-amber-700 text-[10px] font-black uppercase tracking-widest">
                <Sparkles size={12} /> DESIGN PHILOSOPHY & DNA
              </div>
              <h2 className="text-2xl sm:text-4xl font-black uppercase tracking-tight text-neutral-950 leading-snug">
                {language === 'vi' ? 'Ít Hơn Để Sang Trọng Hơn — Vẻ Đẹp Vượt Thời Gian' : 'Less is More: The Architecture of Pure Elegance'}
              </h2>
              <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed font-normal">
                {language === 'vi'
                  ? 'Chúng tôi tin rằng sự xa xỉ đích thực không đến từ các chi tiết phô trương hay xu hướng nhất thời, mà đến từ sự tối giản hoàn hảo trong từng phom dáng cấu trúc, chất liệu sợi Supima Cotton cao cấp và kỹ thuật may đo tỉ mỉ từng milimet.'
                  : 'We believe true luxury is never about ostentation or transient hype, but about the flawless harmony of minimal architectural silhouettes, certified organic Supima cotton, and millimeter-precise tailoring.'}
              </p>
              <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed font-normal">
                {language === 'vi'
                  ? 'Mỗi thiết kế từ H2T Fashion được tạo ra như một tác phẩm thời trang sống động, giúp người mặc luôn tự tin, phóng khoáng và toát lên khí chất riêng biệt.'
                  : 'Every H2T creation is crafted as a living sartorial statement, empowering you with effortless confidence, distinction, and timeless modern grace.'}
              </p>

              <div className="pt-2 flex flex-wrap gap-4">
                <button
                  onClick={() => navigateTo('catalog', 'all')}
                  className="bg-black hover:bg-neutral-800 text-white px-7 py-3.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all duration-200 shadow-md flex items-center gap-2 hover:scale-[1.02]"
                >
                  <span>{language === 'vi' ? 'KHÁM PHÁ BỘ SƯU TẬP' : 'EXPLORE COLLECTION'}</span>
                  <ArrowRight size={14} />
                </button>
                <button
                  onClick={() => navigateTo('contact-us')}
                  className="bg-neutral-100 hover:bg-neutral-200 text-neutral-900 px-6 py-3.5 rounded-xl text-xs font-black uppercase tracking-widest transition"
                >
                  {language === 'vi' ? 'GHÉ THĂM SHOWROOM' : 'VISIT BOUTIQUE'}
                </button>
              </div>
            </div>

            <div className="lg:col-span-5 relative">
              <div className="relative aspect-[4/5] rounded-2xl overflow-hidden shadow-2xl border border-neutral-200 group">
                <img
                  src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?q=80&w=1200&auto=format&fit=crop"
                  alt="H2T Brand Philosophy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 text-white">
                  <span className="text-[10px] font-mono uppercase tracking-widest block text-amber-300">
                    LOOKBOOK 2026
                  </span>
                  <span className="text-sm font-black uppercase tracking-wide">
                    H2T SIGNATURE EDITORIAL
                  </span>
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* 4. 3 CORE VALUES CARDS */}
        <div className="space-y-6">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <span className="text-[10px] font-black uppercase tracking-[0.25em] text-neutral-400">
              CORE PILLARS
            </span>
            <h3 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-neutral-950">
              {language === 'vi' ? '3 GIÁ TRỊ CỐT LÕI TẠO NÊN H2T' : 'OUR THREE CORE PILLARS'}
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {coreValues.map((v, i) => (
              <div
                key={i}
                className="bg-white p-8 rounded-3xl border border-neutral-200/80 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 space-y-5 flex flex-col justify-between"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-100 flex items-center justify-center">
                      {v.icon}
                    </div>
                    <span className="font-mono text-2xl font-black text-neutral-300">{v.num}</span>
                  </div>

                  <h4 className="text-base font-black uppercase tracking-wider text-neutral-950">
                    {v.title}
                  </h4>
                  <p className="text-xs text-neutral-600 leading-relaxed font-normal">
                    {v.desc}
                  </p>
                </div>

                <div className="pt-2 border-t border-neutral-100 flex items-center gap-1 text-[11px] font-black text-amber-700 uppercase tracking-wider">
                  <span>{language === 'vi' ? 'Tiêu chuẩn cao cấp' : 'Luxury Standard'}</span>
                  <CheckCircle2 size={13} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 5. 10-YEAR JOURNEY TIMELINE */}
        <div className="bg-white p-8 sm:p-12 rounded-3xl border border-neutral-200/80 shadow-md space-y-10">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <span className="text-[10px] font-black uppercase tracking-[0.25em] text-neutral-400">
              OUR JOURNEY
            </span>
            <h3 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-neutral-950">
              {language === 'vi' ? 'HÀNH TRÌNH PHÁT TRIỂN 2016 — 2026' : 'A DECADE OF EVOLUTION 2016 — 2026'}
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 relative">
            {milestones.map((m, idx) => (
              <div key={idx} className="bg-neutral-50 p-6 rounded-2xl border border-neutral-200/80 space-y-3 relative group hover:border-amber-400 transition">
                <span className="font-mono text-3xl font-black text-amber-600 tracking-tight block">
                  {m.year}
                </span>
                <h4 className="text-sm font-black uppercase tracking-wider text-neutral-950">
                  {m.title}
                </h4>
                <p className="text-xs text-neutral-600 leading-relaxed font-normal">
                  {m.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* 6. FOUNDER / CREATIVE DIRECTOR NOTE */}
        <div className="bg-gradient-to-r from-[#FFFDF9] via-[#FAF7F2] to-[#F5EFEB] p-8 sm:p-12 rounded-3xl border border-amber-200/80 shadow-lg text-center space-y-6 max-w-4xl mx-auto">
          <div className="w-12 h-12 rounded-full bg-amber-100 text-amber-900 flex items-center justify-center mx-auto shadow-2xs">
            <Sparkles size={20} />
          </div>
          <p className="text-base sm:text-xl text-neutral-800 font-serif italic leading-relaxed max-w-2xl mx-auto">
            "Thời trang không chỉ là những gì bạn mặc lên người, mà là cách bạn cảm nhận về chính mình mỗi ngày. Tại H2T, chúng tôi kiến tạo những món đồ mà 10 năm sau nhìn lại, bạn vẫn sẽ tự hào khi diện chúng."
          </p>
          <div className="space-y-1">
            <span className="text-xs font-black uppercase tracking-[0.2em] text-neutral-950 block">
              H2T CREATIVE ATELIER
            </span>
            <span className="text-[11px] text-neutral-500 font-medium block">
              Design Director & Head of Tailoring
            </span>
          </div>
        </div>

      </div>

    </div>
  );
}

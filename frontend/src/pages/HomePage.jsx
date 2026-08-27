import React, { useState } from 'react';
import { useShop } from '../context/ShopContext';
import ProductCard from '../components/ProductCard';
import { ArrowRight } from 'lucide-react';

export default function HomePage() {
  const { navigateTo, PRODUCTS, showToast, language } = useShop();
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [showMoreHomepage, setShowMoreHomepage] = useState(false);

  const handleNewsletterSubmit = (e) => {
    e.preventDefault();
    if (!newsletterEmail) return;
    showToast(language === 'vi' ? 'CẢM ƠN BẠN ĐÃ ĐĂNG KÝ NHẬN THÔNG TIN TỪ H2T' : 'THANK YOU FOR JOINING THE H2T COMMUNITY');
    setNewsletterEmail('');
  };

  const newArrivalProducts = showMoreHomepage ? PRODUCTS.slice(0, 8) : PRODUCTS.slice(0, 4);

  return (
    <div className="space-y-12 sm:space-y-20 md:space-y-24 pb-16 sm:pb-24 bg-white text-black font-sans">
      {/* 1. HERO SECTION (Compact on Mobile) */}
      <section className="relative min-h-[340px] sm:min-h-[460px] md:min-h-[70vh] lg:min-h-[80vh] flex items-center bg-[#F2F2F2] overflow-hidden">
        {/* Background Image */}
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?q=80&w=2000&auto=format&fit=crop"
            alt="H2T Define Your Style Hero"
            className="w-full h-full object-cover object-center filter contrast-[1.05]"
          />
          {/* Subtle Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/45 to-transparent sm:from-black/70 sm:via-black/40" />
        </div>

        {/* Hero Overlay Content */}
        <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-6 md:px-12 py-8 sm:py-16 md:py-24 w-full">
          <div className="max-w-2xl space-y-3 sm:space-y-6 text-white">
            {/* Tagline */}
            <div className="space-y-0.5 sm:space-y-1">
              <span className="text-[10px] sm:text-xs md:text-sm font-bold uppercase tracking-[0.25em] sm:tracking-[0.3em] text-white/90 block">
                H2T FASHION
              </span>
              <span className="text-[9.5px] sm:text-[11px] font-bold uppercase tracking-[0.2em] sm:tracking-[0.25em] text-white/70 block">
                {language === 'vi' ? 'BỘ SƯU TẬP MỚI 2026' : 'NEW COLLECTION 2026'}
              </span>
            </div>

            {/* Main Headline */}
            <h1 className="text-2xl sm:text-4xl md:text-6xl lg:text-7xl font-black tracking-normal uppercase leading-[1.2] sm:leading-[1.25] text-white py-1">
              {language === 'vi' ? (
                <>ĐỊNH HÌNH<br />PHONG CÁCH.</>
              ) : (
                <>DEFINE YOUR<br />STYLE.</>
              )}
            </h1>

            {/* CTA Buttons */}
            <div className="flex flex-wrap gap-2.5 sm:gap-4 pt-2 sm:pt-4">
              <button
                onClick={() => navigateTo('catalog', 'men')}
                className="bg-black text-white py-2.5 px-5 sm:py-3.5 sm:px-8 text-[9.5px] sm:text-xs font-extrabold uppercase tracking-[0.15em] sm:tracking-[0.2em] hover:bg-white hover:text-black transition-all duration-300 border border-black shadow-md"
              >
                {language === 'vi' ? 'MUA NGAY' : 'SHOP NOW'}
              </button>

              <button
                onClick={() => navigateTo('catalog', 'all')}
                className="bg-transparent border border-white text-white py-2.5 px-5 sm:py-3.5 sm:px-8 text-[9.5px] sm:text-xs font-extrabold uppercase tracking-[0.15em] sm:tracking-[0.2em] hover:bg-white hover:text-black transition-all duration-300 shadow-md backdrop-blur-xs"
              >
                {language === 'vi' ? 'KHÁM PHÁ THÊM' : 'EXPLORE MORE'}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. MARQUEE BANNER SECTION */}
      <section className="bg-black text-white py-2.5 sm:py-3.5 overflow-hidden w-full max-w-full">
        <div className="flex whitespace-nowrap animate-marquee">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="flex items-center space-x-8 sm:space-x-12 text-[10px] sm:text-xs font-extrabold uppercase tracking-[0.2em] sm:tracking-[0.25em] mx-4 sm:mx-6">
              <span>{language === 'vi' ? 'CỬA HÀNG H2T' : 'H2T IN STORE'}</span>
              <span>•</span>
              <span>{language === 'vi' ? 'BỘ SƯU TẬP 2026' : 'NEW COLLECTION 2026'}</span>
              <span>•</span>
              <span>{language === 'vi' ? 'CHẤT LƯỢNG CAO CẤP' : 'PREMIUM QUALITY'}</span>
              <span>•</span>
              <span>{language === 'vi' ? 'MIỄN PHÍ VẬN CHUYỂN ĐƠN > 1.5M' : 'FREE SHIPPING OVER 1.5M'}</span>
              <span>•</span>
              <span>{language === 'vi' ? 'HƯỚNG ĐẾN SỰ TỐI GIẢN' : 'MINIMAL LUXURY'}</span>
            </div>
          ))}
        </div>
      </section>

      {/* 3. CATEGORY SECTION */}
      <section className="max-w-[1440px] mx-auto px-4 md:px-8 space-y-4 sm:space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          {/* Category 1: MEN */}
          <div
            onClick={() => navigateTo('catalog', 'men')}
            className="group relative aspect-[16/10] sm:aspect-[4/5] bg-[#F5F5F5] overflow-hidden cursor-pointer border border-neutral-200"
          >
            <img
              src="https://images.unsplash.com/photo-1507679799987-c73779587ccf?q=80&w=1000&auto=format&fit=crop"
              alt="THỜI TRANG NAM"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent group-hover:from-black/85 transition-all duration-300" />
            <div className="absolute bottom-3 left-3 sm:bottom-8 sm:left-8 pr-4 text-white space-y-1 sm:space-y-2">
              <h3 className="text-lg sm:text-2xl md:text-3xl font-black uppercase tracking-wider">
                {language === 'vi' ? 'THỜI TRANG NAM' : 'MEN'}
              </h3>
              <p className="text-[11px] sm:text-xs text-neutral-300 line-clamp-1 sm:line-clamp-none">
                {language === 'vi' ? 'Áo sơ mi, áo thun, quần jeans & áo khoác nam chuẩn phom lịch lãm.' : 'Tailored suits, blazers, jackets & minimalist outerwear.'}
              </p>
              <div className="pt-1 sm:pt-2">
                <span className="inline-flex items-center gap-1.5 text-[10px] sm:text-xs font-bold uppercase tracking-widest text-white group-hover:underline">
                  {language === 'vi' ? 'KHÁM PHÁ ĐỒ NAM' : 'EXPLORE MEN'} <ArrowRight size={13} />
                </span>
              </div>
            </div>
          </div>

          {/* Category 2: WOMEN */}
          <div
            onClick={() => navigateTo('catalog', 'women')}
            className="group relative aspect-[16/10] sm:aspect-[4/5] bg-[#F5F5F5] overflow-hidden cursor-pointer border border-neutral-200"
          >
            <img
              src="https://images.unsplash.com/photo-1539109136881-3be0616acf4b?q=80&w=1000&auto=format&fit=crop"
              alt="THỜI TRANG NỮ"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent group-hover:from-black/85 transition-all duration-300" />
            <div className="absolute bottom-3 left-3 sm:bottom-8 sm:left-8 pr-4 text-white space-y-1 sm:space-y-2">
              <h3 className="text-lg sm:text-2xl md:text-3xl font-black uppercase tracking-wider">
                {language === 'vi' ? 'THỜI TRANG NỮ' : 'WOMEN'}
              </h3>
              <p className="text-[11px] sm:text-xs text-neutral-300 line-clamp-1 sm:line-clamp-none">
                {language === 'vi' ? 'Đầm thời trang, chân váy, phụ kiện sang trọng & tinh tế.' : 'Contemporary dresses, silk shirts & structured silhouettes.'}
              </p>
              <div className="pt-1 sm:pt-2">
                <span className="inline-flex items-center gap-1.5 text-[10px] sm:text-xs font-bold uppercase tracking-widest text-white group-hover:underline">
                  {language === 'vi' ? 'KHÁM PHÁ ĐỒ NỮ' : 'EXPLORE WOMEN'} <ArrowRight size={13} />
                </span>
              </div>
            </div>
          </div>

          {/* Category 3: NEW ARRIVALS (Full Width) */}
          <div
            onClick={() => navigateTo('catalog', 'all')}
            className="md:col-span-2 group relative aspect-[21/9] min-h-[200px] sm:min-h-[300px] bg-[#F5F5F5] overflow-hidden cursor-pointer border border-neutral-200"
          >
            <img
              src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?q=80&w=1600&auto=format&fit=crop"
              alt="HÀNG MỚI VỀ Full Width"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent group-hover:from-black/90 transition-all duration-300" />
            <div className="absolute bottom-3 left-3 sm:bottom-8 sm:left-8 md:bottom-12 md:left-12 max-w-xl text-white space-y-2 sm:space-y-4 pr-4">
              <h3 className="text-lg sm:text-3xl md:text-5xl font-black uppercase tracking-wider">
                {language === 'vi' ? 'BỘ SƯU TẬP MỚI VỀ' : 'NEW ARRIVALS'}
              </h3>
              <div className="pt-1 sm:pt-2">
                <button className="bg-white text-black font-extrabold text-[9.5px] sm:text-xs uppercase tracking-widest px-4 py-2 sm:px-8 sm:py-3.5 hover:bg-black hover:text-white transition-colors border border-white">
                  {language === 'vi' ? 'XEM TOÀN BỘ SẢN PHẨM' : 'EXPLORE THE EDIT'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. PRODUCT SECTION ("NEW ARRIVALS") */}
      <section className="max-w-[1440px] mx-auto px-4 md:px-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-4 sm:mb-8 pb-3 sm:pb-4 border-b border-neutral-200 gap-2 sm:gap-0">
          <h2 className="text-lg sm:text-2xl md:text-3xl font-extrabold uppercase tracking-wider text-black">
            {language === 'vi' ? 'SẢN PHẨM MỚI NHẤT' : 'NEW ARRIVALS'}
          </h2>
          <button
            onClick={() => navigateTo('catalog', 'all')}
            className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-neutral-500 hover:text-black transition"
          >
            {language === 'vi' ? 'XEM TẤT CẢ TRONG CATALOG' : 'VIEW ALL IN CATALOG'}
          </button>
        </div>

        {/* 2 Columns on Mobile, 4 Columns on Desktop */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
          {newArrivalProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        {/* Show More / Show Less Toggle Button */}
        <div className="mt-8 text-center">
          <button
            onClick={() => setShowMoreHomepage(!showMoreHomepage)}
            className="bg-white border border-black text-black px-8 py-3.5 text-xs font-extrabold uppercase tracking-[0.2em] hover:bg-black hover:text-white transition-all duration-300 shadow-xs"
          >
            {showMoreHomepage
              ? (language === 'vi' ? 'THU GỌN BỚT SẢN PHẨM' : 'SHOW LESS PRODUCTS')
              : (language === 'vi' ? 'XEM THÊM SẢN PHẨM' : 'SHOW MORE PRODUCTS')}
          </button>
        </div>
      </section>

      {/* 5. FEATURED SECTION */}
      <section className="bg-white py-16 border-y border-neutral-200">
        <div className="max-w-[1440px] mx-auto px-4 md:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Left Image */}
            <div className="relative aspect-[4/5] bg-[#F5F5F5] overflow-hidden group border border-neutral-200">
              <img
                src="https://images.unsplash.com/photo-1485230895905-ec40ba36b9bc?q=80&w=1200&auto=format&fit=crop"
                alt="Modern Essentials"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
            </div>

            {/* Right Content matching Screenshot 2 */}
            <div className="space-y-6 lg:pl-8">
              <span className="text-xs font-bold uppercase tracking-[0.3em] text-neutral-400 block">
                {language === 'vi' ? 'BỘ SỰU TẬP H2T' : 'THE H2T EDIT'}
              </span>
              <h2 className="text-3xl md:text-5xl font-black uppercase tracking-normal leading-[1.5] py-1 text-black">
                {language === 'vi'
                  ? 'PHONG CÁCH HIỆN ĐẠI TẠO NÊN SỰ TỰ TIN MỖI NGÀY.'
                  : 'MODERN ESSENTIALS FOR EVERYDAY CONFIDENCE.'}
              </h2>
              <p className="text-xs md:text-sm text-neutral-600 leading-relaxed max-w-md">
                {language === 'vi'
                  ? 'Nâng tầm tủ đồ hằng ngày của bạn với những thiết kế tối giản, chất liệu vải thượng hạng và phom dáng tinh tế.'
                  : 'Elevate a curational selection of premium garments designed to elevate your daily wardrobe. Clean lines, superior fabrics, and polished silhouettes overall.'}
              </p>
              <div className="pt-4">
                <button
                  onClick={() => navigateTo('catalog', 'all')}
                  className="bg-black text-white py-4 px-10 text-xs font-extrabold uppercase tracking-[0.25em] hover:bg-neutral-800 transition-all duration-300 shadow-md"
                >
                  {language === 'vi' ? 'KHÁM PHÁ BỘ SỰU TẬP' : 'EXPLORE COLLECTION'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. LOOKBOOK SECTION */}
      <section className="max-w-[1440px] mx-auto px-4 md:px-8 space-y-8">
        <div className="text-center space-y-2">
          <h2 className="text-3xl md:text-4xl font-extrabold uppercase tracking-wider text-black">
            {language === 'vi' ? 'BỘ SỰU TẬP H2T LOOKBOOK 2026' : 'H2T LOOKBOOK 2026'}
          </h2>
          <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-neutral-400 block">
            {language === 'vi' ? 'PHONG CÁCH EDITORIAL' : 'THE LOOKBOOK'}
          </span>
        </div>

        {/* Editorial Photo Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 relative aspect-[16/10] bg-[#F5F5F5] overflow-hidden group cursor-pointer border border-neutral-200">
            <img
              src="https://images.unsplash.com/photo-1469334031218-e382a71b716b?q=80&w=1200&auto=format&fit=crop"
              alt="Lookbook 1"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-black/20 group-hover:bg-black/35 transition-colors" />
          </div>

          <div className="relative aspect-[3/4] bg-[#F5F5F5] overflow-hidden group cursor-pointer border border-neutral-200">
            <img
              src="https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?q=80&w=800&auto=format&fit=crop"
              alt="Lookbook 2"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            />
          </div>

          <div className="relative aspect-[3/4] bg-[#F5F5F5] overflow-hidden group cursor-pointer border border-neutral-200">
            <img
              src="https://images.unsplash.com/photo-1492707892479-7bc8d5a4ee93?q=80&w=800&auto=format&fit=crop"
              alt="Lookbook 3"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            />
          </div>

          <div className="md:col-span-2 relative aspect-[16/10] bg-[#F5F5F5] overflow-hidden group cursor-pointer border border-neutral-200">
            <img
              src="https://images.unsplash.com/photo-1445205170230-053b83016050?q=80&w=1200&auto=format&fit=crop"
              alt="Lookbook 4"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute bottom-6 left-6 bg-white/90 backdrop-blur-md px-6 py-2 border border-black/10 text-black text-xs font-extrabold uppercase tracking-widest">
              {language === 'vi' ? 'BỘ TRANG PHỤC MẪU 4' : 'LOOK 4 SHOWCASE'}
            </div>
          </div>
        </div>
      </section>

      {/* 7. NEWSLETTER SECTION */}
      <section className="bg-white py-20 border-t border-neutral-200">
        <div className="max-w-[1440px] mx-auto px-4 text-center max-w-2xl space-y-6">
          <h2 className="text-3xl md:text-4xl font-black uppercase tracking-wider text-black">
            {language === 'vi' ? 'THAM GIA CỘNG ĐỒNG H2T FASHION' : 'JOIN THE H2T COMMUNITY'}
          </h2>
          <p className="text-xs text-neutral-500 uppercase tracking-widest font-medium leading-relaxed max-w-lg mx-auto">
            {language === 'vi'
              ? 'ĐĂNG KÝ ĐỂ NHẬN ƯU ĐÃI ĐẶC QUYỀN, THÔNG TIN HÀNG MỚI VỀ VÀ BỘ SƯU TẬP MỚI NHẤT.'
              : 'SUBSCRIBE TO RECEIVE NEW DROPS, EXCLUSIVE EDITORIALS, AND MORE.'}
          </p>

          <form onSubmit={handleNewsletterSubmit} className="flex flex-col sm:flex-row gap-4 max-w-lg mx-auto pt-4">
            <input
              type="email"
              placeholder={language === 'vi' ? 'NHẬP ĐỊA CHỈ EMAIL CỦA BẠN' : 'ENTER YOUR EMAIL ADDRESS'}
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              required
              className="flex-1 bg-transparent border-b-2 border-black py-3 px-2 text-xs font-bold uppercase tracking-wider text-black placeholder-neutral-400 focus:outline-none"
            />
            <button
              type="submit"
              className="bg-black text-white py-3.5 px-9 text-xs font-extrabold uppercase tracking-[0.2em] hover:bg-neutral-800 transition-all duration-300 shrink-0"
            >
              {language === 'vi' ? 'ĐĂNG KÝ' : 'SUBSCRIBE'}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}

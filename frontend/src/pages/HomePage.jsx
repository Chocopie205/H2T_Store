import React, { useState } from 'react';
import { useShop } from '../context/ShopContext';
import ProductCard from '../components/ProductCard';
import {
  ArrowRight,
  Sparkles,
  ShieldCheck,
  Truck,
  RotateCcw,
  Star,
  CheckCircle2,
  TrendingUp,
  ShoppingBag,
  Heart,
  Send,
  Eye
} from 'lucide-react';

export default function HomePage() {
  const { navigateTo, PRODUCTS, products, showToast, language, formatVND, reviews = [], addReview } = useShop();
  const allProducts = products || PRODUCTS || [];

  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [showMoreHomepage, setShowMoreHomepage] = useState(false);
  const [activeTab, setActiveTab] = useState('ALL'); // 'ALL' | 'MEN' | 'WOMEN' | 'BESTSELLER'

  // Approved Reviews for Storefront Marquee Track
  const approvedReviews = reviews.filter((r) => r.status === 'APPROVED');

  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [newRating, setNewRating] = useState(5);
  const [newName, setNewName] = useState('');
  const [newRole, setNewRole] = useState('');
  const [newContent, setNewContent] = useState('');

  const handleReviewSubmit = (e) => {
    e.preventDefault();
    if (!newName.trim() || !newContent.trim()) {
      showToast(language === 'vi' ? 'VUI LÒNG ĐIỀN ĐẦY ĐỦ THÔNG TIN ĐÁNH GIÁ' : 'PLEASE FILL ALL REVIEW FIELDS');
      return;
    }

    addReview({
      name: newName.trim(),
      role: newRole.trim() || (language === 'vi' ? 'Khách hàng thân thiết H2T' : 'Verified Client'),
      rating: newRating,
      content: newContent.trim()
    });

    setIsReviewModalOpen(false);
    setNewName('');
    setNewRole('');
    setNewContent('');
    setNewRating(5);
  };

  const handleNewsletterSubmit = (e) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    showToast(
      language === 'vi'
        ? 'CẢM ƠN BẠN ĐÃ ĐĂNG KÝ! MÃ GIẢM GIÁ 10% [H2TNEW10] ĐÃ ĐƯỢC KÍCH HOẠT.'
        : 'THANK YOU FOR SUBSCRIBING! YOUR 10% CODE [H2TNEW10] IS ACTIVATED.'
    );
    setNewsletterEmail('');
  };

  // Filter products by tab (6 per row)
  const getFilteredProducts = () => {
    let list = allProducts;
    if (activeTab === 'MEN') {
      list = allProducts.filter((p) => p.category === 'men' || p.category === 't-shirts' || p.category === 'shirts' || p.category === 'pants' || p.category === 'jeans');
    } else if (activeTab === 'WOMEN') {
      list = allProducts.filter((p) => p.category === 'women' || p.category === 'dresses' || p.category === 'skirts');
    } else if (activeTab === 'BESTSELLER') {
      list = allProducts.filter((p) => p.tag === 'BEST SELLER' || p.rating >= 4.8);
    }
    return showMoreHomepage ? list.slice(0, 18) : list.slice(0, 6);
  };

  const displayProducts = getFilteredProducts();

  return (
    <div className="bg-[#F8F9FB] text-neutral-900 font-sans selection:bg-black selection:text-white pb-24">
      
      {/* 1. HERO SECTION - LIGHT EDITORIAL LUXURY */}
      <section className="relative min-h-[500px] sm:min-h-[580px] md:min-h-[75vh] flex items-center bg-gradient-to-b from-[#FFFDF9] via-[#FAF6F0] to-[#F4EFE6] border-b border-amber-200/60 overflow-hidden shadow-xs">
        {/* Background Atmosphere */}
        <div className="absolute top-0 right-10 w-96 h-96 bg-amber-200/30 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-orange-100/40 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-6 md:px-12 py-12 sm:py-16 md:py-20 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            
            {/* Left Narrative (7 Cols) */}
            <div className="lg:col-span-7 space-y-6 text-left">
              <div className="inline-flex items-center gap-2 bg-amber-100/90 text-amber-950 border border-amber-300/80 px-4 py-1.5 rounded-full text-[11px] font-black uppercase tracking-[0.25em] shadow-2xs">
                <Sparkles size={13} className="text-amber-600" />
                <span>SPRING / SUMMER 2026 • SIGNATURE EDITORIAL</span>
              </div>

              <h1 className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-black tracking-tight uppercase leading-[1.15] text-neutral-950">
                {language === 'vi' ? (
                  <>
                    ĐỊNH HÌNH <br />
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-neutral-950 via-amber-900 to-neutral-800">
                      PHONG CÁCH
                    </span> THỜI THƯỢNG.
                  </>
                ) : (
                  <>
                    DEFINE YOUR <br />
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-neutral-950 via-amber-900 to-neutral-800">
                      EDITORIAL
                    </span> PRESENCE.
                  </>
                )}
              </h1>

              <p className="text-xs sm:text-sm md:text-base text-neutral-600 max-w-xl leading-relaxed font-medium">
                {language === 'vi'
                  ? 'Khám phá bộ sưu tập may đo tối giản cao cấp với chất liệu 100% Supima Cotton và lụa Silk Satin tự nhiên. Tôn vinh vẻ đẹp thanh lịch và đẳng cấp trong từng chuyển động.'
                  : 'Discover bespoke minimal luxury crafted with certified organic Supima cotton and pure silk satin. Pure elegance engineered for effortless confidence.'}
              </p>

              {/* CTAs */}
              <div className="flex flex-wrap gap-3.5 pt-2">
                <button
                  onClick={() => navigateTo('catalog', 'men')}
                  className="bg-black hover:bg-neutral-800 text-white py-3.5 px-8 text-xs font-black uppercase tracking-widest transition-all duration-300 shadow-md flex items-center gap-2 hover:scale-[1.02]"
                >
                  <span>{language === 'vi' ? 'MUA SẮM NGAY' : 'SHOP COLLECTION'}</span>
                  <ArrowRight size={14} />
                </button>

                <button
                  onClick={() => navigateTo('editorial-2026')}
                  className="bg-white hover:bg-neutral-100 text-neutral-900 border border-neutral-300 hover:border-black py-3.5 px-8 text-xs font-black uppercase tracking-widest transition-all duration-300 shadow-2xs"
                >
                  {language === 'vi' ? 'XEM LOOKBOOK 2026' : 'VIEW LOOKBOOK'}
                </button>
              </div>

              {/* Quick Trust Highlights */}
              <div className="pt-4 flex flex-wrap items-center gap-4 text-xs font-bold text-neutral-600">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 size={15} className="text-amber-600" /> {language === 'vi' ? 'Miễn phí đổi hàng 15 ngày tận nhà' : '15-Day Home Exchange'}
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 size={15} className="text-amber-600" /> {language === 'vi' ? 'Freeship đơn từ 1.500.000₫' : 'Free Shipping > 1.5M'}
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 size={15} className="text-amber-600" /> {language === 'vi' ? '100% Sợi Hữu Cơ Supima' : '100% Organic Cotton'}
                </span>
              </div>
            </div>

            {/* Right Hero Visual (5 Cols) */}
            <div className="lg:col-span-5 relative">
              <div className="relative aspect-[4/5] rounded-3xl overflow-hidden shadow-2xl border border-amber-200/80 group bg-neutral-100">
                <img
                  src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?q=80&w=1200&auto=format&fit=crop"
                  alt="H2T Editorial Model"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                
                {/* Floating Tag */}
                <div className="absolute bottom-6 left-6 right-6 bg-white/90 backdrop-blur-md p-4 rounded-2xl border border-white/40 shadow-lg flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-amber-700 block">
                      FEATURED PIECE
                    </span>
                    <span className="text-xs font-black uppercase text-neutral-950 block">
                      {language === 'vi' ? 'Áo Blazer Tailored Wool' : 'Tailored Wool Blazer'}
                    </span>
                    <span className="text-xs font-mono font-black text-neutral-800">1.450.000₫</span>
                  </div>
                  <button
                    onClick={() => navigateTo('catalog', 'men')}
                    className="bg-black text-white p-2.5 rounded-xl hover:bg-neutral-800 transition shadow-xs"
                  >
                    <ArrowRight size={15} />
                  </button>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 2. LUXURY RUNNING MARQUEE BANNER (SEAMLESS ATTACHED) */}
      <section className="bg-neutral-950 text-white py-3 overflow-hidden shadow-sm border-b border-neutral-800">
        <div className="flex whitespace-nowrap animate-marquee">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="flex items-center space-x-8 sm:space-x-12 text-[11px] font-extrabold uppercase tracking-[0.25em] mx-6">
              <span className="text-amber-400 font-mono">✦ H2T FASHION 2026</span>
              <span>•</span>
              <span>{language === 'vi' ? 'CHẤT LIỆU SUPIMA COTTON THƯỢNG HẠNG' : '100% ORGANIC SUPIMA COTTON'}</span>
              <span>•</span>
              <span>{language === 'vi' ? 'MIỄN PHÍ VẬN CHUYỂN TOÀN QUỐC ĐƠN TỪ 1.5M' : 'COMPLIMENTARY SHIPPING > 1.5M'}</span>
              <span>•</span>
              <span>{language === 'vi' ? 'ĐỔI TRẢ 15 NGÀY TẬN NHÀ MIỄN PHÍ' : '15-DAY AT-HOME EXCHANGE'}</span>
              <span>•</span>
              <span>{language === 'vi' ? 'HOTLINE TƯ VẤN STYLIST: 1900 633 826' : 'HOTLINE: 1900 633 826'}</span>
            </div>
          ))}
        </div>
      </section>

      {/* 3. 4 FEATURED VALUE PILLARS (CLEAN PROPORTIONAL MARGIN) */}
      <section className="max-w-[1440px] mx-auto px-4 md:px-8 pt-6 sm:pt-8 pb-2">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          
          <div className="bg-white p-6 rounded-3xl border border-neutral-200/80 shadow-sm hover:shadow-lg transition space-y-2 flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
              <Truck size={22} />
            </div>
            <div>
              <h4 className="text-xs font-black uppercase tracking-wider text-neutral-950">
                {language === 'vi' ? 'Giao Hỏa Tốc 2 Giờ' : '2-Hour VIP Express'}
              </h4>
              <p className="text-[11px] text-neutral-500 font-medium">
                {language === 'vi' ? 'Nội thành HN & HCM nhận hàng ngay trong ngày.' : 'Same-day delivery across metro areas.'}
              </p>
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-neutral-200/80 shadow-sm hover:shadow-lg transition space-y-2 flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
              <RotateCcw size={22} />
            </div>
            <div>
              <h4 className="text-xs font-black uppercase tracking-wider text-neutral-950">
                {language === 'vi' ? 'Đổi Hàng 15 Ngày Tận Nhà' : '15-Day Home Exchange'}
              </h4>
              <p className="text-[11px] text-neutral-500 font-medium">
                {language === 'vi' ? 'Shipper đổi đồ tận cửa không cần bưu cục.' : 'Doorstep courier swap seamlessly.'}
              </p>
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-neutral-200/80 shadow-sm hover:shadow-lg transition space-y-2 flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
              <ShieldCheck size={22} />
            </div>
            <div>
              <h4 className="text-xs font-black uppercase tracking-wider text-neutral-950">
                {language === 'vi' ? 'Chính Hãng H2T 100%' : '100% Authentic Quality'}
              </h4>
              <p className="text-[11px] text-neutral-500 font-medium">
                {language === 'vi' ? 'Cam kết chất liệu vải cao cấp tuyển chọn.' : 'Certified sustainable master fabrics.'}
              </p>
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-neutral-200/80 shadow-sm hover:shadow-lg transition space-y-2 flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
              <Sparkles size={22} />
            </div>
            <div>
              <h4 className="text-xs font-black uppercase tracking-wider text-neutral-950">
                {language === 'vi' ? 'Hộp Quà Chuẩn Editorial' : 'Signature Packaging'}
              </h4>
              <p className="text-[11px] text-neutral-500 font-medium">
                {language === 'vi' ? 'Hộp cứng dập logo vàng kèm túi thơm.' : 'Foiled rigid gift box with unboxing luxury.'}
              </p>
            </div>
          </div>

        </div>
      </section>

      {/* Main Content Sections Wrapper */}
      <div className="space-y-16 sm:space-y-20 pt-8">

        {/* 4. CURATED CATEGORIES SECTION */}
        <section className="max-w-[1440px] mx-auto px-4 md:px-8 space-y-6">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <span className="text-[10px] font-black uppercase tracking-[0.25em] text-neutral-400">
              CURATED COLLECTIONS
            </span>
            <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-neutral-950">
              {language === 'vi' ? 'DANH MỤC SẢN PHẨM NỔI BẬT' : 'DISCOVER BY CATEGORY'}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Men Category */}
          <div
            onClick={() => navigateTo('catalog', 'men')}
            className="group relative aspect-[16/10] sm:aspect-[4/3] rounded-3xl overflow-hidden cursor-pointer border border-neutral-200/80 shadow-md hover:shadow-2xl transition-all duration-500 bg-neutral-100"
          >
            <img
              src="https://images.unsplash.com/photo-1507679799987-c73779587ccf?q=80&w=1000&auto=format&fit=crop"
              alt="THỜI TRANG NAM"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent group-hover:from-black/90 transition-all duration-300" />
            <div className="absolute bottom-6 left-6 sm:bottom-8 sm:left-8 pr-6 text-white space-y-2">
              <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-amber-300">
                MEN'S COLLECTION
              </span>
              <h3 className="text-xl sm:text-3xl font-black uppercase tracking-wider">
                {language === 'vi' ? 'THỜI TRANG NAM CAO CẤP' : 'MEN LUXURY EDITORIAL'}
              </h3>
              <p className="text-xs text-neutral-300 max-w-sm">
                {language === 'vi' ? 'Áo sơ mi lụa, blazer may đo, polo Supima & quần âu dáng suông lịch lãm.' : 'Tailored blazers, silk shirts, Supima polos & structured trousers.'}
              </p>
              <div className="pt-2">
                <span className="inline-flex items-center gap-2 bg-white text-black px-5 py-2 rounded-xl text-xs font-black uppercase tracking-wider group-hover:bg-amber-400 transition">
                  {language === 'vi' ? 'KHÁM PHÁ ĐỒ NAM' : 'EXPLORE MEN'} <ArrowRight size={13} />
                </span>
              </div>
            </div>
          </div>

          {/* Women Category */}
          <div
            onClick={() => navigateTo('catalog', 'women')}
            className="group relative aspect-[16/10] sm:aspect-[4/3] rounded-3xl overflow-hidden cursor-pointer border border-neutral-200/80 shadow-md hover:shadow-2xl transition-all duration-500 bg-neutral-100"
          >
            <img
              src="https://images.unsplash.com/photo-1539109136881-3be0616acf4b?q=80&w=1000&auto=format&fit=crop"
              alt="THỜI TRANG NỮ"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent group-hover:from-black/90 transition-all duration-300" />
            <div className="absolute bottom-6 left-6 sm:bottom-8 sm:left-8 pr-6 text-white space-y-2">
              <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-amber-300">
                WOMEN'S COLLECTION
              </span>
              <h3 className="text-xl sm:text-3xl font-black uppercase tracking-wider">
                {language === 'vi' ? 'THỜI TRANG NỮ TINH TẾ' : 'WOMEN CONTEMPORARY'}
              </h3>
              <p className="text-xs text-neutral-300 max-w-sm">
                {language === 'vi' ? 'Đầm lụa satin, chân váy xếp ly và áo khoác thời thượng tôn vinh phái đẹp.' : 'Silk satin slip dresses, fluid pleated skirts & modern trench coats.'}
              </p>
              <div className="pt-2">
                <span className="inline-flex items-center gap-2 bg-white text-black px-5 py-2 rounded-xl text-xs font-black uppercase tracking-wider group-hover:bg-amber-400 transition">
                  {language === 'vi' ? 'KHÁM PHÁ ĐỒ NỮ' : 'EXPLORE WOMEN'} <ArrowRight size={13} />
                </span>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* 5. DYNAMIC PRODUCT SHOWCASE WITH TABS (6 PRODUCTS PER ROW) */}
      <section className="max-w-[1560px] mx-auto px-4 md:px-6 space-y-8">
        
        {/* Header & Tabs */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-neutral-200 pb-4">
          <div className="text-center sm:text-left">
            <span className="text-[10px] font-black uppercase tracking-[0.25em] text-neutral-400 block">
              FEATURED CATALOG
            </span>
            <h2 className="text-xl sm:text-2xl md:text-3xl font-black uppercase tracking-tight text-neutral-950">
              {language === 'vi' ? 'SẢN PHẨM MỚI & BÁN CHẠY NHẤT' : 'NEW ARRIVALS & BEST SELLERS'}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 bg-neutral-200/80 p-1.5 rounded-2xl">
            <button
              onClick={() => setActiveTab('ALL')}
              className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition ${
                activeTab === 'ALL' ? 'bg-black text-white shadow-md' : 'text-neutral-700 hover:text-black'
              }`}
            >
              {language === 'vi' ? 'Tất Cả' : 'All'}
            </button>
            <button
              onClick={() => setActiveTab('MEN')}
              className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition ${
                activeTab === 'MEN' ? 'bg-black text-white shadow-md' : 'text-neutral-700 hover:text-black'
              }`}
            >
              {language === 'vi' ? 'Đồ Nam' : 'Men'}
            </button>
            <button
              onClick={() => setActiveTab('WOMEN')}
              className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition ${
                activeTab === 'WOMEN' ? 'bg-black text-white shadow-md' : 'text-neutral-700 hover:text-black'
              }`}
            >
              {language === 'vi' ? 'Đồ Nữ' : 'Women'}
            </button>
            <button
              onClick={() => setActiveTab('BESTSELLER')}
              className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition ${
                activeTab === 'BESTSELLER' ? 'bg-black text-white shadow-md' : 'text-neutral-700 hover:text-black'
              }`}
            >
              {language === 'vi' ? 'Bán Chạy ★' : 'Best Sellers ★'}
            </button>
          </div>
        </div>

        {/* Product Cards Grid: 6 Products per Row */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-4 lg:gap-4.5">
          {displayProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        {/* Toggle Show More */}
        <div className="text-center pt-4">
          <button
            onClick={() => setShowMoreHomepage(!showMoreHomepage)}
            className="bg-white hover:bg-neutral-100 text-neutral-900 border border-neutral-300 px-8 py-3.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all duration-300 shadow-sm inline-flex items-center gap-2 hover:scale-[1.02]"
          >
            <span>
              {showMoreHomepage
                ? (language === 'vi' ? 'THU GỌN BỚT SẢN PHẨM' : 'SHOW LESS PRODUCTS')
                : (language === 'vi' ? 'XEM THÊM SẢN PHẨM' : 'SHOW MORE PRODUCTS')}
            </span>
          </button>
        </div>

      </section>

      {/* 6. EDITORIAL STORY SECTION */}
      <section className="max-w-[1440px] mx-auto px-4 md:px-8">
        <div className="bg-white p-8 sm:p-14 rounded-3xl border border-neutral-200/80 shadow-md">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            
            <div className="lg:col-span-6 space-y-6">
              <span className="text-[10px] font-black uppercase tracking-[0.3em] text-amber-700 block">
                THE H2T ATELIER EDIT
              </span>
              <h2 className="text-2xl sm:text-4xl font-black uppercase tracking-tight text-neutral-950 leading-snug">
                {language === 'vi'
                  ? 'Phong Cách Tối Giản Tạo Nên Bản Lĩnh & Khí Chất Mỗi Ngày.'
                  : 'Modern Essentials Tailored for Everyday Distinction.'}
              </h2>
              <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed font-normal">
                {language === 'vi'
                  ? 'Nâng tầm tủ đồ hằng ngày của bạn với những thiết kế may đo chuẩn mực, đường cắt tinh tế và chất liệu Supima Cotton hữu cơ thượng hạng mang lại sự tự tin trọn vẹn.'
                  : 'Elevate your daily presence with master-tailored silhouettes, architectural lines, and sustainable natural materials crafted for uncompromising comfort.'}
              </p>
              
              <div className="pt-2 flex flex-wrap gap-4">
                <button
                  onClick={() => navigateTo('catalog', 'all')}
                  className="bg-black hover:bg-neutral-800 text-white py-3.5 px-8 rounded-xl text-xs font-black uppercase tracking-widest transition shadow-md flex items-center gap-2 hover:scale-[1.02]"
                >
                  <span>{language === 'vi' ? 'KHÁM PHÁ BỘ SƯU TẬP' : 'EXPLORE COLLECTION'}</span>
                  <ArrowRight size={14} />
                </button>
                <button
                  onClick={() => navigateTo('our-story')}
                  className="bg-neutral-100 hover:bg-neutral-200 text-neutral-900 px-6 py-3.5 rounded-xl text-xs font-black uppercase tracking-widest transition"
                >
                  {language === 'vi' ? 'CÂU CHUYỆN H2T' : 'OUR STORY'}
                </button>
              </div>
            </div>

            <div className="lg:col-span-6 relative aspect-[4/3] rounded-2xl overflow-hidden shadow-2xl border border-neutral-200">
              <img
                src="https://images.unsplash.com/photo-1485230895905-ec40ba36b9bc?q=80&w=1200&auto=format&fit=crop"
                alt="Modern Essentials"
                className="w-full h-full object-cover"
              />
            </div>

          </div>
        </div>
      </section>

      {/* 7. CLIENT TESTIMONIALS AUTO-SCROLLING TRACK & WRITE A REVIEW */}
      <section className="max-w-[1440px] mx-auto px-4 md:px-8 space-y-8 overflow-hidden">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-neutral-200 pb-4">
          <div className="text-center sm:text-left">
            <span className="text-[10px] font-black uppercase tracking-[0.25em] text-neutral-400 block">
              CLIENT TESTIMONIALS & EXPERIENCES
            </span>
            <div className="flex items-center gap-2 mt-0.5">
              <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-neutral-950">
                {language === 'vi' ? 'KHÁCH HÀNG NÓI GÌ VỀ H2T' : 'WHAT OUR CLIENTS SAY'}
              </h2>
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400"></span>
            </div>
          </div>

          <button
            onClick={() => setIsReviewModalOpen(true)}
            className="bg-black hover:bg-neutral-800 text-white px-6 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition shadow-md flex items-center gap-2 hover:scale-105 shrink-0"
          >
            <Star size={14} className="fill-amber-400 text-amber-400" />
            <span>{language === 'vi' ? 'VIẾT ĐÁNH GIÁ CỦA BẠN' : 'WRITE A REVIEW'}</span>
          </button>
        </div>

        {/* Seamless Continuous Auto-Running Marquee Slider */}
        <div className="relative w-full overflow-hidden py-2">
          {/* Subtle Side Fade Gradients */}
          <div className="absolute left-0 top-0 bottom-0 w-12 sm:w-20 bg-gradient-to-r from-[#FAF6F0] to-transparent z-10 pointer-events-none" />
          <div className="absolute right-0 top-0 bottom-0 w-12 sm:w-20 bg-gradient-to-l from-[#FAF6F0] to-transparent z-10 pointer-events-none" />

          <div className="animate-marquee-continuous flex gap-6">
            {[...approvedReviews, ...approvedReviews].map((t, idx) => (
              <div
                key={idx}
                className="w-[320px] sm:w-[380px] shrink-0 bg-white p-7 sm:p-8 rounded-3xl border border-neutral-200/80 shadow-md hover:shadow-2xl transition-all duration-300 space-y-4 flex flex-col justify-between select-none cursor-pointer group hover:-translate-y-1"
              >
                <div className="space-y-3">
                  <div className="flex text-amber-500 space-x-1">
                    {[...Array(t.rating || 5)].map((_, i) => (
                      <Star key={i} size={15} className="fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <p className="text-xs text-neutral-700 leading-relaxed italic font-normal line-clamp-3">
                    "{t.content}"
                  </p>
                </div>

                <div className="pt-3 border-t border-neutral-100 flex items-center justify-between">
                  <div>
                    <span className="text-xs font-black uppercase text-neutral-950 block">{t.name}</span>
                    <span className="text-[10px] text-neutral-400 font-medium block">{t.role || 'Khách hàng VIP'}</span>
                  </div>
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200/60 shadow-2xs">
                    Verified Client ✓
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Review Modal Dialog */}
      {isReviewModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-3xl p-8 max-w-lg w-full shadow-2xl border border-neutral-200 space-y-6 relative">
            <button
              onClick={() => setIsReviewModalOpen(false)}
              className="absolute top-5 right-5 p-1.5 text-neutral-400 hover:text-black rounded-full hover:bg-neutral-100 transition"
            >
              ✕
            </button>

            <div className="space-y-1">
              <span className="text-[10px] font-black uppercase tracking-widest text-amber-700">
                SHARE YOUR EXPERIENCE
              </span>
              <h3 className="text-xl font-black uppercase tracking-tight text-neutral-950">
                {language === 'vi' ? 'GỬI ĐÁNH GIÁ & CẢM NHẬN' : 'SUBMIT YOUR REVIEW'}
              </h3>
              <p className="text-xs text-neutral-500">
                {language === 'vi'
                  ? 'Cảm nhận chân thực của bạn là động lực để H2T hoàn thiện chất lượng dịch vụ.'
                  : 'Your authentic feedback helps us refine our craftsmanship and service.'}
              </p>
            </div>

            <form onSubmit={handleReviewSubmit} className="space-y-4">
              {/* Star rating selector */}
              <div>
                <label className="block text-[10px] font-black uppercase tracking-wider text-neutral-600 mb-1.5">
                  {language === 'vi' ? 'ĐÁNH GIÁ CỦA BẠN *' : 'RATING *'}
                </label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setNewRating(star)}
                      className="p-1 hover:scale-125 transition"
                    >
                      <Star
                        size={24}
                        className={
                          star <= newRating
                            ? "fill-amber-400 text-amber-400"
                            : "text-neutral-300 hover:text-amber-300"
                        }
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-wider text-neutral-600 mb-1">
                    {language === 'vi' ? 'HỌ VÀ TÊN *' : 'FULL NAME *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder={language === 'vi' ? 'Nguyễn Văn A' : 'John Doe'}
                    className="w-full bg-neutral-50 border border-neutral-300 focus:border-black focus:bg-white p-3 rounded-xl text-xs font-bold uppercase transition outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase tracking-wider text-neutral-600 mb-1">
                    {language === 'vi' ? 'NGHỀ NGHIỆP / THÀNH PHỐ' : 'TITLE / CITY'}
                  </label>
                  <input
                    type="text"
                    value={newRole}
                    onChange={(e) => setNewRole(e.target.value)}
                    placeholder={language === 'vi' ? 'Doanh nhân, Hà Nội' : 'Stylist, Hanoi'}
                    className="w-full bg-neutral-50 border border-neutral-300 focus:border-black focus:bg-white p-3 rounded-xl text-xs font-medium transition outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase tracking-wider text-neutral-600 mb-1">
                  {language === 'vi' ? 'NỘI DUNG CẢM NHẬN *' : 'YOUR FEEDBACK *'}
                </label>
                <textarea
                  rows="3"
                  required
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                  placeholder={language === 'vi' ? 'Chia sẻ trải nghiệm về phom dáng may đo, chất liệu vải hoặc dịch vụ giao nhận...' : 'Share your thoughts on fit, fabric quality, or concierge delivery...'}
                  className="w-full bg-neutral-50 border border-neutral-300 focus:border-black focus:bg-white p-3 rounded-xl text-xs font-medium transition outline-none resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-black hover:bg-neutral-800 text-white py-3.5 rounded-xl text-xs font-black uppercase tracking-wider transition shadow-md flex items-center justify-center gap-2 hover:scale-[1.01]"
              >
                <span>{language === 'vi' ? 'GỬI ĐÁNH GIÁ NGAY' : 'SUBMIT REVIEW'}</span>
                <Send size={13} />
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 8. NEWSLETTER SUBSCRIPTION (VIP PRIVILEGES) */}
      <section className="max-w-[1440px] mx-auto px-4 md:px-8">
        <div className="bg-gradient-to-r from-[#FFFDF9] via-[#FAF7F2] to-[#F5EFEB] p-8 sm:p-14 rounded-3xl border border-amber-200/80 shadow-lg text-center space-y-6 max-w-3xl mx-auto">
          <div className="w-12 h-12 rounded-full bg-amber-100 text-amber-900 flex items-center justify-center mx-auto shadow-2xs">
            <Sparkles size={20} />
          </div>
          
          <div className="space-y-2">
            <span className="text-[10px] font-black uppercase tracking-[0.25em] text-amber-800 block">
              JOIN THE H2T PRIVATE CLIENT LIST
            </span>
            <h3 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-neutral-950">
              {language === 'vi' ? 'NHẬN VOUCHER 10% CHO ĐƠN HÀNG ĐẦU TIÊN' : 'ENJOY 10% OFF YOUR FIRST ORDER'}
            </h3>
            <p className="text-xs text-neutral-600 max-w-md mx-auto font-medium">
              {language === 'vi'
                ? 'Đăng ký nhận thông tin độc quyền về các bộ sưu tập giới hạn, sự kiện Private Sale và ưu đãi sinh nhật dành riêng cho bạn.'
                : 'Subscribe for private drops, seasonal lookbook previews, and exclusive VIP member privileges.'}
            </p>
          </div>

          <form onSubmit={handleNewsletterSubmit} className="max-w-md mx-auto flex flex-col sm:flex-row gap-2.5">
            <input
              type="email"
              required
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="email@domain.com"
              className="flex-1 bg-white border border-neutral-300 focus:border-black p-3.5 rounded-xl text-xs font-medium outline-none transition shadow-2xs"
            />
            <button
              type="submit"
              className="bg-black hover:bg-neutral-800 text-white px-7 py-3.5 rounded-xl text-xs font-black uppercase tracking-wider transition shadow-md flex items-center justify-center gap-2 hover:scale-[1.02]"
            >
              <span>{language === 'vi' ? 'ĐĂNG KÝ' : 'JOIN'}</span>
              <Send size={13} />
            </button>
          </form>
        </div>
      </section>

      </div>

    </div>
  );
}

import React, { useState } from 'react';
import { useShop } from '../context/ShopContext';
import {
  Mail,
  Phone,
  MapPin,
  Send,
  Clock,
  Sparkles,
  MessageSquare,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Navigation,
  Headphones,
  ShieldCheck,
  Calendar,
  ArrowRight,
  ExternalLink,
  Car,
  Check
} from 'lucide-react';

export default function ContactUsPage() {
  const { showToast, language } = useShop();

  // Form states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [serviceType, setServiceType] = useState('styling'); // 'styling' | 'orders' | 'vip_booking' | 'partnership'
  const [message, setMessage] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);

  // Store city filter
  const [selectedCity, setSelectedCity] = useState('all'); // 'all' | 'hanoi' | 'hcm' | 'danang'
  const [activeStoreId, setActiveStoreId] = useState(1);

  // FAQ accordion state
  const [openFaq, setOpenFaq] = useState(0);

  const stores = [
    {
      id: 1,
      city: 'hanoi',
      cityName: language === 'vi' ? 'Hà Nội' : 'Hanoi',
      name: language === 'vi' ? 'H2T Flagship Boutique Chùa Bộc' : 'H2T Chùa Bộc Flagship',
      address: '51 Chùa Bộc, Phường Quang Trung, Quận Đống Đa, Hà Nội',
      hours: '08:30 - 22:00 (Thứ 2 - Chủ Nhật)',
      phone: '024 7300 6868',
      features: [
        language === 'vi' ? 'Phòng thử đồ VIP riêng tư' : 'Private VIP Fitting Room',
        language === 'vi' ? 'Bãi đỗ ô tô miễn phí' : 'Complimentary Valet/Car Park',
        language === 'vi' ? 'Stylist tư vấn 1:1' : '1-on-1 Personal Stylist'
      ],
      mapUrl: 'https://maps.google.com/?q=51+Chùa+Bộc+Đống+Đa+Hà+Nội',
      image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=800&q=80'
    },
    {
      id: 2,
      city: 'hanoi',
      cityName: language === 'vi' ? 'Hà Nội' : 'Hanoi',
      name: language === 'vi' ? 'H2T Concept Store Bà Triệu' : 'H2T Bà Triệu Concept Store',
      address: '124 Bà Triệu, Phường Nguyễn Du, Quận Hai Bà Trưng, Hà Nội',
      hours: '09:00 - 22:00 (Thứ 2 - Chủ Nhật)',
      phone: '024 7300 6869',
      features: [
        language === 'vi' ? 'Bộ sưu tập Limited Edition' : 'Limited Edition Drops',
        language === 'vi' ? 'Chỉnh sửa may đo tại chỗ' : 'On-site Tailoring & Sizing'
      ],
      mapUrl: 'https://maps.google.com/?q=124+Bà+Triệu+Hai+Bà+Trưng+Hà+Nội',
      image: 'https://images.unsplash.com/photo-1555529669-e69e7aa0ba9a?auto=format&fit=crop&w=800&q=80'
    },
    {
      id: 3,
      city: 'hanoi',
      cityName: language === 'vi' ? 'Hà Nội' : 'Hanoi',
      name: language === 'vi' ? 'H2T Cầu Giấy Boutique' : 'H2T Cầu Giấy Boutique',
      address: '332 Cầu Giấy, Phường Dịch Vọng, Quận Cầu Giấy, Hà Nội',
      hours: '08:30 - 22:00 (Thứ 2 - Chủ Nhật)',
      phone: '024 7300 6870',
      features: [
        language === 'vi' ? 'Không gian mua sắm 3 tầng' : '3-Floor Retail Space',
        language === 'vi' ? 'Đầy đủ phụ kiện cao cấp' : 'Full Accessory Collection'
      ],
      mapUrl: 'https://maps.google.com/?q=332+Cầu+Giấy+Hà+Nội',
      image: 'https://images.unsplash.com/photo-1472851294608-062f824d29cc?auto=format&fit=crop&w=800&q=80'
    },
    {
      id: 4,
      city: 'hcm',
      cityName: language === 'vi' ? 'TP. Hồ Chí Minh' : 'Ho Chi Minh City',
      name: language === 'vi' ? 'H2T Flagship Boutique Nguyễn Trãi' : 'H2T Nguyễn Trãi Flagship',
      address: '188 Nguyễn Trãi, Phường Bến Thành, Quận 1, TP. Hồ Chí Minh',
      hours: '09:00 - 22:30 (Thứ 2 - Chủ Nhật)',
      phone: '028 7300 8888',
      features: [
        language === 'vi' ? 'Showroom lớn nhất miền Nam' : 'Largest Flagship in South VN',
        language === 'vi' ? 'Khu vực Lounge cà phê VIP' : 'VIP Lounge & Coffee Bar',
        language === 'vi' ? 'Stylist cá nhân' : 'Personal Stylist'
      ],
      mapUrl: 'https://maps.google.com/?q=188+Nguyễn+Trãi+Quận+1+TP+Hồ+Chí+Minh',
      image: 'https://images.unsplash.com/photo-1567401893414-76b7b1e5a7a5?auto=format&fit=crop&w=800&q=80'
    },
    {
      id: 5,
      city: 'hcm',
      cityName: language === 'vi' ? 'TP. Hồ Chí Minh' : 'Ho Chi Minh City',
      name: language === 'vi' ? 'H2T Thảo Điền Lifestyle Boutique' : 'H2T Thảo Điền Boutique',
      address: '42 Xuân Thủy, Phường Thảo Điền, TP. Thủ Đức, TP. Hồ Chí Minh',
      hours: '09:00 - 22:00 (Thứ 2 - Chủ Nhật)',
      phone: '028 7300 8889',
      features: [
        language === 'vi' ? 'Không gian mở Minimalist' : 'Minimalist Open Space',
        language === 'vi' ? 'BST Thân thiện Môi trường' : 'Eco Sustainable Series'
      ],
      mapUrl: 'https://maps.google.com/?q=42+Xuân+Thủy+Thảo+Điền+Thủ+Đức',
      image: 'https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?auto=format&fit=crop&w=800&q=80'
    },
    {
      id: 6,
      city: 'danang',
      cityName: language === 'vi' ? 'Đà Nẵng' : 'Da Nang',
      name: language === 'vi' ? 'H2T Boutique Lê Duẩn' : 'H2T Lê Duẩn Boutique',
      address: '215 Lê Duẩn, Phường Tân Chính, Quận Thanh Khê, TP. Đà Nẵng',
      hours: '08:30 - 22:00 (Thứ 2 - Chủ Nhật)',
      phone: '0236 730 6868',
      features: [
        language === 'vi' ? 'Vị trí trung tâm sầm uất' : 'Prime City Center',
        language === 'vi' ? 'Dịch vụ may đo chỉnh gấu' : 'Fast Alteration Service'
      ],
      mapUrl: 'https://maps.google.com/?q=215+Lê+Duẩn+Đà+Nẵng',
      image: 'https://images.unsplash.com/photo-1528698827591-e19ccd7bc23d?auto=format&fit=crop&w=800&q=80'
    }
  ];

  const faqs = [
    {
      q: language === 'vi' ? 'Chính sách đổi hàng và trả hàng của H2T như thế nào?' : 'What is H2T return and exchange policy?',
      a: language === 'vi'
        ? 'H2T hỗ trợ đổi sản phẩm miễn phí trong vòng 15 ngày kể từ khi nhận hàng. Quý khách có thể đổi trực tiếp tại bất kỳ showroom nào trên toàn quốc hoặc yêu cầu nhân viên đổi tận nhà miễn phí.'
        : 'H2T offers complimentary 15-day exchanges. You can exchange directly at any boutique nationwide or request our complimentary at-home exchange courier.'
    },
    {
      q: language === 'vi' ? 'Thời gian giao hàng tiêu chuẩn và hỏa tốc mất bao lâu?' : 'What are standard and express delivery times?',
      a: language === 'vi'
        ? 'Nội thành Hà Nội & TP.HCM: Hỏa tốc trong 2 - 4 giờ hoặc nhận trong ngày. Các tỉnh thành khác: Giao tiêu chuẩn từ 1 - 2 ngày làm việc với dịch vụ chuyển phát nhanh bảo đảm.'
        : 'Major metro areas (HN & HCMC): Same-day or 2-4h express. Other provinces: 1-2 business days via insured priority express.'
    },
    {
      q: language === 'vi' ? 'Tôi có thể đặt lịch tư vấn phong cách riêng tại Showroom không?' : 'Can I book a private styling session at the boutique?',
      a: language === 'vi'
        ? 'Hoàn toàn có thể. H2T cung cấp dịch vụ Personal Stylist 1:1 và phòng thử đồ VIP miễn phí. Quý khách vui lòng chọn loại yêu cầu "Đặt lịch may đo / Thử đồ riêng" ở form bên trên để được phục vụ chu đáo nhất.'
        : 'Yes, absolutely. H2T offers complimentary 1-on-1 Personal Styling and private VIP dressing rooms. Simply select "Private Styling / Fitting" in the form above.'
    },
    {
      q: language === 'vi' ? 'H2T có hỗ trợ cắt gấu, sửa size trang phục miễn phí không?' : 'Does H2T provide free garment alterations and sizing?',
      a: language === 'vi'
        ? 'Có, tất cả khách hàng mua quần âu, jeans, blazer hoặc sơ mi tại H2T đều được hỗ trợ cắt gấu và tinh chỉnh vừa vặn vĩnh viễn không mất phí tại hệ thống showroom.'
        : 'Yes, all clients purchasing trousers, jeans, blazers, or shirts enjoy lifetime complimentary hem trimming and minor adjustments at all showrooms.'
    }
  ];

  const filteredStores = selectedCity === 'all'
    ? stores
    : stores.filter((s) => s.city === selectedCity);

  const activeStore = stores.find((s) => s.id === activeStoreId) || stores[0];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      showToast(language === 'vi' ? 'VUI LÒNG ĐIỀN ĐẦY ĐỦ CÁC TRƯỜNG THÔNG TIN' : 'PLEASE FILL ALL REQUIRED FIELDS');
      return;
    }

    setIsSubmitted(true);
    showToast(
      language === 'vi'
        ? 'CẢM ƠN QUÝ KHÁCH! CHUYÊN VIÊN H2T SẼ LIÊN HỆ TRONG VÒNG 15 PHÚT.'
        : 'THANK YOU! AN H2T CONCIERGE SPECIALIST WILL CONTACT YOU SHORTLY.'
    );

    setTimeout(() => {
      setName('');
      setEmail('');
      setPhone('');
      setMessage('');
      setIsSubmitted(false);
    }, 4000);
  };

  return (
    <div className="bg-[#F8F9FA] text-black min-h-screen font-sans selection:bg-black selection:text-white pb-24">
      
      {/* 1. HERO HEADER - MODERN LIGHT LUXURY EDITORIAL */}
      <div className="relative bg-gradient-to-b from-[#FFFDF9] via-[#FAF6F0] to-[#F4EFE6] text-neutral-900 pt-16 pb-28 px-4 md:px-8 border-b border-amber-200/60 overflow-hidden shadow-xs">
        {/* Ambient subtle warm glow effects */}
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-amber-200/40 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-10 w-80 h-80 bg-orange-100/50 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-[1240px] mx-auto text-center relative z-10 space-y-4">
          <div className="inline-flex items-center gap-2 bg-amber-100/90 text-amber-950 border border-amber-300/80 px-4 py-1.5 rounded-full text-[11px] font-black uppercase tracking-[0.25em] shadow-xs">
            <Sparkles size={13} className="text-amber-600" />
            <span>GET IN TOUCH • 24/7 DEDICATED CONCIERGE</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black uppercase tracking-tight text-neutral-950 leading-tight">
            {language === 'vi' ? 'LIÊN HỆ & HỆ THỐNG FLAGSHIP' : 'CONTACT & FLAGSHIP BOUTIQUES'}
          </h1>

          <p className="text-xs sm:text-sm text-neutral-600 max-w-2xl mx-auto leading-relaxed font-medium">
            {language === 'vi'
              ? 'Đội ngũ chuyên viên phong cách và chăm sóc khách hàng H2T luôn sẵn sàng đồng hành, mang đến trải nghiệm thời trang trọn vẹn nhất cho bạn.'
              : 'Our dedicated style consultants and client relations team are at your service to provide an unparalleled bespoke fashion experience.'}
          </p>

          {/* Quick Highlight Pills */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <span className="bg-white text-neutral-800 border border-amber-200/80 shadow-2xs px-4 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5">
              <Clock size={13} className="text-amber-600" /> {language === 'vi' ? 'Phản hồi trong 15 phút' : '15-min Response'}
            </span>
            <span className="bg-white text-neutral-800 border border-amber-200/80 shadow-2xs px-4 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5">
              <MapPin size={13} className="text-amber-600" /> {language === 'vi' ? '8 Flagship Boutique Toàn Quốc' : '8 Boutiques Nationwide'}
            </span>
            <span className="bg-white text-neutral-800 border border-amber-200/80 shadow-2xs px-4 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5">
              <Phone size={13} className="text-amber-600" /> 1900 633 826 ({language === 'vi' ? 'Miễn cước' : 'Toll-free'})
            </span>
          </div>
        </div>
      </div>

      {/* 2. FLOATING QUICK CONTACT CHANNELS BAR */}
      <div className="max-w-[1240px] mx-auto px-4 md:px-8 -mt-14 relative z-20 mb-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          
          {/* Card 1: Hotline VIP */}
          <a
            href="tel:1900633826"
            className="bg-white p-5 rounded-2xl border border-neutral-200/80 shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-200 group flex items-start gap-4"
          >
            <div className="w-12 h-12 rounded-xl bg-amber-50 group-hover:bg-black text-amber-600 group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
              <Headphones size={22} />
            </div>
            <div>
              <span className="text-[10px] font-black text-neutral-400 uppercase tracking-widest block">
                {language === 'vi' ? 'HOTLINE CHĂM SÓC' : 'HOTLINE CARE'}
              </span>
              <span className="text-base font-black text-neutral-900 font-mono block">1900 633 826</span>
              <span className="text-[11px] text-neutral-500 font-medium">{language === 'vi' ? '08:30 - 22:00 Hàng ngày' : 'Daily 08:30 - 22:00'}</span>
            </div>
          </a>

          {/* Card 2: Email hỗ trợ */}
          <a
            href="mailto:support@h2tfashion.com"
            className="bg-white p-5 rounded-2xl border border-neutral-200/80 shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-200 group flex items-start gap-4"
          >
            <div className="w-12 h-12 rounded-xl bg-blue-50 group-hover:bg-black text-blue-600 group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
              <Mail size={22} />
            </div>
            <div>
              <span className="text-[10px] font-black text-neutral-400 uppercase tracking-widest block">
                {language === 'vi' ? 'EMAIL HỖ TRỢ & HỢP TÁC' : 'EMAIL SUPPORT'}
              </span>
              <span className="text-xs font-black text-neutral-900 font-mono block truncate max-w-[170px]">support@h2tfashion.com</span>
              <span className="text-[11px] text-neutral-500 font-medium">{language === 'vi' ? 'Phản hồi trong 24h' : 'Response within 24h'}</span>
            </div>
          </a>

          {/* Card 3: Live Chat / Zalo */}
          <div
            onClick={() => showToast(language === 'vi' ? 'ĐANG KẾT NỐI TỚI TƯ VẤN VIÊN TRỰC TUYẾN...' : 'CONNECTING TO ONLINE STYLIST...')}
            className="bg-white p-5 rounded-2xl border border-neutral-200/80 shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-200 group cursor-pointer flex items-start gap-4"
          >
            <div className="w-12 h-12 rounded-xl bg-emerald-50 group-hover:bg-black text-emerald-600 group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
              <MessageSquare size={22} />
            </div>
            <div>
              <span className="text-[10px] font-black text-neutral-400 uppercase tracking-widest block">
                {language === 'vi' ? 'CHAT TƯ VẤN ONLINE' : 'LIVE CONCIERGE CHAT'}
              </span>
              <span className="text-xs font-black text-neutral-900 block">{language === 'vi' ? 'Zalo & Messenger' : 'Live Chat 24/7'}</span>
              <span className="text-[11px] text-emerald-600 font-bold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                {language === 'vi' ? 'Trực tuyến ngay' : 'Online now'}
              </span>
            </div>
          </div>

          {/* Card 4: Flagship Store */}
          <div
            onClick={() => {
              const el = document.getElementById('storesSection');
              if (el) el.scrollIntoView({ behavior: 'smooth' });
            }}
            className="bg-white p-5 rounded-2xl border border-neutral-200/80 shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-200 group cursor-pointer flex items-start gap-4"
          >
            <div className="w-12 h-12 rounded-xl bg-purple-50 group-hover:bg-black text-purple-600 group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
              <MapPin size={22} />
            </div>
            <div>
              <span className="text-[10px] font-black text-neutral-400 uppercase tracking-widest block">
                {language === 'vi' ? 'SHOWROOM FLAGSHIP' : 'FLAGSHIP STORE'}
              </span>
              <span className="text-xs font-black text-neutral-900 block">51 Chùa Bộc, Hà Nội</span>
              <span className="text-[11px] text-neutral-500 font-medium flex items-center gap-0.5 group-hover:text-black">
                {language === 'vi' ? 'Xem 8 cửa hàng' : 'View 8 stores'} <ArrowRight size={11} />
              </span>
            </div>
          </div>

        </div>
      </div>

      {/* 3. MAIN CONTENT: STORE NETWORK & BESPOKE CONTACT FORM */}
      <div className="max-w-[1240px] mx-auto px-4 md:px-8 space-y-16">
        
        {/* ROW: 2 EQUAL PREMIUM COLUMNS */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT 6-7 COLUMNS: STORE NETWORK & INTERACTIVE SHOWROOM SELECTOR */}
          <div id="storesSection" className="lg:col-span-7 space-y-6">
            
            {/* Header & City Tabs */}
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="text-[10px] font-black uppercase tracking-[0.25em] text-neutral-400 block">
                    OUR BOUTIQUES
                  </span>
                  <h2 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-neutral-900">
                    {language === 'vi' ? 'HỆ THỐNG CỬA HÀNG FLAGSHIP' : 'FLAGSHIP STORE NETWORK'}
                  </h2>
                </div>
                
                {/* City Filter Tabs */}
                <div className="flex items-center gap-1.5 bg-neutral-200/70 p-1 rounded-xl text-xs font-bold">
                  <button
                    onClick={() => setSelectedCity('all')}
                    className={`px-3 py-1.5 rounded-lg transition-all ${
                      selectedCity === 'all' ? 'bg-black text-white shadow-sm' : 'text-neutral-600 hover:text-black'
                    }`}
                  >
                    {language === 'vi' ? 'Tất cả' : 'All'} ({stores.length})
                  </button>
                  <button
                    onClick={() => setSelectedCity('hanoi')}
                    className={`px-3 py-1.5 rounded-lg transition-all ${
                      selectedCity === 'hanoi' ? 'bg-black text-white shadow-sm' : 'text-neutral-600 hover:text-black'
                    }`}
                  >
                    Hà Nội (3)
                  </button>
                  <button
                    onClick={() => setSelectedCity('hcm')}
                    className={`px-3 py-1.5 rounded-lg transition-all ${
                      selectedCity === 'hcm' ? 'bg-black text-white shadow-sm' : 'text-neutral-600 hover:text-black'
                    }`}
                  >
                    TP.HCM (2)
                  </button>
                  <button
                    onClick={() => setSelectedCity('danang')}
                    className={`px-3 py-1.5 rounded-lg transition-all ${
                      selectedCity === 'danang' ? 'bg-black text-white shadow-sm' : 'text-neutral-600 hover:text-black'
                    }`}
                  >
                    Đà Nẵng (1)
                  </button>
                </div>
              </div>
            </div>

            {/* Active Store Showcase Preview Card */}
            <div className="bg-white rounded-3xl border border-neutral-200/80 shadow-lg overflow-hidden transition-all duration-300">
              <div className="relative h-64 sm:h-72 w-full bg-neutral-900 overflow-hidden group">
                <img
                  src={activeStore.image}
                  alt={activeStore.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-90"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent" />
                
                {/* Badge on store image */}
                <div className="absolute top-4 left-4 flex gap-2">
                  <span className="bg-black/80 backdrop-blur-md text-white text-[10px] font-black uppercase px-3 py-1 rounded-full border border-white/20">
                    {activeStore.cityName}
                  </span>
                  <span className="bg-emerald-500/90 text-white text-[10px] font-black uppercase px-3 py-1 rounded-full flex items-center gap-1 shadow-sm">
                    <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse"></span>
                    {language === 'vi' ? 'Đang mở cửa' : 'Open now'}
                  </span>
                </div>

                <div className="absolute bottom-4 left-4 right-4 text-white space-y-1">
                  <h3 className="text-lg sm:text-xl font-black uppercase tracking-tight drop-shadow-md">
                    {activeStore.name}
                  </h3>
                  <p className="text-xs text-neutral-200 flex items-center gap-1.5 drop-shadow-sm">
                    <MapPin size={13} className="text-amber-400 shrink-0" />
                    <span>{activeStore.address}</span>
                  </p>
                </div>
              </div>

              {/* Store Details & Action Buttons */}
              <div className="p-6 space-y-5 bg-white">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="space-y-1.5 bg-neutral-50 p-3.5 rounded-xl border border-neutral-100">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 block">
                      {language === 'vi' ? 'GIỜ MỞ CỬA' : 'OPENING HOURS'}
                    </span>
                    <span className="font-bold text-neutral-900 flex items-center gap-1.5">
                      <Clock size={13} className="text-neutral-500" /> {activeStore.hours}
                    </span>
                  </div>

                  <div className="space-y-1.5 bg-neutral-50 p-3.5 rounded-xl border border-neutral-100">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 block">
                      {language === 'vi' ? 'HOTLINE SHOWROOM' : 'DIRECT LINE'}
                    </span>
                    <span className="font-bold text-neutral-900 font-mono flex items-center gap-1.5">
                      <Phone size={13} className="text-neutral-500" /> {activeStore.phone}
                    </span>
                  </div>
                </div>

                {/* Features & Amenities */}
                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider text-neutral-400 block mb-2">
                    {language === 'vi' ? 'TIỆN ÍCH TẠI SHOWROOM' : 'STORE AMENITIES'}
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {activeStore.features.map((feat, idx) => (
                      <span key={idx} className="text-xs font-semibold bg-neutral-100 text-neutral-800 px-3 py-1 rounded-full flex items-center gap-1.5">
                        <CheckCircle2 size={12} className="text-emerald-600" /> {feat}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Map Directions Link Button */}
                <div className="pt-2 flex flex-wrap gap-3">
                  <a
                    href={activeStore.mapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 bg-black hover:bg-neutral-800 text-white py-3.5 px-5 rounded-xl text-xs font-black uppercase tracking-wider transition-all duration-200 shadow-md flex items-center justify-center gap-2 hover:scale-[1.01]"
                  >
                    <Navigation size={15} />
                    <span>{language === 'vi' ? 'CHỈ ĐƯỜNG TRÊN GOOGLE MAPS' : 'GET DIRECTIONS ON GOOGLE MAPS'}</span>
                    <ExternalLink size={13} />
                  </a>

                  <a
                    href={`tel:${activeStore.phone.replace(/\s+/g, '')}`}
                    className="bg-neutral-100 hover:bg-neutral-200 text-black py-3.5 px-5 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2"
                  >
                    <Phone size={15} />
                    <span>{language === 'vi' ? 'GỌI CỬA HÀNG' : 'CALL STORE'}</span>
                  </a>
                </div>
              </div>
            </div>

            {/* Store List Mini Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              {filteredStores.map((store) => (
                <div
                  key={store.id}
                  onClick={() => setActiveStoreId(store.id)}
                  className={`p-4 rounded-2xl border transition-all duration-200 cursor-pointer flex flex-col justify-between space-y-2 ${
                    activeStoreId === store.id
                      ? 'bg-neutral-900 text-white border-neutral-900 shadow-md'
                      : 'bg-white text-neutral-900 border-neutral-200/80 hover:border-neutral-400 shadow-2xs'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded ${
                        activeStoreId === store.id ? 'bg-white/20 text-white' : 'bg-neutral-100 text-neutral-600'
                      }`}>
                        {store.cityName}
                      </span>
                      <h4 className="text-xs font-black uppercase tracking-tight mt-1.5">{store.name}</h4>
                    </div>
                    {activeStoreId === store.id && (
                      <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0 mt-1"></span>
                    )}
                  </div>
                  <p className={`text-[11px] line-clamp-1 ${activeStoreId === store.id ? 'text-neutral-300' : 'text-neutral-500'}`}>
                    {store.address}
                  </p>
                </div>
              ))}
            </div>

          </div>

          {/* RIGHT 5-6 COLUMNS: BESPOKE CONTACT & APPOINTMENT FORM */}
          <div className="lg:col-span-5 space-y-6">
            
            <div className="bg-white p-7 sm:p-8 rounded-3xl border border-neutral-200/80 shadow-xl space-y-6 relative overflow-hidden">
              {/* Subtle top brand bar */}
              <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-amber-400 via-neutral-900 to-amber-500" />

              <div>
                <div className="inline-flex items-center gap-1.5 text-amber-600 text-[10px] font-black uppercase tracking-widest mb-1">
                  <Sparkles size={12} /> H2T BESPOKE CLIENT INQUIRY
                </div>
                <h3 className="text-xl font-black uppercase tracking-tight text-neutral-900">
                  {language === 'vi' ? 'GỬI YÊU CẦU & ĐẶT LỊCH HẸN' : 'SEND INQUIRY & BOOKING'}
                </h3>
                <p className="text-xs text-neutral-500 mt-1">
                  {language === 'vi'
                    ? 'Hãy để lại thông tin, chuyên viên thời trang H2T sẽ phản hồi trong vòng 15 phút.'
                    : 'Fill out the details below and our style consultant will get back to you within 15 minutes.'}
                </p>
              </div>

              {isSubmitted ? (
                <div className="bg-emerald-50 border border-emerald-200 p-8 rounded-2xl text-center space-y-3 animate-fadeIn">
                  <div className="w-12 h-12 rounded-full bg-emerald-500 text-white flex items-center justify-center mx-auto shadow-md">
                    <Check size={24} />
                  </div>
                  <h4 className="text-sm font-black uppercase tracking-wider text-emerald-900">
                    {language === 'vi' ? 'GỬI YÊU CẦU THÀNH CÔNG!' : 'INQUIRY SUBMITTED SUCCESSFULLY!'}
                  </h4>
                  <p className="text-xs text-emerald-700 leading-relaxed">
                    {language === 'vi'
                      ? 'Cảm ơn quý khách. Chúng tôi đã nhận được thông tin và sẽ liên hệ lại ngay theo số điện thoại hoặc email đã cung cấp.'
                      : 'Thank you. We have received your inquiry and our team will contact you shortly.'}
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  
                  {/* Service Type Selector Pills */}
                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-wider text-neutral-600 mb-2">
                      {language === 'vi' ? 'LOẠI YÊU CẦU CẦN HỖ TRỢ *' : 'INQUIRY TYPE *'}
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setServiceType('styling')}
                        className={`p-2.5 rounded-xl text-xs font-bold transition text-left border ${
                          serviceType === 'styling'
                            ? 'bg-black text-white border-black shadow-sm'
                            : 'bg-neutral-50 text-neutral-700 border-neutral-200 hover:border-neutral-400'
                        }`}
                      >
                        {language === 'vi' ? '👔 Tư vấn phối đồ / Size' : '👔 Styling & Sizing'}
                      </button>

                      <button
                        type="button"
                        onClick={() => setServiceType('orders')}
                        className={`p-2.5 rounded-xl text-xs font-bold transition text-left border ${
                          serviceType === 'orders'
                            ? 'bg-black text-white border-black shadow-sm'
                            : 'bg-neutral-50 text-neutral-700 border-neutral-200 hover:border-neutral-400'
                        }`}
                      >
                        {language === 'vi' ? '📦 Đơn hàng & Đổi trả' : '📦 Orders & Returns'}
                      </button>

                      <button
                        type="button"
                        onClick={() => setServiceType('vip_booking')}
                        className={`p-2.5 rounded-xl text-xs font-bold transition text-left border ${
                          serviceType === 'vip_booking'
                            ? 'bg-black text-white border-black shadow-sm'
                            : 'bg-neutral-50 text-neutral-700 border-neutral-200 hover:border-neutral-400'
                        }`}
                      >
                        {language === 'vi' ? '✨ Đặt lịch thử đồ VIP' : '✨ VIP Boutique Booking'}
                      </button>

                      <button
                        type="button"
                        onClick={() => setServiceType('partnership')}
                        className={`p-2.5 rounded-xl text-xs font-bold transition text-left border ${
                          serviceType === 'partnership'
                            ? 'bg-black text-white border-black shadow-sm'
                            : 'bg-neutral-50 text-neutral-700 border-neutral-200 hover:border-neutral-400'
                        }`}
                      >
                        {language === 'vi' ? '🤝 Hợp tác & B2B' : '🤝 Partnership & B2B'}
                      </button>
                    </div>
                  </div>

                  {/* Name & Phone */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-black uppercase tracking-wider text-neutral-600 mb-1.5">
                        {language === 'vi' ? 'HỌ VÀ TÊN *' : 'FULL NAME *'}
                      </label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full bg-neutral-50 border border-neutral-300 focus:border-black focus:bg-white p-3 rounded-xl text-xs font-bold uppercase transition outline-none"
                        placeholder={language === 'vi' ? 'Nguyễn Văn A' : 'Alex Mercer'}
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-black uppercase tracking-wider text-neutral-600 mb-1.5">
                        {language === 'vi' ? 'SỐ ĐIỆN THOẠI *' : 'PHONE NUMBER *'}
                      </label>
                      <input
                        type="text"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full bg-neutral-50 border border-neutral-300 focus:border-black focus:bg-white p-3 rounded-xl text-xs font-mono font-bold transition outline-none"
                        placeholder="+84 988 776 655"
                      />
                    </div>
                  </div>

                  {/* Email */}
                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-wider text-neutral-600 mb-1.5">
                      {language === 'vi' ? 'EMAIL LIÊN HỆ *' : 'EMAIL ADDRESS *'}
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-neutral-50 border border-neutral-300 focus:border-black focus:bg-white p-3 rounded-xl text-xs font-medium transition outline-none"
                      placeholder="your.name@gmail.com"
                    />
                  </div>

                  {/* Message */}
                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-wider text-neutral-600 mb-1.5">
                      {language === 'vi' ? 'NỘI DUNG YÊU CẦU HOẶC THỜI GIAN ĐẶT LỊCH *' : 'MESSAGE DETAILS *'}
                    </label>
                    <textarea
                      rows="4"
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      className="w-full bg-neutral-50 border border-neutral-300 focus:border-black focus:bg-white p-3.5 rounded-xl text-xs font-medium transition outline-none resize-none leading-relaxed"
                      placeholder={
                        language === 'vi'
                          ? 'Vui lòng ghi rõ nội dung cần tư vấn hoặc showroom và thời gian bạn muốn ghé thử đồ...'
                          : 'Please specify your inquiry or preferred showroom & time for fitting...'
                      }
                    ></textarea>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-black hover:bg-neutral-800 text-white py-4 rounded-xl text-xs font-black uppercase tracking-[0.2em] transition-all duration-300 shadow-lg flex items-center justify-center gap-2 hover:scale-[1.01] active:scale-[0.99]"
                  >
                    <span>{language === 'vi' ? 'GỬI YÊU CẦU NGAY' : 'SUBMIT INQUIRY'}</span>
                    <Send size={14} />
                  </button>

                  <p className="text-[10px] text-center text-neutral-400 font-medium pt-1">
                    🔒 {language === 'vi' ? 'Thông tin của bạn được bảo mật tuyệt đối theo chính sách H2T.' : 'Your information is 100% secured under H2T privacy policy.'}
                  </p>
                </form>
              )}
            </div>

            {/* VIP Concierge Promise Card */}
            <div className="bg-gradient-to-br from-neutral-900 via-black to-neutral-900 text-white p-6 rounded-3xl border border-neutral-800 space-y-3 shadow-md">
              <div className="flex items-center gap-2 text-amber-400 text-[10px] font-black uppercase tracking-widest">
                <ShieldCheck size={16} />
                <span>H2T CLIENT SATISFACTION COMMITMENT</span>
              </div>
              <h4 className="text-sm font-black uppercase tracking-tight text-white">
                {language === 'vi' ? 'CAM KẾT TRẢI NGHIỆM DỊCH VỤ HOÀN HẢO' : 'UNCOMPROMISING SERVICE EXCELLENCE'}
              </h4>
              <p className="text-xs text-neutral-400 leading-relaxed">
                {language === 'vi'
                  ? 'Mọi sản phẩm từ H2T đều được đóng gói bằng hộp quà cao cấp, hỗ trợ đổi tận nhà 15 ngày và tư vấn phong cách trọn đời.'
                  : 'Every piece is packaged in our signature luxury presentation box, backed by 15-day at-home exchanges and lifetime style consulting.'}
              </p>
            </div>

          </div>

        </div>

        {/* 4. FAQ ACCORDION SECTION - CÂU HỎI THƯỜNG GẶP */}
        <div className="bg-white p-8 sm:p-10 rounded-3xl border border-neutral-200/80 shadow-md space-y-6">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <span className="text-[10px] font-black uppercase tracking-[0.25em] text-neutral-400">
              FREQUENTLY ASKED QUESTIONS
            </span>
            <h3 className="text-2xl font-black uppercase tracking-tight text-neutral-900">
              {language === 'vi' ? 'CÂU HỎI THƯỜNG GẶP' : 'FREQUENTLY ASKED QUESTIONS'}
            </h3>
            <p className="text-xs text-neutral-500">
              {language === 'vi'
                ? 'Giải đáp nhanh những thắc mắc phổ biến về chính sách mua sắm, đổi trả và dịch vụ của H2T.'
                : 'Quick answers to common questions about shopping, deliveries, and services at H2T.'}
            </p>
          </div>

          <div className="max-w-3xl mx-auto divide-y divide-neutral-200 pt-4">
            {faqs.map((faq, idx) => (
              <div key={idx} className="py-4">
                <button
                  onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                  className="w-full flex items-center justify-between text-left gap-4 py-2 text-sm font-black uppercase tracking-wide text-neutral-900 hover:text-amber-700 transition"
                >
                  <span>{faq.q}</span>
                  <div className="p-1 rounded-full bg-neutral-100 text-neutral-700 shrink-0">
                    {openFaq === idx ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </div>
                </button>

                {openFaq === idx && (
                  <p className="text-xs text-neutral-600 leading-relaxed pt-2 pb-2 pr-8 animate-fadeIn font-medium">
                    {faq.a}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
}

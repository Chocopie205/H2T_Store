import React, { useState } from 'react';
import { useShop } from '../context/ShopContext';
import {
  User,
  ShieldCheck,
  ShoppingBag,
  Heart,
  LogOut,
  Sparkles,
  ChevronRight,
  PackageCheck,
  Edit3,
  Check,
  X,
  ArrowRight,
  Tag,
  Copy,
  Clock,
  Truck,
  Gift,
  QrCode,
  MapPin,
  Phone,
  Mail,
  CheckCircle2
} from 'lucide-react';

export default function UserProfilePage() {
  const {
    user,
    isAdmin,
    cart = [],
    wishlist = [],
    products,
    PRODUCTS,
    orders = [],
    updateUserProfile,
    logoutUser,
    navigateTo,
    viewProductDetail,
    formatVND,
    showToast,
    language
  } = useShop();

  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'orders' | 'vouchers' | 'wishlist'
  const [copiedCode, setCopiedCode] = useState(null);

  // Dynamic Orders List: ONLY show orders belonging to THIS logged-in user!
  const userEmail = user?.email?.toLowerCase().trim();
  const userPhone = user?.phone?.trim();
  const userName = user?.name?.toLowerCase().trim();
  const userId = user?.id;

  const displayOrdersList = (orders || []).filter((o) => {
    if (userId && o.userId && o.userId === userId) return true;
    if (userEmail && o.email && o.email.toLowerCase().trim() === userEmail) return true;
    if (userPhone && o.phone && o.phone.trim() === userPhone) return true;
    if (userName && o.customer && o.customer.toLowerCase().trim() === userName) return true;
    return false;
  });

  // Inline edit state
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(user?.name || '');
  const [editPhone, setEditPhone] = useState(user?.phone || '+84 988 776 655');
  const [editAddress, setEditAddress] = useState(user?.address || '51 Chùa Bộc, Phường Quang Trung, Quận Đống Đa');
  const [editCity, setEditCity] = useState(user?.city || 'Hà Nội, Việt Nam');

  if (!user) {
    return (
      <div className="bg-[#F8F9FA] min-h-screen py-24 px-4 flex items-center justify-center font-sans text-black">
        <div className="bg-white p-10 border border-neutral-200 text-center max-w-md space-y-6 shadow-xl rounded-2xl">
          <div className="w-16 h-16 bg-black text-white rounded-full flex items-center justify-center mx-auto shadow-md">
            <User size={32} />
          </div>
          <h2 className="text-xl font-black uppercase tracking-wider text-black">
            {language === 'vi' ? 'BẠN CHƯA ĐĂNG NHẬP' : 'YOU ARE NOT LOGGED IN'}
          </h2>
          <p className="text-xs text-neutral-500 leading-relaxed">
            {language === 'vi'
              ? 'Vui lòng đăng nhập để xem thông tin trang cá nhân, quản lý đơn hàng và nhận các ưu đãi đặc quyền.'
              : 'Please log in to view your profile, manage orders and access exclusive member privileges.'}
          </p>
          <button
            onClick={() => navigateTo('home')}
            className="w-full bg-black text-white py-3.5 text-xs font-black uppercase tracking-widest hover:bg-neutral-800 transition rounded-xl shadow-md"
          >
            {language === 'vi' ? 'QUAY LẠI TRANG CHỦ' : 'RETURN TO HOME'}
          </button>
        </div>
      </div>
    );
  }

  const getInitial = (name) => {
    if (!name) return 'U';
    return name.trim().charAt(0).toUpperCase();
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    if (!editName.trim()) {
      showToast(language === 'vi' ? 'VUI LÒNG NHẬP HỌ VÀ TÊN' : 'PLEASE ENTER FULL NAME');
      return;
    }
    updateUserProfile({
      name: editName.trim(),
      phone: editPhone.trim(),
      address: editAddress.trim(),
      city: editCity.trim()
    });
    setIsEditing(false);
  };

  const copyVoucher = (code) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    showToast(language === 'vi' ? `ĐÃ SAO CHÉP MÃ: ${code}` : `COPIED CODE: ${code}`);
    setTimeout(() => setCopiedCode(null), 2500);
  };

  const vouchers = [
    {
      code: 'H2TVIP10',
      discount: language === 'vi' ? 'GIẢM 10%' : '10% OFF',
      title: language === 'vi' ? 'Ưu đãi Đặc quyền Thành viên' : 'Exclusive Member Privilege',
      minSpend: language === 'vi' ? 'Cho mọi đơn hàng' : 'No min spend',
      expiry: '31/12/2026',
      tag: language === 'vi' ? 'ĐỘC QUYỀN' : 'EXCLUSIVE'
    },
    {
      code: 'FREESHIP50',
      discount: language === 'vi' ? 'FREE SHIP' : 'FREE SHIPPING',
      title: language === 'vi' ? 'Miễn phí vận chuyển toàn quốc' : 'Nationwide Free Delivery',
      minSpend: language === 'vi' ? 'Đơn từ 1.000.000₫' : 'Orders over 1.000.000₫',
      expiry: '30/09/2026',
      tag: language === 'vi' ? 'HOT' : 'HOT'
    },
    {
      code: 'H2TNEW200',
      discount: '200.000₫',
      title: language === 'vi' ? 'Voucher Mua Sắm BST Mới' : 'New Collection Voucher',
      minSpend: language === 'vi' ? 'Đơn từ 2.000.000₫' : 'Orders over 2.000.000₫',
      expiry: '15/10/2026',
      tag: language === 'vi' ? 'QUÀ TẶNG' : 'GIFT'
    }
  ];

  const allProducts = products || PRODUCTS || [];
  const wishlistProducts = allProducts.filter((p) => (wishlist || []).includes(p.id));

  return (
    <div className="bg-[#F8F9FB] text-black min-h-screen pb-24 font-sans selection:bg-black selection:text-white">
      
      {/* 1. HERO HEADER - MODERN LIGHT LUXURY EDITORIAL */}
      <div className="relative bg-gradient-to-b from-[#FFFDF9] via-[#FAF6F0] to-[#F4EFE6] text-neutral-900 pt-14 pb-28 px-4 md:px-8 border-b border-amber-200/60 overflow-hidden shadow-xs">
        {/* Ambient subtle warm glow effects */}
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-amber-200/40 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-10 w-72 h-72 bg-orange-100/50 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-[1240px] mx-auto relative z-10">
          <div className="flex flex-col lg:flex-row items-center lg:items-end justify-between gap-8">
            
            {/* Left: Avatar & Identity */}
            <div className="flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left">
              {/* Avatar Ring */}
              <div className="relative group shrink-0">
                <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-gradient-to-tr from-amber-400 via-amber-200 to-amber-500 p-[3px] shadow-lg transition-transform duration-300 group-hover:scale-105">
                  <div className="w-full h-full bg-white rounded-full flex items-center justify-center text-3xl sm:text-4xl font-black text-neutral-900 uppercase tracking-tight shadow-inner select-none border border-amber-100">
                    {getInitial(user.name)}
                  </div>
                </div>
                {/* Online status indicator */}
                <div className="absolute bottom-1 right-1 w-5 h-5 bg-emerald-500 rounded-full border-2 border-white shadow-md flex items-center justify-center">
                  <span className="w-2 h-2 bg-white rounded-full"></span>
                </div>
              </div>

              {/* User text details */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <span className="text-[11px] font-black tracking-widest uppercase bg-amber-100/90 text-amber-950 border border-amber-300/80 px-3.5 py-1 rounded-full inline-flex items-center gap-1.5 shadow-2xs">
                    <Sparkles size={12} className="text-amber-600" />
                    {user.role === 'ADMIN' ? (language === 'vi' ? '★ QUẢN TRỊ VIÊN H2T' : '★ H2T ADMIN') : (language === 'vi' ? 'THÀNH VIÊN' : 'MEMBER')}
                  </span>
                  <span className="text-[11px] font-mono font-bold text-neutral-600 bg-white/80 px-3 py-1 rounded-full border border-neutral-200 shadow-2xs">
                    ID: #{user.id || '202688'}
                  </span>
                </div>

                <h1 className="text-2xl sm:text-4xl font-black uppercase tracking-tight text-neutral-950 drop-shadow-2xs">
                  {user.name}
                </h1>

                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 text-xs text-neutral-600 font-medium pt-0.5">
                  <span className="flex items-center gap-1.5 hover:text-neutral-900 transition">
                    <Mail size={13} className="text-amber-600" /> {user.email}
                  </span>
                  <span className="hidden sm:inline text-neutral-400">•</span>
                  <span className="flex items-center gap-1.5 hover:text-neutral-900 transition">
                    <Phone size={13} className="text-amber-600" /> {user.phone || '+84 988 776 655'}
                  </span>
                </div>
              </div>
            </div>

            {/* Right: Quick Action Controls */}
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                onClick={() => {
                  setEditName(user.name || '');
                  setEditPhone(user.phone || '+84 988 776 655');
                  setEditAddress(user.address || '51 Chùa Bộc, Phường Quang Trung, Quận Đống Đa');
                  setEditCity(user.city || 'Hà Nội, Việt Nam');
                  setIsEditing(true);
                  setActiveTab('overview');
                }}
                className="bg-black hover:bg-neutral-800 text-white px-5 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all duration-200 shadow-md flex items-center gap-2 hover:scale-[1.02] active:scale-[0.98]"
              >
                <Edit3 size={15} />
                <span>{language === 'vi' ? 'CHỈNH SỬA HỒ SƠ' : 'EDIT PROFILE'}</span>
              </button>

              {isAdmin && (
                <button
                  onClick={() => navigateTo('admin')}
                  className="bg-amber-400 hover:bg-amber-300 text-black font-black px-5 py-3 rounded-xl text-xs uppercase tracking-wider transition-all duration-200 flex items-center gap-2 shadow-md hover:scale-[1.02]"
                >
                  <ShieldCheck size={16} />
                  <span>{language === 'vi' ? 'ADMIN PORTAL' : 'ADMIN PORTAL'}</span>
                </button>
              )}

              <button
                onClick={() => {
                  logoutUser();
                  navigateTo('home');
                }}
                className="bg-white hover:bg-red-50 text-neutral-700 hover:text-red-600 border border-neutral-300 hover:border-red-300 px-4 py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-200 flex items-center gap-2 shadow-2xs"
              >
                <LogOut size={15} />
                <span>{language === 'vi' ? 'ĐĂNG XUẤT' : 'LOGOUT'}</span>
              </button>
            </div>

          </div>
        </div>
      </div>

      {/* 2. MAIN CONTAINER WITH FLOATING CARDS */}
      <div className="max-w-[1240px] mx-auto px-4 md:px-8 -mt-16 relative z-20">
        
        {/* Floating Quick Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4 mb-8">
          
          {/* Card 1: Giỏ hàng */}
          <div 
            onClick={() => navigateTo('cart')}
            className="bg-white p-5 rounded-2xl border border-neutral-200/80 shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-200 cursor-pointer group flex flex-col justify-between"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-[10px] font-black text-neutral-400 uppercase tracking-widest">
                {language === 'vi' ? 'GIỎ HÀNG' : 'CART'}
              </span>
              <div className="w-10 h-10 rounded-xl bg-neutral-100 group-hover:bg-black group-hover:text-white text-neutral-800 flex items-center justify-center transition-colors">
                <ShoppingBag size={18} />
              </div>
            </div>
            <div>
              <div className="text-xl sm:text-2xl font-black text-neutral-900">
                {cart.length} <span className="text-xs font-bold text-neutral-500">{language === 'vi' ? 'sản phẩm' : 'items'}</span>
              </div>
              <div className="text-[11px] text-neutral-500 group-hover:text-black font-semibold flex items-center gap-1 mt-1 transition-colors">
                {language === 'vi' ? 'Xem giỏ hàng' : 'View cart'} <ChevronRight size={13} />
              </div>
            </div>
          </div>

          {/* Card 2: Yêu thích */}
          <div 
            onClick={() => setActiveTab('wishlist')}
            className="bg-white p-5 rounded-2xl border border-neutral-200/80 shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-200 cursor-pointer group flex flex-col justify-between"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-[10px] font-black text-neutral-400 uppercase tracking-widest">
                {language === 'vi' ? 'YÊU THÍCH' : 'WISHLIST'}
              </span>
              <div className="w-10 h-10 rounded-xl bg-red-50 group-hover:bg-red-500 group-hover:text-white text-red-500 flex items-center justify-center transition-colors">
                <Heart size={18} className="fill-current" />
              </div>
            </div>
            <div>
              <div className="text-xl sm:text-2xl font-black text-neutral-900">
                {wishlist.length} <span className="text-xs font-bold text-neutral-500">{language === 'vi' ? 'mục đã lưu' : 'saved'}</span>
              </div>
              <div className="text-[11px] text-neutral-500 group-hover:text-red-500 font-semibold flex items-center gap-1 mt-1 transition-colors">
                {language === 'vi' ? 'Khám phá danh sách' : 'View wishlist'} <ChevronRight size={13} />
              </div>
            </div>
          </div>

          {/* Card 3: Đơn hàng */}
          <div 
            onClick={() => setActiveTab('orders')}
            className="bg-white p-5 rounded-2xl border border-neutral-200/80 shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-200 cursor-pointer group flex flex-col justify-between"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-[10px] font-black text-neutral-400 uppercase tracking-widest">
                {language === 'vi' ? 'ĐƠN HÀNG' : 'ORDERS'}
              </span>
              <div className="w-10 h-10 rounded-xl bg-blue-50 group-hover:bg-blue-600 group-hover:text-white text-blue-600 flex items-center justify-center transition-colors">
                <PackageCheck size={18} />
              </div>
            </div>
            <div>
              <div className="text-xl sm:text-2xl font-black text-neutral-900">
                {displayOrdersList.length} <span className="text-xs font-bold text-emerald-600">{language === 'vi' ? 'đơn hàng' : 'orders'}</span>
              </div>
              <div className="text-[11px] text-neutral-500 group-hover:text-blue-600 font-semibold flex items-center gap-1 mt-1 transition-colors">
                {language === 'vi' ? 'Lịch sử mua sắm' : 'Order history'} <ChevronRight size={13} />
              </div>
            </div>
          </div>

          {/* Card 4: Điểm thưởng Club */}
          <div 
            onClick={() => setActiveTab('vouchers')}
            className="bg-white p-5 rounded-2xl border border-neutral-200/80 shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-200 cursor-pointer group flex flex-col justify-between"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-[10px] font-black text-neutral-400 uppercase tracking-widest">
                {language === 'vi' ? 'ƯU ĐÃI & VOUCHER' : 'VOUCHERS'}
              </span>
              <div className="w-10 h-10 rounded-xl bg-amber-50 group-hover:bg-amber-500 group-hover:text-white text-amber-600 flex items-center justify-center transition-colors">
                <Gift size={18} />
              </div>
            </div>
            <div>
              <div className="text-xl sm:text-2xl font-black text-neutral-900">
                3 <span className="text-xs font-bold text-amber-600">{language === 'vi' ? 'mã khả dụng' : 'available'}</span>
              </div>
              <div className="text-[11px] text-neutral-500 group-hover:text-amber-600 font-semibold flex items-center gap-1 mt-1 transition-colors">
                {language === 'vi' ? 'Nhận mã giảm ngay' : 'Claim vouchers'} <ChevronRight size={13} />
              </div>
            </div>
          </div>

        </div>

        {/* 3. MAIN DASHBOARD CONTENT GRID (2 COLUMNS) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* LEFT 8 COLUMNS: INTERACTIVE TABS CONTENT */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* Modern Tab Bar */}
            <div className="bg-white p-2 rounded-2xl border border-neutral-200/80 shadow-sm flex flex-wrap gap-1.5">
              <button
                onClick={() => setActiveTab('overview')}
                className={`flex-1 min-w-[130px] py-3 px-4 rounded-xl text-xs font-black uppercase tracking-wider transition-all duration-200 flex items-center justify-center gap-2 ${
                  activeTab === 'overview'
                    ? 'bg-black text-white shadow-md'
                    : 'text-neutral-600 hover:text-black hover:bg-neutral-100'
                }`}
              >
                <User size={15} />
                <span>{language === 'vi' ? 'HỒ SƠ CÁ NHÂN' : 'PROFILE'}</span>
              </button>

              <button
                onClick={() => setActiveTab('orders')}
                className={`flex-1 min-w-[130px] py-3 px-4 rounded-xl text-xs font-black uppercase tracking-wider transition-all duration-200 flex items-center justify-center gap-2 ${
                  activeTab === 'orders'
                    ? 'bg-black text-white shadow-md'
                    : 'text-neutral-600 hover:text-black hover:bg-neutral-100'
                }`}
              >
                <PackageCheck size={15} />
                <span>{language === 'vi' ? `ĐƠN HÀNG (${displayOrdersList.length})` : `ORDERS (${displayOrdersList.length})`}</span>
              </button>

              <button
                onClick={() => setActiveTab('vouchers')}
                className={`flex-1 min-w-[130px] py-3 px-4 rounded-xl text-xs font-black uppercase tracking-wider transition-all duration-200 flex items-center justify-center gap-2 ${
                  activeTab === 'vouchers'
                    ? 'bg-black text-white shadow-md'
                    : 'text-neutral-600 hover:text-black hover:bg-neutral-100'
                }`}
              >
                <Tag size={15} />
                <span>{language === 'vi' ? 'VOUCHER (3)' : 'VOUCHERS (3)'}</span>
              </button>

              <button
                onClick={() => setActiveTab('wishlist')}
                className={`flex-1 min-w-[130px] py-3 px-4 rounded-xl text-xs font-black uppercase tracking-wider transition-all duration-200 flex items-center justify-center gap-2 ${
                  activeTab === 'wishlist'
                    ? 'bg-black text-white shadow-md'
                    : 'text-neutral-600 hover:text-black hover:bg-neutral-100'
                }`}
              >
                <Heart size={15} />
                <span>{language === 'vi' ? `YÊU THÍCH (${wishlist.length})` : `SAVED (${wishlist.length})`}</span>
              </button>
            </div>

            {/* TAB CONTENT 1: OVERVIEW & EDIT FORM */}
            {activeTab === 'overview' && (
              <div className="space-y-6 animate-fadeIn">
                
                {/* If Editing Mode */}
                {isEditing ? (
                  <div className="bg-white p-7 rounded-2xl border-2 border-black shadow-xl space-y-6">
                    <div className="flex justify-between items-center border-b border-neutral-100 pb-4">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-black text-white flex items-center justify-center">
                          <Edit3 size={16} />
                        </div>
                        <h3 className="text-sm font-black uppercase tracking-wider text-black">
                          {language === 'vi' ? 'CHỈNH SỬA THÔNG TIN TÀI KHOẢN' : 'EDIT ACCOUNT INFORMATION'}
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => setIsEditing(false)}
                        className="p-1.5 text-neutral-400 hover:text-black hover:bg-neutral-100 rounded-full transition"
                      >
                        <X size={18} />
                      </button>
                    </div>

                    <form onSubmit={handleSaveProfile} className="space-y-5">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div>
                          <label className="block text-[11px] font-black uppercase tracking-wider text-neutral-600 mb-1.5">
                            {language === 'vi' ? 'HỌ VÀ TÊN *' : 'FULL NAME *'}
                          </label>
                          <input
                            type="text"
                            required
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            className="w-full bg-neutral-50 border border-neutral-300 focus:border-black focus:bg-white p-3.5 rounded-xl text-xs font-bold uppercase transition outline-none"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-black uppercase tracking-wider text-neutral-600 mb-1.5">
                            {language === 'vi' ? 'SỐ ĐIỆN THOẠI LIÊN HỆ' : 'PHONE NUMBER'}
                          </label>
                          <input
                            type="text"
                            value={editPhone}
                            onChange={(e) => setEditPhone(e.target.value)}
                            className="w-full bg-neutral-50 border border-neutral-300 focus:border-black focus:bg-white p-3.5 rounded-xl text-xs font-mono font-bold transition outline-none"
                            placeholder="+84 988 776 655"
                          />
                        </div>

                        <div className="md:col-span-2">
                          <label className="block text-[11px] font-black uppercase tracking-wider text-neutral-600 mb-1.5">
                            {language === 'vi' ? 'ĐỊA CHỈ NHẬN HÀNG (SỐ NHÀ, ĐƯỜNG, PHƯỜNG/XÃ)' : 'STREET ADDRESS'}
                          </label>
                          <input
                            type="text"
                            value={editAddress}
                            onChange={(e) => setEditAddress(e.target.value)}
                            className="w-full bg-neutral-50 border border-neutral-300 focus:border-black focus:bg-white p-3.5 rounded-xl text-xs font-medium transition outline-none"
                            placeholder="51 Chùa Bộc, Phường Quang Trung, Quận Đống Đa"
                          />
                        </div>

                        <div className="md:col-span-2">
                          <label className="block text-[11px] font-black uppercase tracking-wider text-neutral-600 mb-1.5">
                            {language === 'vi' ? 'TỈNH / THÀNH PHỐ' : 'CITY / PROVINCE'}
                          </label>
                          <input
                            type="text"
                            value={editCity}
                            onChange={(e) => setEditCity(e.target.value)}
                            className="w-full bg-neutral-50 border border-neutral-300 focus:border-black focus:bg-white p-3.5 rounded-xl text-xs font-medium transition outline-none"
                            placeholder="Hà Nội, Việt Nam"
                          />
                        </div>
                      </div>

                      <div className="flex justify-end gap-3 pt-3 border-t border-neutral-100">
                        <button
                          type="button"
                          onClick={() => setIsEditing(false)}
                          className="px-5 py-3 rounded-xl border border-neutral-300 text-xs font-bold uppercase tracking-wider hover:bg-neutral-100 transition"
                        >
                          {language === 'vi' ? 'HỦY BỎ' : 'CANCEL'}
                        </button>
                        <button
                          type="submit"
                          className="bg-black hover:bg-neutral-800 text-white px-7 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition shadow-md flex items-center gap-2"
                        >
                          <Check size={16} />
                          <span>{language === 'vi' ? 'LƯU THAY ĐỔI' : 'SAVE CHANGES'}</span>
                        </button>
                      </div>
                    </form>
                  </div>
                ) : (
                  /* Standard Information Display Cards */
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    
                    {/* Account Details Card */}
                    <div className="bg-white p-6 rounded-2xl border border-neutral-200/80 shadow-sm space-y-5 flex flex-col justify-between">
                      <div className="space-y-4">
                        <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
                          <h3 className="text-xs font-black uppercase tracking-wider text-black flex items-center gap-2">
                            <User size={15} className="text-neutral-500" />
                            <span>{language === 'vi' ? 'CHI TIẾT TÀI KHOẢN' : 'ACCOUNT DETAILS'}</span>
                          </h3>
                          <button
                            onClick={() => setIsEditing(true)}
                            className="text-[11px] font-bold text-neutral-600 hover:text-black flex items-center gap-1 hover:underline"
                          >
                            <Edit3 size={13} /> {language === 'vi' ? 'Sửa' : 'Edit'}
                          </button>
                        </div>

                        <div className="space-y-3.5 text-xs">
                          <div className="bg-neutral-50 p-3 rounded-xl border border-neutral-100">
                            <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block mb-0.5">
                              {language === 'vi' ? 'HỌ VÀ TÊN' : 'FULL NAME'}
                            </span>
                            <span className="font-black text-neutral-900 text-sm">{user.name}</span>
                          </div>

                          <div className="bg-neutral-50 p-3 rounded-xl border border-neutral-100">
                            <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block mb-0.5">
                              {language === 'vi' ? 'EMAIL ĐĂNG KÝ' : 'EMAIL ADDRESS'}
                            </span>
                            <span className="font-mono font-medium text-neutral-900">{user.email}</span>
                          </div>

                          <div className="bg-neutral-50 p-3 rounded-xl border border-neutral-100">
                            <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block mb-0.5">
                              {language === 'vi' ? 'VAI TRÒ THÀNH VIÊN' : 'MEMBERSHIP ROLE'}
                            </span>
                            <span className="font-bold text-neutral-900 flex items-center gap-1.5">
                              <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                              {user.role === 'ADMIN' ? (language === 'vi' ? 'Quản Trị Viên (Admin)' : 'Administrator') : (language === 'vi' ? 'Thành Viên Chính Thức' : 'Official Member')}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Shipping Address Card */}
                    <div className="bg-white p-6 rounded-2xl border border-neutral-200/80 shadow-sm space-y-5 flex flex-col justify-between">
                      <div className="space-y-4">
                        <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
                          <h3 className="text-xs font-black uppercase tracking-wider text-black flex items-center gap-2">
                            <MapPin size={15} className="text-neutral-500" />
                            <span>{language === 'vi' ? 'ĐỊA CHỈ NHẬN HÀNG MẶC ĐỊNH' : 'DEFAULT SHIPPING ADDRESS'}</span>
                          </h3>
                          <button
                            onClick={() => setIsEditing(true)}
                            className="text-[11px] font-bold text-neutral-600 hover:text-black flex items-center gap-1 hover:underline"
                          >
                            <Edit3 size={13} /> {language === 'vi' ? 'Sửa' : 'Edit'}
                          </button>
                        </div>

                        <div className="space-y-3.5 text-xs">
                          <div className="bg-neutral-50 p-3 rounded-xl border border-neutral-100">
                            <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block mb-0.5">
                              {language === 'vi' ? 'NGƯỜI NHẬN & SỐ ĐIỆN THOẠI' : 'RECIPIENT & PHONE'}
                            </span>
                            <span className="font-bold text-neutral-900 block">{user.name}</span>
                            <span className="font-mono text-neutral-600 text-[11px]">{user.phone || '+84 988 776 655'}</span>
                          </div>

                          <div className="bg-neutral-50 p-3 rounded-xl border border-neutral-100">
                            <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block mb-0.5">
                              {language === 'vi' ? 'ĐỊA CHỈ GIAO TẬN NƠI' : 'DELIVERY ADDRESS'}
                            </span>
                            <p className="font-medium text-neutral-800 leading-relaxed">
                              {user.address || '51 Chùa Bộc, Phường Quang Trung, Quận Đống Đa'}
                            </p>
                            <p className="text-neutral-500 font-semibold text-[11px] mt-0.5">
                              {user.city || 'Hà Nội, Việt Nam'}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                  </div>
                )}

                {/* Member Privileges Highlight Banner */}
                <div className="relative overflow-hidden bg-gradient-to-r from-neutral-900 via-black to-neutral-900 text-white p-7 rounded-2xl border border-neutral-800 shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
                  <div className="space-y-1.5 text-center md:text-left relative z-10">
                    <span className="text-[10px] font-black uppercase tracking-[0.25em] text-amber-400 flex items-center justify-center md:justify-start gap-1.5">
                      <Sparkles size={12} /> H2T CLUB EXCLUSIVE PRIVILEGE
                    </span>
                    <h4 className="text-base sm:text-lg font-black uppercase tracking-tight text-white">
                      {language === 'vi' ? 'MIỄN PHÍ GIAO HÀNG & ĐỔI SIZE TẬN NHÀ 15 NGÀY' : 'COMPLIMENTARY SHIPPING & 15-DAY AT-HOME EXCHANGE'}
                    </h4>
                    <p className="text-xs text-neutral-400 max-w-lg">
                      {language === 'vi'
                        ? 'Tận hưởng quyền lợi thử đồ tận nhà, hỗ trợ may đo chỉnh gấu miễn phí tại hệ thống showroom H2T trên toàn quốc.'
                        : 'Enjoy complimentary home fitting, styling advice, and free adjustments at all H2T boutiques nationwide.'}
                    </p>
                  </div>
                  <button
                    onClick={() => navigateTo('catalog', 'all')}
                    className="bg-white hover:bg-neutral-200 text-black px-6 py-3.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all duration-200 whitespace-nowrap flex items-center gap-2 shadow-md shrink-0 hover:scale-105"
                  >
                    <span>{language === 'vi' ? 'MUA SẮM NGAY' : 'SHOP NOW'}</span>
                    <ArrowRight size={14} />
                  </button>
                </div>

              </div>
            )}

            {/* TAB CONTENT 2: ORDER HISTORY */}
            {activeTab === 'orders' && (
              <div className="space-y-4 animate-fadeIn">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-black uppercase tracking-wider text-black">
                    {language === 'vi' ? 'LỊCH SỬ ĐƠN HÀNG ĐÃ ĐẶT' : 'YOUR ORDER HISTORY'}
                  </h3>
                  <span className="text-xs text-neutral-500 font-bold">{displayOrdersList.length} {language === 'vi' ? 'đơn hàng' : 'orders'}</span>
                </div>

                {displayOrdersList.length === 0 ? (
                  <div className="bg-white p-12 rounded-2xl border border-neutral-200/80 text-center space-y-4">
                    <PackageCheck size={36} className="text-neutral-300 mx-auto" />
                    <p className="text-xs font-bold text-neutral-500 uppercase">
                      {language === 'vi' ? 'BẠN CHƯA CÓ ĐƠN HÀNG NÀO' : 'NO ORDERS YET'}
                    </p>
                    <button
                      onClick={() => navigateTo('catalog')}
                      className="bg-black hover:bg-neutral-800 text-white px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition"
                    >
                      {language === 'vi' ? 'MUA SẮM NGAY' : 'SHOP NOW'}
                    </button>
                  </div>
                ) : (
                  displayOrdersList.map((ord) => (
                    <div key={ord.id} className="bg-white p-6 rounded-2xl border border-neutral-200/80 shadow-sm hover:border-neutral-400 transition space-y-4">
                      
                      {/* Header: Order ID & Status */}
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-100 pb-3.5">
                        <div className="flex items-center gap-3">
                          <span className="font-mono font-black text-sm text-neutral-900">#{ord.id}</span>
                          <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full flex items-center gap-1 border ${
                            ord.status === 'DELIVERED'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : ord.status === 'SHIPPED'
                              ? 'bg-amber-50 text-amber-700 border-amber-200'
                              : 'bg-neutral-100 text-neutral-700 border-neutral-300'
                          }`}>
                            <CheckCircle2 size={11} />
                            {ord.status === 'DELIVERED'
                              ? (language === 'vi' ? 'Đã giao hàng' : 'Delivered')
                              : ord.status === 'SHIPPED'
                              ? (language === 'vi' ? 'Đang vận chuyển' : 'In Transit')
                              : (language === 'vi' ? 'Đang xử lý' : 'Processing')}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-neutral-500 font-mono">
                          <Clock size={13} />
                          <span>{ord.date}</span>
                        </div>
                      </div>

                      {/* Items inside order */}
                      <div className="divide-y divide-neutral-100">
                        {ord.itemsList && Array.isArray(ord.itemsList) ? (
                          ord.itemsList.map((item, idx) => (
                            <div key={idx} className="py-2.5 flex items-center justify-between text-xs">
                              <div className="space-y-0.5">
                                <span className="font-bold text-neutral-900 block">{item.name}</span>
                                <span className="text-[11px] text-neutral-500">
                                  Size: {item.size || 'M'} • {language === 'vi' ? 'SL' : 'Qty'}: {item.quantity || item.qty || 1}
                                </span>
                              </div>
                              <span className="font-mono font-bold text-neutral-900">{formatVND(item.price * (item.quantity || item.qty || 1))}</span>
                            </div>
                          ))
                        ) : (
                          <div className="py-2.5 text-xs text-neutral-700 font-medium">
                            {ord.items}
                          </div>
                        )}
                      </div>

                      {/* Footer: Payment & Actions */}
                      <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-neutral-100">
                        <div className="text-xs">
                          <span className="text-neutral-400 text-[10px] font-bold uppercase block">{language === 'vi' ? 'PHƯƠNG THỨC' : 'PAYMENT'}</span>
                          <span className="font-semibold text-neutral-700">
                            {ord.paymentMethod === 'COD' ? 'Thanh toán khi nhận hàng (COD)' : ord.paymentMethod === 'BANK' ? 'Chuyển khoản VietQR' : ord.paymentMethod || 'COD'}
                          </span>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="text-right">
                            <span className="text-[10px] text-neutral-400 font-bold uppercase block">{language === 'vi' ? 'TỔNG THANH TOÁN' : 'TOTAL'}</span>
                            <span className="text-base font-black text-black">{formatVND(ord.total)}</span>
                          </div>
                          <button
                            onClick={() => {
                              showToast(language === 'vi' ? `ĐÃ THÊM LẠI ĐƠN #${ord.id} VÀO GIỎ HÀNG` : `RE-ORDERED #${ord.id}`);
                              navigateTo('cart');
                            }}
                            className="bg-black hover:bg-neutral-800 text-white px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition shadow-sm"
                          >
                            {language === 'vi' ? 'MUA LẠI' : 'REORDER'}
                          </button>
                        </div>
                      </div>

                    </div>
                  ))
                )}
              </div>
            )}

            {/* TAB CONTENT 3: VOUCHERS & COUPONS */}
            {activeTab === 'vouchers' && (
              <div className="space-y-4 animate-fadeIn">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-black uppercase tracking-wider text-black">
                    {language === 'vi' ? 'KHO VOUCHER & MÃ GIẢM GIÁ CỦA BẠN' : 'AVAILABLE VOUCHERS & PROMOS'}
                  </h3>
                  <span className="text-xs text-amber-600 font-bold">3 {language === 'vi' ? 'mã khả dụng' : 'available'}</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {vouchers.map((v) => (
                    <div
                      key={v.code}
                      className="bg-white p-5 rounded-2xl border border-neutral-200/80 shadow-sm hover:border-amber-400 transition-all duration-200 flex flex-col justify-between space-y-4 relative overflow-hidden"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="space-y-1">
                          <span className="text-[9px] font-black uppercase tracking-widest bg-amber-100 text-amber-900 px-2 py-0.5 rounded">
                            {v.tag}
                          </span>
                          <h4 className="text-lg font-black text-neutral-900 tracking-tight">{v.discount}</h4>
                          <p className="text-xs font-bold text-neutral-700">{v.title}</p>
                          <p className="text-[11px] text-neutral-500">{v.minSpend}</p>
                        </div>
                        <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                          <Tag size={18} />
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-3 border-t border-dashed border-neutral-200">
                        <div className="text-[10px] font-mono text-neutral-400">
                          HSD: {v.expiry}
                        </div>
                        <button
                          onClick={() => copyVoucher(v.code)}
                          className={`px-3.5 py-1.5 rounded-lg text-xs font-black uppercase tracking-wider transition-all flex items-center gap-1.5 ${
                            copiedCode === v.code
                              ? 'bg-emerald-600 text-white'
                              : 'bg-neutral-100 hover:bg-black hover:text-white text-neutral-800'
                          }`}
                        >
                          {copiedCode === v.code ? <Check size={13} /> : <Copy size={13} />}
                          <span>{copiedCode === v.code ? (language === 'vi' ? 'ĐÃ CHÉP' : 'COPIED') : v.code}</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB CONTENT 4: WISHLIST PREVIEW */}
            {activeTab === 'wishlist' && (
              <div className="space-y-4 animate-fadeIn">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-black uppercase tracking-wider text-black">
                    {language === 'vi' ? 'DANH SÁCH SẢN PHẨM ĐÃ LƯU' : 'SAVED WISHLIST ITEMS'}
                  </h3>
                  <span className="text-xs text-neutral-500 font-bold">{wishlist.length} {language === 'vi' ? 'sản phẩm' : 'items'}</span>
                </div>

                {wishlistProducts.length > 0 ? (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    {wishlistProducts.map((prod) => (
                      <div
                        key={prod.id}
                        onClick={() => viewProductDetail(prod)}
                        className="bg-white rounded-2xl border border-neutral-200/80 overflow-hidden shadow-sm hover:shadow-md transition cursor-pointer group flex flex-col justify-between"
                      >
                        <div className="aspect-[3/4] bg-neutral-100 relative overflow-hidden">
                          <img
                            src={prod.image}
                            alt={prod.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                          <span className="absolute top-2 right-2 p-1.5 bg-white/90 rounded-full text-red-500 shadow-sm">
                            <Heart size={14} className="fill-red-500" />
                          </span>
                        </div>
                        <div className="p-3.5 space-y-1">
                          <h4 className="text-xs font-bold uppercase text-neutral-900 line-clamp-1 group-hover:text-black">
                            {prod.name}
                          </h4>
                          <div className="text-xs font-black text-neutral-900">{formatVND(prod.price)}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="bg-white p-12 rounded-2xl border border-neutral-200/80 text-center space-y-4">
                    <div className="w-14 h-14 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto">
                      <Heart size={24} />
                    </div>
                    <h4 className="text-sm font-black uppercase tracking-wider text-black">
                      {language === 'vi' ? 'CHƯA CÓ SẢN PHẨM YÊU THÍCH' : 'NO SAVED ITEMS YET'}
                    </h4>
                    <p className="text-xs text-neutral-500 max-w-sm mx-auto">
                      {language === 'vi'
                        ? 'Hãy lưu lại các món đồ thời trang yêu thích để theo dõi khuyến mãi và mua sắm tiện lợi.'
                        : 'Save your favorite fashion pieces to keep track of promotions and shop anytime.'}
                    </p>
                    <button
                      onClick={() => navigateTo('catalog', 'all')}
                      className="bg-black hover:bg-neutral-800 text-white px-6 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition shadow-md"
                    >
                      {language === 'vi' ? 'KHÁM PHÁ BỘ SƯU TẬP' : 'EXPLORE COLLECTION'}
                    </button>
                  </div>
                )}
              </div>
            )}

          </div>

          {/* RIGHT 4 COLUMNS: DIGITAL MEMBERSHIP CARD & SERVICES */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* DIGITAL LUXURY MEMBERSHIP CARD */}
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-neutral-900 via-neutral-950 to-black text-white p-6 shadow-2xl border border-neutral-800 group transition-all duration-300 hover:shadow-amber-500/10">
              
              {/* Metallic background glow */}
              <div className="absolute top-0 right-0 w-44 h-44 bg-gradient-to-bl from-amber-500/20 via-transparent to-transparent rounded-full blur-2xl pointer-events-none" />
              
              <div className="relative z-10 space-y-6">
                
                {/* Card Top: Brand & Chip */}
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <span className="text-[10px] font-black uppercase tracking-[0.25em] text-amber-400">
                      H2T CLUB PASS
                    </span>
                    <h4 className="text-sm font-black tracking-wider text-white">OFFICIAL MEMBER</h4>
                  </div>
                  {/* EMV Chip & NFC Wave Icon */}
                  <div className="flex items-center gap-2">
                    <div className="w-9 h-7 rounded bg-gradient-to-tr from-amber-300 via-amber-100 to-amber-400 border border-amber-300 shadow-sm flex items-center justify-center">
                      <div className="w-5 h-4 border border-amber-800/40 rounded-xs"></div>
                    </div>
                  </div>
                </div>

                {/* Card Number */}
                <div className="py-2">
                  <span className="font-mono text-sm sm:text-base tracking-[0.25em] text-neutral-300 font-bold block">
                    •••• •••• •••• 8892
                  </span>
                </div>

                {/* Card Bottom: Holder Name & QR Simulation */}
                <div className="flex items-end justify-between pt-2 border-t border-neutral-800/80">
                  <div>
                    <span className="text-[9px] font-bold uppercase tracking-wider text-neutral-500 block">CARDHOLDER</span>
                    <span className="text-xs font-black uppercase tracking-wider text-white block">{user.name}</span>
                  </div>

                  {/* QR code simulation button */}
                  <div 
                    onClick={() => showToast(language === 'vi' ? 'MÃ QR THÀNH VIÊN ĐÃ SẴN SÀNG QUÉT TẠI CỬA HÀNG' : 'QR CODE READY FOR STORE SCAN')}
                    className="p-1.5 bg-white text-black rounded-lg shadow-md cursor-pointer hover:scale-105 transition"
                    title={language === 'vi' ? 'Mã QR quét tích điểm tại showroom' : 'Scan for showroom discount'}
                  >
                    <QrCode size={20} />
                  </div>
                </div>

              </div>
            </div>

            {/* VIP Concierge Services Box */}
            <div className="bg-white p-6 rounded-2xl border border-neutral-200/80 shadow-sm space-y-4">
              <h4 className="text-xs font-black uppercase tracking-wider text-neutral-900 flex items-center gap-2">
                <Sparkles size={15} className="text-amber-500" />
                <span>{language === 'vi' ? 'DỊCH VỤ ĐẶC QUYỀN THÀNH VIÊN' : 'EXCLUSIVE MEMBER SERVICES'}</span>
              </h4>

              <div className="space-y-3.5 text-xs">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-neutral-100 text-neutral-800 flex items-center justify-center shrink-0">
                    <Truck size={15} />
                  </div>
                  <div>
                    <span className="font-bold text-neutral-900 block">{language === 'vi' ? 'Giao Hàng Hỏa Tốc' : 'Express Delivery'}</span>
                    <span className="text-neutral-500 text-[11px] leading-relaxed">
                      {language === 'vi' ? 'Nhận hàng trong 2-4h tại nội thành HN & TP.HCM' : 'Same-day delivery in major cities'}
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-neutral-100 text-neutral-800 flex items-center justify-center shrink-0">
                    <CheckCircle2 size={15} />
                  </div>
                  <div>
                    <span className="font-bold text-neutral-900 block">{language === 'vi' ? 'Đổi Hàng Miễn Phí 15 Ngày' : '15-Day Free Returns'}</span>
                    <span className="text-neutral-500 text-[11px] leading-relaxed">
                      {language === 'vi' ? 'Đổi size/mẫu tận nhà không phát sinh phụ phí' : 'Hassle-free at-home exchange service'}
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-neutral-100 text-neutral-800 flex items-center justify-center shrink-0">
                    <Phone size={15} />
                  </div>
                  <div>
                    <span className="font-bold text-neutral-900 block">{language === 'vi' ? 'Hotline Hỗ Trợ 24/7' : '24/7 VIP Concierge'}</span>
                    <span className="text-neutral-500 text-[11px] leading-relaxed">
                      1800 6868 ({language === 'vi' ? 'Miễn cước cuộc gọi' : 'Toll-free'})
                    </span>
                  </div>
                </div>
              </div>
            </div>

          </div>

        </div>

      </div>

    </div>
  );
}

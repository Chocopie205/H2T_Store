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
  ArrowRight
} from 'lucide-react';

export default function UserProfilePage() {
  const {
    user,
    isAdmin,
    cart,
    wishlist,
    updateUserProfile,
    logoutUser,
    navigateTo,
    formatVND,
    language
  } = useShop();

  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'orders'

  // Inline edit state
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(user?.name || '');
  const [editPhone, setEditPhone] = useState(user?.phone || '+84 988 776 655');
  const [editAddress, setEditAddress] = useState(user?.address || '51 Chùa Bộc, Phường Quang Trung, Quận Đống Đa');
  const [editCity, setEditCity] = useState(user?.city || 'Hà Nội, Việt Nam');

  if (!user) {
    return (
      <div className="bg-[#F9F9F9] min-h-screen py-24 px-4 flex items-center justify-center font-sans text-black">
        <div className="bg-white p-10 border border-neutral-200 text-center max-w-md space-y-6 shadow-xl">
          <div className="w-16 h-16 bg-black text-white rounded-full flex items-center justify-center mx-auto">
            <User size={32} />
          </div>
          <h2 className="text-xl font-black uppercase tracking-wider text-black">
            {language === 'vi' ? 'BẠN CHƯA ĐĂNG NHẬP' : 'YOU ARE NOT LOGGED IN'}
          </h2>
          <p className="text-xs text-neutral-500">
            {language === 'vi'
              ? 'Vui lòng đăng nhập để xem thông tin trang cá nhân và quản lý đơn hàng.'
              : 'Please log in to view your profile information and manage orders.'}
          </p>
          <button
            onClick={() => navigateTo('home')}
            className="w-full bg-black text-white py-3.5 text-xs font-black uppercase tracking-widest hover:bg-neutral-800 transition"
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
      alert(language === 'vi' ? 'Vui lòng nhập họ và tên.' : 'Please enter your full name.');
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

  const mockUserOrders = [
    {
      id: 'H2T-8892',
      date: '10/08/2026',
      total: 2450000,
      status: language === 'vi' ? 'Đã giao hàng' : 'Delivered',
      items: language === 'vi' ? 'Áo Blazer Wool Tailored (Size M) x1' : 'Wool Tailored Blazer (Size M) x1'
    },
    {
      id: 'H2T-8820',
      date: '02/08/2026',
      total: 1850000,
      status: language === 'vi' ? 'Đã hoàn thành' : 'Completed',
      items: language === 'vi' ? 'Quần Jeans Wide Leg Indigo (Size 31) x1' : 'Indigo Wide Leg Jeans (Size 31) x1'
    }
  ];

  return (
    <div className="bg-[#F8F8F8] text-black min-h-screen pb-20 font-sans">
      {/* Editorial Profile Header */}
      <div className="bg-black text-white pt-16 pb-24 px-4 md:px-8 border-b border-neutral-800">
        <div className="max-w-[1200px] mx-auto flex flex-col md:flex-row items-center justify-between gap-8">
          
          {/* Left Avatar & Name */}
          <div className="flex flex-col md:flex-row items-center gap-6 text-center md:text-left">
            <div className="relative group">
              <div className="w-24 h-24 bg-white rounded-full p-1 shadow-2xl border-2 border-white">
                <div className="w-full h-full bg-black rounded-full flex items-center justify-center text-4xl font-black text-white uppercase border border-neutral-700">
                  {getInitial(user.name)}
                </div>
              </div>
              <span className="absolute -bottom-2 right-0 bg-white text-black text-[9px] font-black uppercase px-2.5 py-0.5 rounded-full border border-black shadow-md">
                VIP 2026
              </span>
            </div>

            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2">
                <span className="text-[10px] font-extrabold tracking-[0.3em] uppercase bg-white/10 text-white border border-white/20 px-3 py-1">
                  {user.role === 'ADMIN' ? '★ H2T ADMINISTRATOR' : 'MEMBER PLATINUM VIP'}
                </span>
              </div>
              <h1 className="text-2xl md:text-4xl font-black uppercase tracking-tight">
                {user.name}
              </h1>
              <p className="text-xs text-neutral-400 font-mono tracking-widest">{user.email}</p>
            </div>
          </div>

          {/* Right Action buttons */}
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={() => setIsEditing(true)}
              className="bg-white text-black border border-white px-5 py-3 text-xs font-black uppercase tracking-widest hover:bg-neutral-200 transition shadow-md flex items-center gap-2"
            >
              <Edit3 size={16} /> {language === 'vi' ? 'CHỈNH SỬA HỒ SƠ' : 'EDIT PROFILE'}
            </button>
            {isAdmin && (
              <button
                onClick={() => navigateTo('admin')}
                className="bg-neutral-800 text-white px-6 py-3 text-xs font-black uppercase tracking-widest hover:bg-white hover:text-black transition shadow-lg flex items-center gap-2 border border-neutral-600"
              >
                <ShieldCheck size={16} /> {language === 'vi' ? 'VÀO ADMIN DASHBOARD' : 'ADMIN DASHBOARD'}
              </button>
            )}
            <button
              onClick={() => {
                logoutUser();
                navigateTo('home');
              }}
              className="border border-red-500/50 text-red-400 hover:bg-red-600 hover:text-white px-5 py-3 text-xs font-extrabold uppercase tracking-widest transition flex items-center gap-2"
            >
              <LogOut size={16} /> {language === 'vi' ? 'ĐĂNG XUẤT' : 'LOG OUT'}
            </button>
          </div>

        </div>
      </div>

      {/* Main Profile Grid Container */}
      <div className="max-w-[1200px] mx-auto px-4 md:px-8 -mt-10">
        
        {/* Quick Stats Bar */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-10">
          <div className="bg-white p-6 border border-neutral-200 shadow-md flex items-center gap-4 hover:border-black transition">
            <div className="p-3 bg-black text-white shrink-0">
              <ShoppingBag size={24} />
            </div>
            <div>
              <span className="text-[10px] font-extrabold text-neutral-400 uppercase tracking-widest block">{language === 'vi' ? 'GIỎ HÀNG' : 'SHOPPING CART'}</span>
              <span className="text-lg font-black text-black">{cart.length} {language === 'vi' ? 'SẢN PHẨM' : 'ITEMS'}</span>
            </div>
          </div>

          <div className="bg-white p-6 border border-neutral-200 shadow-md flex items-center gap-4 hover:border-black transition">
            <div className="p-3 bg-black text-white shrink-0">
              <Heart size={24} className="text-red-500 fill-red-500" />
            </div>
            <div>
              <span className="text-[10px] font-extrabold text-neutral-400 uppercase tracking-widest block">{language === 'vi' ? 'YÊU THÍCH' : 'WISHLIST'}</span>
              <span className="text-lg font-black text-black">{wishlist.length} {language === 'vi' ? 'SẢN PHẨM' : 'ITEMS'}</span>
            </div>
          </div>

          <div className="bg-white p-6 border border-neutral-200 shadow-md flex items-center gap-4 hover:border-black transition">
            <div className="p-3 bg-black text-white shrink-0">
              <PackageCheck size={24} />
            </div>
            <div>
              <span className="text-[10px] font-extrabold text-neutral-400 uppercase tracking-widest block">{language === 'vi' ? 'ĐƠN HÀNG' : 'TOTAL ORDERS'}</span>
              <span className="text-lg font-black text-black">{language === 'vi' ? '2 ĐƠN HOÀN THÀNH' : '2 COMPLETED'}</span>
            </div>
          </div>

          <div className="bg-white p-6 border border-neutral-200 shadow-md flex items-center gap-4 hover:border-black transition">
            <div className="p-3 bg-black text-white shrink-0">
              <Sparkles size={24} />
            </div>
            <div>
              <span className="text-[10px] font-extrabold text-neutral-400 uppercase tracking-widest block">{language === 'vi' ? 'ĐẶC QUYỀN VIP' : 'VIP PRIVILEGE'}</span>
              <span className="text-lg font-black text-black">{language === 'vi' ? 'GIẢM 10% TẤT CẢ' : '10% OFF ALL'}</span>
            </div>
          </div>
        </div>

        {/* Content Tabs Navigation */}
        <div className="bg-white border border-neutral-200 shadow-lg">
          <div className="flex border-b border-neutral-200 overflow-x-auto">
            <button
              onClick={() => setActiveTab('overview')}
              className={`px-8 py-4 text-xs font-black uppercase tracking-widest transition whitespace-nowrap border-b-2 ${
                activeTab === 'overview'
                  ? 'border-black text-black bg-neutral-50'
                  : 'border-transparent text-neutral-500 hover:text-black'
              }`}
            >
              {language === 'vi' ? 'THÔNG TIN TÀI KHOẢN' : 'ACCOUNT DETAILS'}
            </button>

            <button
              onClick={() => setActiveTab('orders')}
              className={`px-8 py-4 text-xs font-black uppercase tracking-widest transition whitespace-nowrap border-b-2 ${
                activeTab === 'orders'
                  ? 'border-black text-black bg-neutral-50'
                  : 'border-transparent text-neutral-500 hover:text-black'
              }`}
            >
              {language === 'vi' ? 'LỊCH SỬ ĐƠN HÀNG' : 'ORDER HISTORY'}
            </button>

            <button
              onClick={() => navigateTo('wishlist')}
              className="px-8 py-4 text-xs font-black uppercase tracking-widest text-neutral-500 hover:text-black transition whitespace-nowrap border-b-2 border-transparent flex items-center gap-2"
            >
              {language === 'vi' ? `DANH SÁCH YÊU THÍCH (${wishlist.length})` : `MY WISHLIST (${wishlist.length})`} <ChevronRight size={14} />
            </button>
          </div>

          {/* Tab 1: Overview */}
          {activeTab === 'overview' && (
            <div className="p-8 space-y-8">
              
              {/* If Editing Mode is Active */}
              {isEditing ? (
                <form onSubmit={handleSaveProfile} className="bg-neutral-50 p-6 border border-black space-y-6">
                  <div className="flex justify-between items-center border-b border-neutral-200 pb-3">
                    <h3 className="text-sm font-black uppercase tracking-wider text-black flex items-center gap-2">
                      <Edit3 size={18} className="text-black" /> {language === 'vi' ? 'CHỈNH SỬA THÔNG TIN CÁ NHÂN' : 'EDIT PERSONAL INFORMATION'}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setIsEditing(false)}
                      className="text-neutral-400 hover:text-black p-1"
                    >
                      <X size={18} />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-[10px] font-extrabold uppercase tracking-widest text-neutral-500 mb-1">
                        {language === 'vi' ? 'HỌ VÀ TÊN *' : 'FULL NAME *'}
                      </label>
                      <input
                        type="text"
                        required
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="w-full bg-white border border-neutral-300 p-3 text-xs font-bold uppercase focus:outline-none focus:border-black"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-extrabold uppercase tracking-widest text-neutral-500 mb-1">
                        {language === 'vi' ? 'SỐ ĐIỆN THOẠI' : 'PHONE NUMBER'}
                      </label>
                      <input
                        type="text"
                        value={editPhone}
                        onChange={(e) => setEditPhone(e.target.value)}
                        className="w-full bg-white border border-neutral-300 p-3 text-xs font-mono focus:outline-none focus:border-black"
                        placeholder="+84 988 776 655"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-extrabold uppercase tracking-widest text-neutral-500 mb-1">
                        {language === 'vi' ? 'ĐỊA CHỈ CHI TIẾT (SỐ NHÀ, TÊN ĐƯỜNG)' : 'STREET ADDRESS'}
                      </label>
                      <input
                        type="text"
                        value={editAddress}
                        onChange={(e) => setEditAddress(e.target.value)}
                        className="w-full bg-white border border-neutral-300 p-3 text-xs focus:outline-none focus:border-black"
                        placeholder="51 Chùa Bộc, Phường Quang Trung, Quận Đống Đa"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-extrabold uppercase tracking-widest text-neutral-500 mb-1">
                        {language === 'vi' ? 'TỈNH / THÀNH PHỐ' : 'CITY / REGION'}
                      </label>
                      <input
                        type="text"
                        value={editCity}
                        onChange={(e) => setEditCity(e.target.value)}
                        className="w-full bg-white border border-neutral-300 p-3 text-xs focus:outline-none focus:border-black"
                        placeholder="Hà Nội, Việt Nam"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setIsEditing(false)}
                      className="px-6 py-3 border border-neutral-300 text-xs font-bold uppercase tracking-wider hover:bg-neutral-100 transition"
                    >
                      {language === 'vi' ? 'HỦY BỎ' : 'CANCEL'}
                    </button>
                    <button
                      type="submit"
                      className="bg-black text-white px-8 py-3 text-xs font-black uppercase tracking-widest hover:bg-neutral-800 transition shadow-md flex items-center gap-2"
                    >
                      <Check size={16} /> {language === 'vi' ? 'LƯU THAY ĐỔI' : 'SAVE CHANGES'}
                    </button>
                  </div>
                </form>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* Account details box */}
                  <div className="space-y-4">
                    <h3 className="text-sm font-black uppercase tracking-wider text-black border-b border-neutral-200 pb-2 flex justify-between items-center">
                      <span>{language === 'vi' ? 'CHI TIẾT TÀI KHOẢN' : 'ACCOUNT DETAILS'}</span>
                      <button
                        onClick={() => setIsEditing(true)}
                        className="text-[10px] text-black font-black uppercase tracking-widest hover:underline flex items-center gap-1"
                      >
                        <Edit3 size={12} /> {language === 'vi' ? 'CHỈNH SỬA' : 'EDIT'}
                      </button>
                    </h3>
                    <div className="space-y-3 text-xs">
                      <div>
                        <span className="text-neutral-400 uppercase block text-[10px] font-bold">{language === 'vi' ? 'HỌ VÀ TÊN' : 'FULL NAME'}</span>
                        <span className="font-bold text-black text-sm">{user.name}</span>
                      </div>
                      <div>
                        <span className="text-neutral-400 uppercase block text-[10px] font-bold">{language === 'vi' ? 'EMAIL TÀI KHOẢN' : 'EMAIL ADDRESS'}</span>
                        <span className="font-mono text-black">{user.email}</span>
                      </div>
                      <div>
                        <span className="text-neutral-400 uppercase block text-[10px] font-bold">{language === 'vi' ? 'VAI TRÒ HỆ THỐNG' : 'ROLE'}</span>
                        <span className="font-bold text-black">{user.role === 'ADMIN' ? (language === 'vi' ? 'Quản trị viên (Admin)' : 'Administrator') : (language === 'vi' ? 'Khách hàng thành viên' : 'VIP Client')}</span>
                      </div>
                    </div>
                  </div>

                  {/* Shipping Address box */}
                  <div className="space-y-4">
                    <h3 className="text-sm font-black uppercase tracking-wider text-black border-b border-neutral-200 pb-2 flex items-center justify-between">
                      <span>{language === 'vi' ? 'ĐỊA CHỈ GIAO HÀNG MẶC ĐỊNH' : 'DEFAULT SHIPPING ADDRESS'}</span>
                      <button
                        onClick={() => setIsEditing(true)}
                        className="text-[10px] text-black font-black uppercase tracking-widest hover:underline flex items-center gap-1"
                      >
                        <Edit3 size={12} /> {language === 'vi' ? 'CHỈNH SỬA' : 'EDIT'}
                      </button>
                    </h3>
                    <div className="space-y-2 text-xs text-neutral-600 leading-relaxed">
                      <p className="font-bold text-black">{user.name}</p>
                      <p>{user.address || '51 Chùa Bộc, Phường Quang Trung, Quận Đống Đa'}</p>
                      <p>{user.city || 'Hà Nội, Việt Nam'}</p>
                      <p className="font-mono text-black font-bold">{user.phone || '+84 988 776 655'}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* VIP Benefits Banner */}
              <div className="bg-black text-white p-6 border border-neutral-800 flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="space-y-1 text-center md:text-left">
                  <span className="text-[10px] font-extrabold uppercase tracking-[0.25em] text-neutral-400">
                    HIGH-END EDITORIAL MEMBER PRIVILEGE
                  </span>
                  <h4 className="text-sm font-black uppercase">
                    {language === 'vi' ? 'MIỄN PHÍ VẬN CHUYỂN & HỖ TRỢ ĐỔI TẬN NHÀ 15 NGÀY' : 'COMPLIMENTARY SHIPPING & 15-DAY AT-HOME EXCHANGE'}
                  </h4>
                </div>
                <button
                  onClick={() => navigateTo('catalog', 'all')}
                  className="bg-white text-black px-6 py-3 text-xs font-black uppercase tracking-widest hover:bg-neutral-200 transition whitespace-nowrap flex items-center gap-2"
                >
                  {language === 'vi' ? 'MUA SẮM NGAY' : 'SHOP NOW'} <ArrowRight size={14} />
                </button>
              </div>
            </div>
          )}

          {/* Tab 2: Orders */}
          {activeTab === 'orders' && (
            <div className="p-8 space-y-6">
              <h3 className="text-sm font-black uppercase tracking-wider text-black">
                {language === 'vi' ? 'LỊCH SỬ ĐƠN HÀNG CỦA BẠN' : 'YOUR ORDER HISTORY'}
              </h3>
              <div className="space-y-4">
                {mockUserOrders.map((ord) => (
                  <div key={ord.id} className="p-5 border border-neutral-200 bg-neutral-50 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-3">
                        <span className="font-mono font-bold text-xs text-black">#{ord.id}</span>
                        <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded">
                          {ord.status}
                        </span>
                      </div>
                      <p className="text-xs text-neutral-600">{ord.items}</p>
                      <p className="text-[10px] text-neutral-400 font-mono">{language === 'vi' ? `Ngày đặt: ${ord.date}` : `Order date: ${ord.date}`}</p>
                    </div>
                    <div className="text-right">
                      <span className="text-sm font-black text-black block">{formatVND(ord.total)}</span>
                      <span className="text-[10px] text-neutral-500 uppercase font-bold">{language === 'vi' ? 'Thanh toán COD' : 'COD Payment'}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

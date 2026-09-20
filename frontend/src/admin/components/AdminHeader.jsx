import React from 'react';
import { Search, Bell, Sparkles, Plus, ExternalLink, Calendar } from 'lucide-react';
import { useShop } from '../../context/ShopContext';

export default function AdminHeader({ adminTab, navigateTo, setIsAddModalOpen }) {
  const { user } = useShop();

  const getInitial = (name) => {
    if (!name) return 'A';
    return name.trim().charAt(0).toUpperCase();
  };

  const todayStr = new Date().toLocaleDateString('vi-VN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

  return (
    <header className="bg-white/80 backdrop-blur-md border-b border-neutral-200/80 px-6 sm:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-4 font-sans sticky top-0 z-30 shadow-xs">
      
      {/* Left: Tab Title & Date */}
      <div className="flex items-center gap-4 w-full sm:w-auto">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base sm:text-lg font-black uppercase tracking-tight text-neutral-950">
              {adminTab === 'ANALYTICS' && 'BẢNG ĐIỀU KHIỂN DOANH THU'}
              {adminTab === 'PRODUCTS' && 'QUẢN LÝ DANH MỤC SẢN PHẨM'}
              {adminTab === 'ORDERS' && 'QUẢN LÝ ĐƠN HÀNG HỆ THỐNG'}
              {adminTab === 'REVIEWS' && 'KIỂM DUYỆT ĐÁNH GIÁ KHÁCH HÀNG'}
              {adminTab === 'CUSTOMERS' && 'DANH SÁCH KHÁCH HÀNG VIP'}
              {adminTab === 'REPORTS' && 'BÁO CÁO TỔNG QUAN TÀI CHÍNH'}
              {adminTab === 'SETTINGS' && 'CẤU HÌNH THƯƠNG HIỆU'}
            </h2>
            <span className="w-2 h-2 rounded-full bg-amber-500"></span>
          </div>
          <p className="text-[11px] text-neutral-400 font-medium capitalize flex items-center gap-1.5 mt-0.5">
            <Calendar size={12} className="text-amber-600" />
            <span>{todayStr}</span>
          </p>
        </div>
      </div>

      {/* Right User Actions & Controls */}
      <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
        {setIsAddModalOpen && (
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="bg-black hover:bg-neutral-800 text-white px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition shadow-sm flex items-center gap-2 hover:scale-105"
          >
            <Plus size={15} />
            <span className="hidden sm:inline">Thêm Sản Phẩm</span>
          </button>
        )}

        {navigateTo && (
          <button
            onClick={() => navigateTo('home')}
            className="bg-neutral-100 hover:bg-neutral-200 text-neutral-900 border border-neutral-300 px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition flex items-center gap-1.5"
          >
            <ExternalLink size={13} />
            <span className="hidden sm:inline">Xem Web</span>
          </button>
        )}

        {/* Notification Bell */}
        <button className="relative p-2.5 rounded-xl bg-neutral-50 hover:bg-neutral-100 border border-neutral-200 text-neutral-700 hover:text-black transition">
          <Bell size={16} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-amber-500 rounded-full animate-ping"></span>
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-amber-500 rounded-full"></span>
        </button>

        {/* User Avatar Badge */}
        <div className="flex items-center gap-2.5 pl-2 border-l border-neutral-200">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-400 to-amber-200 text-neutral-950 font-black text-xs border border-amber-300 flex items-center justify-center shadow-xs uppercase select-none">
            {getInitial(user?.name || 'Admin')}
          </div>
          <div className="hidden md:block text-left">
            <span className="text-xs font-black text-neutral-950 block uppercase leading-none">
              {user?.name || 'H2T Admin'}
            </span>
            <span className="text-[9px] font-mono text-amber-700 font-bold uppercase">
              SUPER ADMIN
            </span>
          </div>
        </div>
      </div>

    </header>
  );
}

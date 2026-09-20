import React from 'react';
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Users,
  BarChart3,
  Settings,
  LogOut,
  ExternalLink,
  Sparkles,
  ShieldCheck,
  Tag,
  MessageSquare,
  Star
} from 'lucide-react';
import { useShop } from '../../context/ShopContext';

export default function AdminSidebar({ adminTab, setAdminTab, navigateTo, handleLogout }) {
  const { orders = [], products = [], PRODUCTS = [], reviews = [], user } = useShop();
  const allProducts = products || PRODUCTS || [];
  const pendingReviewsCount = (reviews || []).filter((r) => r.status === 'PENDING').length;

  const menuItems = [
    { id: 'ANALYTICS', label: 'Bảng Điều Khiển', labelEn: 'Dashboard', icon: LayoutDashboard },
    { id: 'PRODUCTS', label: 'Quản Lý Sản Phẩm', labelEn: 'Products', icon: Package, badge: allProducts.length },
    { id: 'ORDERS', label: 'Quản Lý Đơn Hàng', labelEn: 'Orders', icon: ShoppingBag, badge: orders.length },
    { id: 'REVIEWS', label: 'Kiểm Duyệt Đánh Giá', labelEn: 'Reviews', icon: Star, badge: pendingReviewsCount > 0 ? `${pendingReviewsCount} Mới` : reviews.length },
    { id: 'CUSTOMERS', label: 'Khách Hàng VIP', labelEn: 'Customers', icon: Users, badge: 'VIP' },
    { id: 'REPORTS', label: 'Báo Cáo Doanh Thu', labelEn: 'Reports', icon: BarChart3 },
    { id: 'SETTINGS', label: 'Cấu Hình Hệ Thống', labelEn: 'Settings', icon: Settings }
  ];

  return (
    <aside className="w-72 bg-neutral-950 text-white flex flex-col justify-between shrink-0 sticky top-4 h-[calc(100vh-2rem)] self-start rounded-3xl m-3 lg:m-4 p-6 border border-neutral-800 shadow-2xl relative overflow-hidden z-20">
      {/* Subtle glowing ambient lighting */}
      <div className="absolute top-0 right-0 w-48 h-48 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 left-0 w-48 h-48 bg-neutral-800/40 rounded-full blur-3xl pointer-events-none" />

      <div className="space-y-8 relative z-10">
        {/* Brand Header */}
        <div className="flex items-center gap-3 border-b border-neutral-800/80 pb-6">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-amber-500 via-amber-400 to-amber-200 text-neutral-950 flex items-center justify-center font-black shadow-lg">
            <Sparkles size={22} />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-base font-black tracking-tight text-white uppercase">
                H2T ATELIER
              </span>
              <span className="w-2 h-2 rounded-full bg-amber-400"></span>
            </div>
            <span className="text-[9px] font-mono font-bold tracking-[0.25em] text-amber-400 block uppercase">
              ADMINISTRATOR
            </span>
          </div>
        </div>

        {/* Menu Navigation */}
        <nav className="space-y-1.5">
          <span className="text-[10px] font-black uppercase tracking-[0.25em] text-neutral-500 block px-3 mb-2">
            MAIN MENU
          </span>

          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = adminTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setAdminTab(item.id)}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl text-xs font-black uppercase tracking-wider transition-all duration-200 ${
                  isActive
                    ? 'bg-gradient-to-r from-amber-400 via-amber-300 to-amber-500 text-neutral-950 font-black shadow-lg shadow-amber-500/20 scale-[1.02]'
                    : 'text-neutral-400 hover:text-white hover:bg-neutral-900/80'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <Icon size={17} className={isActive ? 'text-neutral-950' : 'text-neutral-400'} />
                  <span>{item.label}</span>
                </div>

                {item.badge !== undefined && (
                  <span
                    className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${
                      isActive
                        ? 'bg-neutral-950 text-amber-400'
                        : 'bg-neutral-800 text-neutral-300'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer Controls & Admin Profile */}
      <div className="pt-6 border-t border-neutral-800/80 space-y-3 relative z-10">
        {/* User Card */}
        <div className="bg-neutral-900/90 p-3.5 rounded-2xl border border-neutral-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-neutral-800 border border-neutral-700 text-white font-black text-xs flex items-center justify-center">
              A
            </div>
            <div>
              <span className="text-xs font-black text-white block uppercase">
                {user?.name || 'Administrator'}
              </span>
              <span className="text-[10px] text-emerald-400 font-bold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span> Online
              </span>
            </div>
          </div>
        </div>

        <button
          onClick={() => navigateTo('home')}
          className="w-full flex items-center justify-between px-4 py-2.5 rounded-xl text-xs font-bold text-neutral-400 hover:text-white hover:bg-neutral-900 transition uppercase tracking-wider"
        >
          <span className="flex items-center gap-2">
            <ExternalLink size={14} />
            <span>Xem Cửa Hàng</span>
          </span>
          <span className="text-[10px] text-amber-400 font-mono">Storefront ↗</span>
        </button>

        <button
          onClick={handleLogout}
          className="w-full flex items-center space-x-3 px-4 py-2.5 rounded-xl text-xs font-bold text-red-400 hover:text-red-300 hover:bg-red-950/40 transition uppercase tracking-wider"
        >
          <LogOut size={15} />
          <span>Đăng Xuất Admin</span>
        </button>
      </div>
    </aside>
  );
}

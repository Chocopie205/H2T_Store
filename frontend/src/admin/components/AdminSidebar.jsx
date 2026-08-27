import React from 'react';
import {
  LayoutDashboard,
  Package,
  FolderTree,
  ShoppingBag,
  Users,
  BarChart3,
  Settings,
  LogOut,
  ExternalLink
} from 'lucide-react';

export default function AdminSidebar({ adminTab, setAdminTab, navigateTo, handleLogout }) {
  const menuItems = [
    { id: 'ANALYTICS', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'PRODUCTS', label: 'Products', icon: Package },
    { id: 'CATEGORIES', label: 'Categories', icon: FolderTree },
    { id: 'ORDERS', label: 'Orders', icon: ShoppingBag },
    { id: 'CUSTOMERS', label: 'Customers', icon: Users },
    { id: 'REPORTS', label: 'Reports', icon: BarChart3 },
    { id: 'SETTINGS', label: 'Settings', icon: Settings }
  ];

  return (
    <aside className="w-64 bg-white text-h2t-dark flex flex-col justify-between shrink-0 min-h-screen border-r border-gray-200 p-6">
      <div className="space-y-8">
        {/* Brand Header */}
        <div className="space-y-1">
          <h1 className="text-2xl font-black tracking-tight text-black leading-none">
            H2T<br />FASHION
          </h1>
          <span className="text-[9px] font-bold tracking-[0.2em] uppercase text-gray-400 block pt-1">
            ADMIN PANEL
          </span>
        </div>

        {/* Menu Navigation */}
        <nav className="space-y-1.5">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = adminTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setAdminTab(item.id)}
                className={`w-full flex items-center space-x-3 px-4 py-3 text-xs font-bold uppercase tracking-wider rounded-md transition-all ${
                  isActive
                    ? 'bg-black text-white shadow-md'
                    : 'text-gray-600 hover:text-black hover:bg-gray-100'
                }`}
              >
                <Icon size={16} className={isActive ? 'text-white' : 'text-gray-500'} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer Controls */}
      <div className="pt-6 border-t border-gray-100 space-y-2">
        <button
          onClick={() => navigateTo('home')}
          className="w-full flex items-center justify-between px-3 py-2 text-xs font-bold text-gray-500 hover:text-black transition uppercase tracking-wider"
        >
          <span>Storefront</span>
          <ExternalLink size={14} />
        </button>

        <button
          onClick={handleLogout}
          className="w-full flex items-center space-x-3 px-3 py-2 text-xs font-bold text-gray-600 hover:text-red-600 transition uppercase tracking-wider"
        >
          <LogOut size={16} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}

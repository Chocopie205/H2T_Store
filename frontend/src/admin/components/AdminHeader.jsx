import React from 'react';
import { Search, Bell } from 'lucide-react';
import { useShop } from '../../context/ShopContext';

export default function AdminHeader() {
  const { user } = useShop();

  const getInitial = (name) => {
    if (!name) return 'A';
    return name.trim().charAt(0).toUpperCase();
  };

  return (
    <div className="bg-white border-b border-gray-200 px-8 py-4 flex items-center justify-between font-sans">
      {/* Search Input Pill */}
      <div className="relative w-72">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          placeholder="Search..."
          className="w-full bg-[#F3F3F3] rounded-md pl-9 pr-4 py-2 text-xs font-medium text-gray-700 focus:outline-none focus:ring-1 focus:ring-black placeholder-gray-400"
        />
      </div>

      {/* Right User Actions */}
      <div className="flex items-center space-x-5">
        <button className="text-gray-500 hover:text-black transition">
          <Search size={18} />
        </button>

        <button className="relative text-gray-500 hover:text-black transition">
          <Bell size={18} />
          <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full"></span>
        </button>

        {/* User Avatar Initial */}
        <div className="w-8 h-8 rounded-full bg-black text-white font-black text-xs border border-black flex items-center justify-center shadow-sm uppercase cursor-pointer" title={user?.name || 'Admin'}>
          {getInitial(user?.name || 'Admin')}
        </div>
      </div>
    </div>
  );
}

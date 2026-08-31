import React from 'react';
import { Users, Mail, Phone, Sparkles, Award, ShoppingBag } from 'lucide-react';

export default function CustomersTab({ customers, formatVND }) {
  const getTierBadge = (tier) => {
    switch (tier) {
      case 'PLATINUM':
        return (
          <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-100 text-amber-950 border border-amber-300 flex items-center gap-1">
            <Award size={12} className="text-amber-600" /> PLATINUM VIP
          </span>
        );
      case 'GOLD':
        return (
          <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-yellow-50 text-yellow-800 border border-yellow-300 flex items-center gap-1">
            <Award size={12} className="text-yellow-600" /> GOLD MEMBER
          </span>
        );
      case 'SILVER':
      default:
        return (
          <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-neutral-100 text-neutral-700 border border-neutral-300 flex items-center gap-1">
            <Award size={12} className="text-neutral-500" /> SILVER MEMBER
          </span>
        );
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-neutral-950 via-neutral-900 to-neutral-950 text-white p-7 rounded-3xl border border-neutral-800 shadow-xl flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="space-y-1">
          <span className="text-[10px] font-black uppercase tracking-[0.25em] text-amber-400 flex items-center gap-1.5">
            <Sparkles size={12} /> H2T ATELIER VIP CLUB
          </span>
          <h3 className="text-lg font-black uppercase tracking-tight text-white">
            QUẢN LÝ THÀNH VIÊN & KHÁCH HÀNG THÂN THIẾT
          </h3>
          <p className="text-xs text-neutral-400">
            Theo dõi phân khúc chi tiêu, tích lũy điểm thưởng và các đặc quyền phục vụ VIP may đo riêng.
          </p>
        </div>
        <span className="text-xs font-mono font-bold text-amber-300 bg-neutral-900 border border-neutral-700 px-4 py-2 rounded-2xl">
          {customers.length} KHÁCH HÀNG VIP
        </span>
      </div>

      {/* Customers Table */}
      <div className="bg-white rounded-3xl border border-neutral-200/80 shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-neutral-50 text-neutral-700 text-[11px] font-black uppercase tracking-wider border-b border-neutral-200">
                <th className="p-4 pl-6">MÃ KH & HỌ TÊN</th>
                <th className="p-4">EMAIL LIÊN HỆ</th>
                <th className="p-4">HẠNG THÀNH VIÊN</th>
                <th className="p-4">TỔNG ĐƠN ĐÃ ĐẶT</th>
                <th className="p-4 pr-6 text-right">TỔNG CHI TIÊU TÍCH LŨY</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 text-xs font-medium">
              {customers.map((cust) => (
                <tr key={cust.id} className="hover:bg-neutral-50/80 transition">
                  <td className="p-4 pl-6 flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-2xl bg-neutral-100 text-neutral-900 font-black text-xs flex items-center justify-center border border-neutral-200 shrink-0">
                      {cust.name.charAt(0)}
                    </div>
                    <div>
                      <span className="font-black uppercase text-neutral-950 block text-xs">
                        {cust.name}
                      </span>
                      <span className="text-[10px] text-neutral-400 font-mono">
                        {cust.id}
                      </span>
                    </div>
                  </td>

                  <td className="p-4 font-mono text-neutral-600">
                    {cust.email}
                  </td>

                  <td className="p-4">
                    {getTierBadge(cust.tier)}
                  </td>

                  <td className="p-4 font-mono font-bold text-neutral-800">
                    {cust.ordersCount} đơn hàng
                  </td>

                  <td className="p-4 pr-6 text-right font-mono font-black text-amber-900 text-xs">
                    {formatVND(cust.spent)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}

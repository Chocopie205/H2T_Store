import React from 'react';

export default function CustomersTab({ customers, formatVND }) {
  return (
    <div className="bg-white border border-h2t-border p-6 space-y-6">
      <div className="flex justify-between items-center border-b border-h2t-border pb-4">
        <h3 className="text-sm font-black uppercase tracking-wider">
          DANH SÁCH THÀNH VIÊN KHÁCH HÀNG
        </h3>
        <span className="text-xs font-bold text-h2t-gold uppercase">
          {customers.length} THÀNH VIÊN VIP
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#111111] text-white text-[11px] font-extrabold uppercase tracking-wider">
              <th className="p-4 border-b border-gray-800">MÃ KH</th>
              <th className="p-4 border-b border-gray-800">HỌ VÀ TÊN</th>
              <th className="p-4 border-b border-gray-800">EMAIL</th>
              <th className="p-4 border-b border-gray-800">CẤP THÀNH VIÊN</th>
              <th className="p-4 border-b border-gray-800">SỐ ĐƠN HÀNG</th>
              <th className="p-4 border-b border-gray-800 text-right">TỔNG CHI TIÊU</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-h2t-border text-xs font-semibold">
            {customers.map((c) => (
              <tr key={c.id} className="hover:bg-h2t-offwhite transition">
                <td className="p-4 font-mono font-bold text-h2t-dark">
                  {c.id}
                </td>

                <td className="p-4 font-bold uppercase text-h2t-dark">
                  {c.name}
                </td>

                <td className="p-4 text-h2t-gray">
                  {c.email}
                </td>

                <td className="p-4">
                  <span className="bg-[#111111] text-h2t-gold text-[9px] font-black tracking-widest px-2.5 py-1 uppercase">
                    ★ {c.tier} MEMBER
                  </span>
                </td>

                <td className="p-4 font-bold text-h2t-dark">
                  {c.ordersCount} đơn
                </td>

                <td className="p-4 text-right font-black text-h2t-dark">
                  {formatVND(c.spent)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

import React, { useState } from 'react';
import { Search, ShoppingBag, CheckCircle2, Clock, Truck, ChevronDown } from 'lucide-react';

export default function OrdersTab({ orders, handleUpdateOrderStatus, formatVND }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const filteredOrders = (orders || []).filter((o) => {
    const term = searchTerm.toLowerCase();
    const matchSearch =
      o.id.toLowerCase().includes(term) ||
      (o.customer && o.customer.toLowerCase().includes(term)) ||
      (o.phone && o.phone.includes(term)) ||
      (o.email && o.email.toLowerCase().includes(term));

    const matchStatus =
      statusFilter === 'ALL' || o.status === statusFilter;

    return matchSearch && matchStatus;
  });

  return (
    <div className="space-y-6 animate-fadeIn font-sans w-full">
      
      {/* 1. TOP CONTROLS & STATUS TABS */}
      <div className="bg-white p-5 sm:p-6 rounded-3xl border border-neutral-200/80 shadow-md flex flex-col md:flex-row justify-between items-center gap-4">
        
        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400" />
          <input
            type="text"
            placeholder="TÌM MÃ ĐƠN, TÊN KHÁCH, SĐT..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-neutral-50 border border-neutral-200 rounded-2xl pl-11 pr-4 py-2.5 text-xs font-bold uppercase focus:border-black focus:bg-white focus:outline-none transition"
          />
        </div>

        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1 bg-neutral-100 p-1 rounded-2xl w-full md:w-auto overflow-x-auto">
          {[
            { id: 'ALL', label: 'TẤT CẢ' },
            { id: 'PROCESSING', label: 'ĐANG XỬ LÝ' },
            { id: 'SHIPPED', label: 'VẬN CHUYỂN' },
            { id: 'DELIVERED', label: 'ĐÃ GIAO' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3.5 py-2 rounded-xl text-[11px] font-black uppercase tracking-wider transition whitespace-nowrap ${
                statusFilter === tab.id
                  ? 'bg-neutral-950 text-white shadow-xs'
                  : 'text-neutral-500 hover:text-black hover:bg-neutral-200/60'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

      </div>

      {/* 2. ORDERS TABLE (100% Fit, Zero Horizontal Scrollbar) */}
      <div className="bg-white rounded-3xl border border-neutral-200/80 shadow-md overflow-hidden w-full">
        <div className="p-5 sm:p-6 border-b border-neutral-100 flex justify-between items-center bg-gradient-to-r from-neutral-50 to-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-neutral-950 text-amber-400 flex items-center justify-center shadow-xs shrink-0">
              <ShoppingBag size={18} />
            </div>
            <div>
              <span className="text-[10px] font-black uppercase tracking-[0.25em] text-neutral-400 block">
                ORDER MANAGEMENT
              </span>
              <h3 className="text-sm font-black uppercase tracking-wider text-neutral-950">
                DANH SÁCH ĐƠN HÀNG HỆ THỐNG
              </h3>
            </div>
          </div>
          <span className="text-xs font-mono font-bold text-amber-900 bg-amber-50 px-3.5 py-1.5 rounded-full border border-amber-200 shadow-2xs">
            {filteredOrders.length} ĐƠN
          </span>
        </div>

        <div className="w-full">
          <table className="w-full text-left border-collapse table-auto">
            <thead>
              <tr className="bg-neutral-950 text-white text-[11px] font-black uppercase tracking-wider">
                <th className="py-3.5 px-4 pl-6">MÃ & NGÀY ĐẶT</th>
                <th className="py-3.5 px-4">KHÁCH HÀNG</th>
                <th className="py-3.5 px-4">SẢN PHẨM</th>
                <th className="py-3.5 px-4">TỔNG TIỀN</th>
                <th className="py-3.5 px-4 pr-6 text-right">TRẠNG THÁI & CẬP NHẬT</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 text-xs font-medium">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan="5" className="p-12 text-center text-neutral-400 font-bold uppercase">
                    Không tìm thấy đơn hàng nào phù hợp với bộ lọc.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => {
                  const status = order.status || 'PROCESSING';
                  const isDelivered = status === 'DELIVERED';
                  const isShipped = status === 'SHIPPED';

                  return (
                    <tr key={order.id} className="hover:bg-neutral-50/90 transition group">
                      
                      {/* Order ID & Date */}
                      <td className="py-4 px-4 pl-6">
                        <span className="font-mono font-black text-neutral-950 text-xs block">
                          #{order.id}
                        </span>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <span className="text-[10px] text-neutral-400 font-mono">
                            {order.date}
                          </span>
                          <span className="text-[9px] font-bold text-neutral-600 bg-neutral-100 px-1.5 py-0.5 rounded">
                            {order.paymentMethod === 'COD' ? 'COD' : order.paymentMethod === 'BANK' ? 'VietQR' : 'Thẻ'}
                          </span>
                        </div>
                      </td>

                      {/* Customer Info */}
                      <td className="py-4 px-4">
                        <span className="font-black text-neutral-950 uppercase block text-xs truncate max-w-[150px]">
                          {order.customer}
                        </span>
                        <span className="text-[11px] text-neutral-500 font-mono block">
                          {order.phone}
                        </span>
                        <span className="text-[10px] text-neutral-400 truncate block max-w-[160px]" title={order.address}>
                          {order.address}
                        </span>
                      </td>

                      {/* Items */}
                      <td className="py-4 px-4 text-neutral-700 text-xs max-w-[220px]">
                        <p className="line-clamp-2 leading-snug">
                          {order.items}
                        </p>
                      </td>

                      {/* Total Amount */}
                      <td className="py-4 px-4 font-mono font-black text-neutral-950 text-xs whitespace-nowrap">
                        {formatVND(order.total)}
                      </td>

                      {/* Interactive Status Selector Dropdown */}
                      <td className="py-4 px-4 pr-6 text-right">
                        <div className="inline-block relative">
                          <select
                            value={status}
                            onChange={(e) => handleUpdateOrderStatus(order.id, e.target.value)}
                            className={`pl-3 pr-8 py-2 rounded-xl text-[11px] font-black uppercase tracking-wider outline-none cursor-pointer appearance-none border transition shadow-2xs ${
                              isDelivered
                                ? 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100'
                                : isShipped
                                ? 'bg-amber-50 text-amber-900 border-amber-300 hover:bg-amber-100'
                                : 'bg-blue-50 text-blue-800 border-blue-300 hover:bg-blue-100'
                            }`}
                          >
                            <option value="PROCESSING">⏳ ĐANG XỬ LÝ</option>
                            <option value="SHIPPED">🚚 ĐANG VẬN CHUYỂN</option>
                            <option value="DELIVERED">✓ ĐÃ GIAO HÀNG</option>
                          </select>
                          <ChevronDown
                            size={13}
                            className={`absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none ${
                              isDelivered ? 'text-emerald-700' : isShipped ? 'text-amber-800' : 'text-blue-700'
                            }`}
                          />
                        </div>
                      </td>

                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}

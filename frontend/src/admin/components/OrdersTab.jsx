import React from 'react';

export default function OrdersTab({ orders, handleUpdateOrderStatus, formatVND }) {
  return (
    <div className="bg-white border border-h2t-border p-6 space-y-6">
      <div className="flex justify-between items-center border-b border-h2t-border pb-4">
        <h3 className="text-sm font-black uppercase tracking-wider">
          DANH SÁCH ĐƠN HÀNG MỚI NHẤT
        </h3>
        <span className="text-xs font-bold text-h2t-gold uppercase">
          {orders.length} ĐƠN HÀNG HỆ THỐNG
        </span>
      </div>

      <div className="overflow-x-auto">
        <table id="tableOrders" className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#111111] text-white text-[11px] font-extrabold uppercase tracking-wider">
              <th className="p-4 border-b border-gray-800">MÃ ĐƠN HÀNG</th>
              <th className="p-4 border-b border-gray-800">KHÁCH HÀNG</th>
              <th className="p-4 border-b border-gray-800">SẢN PHẨM</th>
              <th className="p-4 border-b border-gray-800">NGÀY ĐẶT</th>
              <th className="p-4 border-b border-gray-800">TỔNG TIỀN</th>
              <th className="p-4 border-b border-gray-800">TRẠNG THÁI</th>
              <th className="p-4 border-b border-gray-800 text-right">ĐỔI TRẠNG THÁI</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-h2t-border text-xs font-semibold">
            {orders.map((order) => (
              <tr key={order.id} id={`order_row_${order.id}`} className="hover:bg-h2t-offwhite transition">
                <td className="p-4 font-black text-h2t-dark">
                  #{order.id}
                </td>

                <td className="p-4">
                  <span className="font-bold uppercase text-h2t-dark block">{order.customer}</span>
                  <span className="text-[10px] text-h2t-gray">{order.email}</span>
                </td>

                <td className="p-4 text-h2t-gray max-w-xs truncate">
                  {order.items}
                </td>

                <td className="p-4 font-mono text-h2t-gray">
                  {order.date}
                </td>

                <td className="p-4 font-black text-h2t-dark">
                  {formatVND(order.total)}
                </td>

                <td className="p-4">
                  {order.status === 'DELIVERED' && (
                    <span id={`order_status_badge_${order.id}`} className="bg-emerald-100 text-emerald-800 text-[10px] font-black px-2.5 py-1 uppercase tracking-widest border border-emerald-300">
                      ĐÃ GIAO HÀNG
                    </span>
                  )}
                  {order.status === 'SHIPPED' && (
                    <span id={`order_status_badge_${order.id}`} className="bg-amber-100 text-amber-900 text-[10px] font-black px-2.5 py-1 uppercase tracking-widest border border-amber-300">
                      ĐANG VẬN CHUYỂN
                    </span>
                  )}
                  {order.status === 'PROCESSING' && (
                    <span id={`order_status_badge_${order.id}`} className="bg-gray-100 text-gray-800 text-[10px] font-black px-2.5 py-1 uppercase tracking-widest border border-gray-300">
                      ĐANG XỬ LÝ
                    </span>
                  )}
                </td>

                <td className="p-4 text-right">
                  <select
                    id={`order_status_select_${order.id}`}
                    value={order.status}
                    onChange={(e) => handleUpdateOrderStatus(order.id, e.target.value)}
                    className="bg-white border border-h2t-border text-[11px] font-bold uppercase px-2 py-1 focus:outline-none focus:border-h2t-gold cursor-pointer"
                  >
                    <option value="PROCESSING">ĐANG XỬ LÝ</option>
                    <option value="SHIPPED">ĐANG VẬN CHUYỂN</option>
                    <option value="DELIVERED">ĐÃ GIAO HÀNG</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

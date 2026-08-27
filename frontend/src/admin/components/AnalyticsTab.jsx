import React from 'react';

export default function AnalyticsTab() {
  const recentOrders = [
    { id: '#ORD-092', customer: 'Nguyen Van A', date: 'Oct 24, 2023', total: '1,250,000đ', status: 'Completed' },
    { id: '#ORD-091', customer: 'Tran Thi B', date: 'Oct 24, 2023', total: '2,450,000đ', status: 'Processing' },
    { id: '#ORD-090', customer: 'Le Hoang C', date: 'Oct 23, 2023', total: '1,850,000đ', status: 'Completed' }
  ];

  const lowStockProducts = [
    { product: 'Minimalist Wool Coat (M)', stock: '2 left' },
    { product: 'Silk Satin Shirt (L)', stock: '4 left' },
    { product: 'Wide Leg Jeans (31)', stock: '1 left' }
  ];

  return (
    <div className="space-y-6">
      
      {/* Middle Row: Revenue Overview & Orders Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Card 1: Revenue Overview */}
        <div className="bg-white p-6 border border-gray-200 space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-xs font-black uppercase tracking-widest text-h2t-dark">
              REVENUE OVERVIEW
            </h3>
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
              Last 30 Days
            </span>
          </div>

          {/* Grayscale Bar Chart Simulation matching Stitch Wireframe */}
          <div className="h-48 flex items-end justify-between gap-3 pt-4 px-2 border-b border-gray-100 pb-2">
            {[
              { height: '30%', bg: 'bg-gray-300' },
              { height: '55%', bg: 'bg-gray-400' },
              { height: '40%', bg: 'bg-gray-400' },
              { height: '65%', bg: 'bg-gray-500' },
              { height: '50%', bg: 'bg-gray-500' },
              { height: '85%', bg: 'bg-gray-700' },
              { height: '75%', bg: 'bg-black' }
            ].map((bar, idx) => (
              <div key={idx} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                <div className={`w-full ${bar.bg} ${bar.height} rounded-xs transition-all hover:opacity-80`} />
              </div>
            ))}
          </div>
        </div>

        {/* Card 2: Orders Overview */}
        <div className="bg-white p-6 border border-gray-200 space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-xs font-black uppercase tracking-widest text-h2t-dark">
              ORDERS OVERVIEW
            </h3>
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
              Last 30 Days
            </span>
          </div>

          {/* SVG Line Chart matching Stitch Wireframe */}
          <div className="h-48 flex items-center justify-center pt-2">
            <svg className="w-full h-full text-black overflow-visible" viewBox="0 0 300 120">
              {/* Grid Lines */}
              <line x1="0" y1="30" x2="300" y2="30" stroke="#f3f4f6" strokeWidth="1" />
              <line x1="0" y1="70" x2="300" y2="70" stroke="#f3f4f6" strokeWidth="1" />
              <line x1="0" y1="110" x2="300" y2="110" stroke="#f3f4f6" strokeWidth="1" />

              {/* Line */}
              <polyline
                fill="none"
                stroke="black"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                points="10,95 60,70 110,85 160,60 210,40 260,35 290,15"
              />

              {/* Points */}
              <circle cx="10" cy="95" r="3" fill="black" />
              <circle cx="60" cy="70" r="3" fill="black" />
              <circle cx="110" cy="85" r="3" fill="black" />
              <circle cx="160" cy="60" r="3" fill="black" />
              <circle cx="210" cy="40" r="3" fill="black" />
              <circle cx="260" cy="35" r="3" fill="black" />
              <circle cx="290" cy="15" r="3" fill="black" />
            </svg>
          </div>
        </div>

      </div>

      {/* Bottom Row: Recent Orders & Low Stock */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Table Card (2 Cols wide): Recent Orders */}
        <div className="lg:col-span-2 bg-white p-6 border border-gray-200 space-y-4">
          <div className="flex justify-between items-center border-b border-gray-100 pb-3">
            <h3 className="text-xs font-black uppercase tracking-widest text-h2t-dark">
              RECENT ORDERS
            </h3>
            <button className="text-[10px] font-bold text-gray-500 uppercase tracking-widest hover:text-black">
              View All
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="text-[10px] font-extrabold uppercase text-gray-400 border-b border-gray-100">
                  <th className="pb-3 pr-2">ORDER ID</th>
                  <th className="pb-3 pr-2">CUSTOMER</th>
                  <th className="pb-3 pr-2">DATE</th>
                  <th className="pb-3 pr-2">TOTAL</th>
                  <th className="pb-3">STATUS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-xs">
                {recentOrders.map((ord) => (
                  <tr key={ord.id} className="hover:bg-gray-50/50">
                    <td className="py-3 font-mono font-bold text-gray-800">{ord.id}</td>
                    <td className="py-3 font-medium text-gray-800">{ord.customer}</td>
                    <td className="py-3 text-gray-500 font-mono text-[11px]">{ord.date}</td>
                    <td className="py-3 font-bold text-gray-900">{ord.total}</td>
                    <td className="py-3">
                      <span className="inline-block px-2.5 py-0.5 border border-gray-300 text-[10px] font-bold text-gray-800 uppercase tracking-wider rounded-xs">
                        {ord.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Table Card (1 Col wide): Low Stock */}
        <div className="bg-white p-6 border border-gray-200 space-y-4">
          <div className="border-b border-gray-100 pb-3">
            <h3 className="text-xs font-black uppercase tracking-widest text-h2t-dark">
              LOW STOCK
            </h3>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="text-[10px] font-extrabold uppercase text-gray-400 border-b border-gray-100">
                  <th className="pb-3 pr-2">PRODUCT</th>
                  <th className="pb-3 text-right">STOCK</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-xs">
                {lowStockProducts.map((item, idx) => (
                  <tr key={idx} className="hover:bg-gray-50/50">
                    <td className="py-3 font-medium text-gray-800 pr-2">{item.product}</td>
                    <td className="py-3 text-right font-bold text-red-500">{item.stock}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>

    </div>
  );
}

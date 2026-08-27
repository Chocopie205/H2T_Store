import React from 'react';
import { Search, Plus, Trash2 } from 'lucide-react';

export default function ProductsTab({
  productList,
  searchTerm,
  setSearchTerm,
  setIsAddModalOpen,
  handleDeleteProduct,
  formatVND
}) {
  const filteredProducts = productList.filter((p) =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white p-6 border border-h2t-border">
        <div className="relative w-full sm:w-80">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-h2t-gold" />
          <input
            type="text"
            placeholder="TÌM SẢN PHẨM TRONG HỆ THỐNG..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full border-b border-h2t-border pl-10 pr-3 py-2 text-xs font-bold uppercase focus:border-h2t-gold focus:outline-none"
          />
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="bg-[#111111] text-white py-3.5 px-6 text-xs font-extrabold uppercase tracking-[0.2em] hover:bg-h2t-gold hover:text-h2t-dark transition-all duration-300 flex items-center gap-2"
        >
          <Plus size={16} /> THÊM SẢN PHẨM MỚI
        </button>
      </div>

      {/* Products Table */}
      <div className="bg-white border border-h2t-border overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#111111] text-white text-[11px] font-extrabold uppercase tracking-wider">
              <th className="p-4 border-b border-gray-800">SẢN PHẨM</th>
              <th className="p-4 border-b border-gray-800">DANH MỤC</th>
              <th className="p-4 border-b border-gray-800">GIÁ BÁN</th>
              <th className="p-4 border-b border-gray-800">BADGE TAG</th>
              <th className="p-4 border-b border-gray-800">ĐÁNH GIÁ</th>
              <th className="p-4 border-b border-gray-800 text-right">THAO TÁC</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-h2t-border text-xs font-semibold">
            {filteredProducts.map((product) => (
              <tr key={product.id} className="hover:bg-h2t-offwhite transition">
                <td className="p-4 flex items-center space-x-3">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-12 h-14 object-cover border border-h2t-border shrink-0 bg-[#F5F5F3]"
                  />
                  <div>
                    <span className="font-bold uppercase text-h2t-dark block">{product.name}</span>
                    <span className="text-[10px] text-h2t-gray font-mono">SKU: {product.id}</span>
                  </div>
                </td>

                <td className="p-4 uppercase text-h2t-gray font-bold">
                  {product.category}
                </td>

                <td className="p-4 font-black text-h2t-dark">
                  {formatVND(product.price)}
                </td>

                <td className="p-4">
                  {product.tag ? (
                    <span className="bg-[#111111] text-h2t-gold text-[9px] font-extrabold tracking-widest px-2.5 py-1 uppercase">
                      {product.tag}
                    </span>
                  ) : (
                    <span className="text-gray-400 text-[10px] uppercase font-mono">STANDARD</span>
                  )}
                </td>

                <td className="p-4">
                  ★ {product.rating} ({product.reviewsCount})
                </td>

                <td className="p-4 text-right space-x-2">
                  <button
                    onClick={() => handleDeleteProduct(product.id)}
                    className="p-2 border border-red-200 text-red-600 hover:bg-red-600 hover:text-white transition"
                    title="Xóa sản phẩm"
                  >
                    <Trash2 size={14} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

import React, { useState } from 'react';
import { Search, Plus, Trash2, RotateCcw, Sparkles, Filter, ExternalLink } from 'lucide-react';
import { useShop } from '../../context/ShopContext';

export default function ProductsTab({
  productList,
  searchTerm,
  setSearchTerm,
  setIsAddModalOpen,
  handleDeleteProduct,
  resetProducts,
  formatVND,
}) {
  const { navigateTo, viewProductDetail } = useShop();
  const [selectedCat, setSelectedCat] = useState('ALL');

  const categories = [
    { id: 'ALL', label: 'Tất Cả' },
    { id: 'shirts', label: 'Sơ Mi & Blazer' },
    { id: 't-shirts', label: 'Áo Thun & Polo' },
    { id: 'pants', label: 'Quần Âu & Kaki' },
    { id: 'jeans', label: 'Quần Jeans' },
    { id: 'men', label: 'Đồ Nam' },
    { id: 'women', label: 'Đồ Nữ' }
  ];

  const filteredProducts = productList.filter((p) => {
    const matchSearch =
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (p.id && p.id.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchCat = selectedCat === 'ALL' || p.category === selectedCat;
    return matchSearch && matchCat;
  });

  return (
    <div className="space-y-6 animate-fadeIn">
      
      {/* 1. TOP CONTROLS & ACTIONS BAR */}
      <div className="bg-white p-6 rounded-3xl border border-neutral-200/80 shadow-md flex flex-col md:flex-row justify-between items-center gap-4">
        
        {/* Search Input */}
        <div className="relative w-full md:w-96">
          <Search
            size={17}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400"
          />
          <input
            type="text"
            placeholder="TÌM SẢN PHẨM THEO TÊN, SKU HOẶC DANH MỤC..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-neutral-50 border border-neutral-200 rounded-2xl pl-11 pr-4 py-3 text-xs font-bold uppercase focus:border-black focus:bg-white focus:outline-none transition"
          />
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-3 w-full md:w-auto justify-end">
          {resetProducts && (
            <button
              onClick={() => {
                if (window.confirm("Bạn có muốn khôi phục lại toàn bộ danh sách sản phẩm gốc ban đầu?")) {
                  resetProducts();
                }
              }}
              className="bg-neutral-100 hover:bg-neutral-200 text-neutral-700 border border-neutral-300 py-3 px-4 rounded-2xl text-xs font-bold uppercase tracking-wider transition flex items-center gap-1.5"
              title="Khôi phục danh sách sản phẩm mặc định"
            >
              <RotateCcw size={14} />
              <span className="hidden sm:inline">Khôi Phục Gốc</span>
            </button>
          )}

          <button
            onClick={() => setIsAddModalOpen(true)}
            className="bg-black hover:bg-neutral-800 text-white py-3.5 px-6 rounded-2xl text-xs font-black uppercase tracking-wider transition shadow-md flex items-center gap-2 hover:scale-105"
          >
            <Plus size={16} />
            <span>THÊM SẢN PHẨM MỚI</span>
          </button>
        </div>

      </div>

      {/* 2. CATEGORY PILLS FILTER */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCat(cat.id)}
            className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition whitespace-nowrap border ${
              selectedCat === cat.id
                ? 'bg-black text-white border-black shadow-sm scale-105'
                : 'bg-white text-neutral-600 border-neutral-200 hover:border-black'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* 3. LUXURY PRODUCTS TABLE */}
      <div className="bg-white rounded-3xl border border-neutral-200/80 shadow-md overflow-hidden">
        <div className="p-6 border-b border-neutral-100 flex justify-between items-center">
          <div>
            <span className="text-[10px] font-black uppercase tracking-[0.25em] text-neutral-400 block">
              PRODUCT INVENTORY
            </span>
            <h3 className="text-sm font-black uppercase tracking-wider text-neutral-950">
              DANH SÁCH SẢN PHẨM SẴN CÓ
            </h3>
          </div>
          <span className="text-xs font-mono font-bold text-amber-800 bg-amber-50 px-3 py-1 rounded-full border border-amber-200">
            {filteredProducts.length} SẢN PHẨM
          </span>
        </div>

        <div className="w-full">
          <table className="w-full text-left border-collapse table-auto">
            <thead>
              <tr className="bg-neutral-950 text-white text-[11px] font-black uppercase tracking-wider">
                <th className="py-3.5 px-4 pl-6">SẢN PHẨM</th>
                <th className="py-3.5 px-4">DANH MỤC</th>
                <th className="py-3.5 px-4">GIÁ BÁN</th>
                <th className="py-3.5 px-4">NHÃN BADGE</th>
                <th className="py-3.5 px-4">ĐÁNH GIÁ</th>
                <th className="py-3.5 px-4 pr-6 text-right">THAO TÁC</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 text-xs font-medium">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan="6" className="p-12 text-center text-neutral-400 font-bold uppercase">
                    Không tìm thấy sản phẩm nào phù hợp với từ khóa.
                  </td>
                </tr>
              ) : (
                filteredProducts.map((product) => (
                  <tr key={product.id} className="hover:bg-neutral-50/80 transition">
                    <td className="p-4 pl-6 flex items-center space-x-3.5">
                      <img
                        src={product.image}
                        alt={product.name}
                        className="w-12 h-16 object-cover rounded-xl border border-neutral-200 shrink-0 bg-neutral-100 shadow-2xs hover:scale-110 transition duration-300"
                      />
                      <div>
                        <span className="font-black uppercase text-neutral-950 block text-xs">
                          {product.name}
                        </span>
                        <span className="text-[10px] text-neutral-400 font-mono">
                          SKU: {product.id}
                        </span>
                      </div>
                    </td>

                    <td className="p-4">
                      <span className="px-2.5 py-1 rounded-lg bg-neutral-100 border border-neutral-200 text-[11px] font-bold uppercase text-neutral-800">
                        {product.category}
                      </span>
                    </td>

                    <td className="p-4 font-mono font-black text-neutral-950 text-xs">
                      {formatVND(product.price)}
                    </td>

                    <td className="p-4">
                      {product.tag ? (
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-100 text-amber-950 border border-amber-300">
                          {product.tag}
                        </span>
                      ) : (
                        <span className="text-neutral-400 text-[11px]">—</span>
                      )}
                    </td>

                    <td className="p-4">
                      <span className="text-[11px] font-bold text-amber-600 flex items-center gap-1">
                        ★ {product.rating || 5.0} <span className="text-neutral-400 font-normal">({product.reviewsCount || 24})</span>
                      </span>
                    </td>

                    <td className="p-4 pr-6 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => viewProductDetail(product.id)}
                          className="p-2 rounded-xl text-neutral-500 hover:text-black hover:bg-neutral-200 transition"
                          title="Xem trang chi tiết sản phẩm"
                        >
                          <ExternalLink size={15} />
                        </button>
                        <button
                          onClick={() => handleDeleteProduct(product.id)}
                          className="p-2 rounded-xl text-red-500 hover:text-red-700 hover:bg-red-50 transition"
                          title="Xóa sản phẩm"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}

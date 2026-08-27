import React, { useState } from 'react';
import { useShop } from '../context/ShopContext';
import { Search, X, ArrowRight } from 'lucide-react';

export default function SearchModal() {
  const { isSearchOpen, setIsSearchOpen, PRODUCTS, viewProductDetail, formatVND } = useShop();
  const [searchTerm, setSearchTerm] = useState('');

  if (!isSearchOpen) return null;

  const filtered = searchTerm.trim()
    ? PRODUCTS.filter(
        (p) =>
          p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          p.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
          p.description.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : [];

  const popularSearches = ['Cotton Supima', 'Blazer Wool', 'Raw Denim', 'Silk Shirt', 'Cashmere Sweater', 'Tote Leather'];

  return (
    <div className="fixed inset-0 z-50 bg-white/98 backdrop-blur-md flex flex-col p-6 md:p-12 overflow-y-auto">
      {/* Top Header */}
      <div className="max-w-[1280px] mx-auto w-full flex justify-between items-center mb-8">
        <span className="text-xs font-bold uppercase tracking-editorial text-h2t-gray">
          TÌM KIẾM SẢN PHẨM H2T FASHION
        </span>
        <button
          id="btnCloseSearch"
          onClick={() => setIsSearchOpen(false)}
          className="p-2 text-h2t-dark hover:opacity-70 border border-h2t-border"
        >
          <X size={24} />
        </button>
      </div>

      {/* Main Search Input */}
      <div className="max-w-[1280px] mx-auto w-full mb-12">
        <div className="relative border-b-2 border-h2t-dark flex items-center">
          <button id="btnSearch" type="button" className="p-0 border-0 bg-transparent">
            <Search size={28} className="text-h2t-dark mr-4 shrink-0" />
          </button>
          <input
            id="txtKeyword"
            name="keyword"
            type="text"
            placeholder="NHẬP TỪ KHÓA TÌM KIẾM (ÁO THUN, SƠ MI, JEANS...)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            autoFocus
            className="w-full bg-transparent text-lg md:text-2xl font-bold uppercase text-h2t-dark placeholder-gray-400 py-4 focus:outline-none tracking-wider"
          />
          {searchTerm && (
            <button
              id="btnClearSearch"
              onClick={() => setSearchTerm('')}
              className="text-h2t-gray hover:text-h2t-dark p-2"
            >
              <X size={20} />
            </button>
          )}
        </div>

        {/* Popular searches suggestions */}
        {!searchTerm && (
          <div className="mt-6" id="popularSearchesContainer">
            <span className="text-xs font-bold text-h2t-gray uppercase tracking-editorial block mb-3">
              TỪ KHÓA TÌM KIẾM PHỔ BIẾN
            </span>
            <div className="flex flex-wrap gap-2">
              {popularSearches.map((tag, idx) => (
                <button
                  key={idx}
                  id={`popular_search_${idx}`}
                  onClick={() => setSearchTerm(tag)}
                  className="border border-h2t-border hover:border-h2t-dark px-3 py-1.5 text-xs uppercase font-medium tracking-wider text-h2t-dark hover:bg-h2t-dark hover:text-white transition"
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Search Results Grid */}
      {searchTerm && (
        <div className="max-w-[1280px] mx-auto w-full">
          <div className="mb-6 flex justify-between items-center border-b border-h2t-border pb-3">
            <h3 className="text-xs font-bold uppercase tracking-editorial text-h2t-dark" id="searchResultsCount">
              KẾT QUẢ TÌM KIẾM ({filtered.length})
            </h3>
          </div>

          {filtered.length === 0 ? (
            <div className="text-center py-16 text-h2t-gray" id="noSearchResults">
              <p className="text-sm font-semibold uppercase tracking-wider">
                Không tìm thấy sản phẩm nào phù hợp với từ khóa "{searchTerm}"
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6" id="searchResultsGrid">
              {filtered.map((item) => (
                <div
                  key={item.id}
                  onClick={() => {
                    setIsSearchOpen(false);
                    viewProductDetail(item);
                  }}
                  className="group cursor-pointer border border-h2t-border hover:border-h2t-dark p-3 transition"
                >
                  <div className="aspect-[3/4] bg-h2t-secondary overflow-hidden mb-3">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                    />
                  </div>
                  <span className="text-[10px] text-h2t-gray uppercase block mb-1">
                    {item.category}
                  </span>
                  <h4 className="text-xs font-bold uppercase text-h2t-dark line-clamp-1 group-hover:underline">
                    {item.name}
                  </h4>
                  <span className="text-xs font-extrabold text-h2t-dark block mt-1">
                    {formatVND(item.price)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

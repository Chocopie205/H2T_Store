import React from 'react';
import { useShop } from '../context/ShopContext';
import { Heart, Eye, ShoppingBag } from 'lucide-react';

export default function ProductCard({ product }) {
  const {
    viewProductDetail,
    setQuickViewProduct,
    addToCart,
    toggleWishlist,
    isInWishlist,
    formatVND,
    language
  } = useShop();

  const isFavorite = isInWishlist(product.id);

  // Tính phần trăm giảm giá nếu có giá gốc
  const discountPercent = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : null;

  return (
    <div className="group bg-white border border-neutral-200 hover:border-black transition-all duration-300 flex flex-col justify-between relative font-sans text-black shadow-2xs hover:shadow-lg">
      {/* Product Image Container */}
      <div className="relative aspect-[4/5] overflow-hidden bg-[#FAFAFA]">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover object-center group-hover:scale-[1.04] transition-transform duration-500 ease-out cursor-pointer"
          onClick={() => viewProductDetail(product)}
          loading="lazy"
        />

        {/* Top Left Discount Badge (-31%, -38%) */}
        {discountPercent ? (
          <div className="absolute top-2.5 left-2.5 z-10">
            <span className="bg-[#E53935] text-white text-[11px] font-black px-2 py-0.5 rounded-full shadow-sm">
              -{discountPercent}%
            </span>
          </div>
        ) : product.tag ? (
          <div className="absolute top-2.5 left-2.5 z-10">
            <span className="bg-black text-white text-[9px] font-black tracking-widest uppercase px-2 py-0.5 rounded-[2px] shadow-sm">
              {product.tag}
            </span>
          </div>
        ) : null}

        {/* Top Right Wishlist Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist(product.id);
          }}
          className={`absolute top-2.5 right-2.5 w-7 h-7 rounded-full flex items-center justify-center backdrop-blur-md border shadow-xs transition-all duration-300 z-10 hover:scale-110 ${
            isFavorite
              ? 'bg-white border-red-300 text-red-600 shadow-red-100'
              : 'bg-white/80 border-white/40 text-black hover:bg-black hover:text-white hover:border-black'
          }`}
          title={isFavorite ? 'Bỏ yêu thích' : 'Thêm vào yêu thích'}
        >
          <Heart
            size={13}
            className={`transition-colors duration-300 ${
              isFavorite ? 'text-red-600 fill-red-600' : 'fill-none'
            }`}
          />
        </button>

        {/* Quick View & Add to Bag Overlay on Hover */}
        <div className="absolute inset-x-0 bottom-0 p-2.5 bg-gradient-to-t from-black/80 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300 flex gap-2">
          <button
            onClick={() => setQuickViewProduct(product)}
            className="flex-1 bg-white text-black text-[10px] font-extrabold tracking-wider uppercase py-2 hover:bg-black hover:text-white transition-all duration-300 flex items-center justify-center gap-1 border border-white"
          >
            <Eye size={13} /> {language === 'vi' ? 'XEM NHANH' : 'QUICK VIEW'}
          </button>
          <button
            onClick={() => addToCart(product)}
            className="bg-black text-white px-3 py-2 hover:bg-neutral-800 transition-all duration-300 flex items-center justify-center border border-black shadow-md"
            title={language === 'vi' ? 'Thêm vào giỏ' : 'Add to Bag'}
          >
            <ShoppingBag size={13} />
          </button>
        </div>
      </div>

      {/* Product Info */}
      <div className="p-3.5 flex flex-col justify-between flex-1 space-y-2">
        {/* Colors & Sizes count line: +X Màu sắc   +Y Kích thước */}
        <div className="flex items-center justify-between text-[11px] text-neutral-500 font-medium">
          <span>+{product.colors?.length || 3} {language === 'vi' ? 'Màu sắc' : 'Colors'}</span>
          <span>+{product.sizes?.length || 4} {language === 'vi' ? 'Kích thước' : 'Sizes'}</span>
        </div>

        {/* Product Name */}
        <h3
          onClick={() => viewProductDetail(product)}
          className="text-xs sm:text-[13px] font-medium text-black line-clamp-1 cursor-pointer hover:underline"
          title={product.name}
        >
          {language === 'en' ? (product.nameEn || product.name) : product.name}
        </h3>

        {/* Price Row */}
        <div className="flex items-baseline space-x-2 pt-0.5">
          <span className="text-xs sm:text-sm font-bold text-[#E53935] tracking-tight">
            {formatVND(product.price)}
          </span>
          {product.originalPrice && (
            <span className="text-[11px] text-neutral-400 line-through">
              {formatVND(product.originalPrice)}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

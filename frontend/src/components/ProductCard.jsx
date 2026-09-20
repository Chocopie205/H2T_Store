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

        {/* Chỉ hiện mác khi sản phẩm ĐƯỢC GIẢM GIÁ */}
        {discountPercent ? (
          <>
            {/* Top-Left Ribbon: Mác SALE đỏ rực rỡ nổi bật gập mép 3D */}
            <div className="absolute top-2.5 -left-1 z-10 select-none pointer-events-none filter drop-shadow-md">
              <div className="relative inline-flex items-center text-white text-xs font-black px-2.5 py-1 rounded-r-[4px] shadow-md tracking-wider leading-none bg-gradient-to-r from-[#d0011b] via-[#e01a24] to-[#f53d2d]">
                <span className="drop-shadow-[0_1px_1px_rgba(0,0,0,0.5)]">
                  SALE
                </span>
                {/* 3D Folded ribbon corner */}
                <span className="absolute -bottom-[4px] left-0 w-0 h-0 border-t-[4px] border-t-[#6b020d] border-l-[4px] border-l-transparent" />
              </div>
            </div>

            {/* Top-Right Yellow Discount Badge: Icon đồng hồ + -X% */}
            <div className="absolute top-0 right-0 z-10 select-none pointer-events-none filter drop-shadow-sm">
              <div className="bg-gradient-to-b from-[#ffd839] via-[#ffe14c] to-[#ffcd20] px-2 pt-1 pb-1.5 rounded-bl-[6px] flex items-center gap-1 shadow-md border-b-2 border-l border-[#e6ad0e]">
                {/* Red Alarm Clock Icon */}
                <span className="text-[#d0011b] flex items-center justify-center">
                  <svg
                    className="w-4 h-4 fill-[#d0011b] filter drop-shadow-[0_1px_1px_rgba(255,255,255,0.4)]"
                    viewBox="0 0 24 24"
                  >
                    <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10 10-4.5 10-10S17.5 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm.5-13H11v6l5.2 3.2.8-1.3-4.5-2.7V7z" />
                    <path d="M4.5 3.5L2 6l1.4 1.4L6 4.9 4.5 3.5zm15 0L18 4.9l2.6 2.5L22 6l-2.5-2.5z" />
                  </svg>
                </span>
                <span className="text-[#d0011b] text-xs sm:text-[13px] font-black tracking-tight leading-none drop-shadow-[0_1px_1px_rgba(255,255,255,0.6)]">
                  -{discountPercent}%
                </span>
              </div>
            </div>
          </>
        ) : null}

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

        {/* Product Name & Wishlist Heart Button */}
        <div className="flex items-start justify-between gap-2">
          <h3
            onClick={() => viewProductDetail(product)}
            className="text-xs sm:text-[13px] font-medium text-black line-clamp-1 cursor-pointer hover:underline flex-1"
            title={product.name}
          >
            {language === 'en' ? (product.nameEn || product.name) : product.name}
          </h3>
          <button
            onClick={(e) => {
              e.stopPropagation();
              toggleWishlist(product.id);
            }}
            className="p-1 -mr-1 -mt-1 text-neutral-400 hover:text-red-500 transition-colors shrink-0"
            title={isFavorite ? "Bỏ yêu thích" : "Thêm vào yêu thích"}
          >
            <Heart
              size={17}
              className={`transition-all duration-300 ${
                isFavorite
                  ? "text-red-500 fill-red-500 scale-110"
                  : "fill-none text-neutral-400 hover:text-red-500 hover:scale-115"
              }`}
            />
          </button>
        </div>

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

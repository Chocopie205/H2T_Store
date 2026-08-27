import React, { useState } from 'react';
import { useShop } from '../context/ShopContext';
import { X, Heart, ShoppingBag, ArrowRight, Check } from 'lucide-react';

export default function ProductQuickView() {
  const {
    quickViewProduct,
    setQuickViewProduct,
    addToCart,
    toggleWishlist,
    isInWishlist,
    viewProductDetail,
    formatVND,
    language
  } = useShop();

  const [selectedColor, setSelectedColor] = useState(null);
  const [selectedSize, setSelectedSize] = useState(null);
  const [quantity, setQuantity] = useState(1);

  if (!quickViewProduct) return null;

  const product = quickViewProduct;
  const activeColor = selectedColor || product.colors[0]?.name;
  const activeSize = selectedSize || product.sizes[0];
  const isFavorite = isInWishlist(product.id);

  const handleAddToCart = () => {
    addToCart(product, activeColor, activeSize, quantity);
    setQuickViewProduct(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 font-sans text-black">
      {/* Fade Overlay Backdrop */}
      <div
        className="fixed inset-0 bg-black/70 backdrop-blur-sm transition-opacity animate-fadeIn"
        onClick={() => setQuickViewProduct(null)}
      />

      {/* Slide/Fade Modal Box */}
      <div className="relative bg-white w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-2xl z-10 grid grid-cols-1 md:grid-cols-2 border border-neutral-200 animate-fadeIn">
        {/* Close Button */}
        <button
          onClick={() => setQuickViewProduct(null)}
          className="absolute top-4 right-4 p-2 text-black hover:text-neutral-600 z-20 bg-white/90 backdrop-blur-sm border border-neutral-200 transition"
        >
          <X size={20} />
        </button>

        {/* Left: Product Image */}
        <div className="bg-[#FAFAFA] aspect-[4/5] relative overflow-hidden">
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover object-center"
          />
        </div>

        {/* Right: Product Details */}
        <div className="p-6 md:p-8 flex flex-col justify-between">
          <div>
            {/* Tag & Category */}
            <div className="flex items-center space-x-2 mb-2">
              <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-neutral-400">
                {product.category}
              </span>
              {product.tag && (
                <span className="bg-black text-white text-[9px] font-bold tracking-[0.2em] uppercase px-2 py-0.5">
                  {product.tag}
                </span>
              )}
            </div>

            {/* Title */}
            <h2 className="text-xl md:text-2xl font-black uppercase tracking-wider text-black mb-3">
              {product.name}
            </h2>

            {/* Pricing */}
            <div className="flex items-baseline space-x-3 mb-6">
              <span className="text-lg font-extrabold text-black">
                {formatVND(product.price)}
              </span>
              {product.originalPrice && (
                <span className="text-xs text-neutral-400 line-through">
                  {formatVND(product.originalPrice)}
                </span>
              )}
            </div>

            {/* Description */}
            <p className="text-xs text-neutral-600 leading-relaxed mb-6">
              {product.description}
            </p>

            {/* Color Selector */}
            <div className="mb-6">
              <span className="block text-xs font-bold uppercase tracking-[0.2em] mb-2 text-black">
                {language === 'vi' ? 'MÀU SẮC:' : 'COLOR:'} <span className="font-normal text-neutral-500">{activeColor}</span>
              </span>
              <div className="flex space-x-3">
                {product.colors.map((color, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedColor(color.name)}
                    className={`w-8 h-8 flex items-center justify-center border transition ${
                      activeColor === color.name
                        ? 'border-black ring-2 ring-black ring-offset-2'
                        : 'border-neutral-200 hover:border-black'
                    }`}
                    style={{ backgroundColor: color.hex }}
                    title={color.name}
                  >
                    {activeColor === color.name && (
                      <Check size={14} className={color.hex === '#FFFFFF' ? 'text-black' : 'text-white'} />
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Size Selector */}
            <div className="mb-6">
              <span className="block text-xs font-bold uppercase tracking-[0.2em] mb-2 text-black">
                {language === 'vi' ? 'KÍCH THƯỚC:' : 'SIZE:'} <span className="font-normal text-neutral-500">{activeSize}</span>
              </span>
              <div className="grid grid-cols-5 gap-2">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`py-2 text-xs font-bold uppercase border transition ${
                      activeSize === size
                        ? 'bg-black text-white border-black'
                        : 'bg-white text-black border-neutral-200 hover:border-black'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity */}
            <div className="mb-6">
              <span className="block text-xs font-bold uppercase tracking-[0.2em] mb-2 text-black">
                {language === 'vi' ? 'SỐ LƯỢNG' : 'QUANTITY'}
              </span>
              <div className="flex border border-neutral-200 w-32">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="px-3 py-1 text-black hover:bg-neutral-100 font-bold"
                >
                  -
                </button>
                <span className="flex-1 text-center py-1 text-xs font-bold flex items-center justify-center">
                  {quantity}
                </span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="px-3 py-1 text-black hover:bg-neutral-100 font-bold"
                >
                  +
                </button>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-4 border-t border-neutral-200 space-y-3">
            <div className="flex gap-3">
              <button
                onClick={handleAddToCart}
                className="flex-1 bg-black text-white py-3.5 px-6 text-xs font-extrabold tracking-[0.2em] uppercase hover:bg-neutral-800 transition-all duration-300 flex items-center justify-center gap-2"
              >
                <ShoppingBag size={16} /> {language === 'vi' ? 'THÊM VÀO GIỎ HÀNG' : 'ADD TO BAG'}
              </button>

              <button
                onClick={() => toggleWishlist(product.id)}
                className={`p-3.5 border border-neutral-200 bg-white transition flex items-center justify-center ${
                  isFavorite ? 'border-red-500 text-red-600' : 'text-black hover:border-black'
                }`}
                title="Yêu thích"
              >
                <Heart size={20} className={isFavorite ? 'text-red-600 fill-red-600' : 'text-black fill-none'} />
              </button>
            </div>

            <button
              onClick={() => {
                setQuickViewProduct(null);
                viewProductDetail(product);
              }}
              className="w-full text-center text-xs font-bold tracking-[0.2em] uppercase text-black hover:underline transition flex items-center justify-center gap-1 py-1"
            >
              {language === 'vi' ? 'XEM CHI TIẾT SẢN PHẨM' : 'VIEW FULL DETAILS'} <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

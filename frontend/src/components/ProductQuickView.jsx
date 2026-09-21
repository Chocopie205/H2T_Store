import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { cartService } from '../services/cartService.js';
import { showToast } from '../utils/toast.js';

export default function ProductQuickView() {
  const [product, setProduct] = useState(null);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedColor, setSelectedColor] = useState({ name: 'Tiêu chuẩn', hex: '#1A1A1A' });
  const [selectedSize, setSelectedSize] = useState('M');

  useEffect(() => {
    const handleOpen = (prod) => {
      if (!prod) return;
      setProduct(prod);

      const colors =
        prod.colors && prod.colors.length > 0
          ? prod.colors.map((c) =>
              typeof c === 'string'
                ? { name: c, hex: c }
                : { name: c.name || 'Mặc định', hex: c.hex || '#1A1A1A' }
            )
          : [{ name: 'Tiêu chuẩn', hex: '#1A1A1A' }];
      setSelectedColor(colors[0]);

      const sizes = prod.sizes && prod.sizes.length > 0 ? prod.sizes : ['S', 'M', 'L', 'XL'];
      setSelectedSize(sizes[0]);

      setIsOpen(true);
      document.body.style.overflow = 'hidden';
    };

    window.openProductQuickView = handleOpen;
    window.productQuickView = {
      open: handleOpen,
      close: () => {
        setIsOpen(false);
        document.body.style.overflow = '';
      },
    };

    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        handleClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      delete window.openProductQuickView;
      delete window.productQuickView;
    };
  }, [isOpen]);

  const handleClose = () => {
    setIsOpen(false);
    document.body.style.overflow = '';
  };

  const handleAddToCart = async () => {
    if (!product) return;
    try {
      const images =
        product.images && product.images.length > 0
          ? product.images
          : [
              product.coverImage ||
                product.image ||
                product.thumbnail ||
                'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?q=80&w=800&auto=format&fit=crop',
            ];

      await cartService.addItem({
        id: product.id,
        name: product.name,
        price: product.price,
        image: images[0],
        color: selectedColor.name || selectedColor.hex || '#1A1A1A',
        size: selectedSize,
        quantity: 1,
      });

      showToast(
        `Đã thêm ${product.name} (Màu: ${selectedColor.name} / Size: ${selectedSize}) vào giỏ hàng!`,
        'success'
      );
      handleClose();

      if (typeof window !== 'undefined' && window.cartDrawer) {
        window.cartDrawer.open();
      }
    } catch (err) {
      showToast(err.message || 'Vui lòng đăng nhập để thêm sản phẩm vào giỏ hàng', 'info');
    }
  };

  if (!isOpen || !product) return null;

  const formatVND = (num) => new Intl.NumberFormat('vi-VN').format(num) + '₫';
  const images =
    product.images && product.images.length > 0
      ? product.images
      : [
          product.coverImage ||
            product.image ||
            product.thumbnail ||
            'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?q=80&w=800&auto=format&fit=crop',
        ];

  const colorsList =
    product.colors && product.colors.length > 0
      ? product.colors.map((c) =>
          typeof c === 'string'
            ? { name: c, hex: c }
            : { name: c.name || 'Mặc định', hex: c.hex || '#1A1A1A' }
        )
      : [{ name: 'Tiêu chuẩn', hex: '#1A1A1A' }];

  const sizesList =
    product.sizes && product.sizes.length > 0 ? product.sizes : ['S', 'M', 'L', 'XL'];

  return (
    <div
      id="h2t-quick-view-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-xs transition-opacity duration-300"
      onClick={(e) => {
        if (e.target.id === 'h2t-quick-view-modal') handleClose();
      }}
    >
      <div
        id="quick-view-dialog"
        className="bg-white w-full max-w-3xl rounded-3xl overflow-hidden shadow-2xl border border-stone-200 flex flex-col md:flex-row transform transition-all duration-300 max-h-[90vh]"
      >
        {/* Left: Product Image */}
        <div className="md:w-1/2 bg-stone-100 relative min-h-[300px] md:min-h-[440px] flex items-center justify-center">
          <img
            id="qv-main-image"
            src={images[0]}
            alt={product.name}
            className="w-full h-full object-cover max-h-[440px]"
          />
          <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-xs px-2.5 py-1 rounded-full text-[10px] font-mono font-semibold uppercase text-ink">
            {product.subCategory || 'LifeWear'}
          </div>
        </div>

        {/* Right: Details & Variant Selection */}
        <div className="md:w-1/2 p-6 sm:p-8 flex flex-col justify-between overflow-y-auto">
          <div>
            {/* Header with Close Button */}
            <div className="flex items-start justify-between gap-4 mb-2">
              <h3 className="font-sans text-lg sm:text-xl font-bold text-ink leading-snug">
                {product.name}
              </h3>
              <button
                type="button"
                id="close-quick-view-btn"
                onClick={handleClose}
                className="w-8 h-8 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-500 hover:text-ink flex items-center justify-center text-sm font-bold cursor-pointer transition shrink-0"
              >
                ✕
              </button>
            </div>

            {/* Price & Stock */}
            <div className="flex items-baseline gap-3 mb-4">
              <span className="text-xl sm:text-2xl font-bold text-ink">
                {formatVND(product.price)}
              </span>
              {product.originalPrice && (
                <span className="text-xs text-stone line-through font-mono">
                  {formatVND(product.originalPrice)}
                </span>
              )}
              <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                Còn hàng
              </span>
            </div>

            {/* Description */}
            <p className="text-xs text-stone-600 font-light leading-relaxed mb-6">
              {product.description
                ? product.description.length > 140
                  ? product.description.substring(0, 140) + '...'
                  : product.description
                : 'Chất liệu sợi tự nhiên thân thiện với làn da, mang lại cảm giác thoáng mát tối đa.'}
            </p>

            {/* Color Options */}
            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-ink">Màu sắc:</span>
                <span id="qv-selected-color-name" className="text-xs text-stone font-mono">
                  {selectedColor.name}
                </span>
              </div>
              <div className="flex items-center gap-2">
                {colorsList.map((col, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedColor(col)}
                    className={`qv-color-btn w-6 h-6 rounded-full border-2 transition cursor-pointer ${
                      selectedColor.name === col.name
                        ? 'border-ink scale-110'
                        : 'border-transparent hover:scale-105'
                    }`}
                    style={{ backgroundColor: col.hex }}
                    data-name={col.name}
                    title={col.name}
                  />
                ))}
              </div>
            </div>

            {/* Size Options */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-ink">Kích thước:</span>
                <span id="qv-selected-size-name" className="text-xs text-stone font-mono">
                  Size {selectedSize}
                </span>
              </div>
              <div className="flex items-center gap-2">
                {sizesList.map((sz, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedSize(sz)}
                    className={`qv-size-btn px-3 py-1.5 rounded-xl border text-xs font-medium transition cursor-pointer ${
                      selectedSize === sz
                        ? 'border-ink bg-ink text-white'
                        : 'border-stone-200 bg-white text-stone-700 hover:border-stone-400'
                    }`}
                    data-size={sz}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Add to Cart & Full Details Button */}
          <div className="space-y-2 pt-4 border-t border-stone-100">
            <button
              type="button"
              id="qv-add-cart-btn"
              onClick={handleAddToCart}
              className="w-full py-3.5 rounded-full bg-ink hover:bg-neutral-800 text-white text-xs font-semibold uppercase tracking-wider transition cursor-pointer shadow-sm active:scale-98 flex items-center justify-center gap-2"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25c-.67 0-1.19-.578-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007z"
                />
              </svg>
              <span>Thêm Vào Giỏ Hàng</span>
            </button>
            <Link
              to={`/product-detail?id=${product.id}`}
              onClick={handleClose}
              className="block text-center text-xs text-stone-500 hover:text-ink font-medium py-1 transition"
            >
              Xem toàn bộ thông số chi tiết &amp; đánh giá &rarr;
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

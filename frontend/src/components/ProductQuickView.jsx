import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { cartService } from '../services/cartService.js';
import { showToast } from '../utils/toast.js';
import { CATEGORIES } from '../constants/categories.js';

const COLOR_NAMES = {
  '#FFFFFF': 'Trắng',
  '#1A1A1A': 'Đen',
  '#222222': 'Đen Than',
  '#2C2C2C': 'Đen Khói',
  '#2D3748': 'Xanh Than',
  '#1F2937': 'Xanh Midnight',
  '#8FA89B': 'Xanh Sage',
  '#A8D5BA': 'Xanh Bạc Hà',
  '#5A4638': 'Nâu Đất',
  '#5C4033': 'Nâu Gỗ',
  '#8B5A2B': 'Nâu Caramel',
  '#9E8A78': 'Be Sand',
  '#BFA588': 'Be Sữa',
  '#D3C5B4': 'Trắng Kem',
  '#D6D6D6': 'Xám Bạc',
  '#767676': 'Xám Xi Măng',
  '#F3C4C8': 'Hồng Pastel',
  '#EFEFEA': 'Trắng Ngà',
  '#EDEBE8': 'Trắng Linen',
  '#DCD6CD': 'Be Mộc',
  '#F7F7F5': 'Trắng Sữa',
  '#2E2E2E': 'Đen Tuyển',
  '#C2B280': 'Vàng Cát',
  '#2E4A3E': 'Xanh Rêu',
  '#242C3D': 'Xanh Navy',
  '#3D3D3D': 'Xám Đậm',
  '#B8A696': 'Nâu Nhạt',
  '#C4B7A6': 'Be Vintage',
  '#808080': 'Xám Tiêu Chuẩn',
};

function getColorName(val) {
  if (!val) return 'Tiêu chuẩn';
  const upper = String(val).toUpperCase().trim();
  if (COLOR_NAMES[upper]) return COLOR_NAMES[upper];
  return val;
}

// Xây dựng bảng tra cứu danh mục thân thiện bằng tiếng Việt
const SUBCAT_MAP = {};
CATEGORIES.forEach((cat) => {
  cat.groups?.forEach((grp) => {
    grp.items?.forEach((it) => {
      if (it.slug) {
        SUBCAT_MAP[it.slug.toLowerCase()] = it.name;
      }
    });
  });
});

function getSubCategoryName(slug) {
  if (!slug) return 'LifeWear';
  const clean = String(slug).toLowerCase().trim();
  if (SUBCAT_MAP[clean]) return SUBCAT_MAP[clean];
  return clean
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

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
          ? prod.colors.map((c) => {
              if (typeof c === 'string') {
                return { name: getColorName(c), hex: c };
              }
              const hex = c.hex || '#1A1A1A';
              const name = c.name && !c.name.startsWith('#') ? c.name : getColorName(hex);
              return { name, hex };
            })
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
        originalPrice: product.originalPrice || product.price,
        image: images[0],
        color: selectedColor.hex || selectedColor.name || '#1A1A1A',
        size: selectedSize,
        quantity: 1,
      });

      showToast(
        `Đã thêm ${product.name} (${selectedColor.name} / Size ${selectedSize}) vào giỏ hàng!`,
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
      ? product.colors.map((c) => {
          if (typeof c === 'string') {
            return { name: getColorName(c), hex: c };
          }
          const hex = c.hex || '#1A1A1A';
          const name = c.name && !c.name.startsWith('#') ? c.name : getColorName(hex);
          return { name, hex };
        })
      : [{ name: 'Tiêu chuẩn', hex: '#1A1A1A' }];

  const sizesList =
    product.sizes && product.sizes.length > 0 ? product.sizes : ['S', 'M', 'L', 'XL'];

  const discountPercent =
    product.originalPrice && product.originalPrice > product.price
      ? Math.round((1 - product.price / product.originalPrice) * 100)
      : 0;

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
        {/* Left: Product Image - Fills entire left column */}
        <div className="md:w-1/2 bg-stone-100 relative min-h-[320px] md:min-h-[460px] flex items-stretch overflow-hidden">
          <img
            id="qv-main-image"
            src={images[0]}
            alt={product.name}
            className="w-full h-full object-cover"
          />

          {/* Subcategory Badge */}
          <div className="absolute top-3.5 left-3.5 bg-white/95 backdrop-blur-xs px-3 py-1 rounded-full text-xs font-semibold text-ink shadow-xs border border-stone-200/80 flex items-center gap-1.5 z-10">
            <span className="w-1.5 h-1.5 rounded-full bg-crimson" />
            <span>{getSubCategoryName(product.subCategory)}</span>
          </div>

          {/* Discount Badge */}
          {discountPercent > 0 && (
            <div className="absolute top-3.5 right-3.5 bg-crimson text-white px-2.5 py-1 rounded-full text-xs font-bold shadow-xs z-10">
              -{discountPercent}%
            </div>
          )}
        </div>

        {/* Right: Details & Variant Selection */}
        <div className="md:w-1/2 p-6 sm:p-8 flex flex-col justify-between overflow-y-auto">
          <div>
            {/* Header: Title & Close Button */}
            <div className="flex items-start justify-between gap-4 mb-2">
              <div>
                <span className="text-[11px] uppercase tracking-wider text-stone-400 font-bold block mb-1">
                  H2T LifeWear
                </span>
                <h3 className="font-sans text-lg sm:text-xl font-bold text-ink leading-snug">
                  {product.name}
                </h3>
              </div>
              <button
                type="button"
                id="close-quick-view-btn"
                onClick={handleClose}
                className="w-8 h-8 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-500 hover:text-ink flex items-center justify-center text-sm font-bold cursor-pointer transition shrink-0"
                title="Đóng"
                aria-label="Đóng"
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
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200/80 shadow-2xs">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span>Còn hàng</span>
              </span>
            </div>

            {/* Description */}
            <p className="text-xs text-stone-600 font-light leading-relaxed mb-5">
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
                <span
                  id="qv-selected-color-name"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink bg-stone-100 px-2.5 py-0.5 rounded-full border border-stone-200/80"
                >
                  <span
                    className="w-2 h-2 rounded-full border border-black/20 shrink-0"
                    style={{ backgroundColor: selectedColor.hex }}
                  />
                  <span>{selectedColor.name}</span>
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                {colorsList.map((col, idx) => {
                  const isSelected = selectedColor.hex === col.hex || selectedColor.name === col.name;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSelectedColor(col)}
                      className={`qv-color-btn relative w-7 h-7 rounded-full transition cursor-pointer flex items-center justify-center ${
                        isSelected
                          ? 'ring-2 ring-offset-2 ring-ink scale-110'
                          : 'border border-black/15 hover:scale-105'
                      }`}
                      style={{ backgroundColor: col.hex }}
                      data-name={col.name}
                      title={col.name}
                    >
                      {isSelected && (
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            col.hex === '#FFFFFF' || col.hex.toLowerCase() === '#fff'
                              ? 'bg-black'
                              : 'bg-white'
                          }`}
                        />
                      )}
                    </button>
                  );
                })}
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
                {sizesList.map((sz, idx) => {
                  const isSelected = selectedSize === sz;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSelectedSize(sz)}
                      className={`qv-size-btn px-3.5 py-1.5 rounded-xl border text-xs font-semibold transition cursor-pointer ${
                        isSelected
                          ? 'border-ink bg-ink text-white'
                          : 'border-stone-200 bg-white text-stone-700 hover:border-stone-400'
                      }`}
                      data-size={sz}
                    >
                      {sz}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Clean, Standard Add to Cart & Full Details Button */}
          <div className="space-y-2 pt-4 border-t border-stone-100">
            <button
              type="button"
              id="qv-add-cart-btn"
              onClick={handleAddToCart}
              className="w-full py-3.5 rounded-full bg-ink hover:bg-neutral-800 text-white text-xs font-bold uppercase tracking-wider transition cursor-pointer shadow-sm active:scale-98 flex items-center justify-center gap-2"
            >
              <svg
                className="w-4 h-4 shrink-0"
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

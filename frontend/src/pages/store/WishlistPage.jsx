import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { wishlistService } from '../../services/wishlistService';
import { productService } from '../../services/productService';
import { cartService } from '../../services/cartService';
import { authService } from '../../services/authService';
import { showToast } from '../../utils/toast';
import usePageMeta from '../../hooks/usePageMeta';
import { isUserAdmin } from '../../utils/authHelpers';

export default function WishlistPage() {
  usePageMeta({
    title: 'Sản Phẩm Yêu Thích | H2T LifeWear 2026',
    description:
      'Danh sách những sản phẩm trang phục tối giản H2T LifeWear bạn đã lưu lại để cân nhắc và mua sắm với giá ưu đãi.',
    htmlClass: 'scroll-smooth',
    bodyClass:
      'bg-[#FAFAF9] text-ink font-sans antialiased selection:bg-sand/20 selection:text-ink min-h-screen flex flex-col',
  });

  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState([]);
  const [user, setUser] = useState(authService.getCurrentUser());

  const syncWishlist = () => {
    setUser(authService.getCurrentUser());
    const list = wishlistService.getWishlistProducts();
    setProducts(list);
  };

  useEffect(() => {
    let mounted = true;
    Promise.all([wishlistService.refresh(), productService.ensureLoaded()]).then(() => {
      if (mounted) {
        syncWishlist();
        setLoading(false);
      }
    });

    const onWishlistUpdated = () => syncWishlist();
    const onProductsChanged = () => syncWishlist();
    const unsubAuth = authService.onAuthChange(() => syncWishlist());

    window.addEventListener('h2t:wishlist-updated', onWishlistUpdated);
    window.addEventListener('h2t:products-changed', onProductsChanged);

    return () => {
      mounted = false;
      window.removeEventListener('h2t:wishlist-updated', onWishlistUpdated);
      window.removeEventListener('h2t:products-changed', onProductsChanged);
      if (typeof unsubAuth === 'function') unsubAuth();
    };
  }, []);

  const isAdmin = isUserAdmin(user);

  const handleRemove = async (e, productId) => {
    e.preventDefault();
    e.stopPropagation();
    await wishlistService.toggleWishlist(productId, true);
    syncWishlist();
  };

  const handleQuickAdd = async (e, product) => {
    e.preventDefault();
    e.stopPropagation();
    const primaryColor =
      product.colors && product.colors.length > 0 ? product.colors[0].hex : '#1a1a1a';
    const defaultSize = product.sizes && product.sizes.length > 0 ? product.sizes[0] : 'M';

    try {
      await cartService.addItem({
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.coverImage || product.image || (product.images && product.images[0]) || '',
        size: defaultSize,
        color: primaryColor,
        quantity: 1,
      });

      showToast({
        title: 'Đã thêm vào giỏ',
        message: `Đã thêm "${product.name}" (Size ${defaultSize}) vào giỏ hàng.`,
        type: 'success',
        duration: 2500,
      });

      window.dispatchEvent(new CustomEvent('h2t:open-cart-drawer'));
    } catch (err) {
      showToast({
        title: 'Thông báo',
        message: err.message || 'Vui lòng đăng nhập để thêm sản phẩm vào giỏ hàng',
        type: 'info',
      });
    }
  };

  const handleClearAll = () => {
    if (window.confirm('Bạn có chắc chắn muốn xóa toàn bộ danh sách sản phẩm yêu thích không?')) {
      wishlistService.clearWishlist();
      showToast({
        title: 'Đã làm trống',
        message: 'Đã xóa toàn bộ sản phẩm khỏi danh sách yêu thích.',
        type: 'info',
      });
      syncWishlist();
    }
  };

  const handleAddAllToCart = async () => {
    try {
      for (const product of products) {
        const primaryColor =
          product.colors && product.colors.length > 0 ? product.colors[0].hex : '#1a1a1a';
        const defaultSize = product.sizes && product.sizes.length > 0 ? product.sizes[0] : 'M';

        await cartService.addItem({
          id: product.id,
          name: product.name,
          price: product.price,
          image: product.coverImage || product.image || (product.images && product.images[0]) || '',
          size: defaultSize,
          color: primaryColor,
          quantity: 1,
        });
      }

      showToast({
        title: 'Đã thêm tất cả vào giỏ',
        message: `Toàn bộ ${products.length} sản phẩm đã được thêm vào giỏ hàng của bạn.`,
        type: 'success',
        duration: 3000,
      });

      window.dispatchEvent(new CustomEvent('h2t:open-cart-drawer'));
    } catch (err) {
      showToast({
        title: 'Thông báo',
        message: err.message || 'Vui lòng đăng nhập để thêm sản phẩm vào giỏ hàng',
        type: 'info',
      });
    }
  };

  if (loading) {
    return (
      <main id="wishlist-root" className="flex-grow pt-20 sm:pt-24 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
          <div className="w-9 h-9 border-2 border-ink border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-xs text-stone tracking-wide">
            Đang đồng bộ danh sách sản phẩm yêu thích...
          </p>
        </div>
      </main>
    );
  }

  if (isAdmin) {
    return (
      <main id="wishlist-root" className="flex-grow pt-20 sm:pt-24 pb-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 text-center select-none">
          <div className="w-16 h-16 rounded-2xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center text-2xl mx-auto mb-4">
            🛡️
          </div>
          <h1 className="font-editorial text-3xl font-light italic text-ink mb-2">
            Chế Độ Quản Trị Viên
          </h1>
          <p className="text-xs text-stone max-w-md mx-auto mb-6 font-light leading-relaxed">
            Danh sách yêu thích là tính năng mua sắm dành riêng cho tài khoản Khách Hàng.
          </p>
          <Link
            to="/admin"
            className="inline-flex items-center gap-2 px-8 py-3 bg-ink hover:bg-neutral-800 text-white text-xs font-semibold rounded-full shadow-sm"
          >
            <span>Vào Cổng Quản Trị Hệ Thống →</span>
          </Link>
        </div>
      </main>
    );
  }

  if (products.length === 0) {
    return (
      <main id="wishlist-root" className="flex-grow pt-20 sm:pt-24 pb-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 text-center select-none">
          {/* Breadcrumb */}
          <nav
            className="flex items-center justify-center gap-2 text-xs text-stone mb-10"
            aria-label="Breadcrumb"
          >
            <Link to="/" className="hover:text-ink transition">
              Trang chủ
            </Link>
            <span className="text-stone-300">/</span>
            <span className="text-ink font-medium">Sản phẩm yêu thích</span>
          </nav>

          {/* Empty Heart Icon */}
          <div className="w-20 h-20 rounded-full bg-washi border border-stone-200 flex items-center justify-center text-stone-400 mx-auto mb-5 shadow-xs">
            <svg
              className="w-9 h-9"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.3"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"
              />
            </svg>
          </div>

          <h1 className="font-editorial text-3xl sm:text-4xl font-light italic text-ink mb-3">
            Danh sách yêu thích đang trống
          </h1>
          <p className="text-xs text-stone max-w-md mx-auto mb-8 font-light leading-relaxed">
            Bạn chưa lưu trang phục nào vào danh sách này. Hãy nhấn vào biểu tượng trái tim trên các
            sản phẩm bạn ưng ý để dễ dàng xem lại bất cứ lúc nào!
          </p>

          <Link
            to="/catalog"
            className="inline-flex items-center gap-2 px-8 py-3.5 bg-ink hover:bg-neutral-800 text-white text-xs font-semibold rounded-full shadow-sm transition-all duration-200 group"
          >
            <span>Khám Phá Bộ Sưu Tập Ngay</span>
            <span className="group-hover:translate-x-1 transition-transform">→</span>
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main id="wishlist-root" className="flex-grow pt-20 sm:pt-24 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-stone mb-6" aria-label="Breadcrumb">
          <Link to="/" className="hover:text-ink transition">
            Trang chủ
          </Link>
          <span className="text-stone-300">/</span>
          <span className="text-ink font-medium">Sản phẩm yêu thích</span>
        </nav>

        {/* Top Header Section */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 mb-8 border-b border-stone-200/80">
          <div>
            <div className="inline-flex items-center gap-2 mb-2">
              <span className="w-5 h-5 rounded-md bg-rose-500 text-white flex items-center justify-center font-bold text-[10px] shadow-2xs">
                ♥
              </span>
              <span className="text-[11px] font-mono tracking-widest uppercase text-stone">
                Saved Items ({products.length})
              </span>
            </div>
            <h1 className="font-editorial text-3xl sm:text-4xl text-ink font-light italic">
              Sản Phẩm Yêu Thích
            </h1>
            <p className="text-xs text-stone mt-1 font-light">
              Những thiết kế LifeWear được bạn lưu lại để cân nhắc và mua sắm.
            </p>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              id="clear-all-wishlist-btn"
              onClick={handleClearAll}
              className="px-4 py-2 rounded-xl text-xs text-stone hover:text-crimson hover:bg-rose-50 border border-stone-200 transition font-medium cursor-pointer"
            >
              Xóa tất cả
            </button>

            <button
              type="button"
              id="add-all-to-cart-btn"
              onClick={handleAddAllToCart}
              className="px-5 py-2 rounded-xl bg-ink hover:bg-neutral-800 text-white text-xs font-semibold shadow-xs transition flex items-center gap-1.5 cursor-pointer active:scale-95"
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
              <span>Thêm tất cả vào giỏ</span>
            </button>
          </div>
        </div>

        {/* Wishlist Grid - Compact 5 to 6 Columns */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4">
          {products.map((product) => {
            const hasSale = product.originalPrice && product.originalPrice > product.price;
            const discountPercent = hasSale
              ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
              : 0;
            const primaryColor =
              product.colors && product.colors.length > 0 ? product.colors[0].hex : '#1a1a1a';
            const defaultSize = product.sizes && product.sizes.length > 0 ? product.sizes[0] : 'M';

            return (
              <div
                key={product.id}
                className="group relative bg-white rounded-xl border border-stone-200/90 shadow-2xs hover:shadow-md transition-all duration-300 flex flex-col overflow-hidden"
                data-product-card={product.id}
              >
                {/* Image Container */}
                <div className="relative aspect-[3/4] bg-neutral-100 overflow-hidden">
                  <Link to={`/product-detail?id=${product.id}`} className="block w-full h-full">
                    <img
                      src={
                        product.coverImage ||
                        product.image ||
                        (product.images && product.images[0]) ||
                        ''
                      }
                      alt={product.name}
                      className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />
                  </Link>

                  {/* Top Left Badges: Sale or NEW */}
                  <div className="absolute top-2 left-2 flex flex-col gap-1 z-10 pointer-events-none">
                    {hasSale ? (
                      <span className="bg-crimson text-white text-[9px] font-bold px-2 py-0.5 rounded-full shadow-xs tracking-wider">
                        -{discountPercent}%
                      </span>
                    ) : product.isNew ? (
                      <span className="bg-ink/90 text-white text-[9px] font-semibold px-2 py-0.5 rounded-full shadow-xs tracking-wider">
                        MỚI
                      </span>
                    ) : null}
                  </div>

                  {/* Top Right: Remove from Wishlist Heart Button */}
                  <button
                    type="button"
                    onClick={(e) => handleRemove(e, product.id)}
                    className="remove-wishlist-item-btn absolute top-2 right-2 z-20 w-7 h-7 rounded-full bg-white/95 hover:bg-white text-crimson shadow-xs border border-rose-200 flex items-center justify-center transition hover:scale-110 cursor-pointer"
                    data-product-id={product.id}
                    title="Bỏ khỏi yêu thích"
                    aria-label="Bỏ khỏi yêu thích"
                  >
                    <svg
                      className="w-3.5 h-3.5 fill-crimson"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"
                      />
                    </svg>
                  </button>

                  {/* Quick Add to Cart Overlay on Hover */}
                  <div className="absolute bottom-2 inset-x-2 z-10 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
                    <button
                      type="button"
                      onClick={(e) => handleQuickAdd(e, product)}
                      className="quick-add-cart-btn w-full py-1.5 px-2 bg-white/95 hover:bg-ink text-ink hover:text-white backdrop-blur-sm text-[11px] font-semibold rounded-lg shadow-sm border border-stone-200 transition-all duration-200 flex items-center justify-center gap-1 cursor-pointer"
                      data-product-id={product.id}
                      data-product-name={product.name}
                      data-product-price={product.price}
                      data-product-image={
                        product.coverImage ||
                        product.image ||
                        (product.images && product.images[0]) ||
                        ''
                      }
                      data-product-size={defaultSize}
                      data-product-color={primaryColor}
                    >
                      <svg
                        className="w-3 h-3"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M12 4.5v15m7.5-7.5h-15"
                        />
                      </svg>
                      <span>Thêm Giỏ</span>
                    </button>
                  </div>
                </div>

                {/* Product Content - Compact Layout */}
                <div className="p-2.5 sm:p-3 flex flex-col flex-grow justify-between text-xs">
                  <div>
                    {/* Category / Gender Tag */}
                    <div className="text-[9px] uppercase font-mono tracking-wider text-stone-400 mb-0.5 line-clamp-1">
                      {product.subCategoryName || (product.gender === 'MEN' ? 'Nam' : 'Nữ')}
                    </div>

                    {/* Title */}
                    <Link
                      to={`/product-detail?id=${product.id}`}
                      className="font-medium text-ink hover:text-crimson transition line-clamp-1 block mb-1 text-xs"
                      title={product.name}
                    >
                      {product.name}
                    </Link>
                  </div>

                  {/* Price & View Link */}
                  <div className="pt-1.5 border-t border-stone-100 flex items-baseline justify-between gap-1.5">
                    <div className="flex items-baseline gap-1 font-mono">
                      <span className="font-bold text-ink text-xs sm:text-sm">
                        {cartService.formatPrice(product.price)}
                      </span>
                      {hasSale && (
                        <span className="text-[10px] text-stone-400 line-through">
                          {cartService.formatPrice(product.originalPrice)}
                        </span>
                      )}
                    </div>

                    <Link
                      to={`/product-detail?id=${product.id}`}
                      className="text-[10px] text-stone hover:text-ink font-medium transition shrink-0"
                    >
                      Chi tiết →
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </main>
  );
}

import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams, useParams, useNavigate, Link } from 'react-router-dom';
import { productService } from '../../services/productService.js';
import { inventoryService } from '../../services/inventoryService.js';
import { authService, resolveAvatarUrl } from '../../services/authService.js';
import { cartService } from '../../services/cartService.js';
import { wishlistService } from '../../services/wishlistService.js';
import { reviewService } from '../../services/reviewService.js';
import { showToast } from '../../utils/toast.js';
import { usePageMeta } from '../../hooks/usePageMeta.js';
import ProductCard from '../../components/ProductCard.jsx';

export default function ProductDetailPage() {
  const { id: routeId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const productId = routeId || searchParams.get('id') || 'prod-01';

  const [loading, setLoading] = useState(true);
  const [product, setProduct] = useState(null);
  const [selectedColorIndex, setSelectedColorIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [activeTab, setActiveTab] = useState('description');
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [isSizeModalOpen, setIsSizeModalOpen] = useState(false);
  const [dbReviewsSummary, setDbReviewsSummary] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);

  // Page title & meta
  usePageMeta({
    title: product
      ? `${product.name} | H2T LifeWear 2026`
      : 'Chi Tiết Sản Phẩm | H2T LifeWear 2026',
    description:
      'Chi tiết sản phẩm thời trang cao cấp phong cách LifeWear tối giản Nhật Bản tại H2T Store. Chất liệu tự nhiên, chuẩn mực và bền bỉ.',
    htmlClass: 'scroll-smooth',
    bodyClass: 'bg-white text-ink font-sans antialiased selection:bg-sand/20 selection:text-ink',
  });

  // Load product data
  useEffect(() => {
    let isMounted = true;

    async function loadData() {
      setLoading(true);
      let prod = productService.getProductById(productId);
      if (!prod) {
        prod = await productService.fetchProductById(productId);
      }
      if (!prod) {
        await productService.fetchAllProducts();
        prod = productService.getProductById(productId);
      }

      if (!isMounted) return;

      if (prod) {
        setProduct(prod);
        const inv = inventoryService.getInventory(prod.id, prod);
        const outOfStock = inv.stock <= 0;
        setSelectedColorIndex(0);
        setSelectedSize(prod.sizes && prod.sizes.length > 0 ? prod.sizes[0] : 'Tiêu chuẩn');
        setQuantity(outOfStock ? 0 : 1);
        setActiveImageIndex(0);
        setIsWishlisted(wishlistService.isInWishlist(prod.id));

        // Related products
        const related = productService
          .getAllProducts()
          .filter(
            (p) => p.id !== prod.id && (p.gender === prod.gender || p.groupSlug === prod.groupSlug)
          )
          .slice(0, 5);
        setRelatedProducts(related);

        // Load reviews summary
        try {
          const summary = await reviewService.getProductRatingSummary(prod.id);
          if (isMounted) setDbReviewsSummary(summary);
        } catch {
          // ignore
        }
      } else {
        setProduct(null);
      }
      setLoading(false);
    }

    loadData();

    return () => {
      isMounted = false;
    };
  }, [productId]);

  // Sync wishlist status with event
  useEffect(() => {
    const handleWishlistUpdate = (e) => {
      const { productId: pId, isSaved } = e.detail || {};
      if (product && String(pId) === String(product.id)) {
        setIsWishlisted(Boolean(isSaved));
      }
    };
    window.addEventListener('h2t:wishlist-updated', handleWishlistUpdate);
    return () => {
      window.removeEventListener('h2t:wishlist-updated', handleWishlistUpdate);
    };
  }, [product]);

  // Gallery images
  const galleryImages = useMemo(() => {
    if (!product) return [];
    let list = [];
    if (Array.isArray(product.images) && product.images.length > 0) {
      list = product.images.filter((img) => img && typeof img === 'string' && img.trim());
    } else if (typeof product.images === 'string' && product.images.trim()) {
      const delimiter = product.images.includes('|||')
        ? '|||'
        : product.images.includes(',')
          ? ','
          : '\n';
      list = product.images
        .split(delimiter)
        .map((s) => s.trim())
        .filter(Boolean);
    }

    const defaultImage = product.coverImage || product.image || (list.length > 0 ? list[0] : '');
    if (defaultImage && !list.includes(defaultImage)) {
      list.unshift(defaultImage);
    }

    return list.length > 0 ? list : defaultImage ? [defaultImage] : [];
  }, [product]);

  if (loading) {
    return (
      <div className="bg-white min-h-screen flex items-center justify-center py-32">
        <div className="w-8 h-8 border-2 border-ink border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-32 text-center">
        <h2 className="text-2xl font-bold text-ink mb-2">Không tìm thấy sản phẩm</h2>
        <p className="text-sm text-stone mb-6">
          Mã sản phẩm "{productId}" không tồn tại hoặc đã ngừng kinh doanh.
        </p>
        <Link
          to="/"
          className="inline-flex items-center justify-center px-6 py-3 bg-ink text-white rounded-xl text-xs font-semibold uppercase tracking-wider hover:bg-neutral-800 transition"
        >
          Về Trang Chủ
        </Link>
      </div>
    );
  }

  const inv = inventoryService.getInventory(product.id, product);
  const sizeStock = inv.sizeStock || {};
  const sizes =
    Array.isArray(product.sizes) && product.sizes.length > 0
      ? product.sizes
      : typeof product.sizes === 'string' && product.sizes.trim()
        ? product.sizes
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
        : ['Free Size'];
  const colors =
    Array.isArray(product.colors) && product.colors.length > 0
      ? product.colors
      : typeof product.colors === 'string' && product.colors.trim()
        ? product.colors
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
        : ['#1A1A1A', '#EFEFEA'];
  const currentSizeQty =
    sizeStock[selectedSize] !== undefined
      ? sizeStock[selectedSize]
      : inv.stock > 0
        ? Math.max(0, Math.floor(inv.stock / (sizes.length || 1)))
        : 0;
  const isSelectedSizeOutOfStock = currentSizeQty <= 0;
  const isOutOfStock = inv.stock <= 0 || isSelectedSizeOutOfStock;
  const hasSale = product.originalPrice && product.originalPrice > product.price;
  const discountPercent = hasSale
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;
  const saveAmount = hasSale ? product.originalPrice - product.price : 0;
  const selectedColorHex = colors[selectedColorIndex] || colors[0];
  const genderName =
    product.gender === 'MEN' ? 'Nam' : product.gender === 'WOMEN' ? 'Nữ' : 'Phụ Kiện';

  function formatPrice(num) {
    return new Intl.NumberFormat('vi-VN').format(num) + ' VND';
  }

  function getColorName(hex) {
    const colorMap = {
      '#FFFFFF': 'Trắng Tinh Khiết',
      '#1A1A1A': 'Đen Tuyển Cổ Điển',
      '#222222': 'Đen Sumi Than',
      '#2C2C2C': 'Đen Khói',
      '#2D3748': 'Xanh Than Đậm',
      '#1F2937': 'Xanh Đêm Midnight',
      '#8FA89B': 'Xanh Sage Dịu Mát',
      '#A8D5BA': 'Xanh Bạc Hà Nhạt',
      '#5A4638': 'Nâu Đất Mộc',
      '#5C4033': 'Nâu Gỗ Sồi',
      '#8B5A2B': 'Nâu Caramel Tự Nhiên',
      '#9E8A78': 'Màu Be Sand Cát Ấm',
      '#BFA588': 'Be Sữa Vintage',
      '#D3C5B4': 'Chalk Off-White',
      '#D6D6D6': 'Xám Bạc Nhạt',
      '#767676': 'Xám Xi Măng Tối Giản',
      '#F3C4C8': 'Hồng Pastel Dịu',
      '#EFEFEA': 'Trắng Ngà Washi',
    };
    return colorMap[hex?.toUpperCase?.()] || hex;
  }

  const handleToggleWishlist = async () => {
    if (!product) return;
    const user = authService.getCurrentUser();
    if (!user) {
      setIsWishlisted(false);
      await wishlistService.toggleWishlist(product.id, true);
      setIsWishlisted(false);
      return;
    }
    const saved = await wishlistService.toggleWishlist(product.id, true);
    setIsWishlisted(Boolean(saved));
  };

  const handleAddToCart = async (goToCheckout = false) => {
    if (isOutOfStock) {
      showToast({
        title: 'Sản phẩm tạm hết hàng',
        message: 'Rất tiếc, sản phẩm này hiện đã hết hàng trong kho!',
        type: 'error',
      });
      return;
    }

    const itemData = {
      id: product.id,
      name: product.name,
      price: product.price,
      originalPrice: product.originalPrice || product.price,
      image: product.coverImage || product.image || (product.images && product.images[0]) || '',
      size: selectedSize,
      color: selectedColorHex,
      quantity: quantity,
    };

    if (goToCheckout) {
      cartService.setBuyNowItem(itemData);
      showToast({
        title: 'Đang chuyển hướng',
        message: `Thanh toán ngay: ${quantity}x "${product.name}"...`,
        type: 'info',
        duration: 1200,
      });
      setTimeout(() => {
        navigate('/checkout?mode=buy_now');
      }, 200);
    } else {
      try {
        await cartService.addItem(itemData);
        showToast({
          title: 'Thêm vào giỏ thành công',
          message: `${quantity}x "${product.name}" (Size ${selectedSize}) đã được thêm vào giỏ hàng.`,
          type: 'success',
          duration: 2500,
        });
        if (window.cartDrawer && typeof window.cartDrawer.open === 'function') {
          window.cartDrawer.open();
        } else {
          window.dispatchEvent(new CustomEvent('h2t:open-cart-drawer'));
        }
      } catch (addErr) {
        showToast({
          title: 'Thông báo',
          message: addErr.message || 'Vui lòng đăng nhập để thêm sản phẩm vào giỏ hàng',
          type: 'info',
        });
      }
    }
  };

  const handleOpenReviewModal = () => {
    if (window.reviewModal && typeof window.reviewModal.open === 'function') {
      window.reviewModal.open({
        productId: product.id,
        productName: product.name,
        productImage: galleryImages[0],
        variant: `Màu: ${getColorName(selectedColorHex)} / Size: ${selectedSize}`,
        onSubmitted: async () => {
          const summary = await reviewService.getProductRatingSummary(product.id);
          setDbReviewsSummary(summary);
        },
      });
    }
  };

  const handleOpenStockAlert = () => {
    if (window.backInStockModal && typeof window.backInStockModal.open === 'function') {
      window.backInStockModal.open({
        productId: product.id,
        productName: product.name,
        productImage: galleryImages[0],
        size: selectedSize,
        color: getColorName(selectedColorHex),
      });
    }
  };

  // Reviews list
  const dbReviews = (dbReviewsSummary?.reviews || []).map((r) => ({
    name: r.customerName || 'Khách Hàng H2T',
    avatar: r.avatar || '',
    date: r.createdAt ? new Date(r.createdAt).toLocaleDateString('vi-VN') : 'Vừa xong',
    variant: r.category || `Màu: ${getColorName(selectedColorHex)} / Size: ${selectedSize}`,
    stars: r.stars || 5,
    comment: r.comment || '',
  }));

  const defaultReviews = [
    {
      name: 'Hoàng Minh Quân',
      avatar: 'assets/images/avatar/35cd0ce6fa57dc66713a53cba8cf36f4.jpg',
      date: '2 ngày trước',
      variant: `Màu: ${getColorName(selectedColorHex)} / Size: ${selectedSize}`,
      stars: 5,
      comment:
        'Chất vải thực sự làm tôi ấn tượng, mềm mịn và rất nhẹ. Đường kim mũi chỉ tỉ mỉ không hề có chỉ thừa. Đúng chuẩn phong cách LifeWear tối giản mặc đi làm hay đi dạo phố đều rất lịch sự.',
    },
    {
      name: 'Trần Thuỳ Linh',
      avatar: 'assets/images/avatar/490625d2acedc485378f9556a2970832.jpg',
      date: '1 tuần trước',
      variant: 'Màu: Trắng Tinh Khiết / Size: M',
      stars: 5,
      comment:
        'Form dáng rũ tự nhiên, mặc lên người rất tôn dáng. Khả năng thoáng khí tốt, giặt máy xong phơi không bị nhăn nhúm nhiều. Đóng gói hộp rất cao cấp!',
    },
    {
      name: 'Nguyễn Tiến Đạt',
      avatar: 'assets/images/avatar/6405136f06a444f888f6e0ca258fbceb.jpg',
      date: '2 tuần trước',
      variant: 'Màu: Đen Tuyển Cổ Điển / Size: L',
      stars: 5,
      comment:
        'Đã mua sản phẩm thứ 3 của H2T Store trong tháng này. Độ hoàn thiện vượt xa mong đợi so với tầm giá. Nhân viên hỗ trợ tư vấn chọn size rất chuẩn xác.',
    },
  ];

  const allReviews = [...dbReviews, ...defaultReviews];

  return (
    <div
      className="bg-white min-h-screen text-ink pb-20 pt-24 sm:pt-28 lg:pt-32 selection:bg-sand/20 selection:text-ink"
      style={{ paddingTop: 'max(6rem, 96px)' }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* 1. Breadcrumb Navigation */}
        <nav className="flex items-center gap-1.5 text-xs text-stone mb-6 overflow-x-auto whitespace-nowrap py-1">
          <Link to="/" className="hover:text-ink transition flex items-center gap-1">
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.8"
                d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25"
              />
            </svg>
            <span>Trang chủ</span>
          </Link>
          <span className="text-subtle font-light">/</span>
          <Link to="/catalog" className="hover:text-ink transition">
            Cửa hàng
          </Link>
          <span className="text-subtle font-light">/</span>
          <Link to={`/catalog?gender=${product.gender}`} className="hover:text-ink transition">
            {genderName}
          </Link>
          <span className="text-subtle font-light">/</span>
          <Link
            to={`/catalog?gender=${product.gender}&cat=${product.subCategory}`}
            className="hover:text-ink transition"
          >
            {product.subCategoryName || product.group}
          </Link>
          <span className="text-subtle font-light">/</span>
          <span className="text-ink font-medium truncate max-w-[200px] sm:max-w-xs">
            {product.name}
          </span>
        </nav>

        {/* 2. Product Main Stage (2 Columns: Gallery + Sticky Buy Box) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 xl:gap-16 items-start">
          {/* LEFT: Gallery (Col 1-7 on LG) */}
          <div className="lg:col-span-7 flex flex-col-reverse sm:flex-row gap-4">
            {/* Thumbnails Vertical / Horizontal Bar */}
            <div className="flex sm:flex-col gap-2.5 overflow-x-auto sm:overflow-y-auto sm:max-h-[640px] shrink-0 scrollbar-none py-1 sm:py-0">
              {galleryImages.map((imgUrl, idx) => (
                <button
                  key={idx}
                  type="button"
                  data-gallery-idx={idx}
                  onClick={() => setActiveImageIndex(idx)}
                  className={`gallery-thumb relative w-16 h-20 sm:w-20 sm:h-26 rounded-xl overflow-hidden border transition-all duration-200 shrink-0 cursor-pointer ${
                    activeImageIndex === idx
                      ? 'border-ink shadow-sm ring-1 ring-ink opacity-100'
                      : 'border-black/[0.06] hover:border-ink/40 opacity-70 hover:opacity-100'
                  }`}
                >
                  <img
                    src={imgUrl}
                    alt={`${product.name} - Ảnh ${idx + 1}`}
                    className="w-full h-full object-cover object-top"
                  />
                </button>
              ))}
            </div>

            {/* Main Hero Image with Zoom Preview */}
            <div className="relative flex-grow aspect-[3/4] bg-[#F7F7F5] rounded-2xl overflow-hidden border border-black/[0.05] group">
              <img
                id="main-product-image"
                src={galleryImages[activeImageIndex]}
                alt={product.name}
                className={`w-full h-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-105 cursor-zoom-in ${isOutOfStock ? 'grayscale contrast-75 opacity-75' : ''}`}
              />

              {isOutOfStock && (
                <div className="absolute inset-0 bg-stone-950/40 backdrop-blur-[1px] flex items-center justify-center pointer-events-none z-10">
                  <span className="px-4 py-2 rounded-full bg-stone-900/90 text-white font-bold text-xs sm:text-sm uppercase tracking-widest shadow-xl border border-white/20">
                    TẠM HẾT HÀNG
                  </span>
                </div>
              )}

              {/* Floating Badges */}
              <div className="absolute top-4 left-4 z-10 flex flex-col gap-1.5 pointer-events-none">
                {isOutOfStock ? (
                  <span className="bg-rose-600 text-white text-xs font-bold px-3 py-1 rounded-full shadow-sm tracking-wider uppercase">
                    HẾT HÀNG
                  </span>
                ) : hasSale ? (
                  <span className="bg-crimson text-white text-xs font-bold px-2.5 py-1 rounded-full shadow-sm tracking-wider">
                    -{discountPercent}%
                  </span>
                ) : null}
                {product.isNew && !isOutOfStock && (
                  <span className="bg-ink text-white text-xs font-semibold px-2.5 py-1 rounded-full shadow-sm tracking-wider">
                    MỚI
                  </span>
                )}
              </div>

              {/* Hover hint for desktop */}
              <div className="absolute bottom-3 right-3 hidden sm:flex items-center gap-1.5 px-2.5 py-1 bg-white/80 backdrop-blur-md rounded-lg text-[11px] text-stone border border-black/[0.04] pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity">
                <svg
                  className="w-3.5 h-3.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607zM10.5 7.5v6m3-3h-6"
                  />
                </svg>
                <span>Phóng to ảnh</span>
              </div>
            </div>
          </div>

          {/* RIGHT: Interactive Sticky Buy Box (Col 8-12 on LG) */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 flex flex-col">
            {/* Product Name & Status Badge */}
            <div className="mb-3">
              {isOutOfStock && (
                <div className="mb-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 border border-rose-200 text-rose-700 font-bold text-xs tracking-wide shadow-2xs">
                    <span className="w-2 h-2 rounded-full bg-rose-600 animate-pulse"></span>
                    🚫 TẠM HẾT HÀNG TRONG KHO
                  </span>
                </div>
              )}
              <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-ink leading-tight">
                {product.name}
              </h1>
            </div>

            {/* Price Box */}
            <div className="flex items-baseline gap-3 p-3.5 bg-washi rounded-xl border border-stone-200/60 mb-5">
              <span
                className={`text-2xl sm:text-3xl font-extrabold ${hasSale ? 'text-crimson' : 'text-ink'} tracking-tight`}
              >
                {formatPrice(product.price)}
              </span>
              {hasSale ? (
                <>
                  <span className="text-sm sm:text-base text-stone line-through font-normal">
                    {formatPrice(product.originalPrice)}
                  </span>
                  <span className="ml-auto text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
                    Tiết kiệm {formatPrice(saveAmount)}
                  </span>
                </>
              ) : (
                <span className="ml-auto text-xs font-medium text-stone">
                  Giá niêm yết chính hãng
                </span>
              )}
            </div>

            {isOutOfStock && (
              <div className="p-3.5 bg-rose-50/90 border border-rose-200 rounded-2xl flex items-center gap-3 text-rose-800 text-xs mb-5 shadow-2xs">
                <span className="text-xl shrink-0">⚠️</span>
                <div>
                  <strong className="font-bold block">
                    Sản phẩm này hiện đang tạm hết hàng trong kho.
                  </strong>
                  <p className="text-[11px] text-rose-600 mt-0.5">
                    Chúng tôi đang gấp rút bổ sung hàng. Bạn có thể bấm nhận thông báo bên dưới để
                    mua ngay khi hàng về!
                  </p>
                </div>
              </div>
            )}

            {/* Color Selector */}
            <div className="mb-5">
              <div className="flex items-center justify-between text-xs mb-2.5">
                <span className="text-stone">
                  Màu sắc:{' '}
                  <strong className="text-ink font-semibold" id="selected-color-name">
                    {getColorName(selectedColorHex)}
                  </strong>
                </span>
              </div>
              <div className="flex items-center gap-3 flex-wrap" id="color-swatches-container">
                {colors.map((hex, idx) => (
                  <button
                    key={idx}
                    type="button"
                    data-color-idx={idx}
                    data-color-hex={hex}
                    onClick={() => setSelectedColorIndex(idx)}
                    className={`color-swatch-btn relative w-10 h-10 min-w-[40px] min-h-[40px] rounded-full p-1 transition duration-200 cursor-pointer flex items-center justify-center ${
                      selectedColorIndex === idx
                        ? 'ring-2 ring-ink ring-offset-2 ring-offset-white scale-105'
                        : 'hover:ring-1 hover:ring-neutral-400 opacity-85 hover:opacity-100'
                    }`}
                    title={getColorName(hex)}
                  >
                    <span
                      className="block w-full h-full rounded-full border border-black/15 shadow-xs"
                      style={{ backgroundColor: hex }}
                    ></span>
                  </button>
                ))}
              </div>
            </div>

            {/* Size Selector & Chi Tiết Số Lượng Tồn Kho Từng Size */}
            <div className="mb-6">
              <div className="flex items-center justify-between text-xs mb-3">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-stone">
                    Kích cỡ:{' '}
                    <strong className="text-ink font-bold text-sm" id="selected-size-label">
                      {selectedSize}
                    </strong>
                  </span>
                  {/* Badge số lượng tồn của Size đang chọn */}
                  {isSelectedSizeOutOfStock ? (
                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-rose-50 text-rose-600 border border-rose-200/70">
                      <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                      Hết hàng
                    </span>
                  ) : currentSizeQty <= 3 ? (
                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200/70">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                      Chỉ còn {currentSizeQty} sp
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200/70">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      Còn {currentSizeQty} sản phẩm
                    </span>
                  )}
                </div>
                {product.gender !== 'ACCESSORIES' && (
                  <button
                    type="button"
                    id="open-size-guide-btn"
                    onClick={() => setIsSizeModalOpen(true)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-stone-600 hover:text-ink hover:underline cursor-pointer transition"
                  >
                    <svg
                      className="w-3.5 h-3.5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"
                      />
                    </svg>
                    <span>Bảng quy đổi kích cỡ</span>
                  </button>
                )}
              </div>

              {/* Lưới chọn Size đồng bộ, tinh tế chuẩn LifeWear */}
              <div className="flex items-center gap-2 sm:gap-2.5 flex-wrap" id="size-options-container">
                {sizes.map((sz) => {
                  const qty =
                    sizeStock[sz] !== undefined
                      ? sizeStock[sz]
                      : inv.stock > 0
                        ? Math.max(0, Math.floor(inv.stock / sizes.length))
                        : 0;
                  const isSzOutOfStock = qty <= 0;
                  const isSelected = selectedSize === sz;

                  return (
                    <button
                      key={sz}
                      type="button"
                      data-size-val={sz}
                      onClick={() => {
                        setSelectedSize(sz);
                        if (isSzOutOfStock) {
                          setQuantity(0);
                        } else if (quantity === 0) {
                          setQuantity(1);
                        }
                      }}
                      className={`size-pill-btn group relative min-w-[54px] sm:min-w-[62px] h-11 sm:h-12 px-3.5 rounded-xl border font-semibold text-sm transition-all duration-200 cursor-pointer flex items-center justify-center select-none ${
                        isSelected
                          ? 'bg-ink text-white border-ink shadow-xs ring-2 ring-ink/10'
                          : isSzOutOfStock
                            ? 'bg-stone-100/60 text-stone-300 border-stone-200/50 cursor-not-allowed'
                            : 'bg-white text-ink border-stone-200/90 hover:border-ink/60 hover:bg-stone-50/80 shadow-2xs'
                      }`}
                      title={`Size ${sz}: ${isSzOutOfStock ? 'Tạm hết hàng' : `Còn ${qty} sản phẩm sẵn có`}`}
                    >
                      <span
                        className={`tracking-wider ${
                          isSzOutOfStock ? 'line-through text-stone-300' : isSelected ? 'text-white' : 'text-ink'
                        }`}
                      >
                        {sz}
                      </span>

                      {/* Huy hiệu tinh tế khi hết hàng hoặc sắp hết */}
                      {isSzOutOfStock && (
                        <span className="absolute -top-1.5 -right-1 px-1.5 py-0.5 bg-stone-200 text-stone-500 text-[9px] font-semibold rounded-full leading-none scale-90">
                          Hết
                        </span>
                      )}
                      {!isSzOutOfStock && qty <= 3 && (
                        <span
                          className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-amber-500 ring-2 ring-white animate-pulse"
                          title={`Chỉ còn ${qty} sản phẩm`}
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Bảng trạng thái tồn kho thời gian thực của Size đã chọn */}
              <div className="mt-4 p-3.5 sm:p-4 rounded-2xl bg-stone-50/80 border border-stone-200/80 flex items-start sm:items-center justify-between gap-3 text-xs transition-all duration-200">
                <div className="flex items-start sm:items-center gap-3 min-w-0">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${
                      isSelectedSizeOutOfStock
                        ? 'bg-rose-50 text-rose-600 border-rose-200/80'
                        : currentSizeQty <= 3
                          ? 'bg-amber-50 text-amber-600 border-amber-200/80'
                          : 'bg-emerald-50 text-emerald-600 border-emerald-200/80'
                    }`}
                  >
                    {isSelectedSizeOutOfStock ? (
                      <svg
                        className="w-4 h-4 text-rose-600"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z"
                        />
                      </svg>
                    ) : currentSizeQty <= 3 ? (
                      <svg
                        className="w-4 h-4 text-amber-600"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z"
                        />
                      </svg>
                    ) : (
                      <svg
                        className="w-4 h-4 text-emerald-600"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z"
                        />
                      </svg>
                    )}
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2 py-0.5 rounded-md bg-stone-200/70 text-ink font-semibold text-[11px] tracking-tight">
                        Size {selectedSize}
                      </span>
                      {isSelectedSizeOutOfStock ? (
                        <span className="text-rose-600 font-semibold flex items-center gap-1.5 text-xs">
                          <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                          Tạm hết hàng trong kho
                        </span>
                      ) : currentSizeQty <= 3 ? (
                        <span className="text-amber-700 font-semibold flex items-center gap-1.5 text-xs">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                          Chỉ còn {currentSizeQty} sản phẩm cuối cùng!
                        </span>
                      ) : (
                        <span className="text-emerald-700 font-semibold flex items-center gap-1.5 text-xs">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                          Còn {currentSizeQty} sản phẩm sẵn có
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-stone-500 mt-1 leading-relaxed">
                      {isSelectedSizeOutOfStock
                        ? 'Sản phẩm đang được xưởng sản xuất bổ sung đợt mới.'
                        : 'Sẵn sàng đóng gói và giao nhanh 2-4 ngày toàn quốc.'}
                    </p>
                  </div>
                </div>

                <div className="text-right shrink-0 pl-3 border-l border-stone-200/70 hidden sm:block">
                  <span className="text-[10px] uppercase tracking-wider text-stone-400 block font-medium">
                    Tổng tồn
                  </span>
                  <span className="text-xs font-semibold text-ink">
                    {inv.stock} sp
                  </span>
                </div>
              </div>
            </div>

            {/* Quantity & CTA Actions */}
            <div className="space-y-3 mb-6">
              <div className="flex items-center gap-3">
                {/* Quantity Stepper */}
                <div
                  className={`flex items-center border border-stone-200 rounded-xl h-12 bg-white overflow-hidden shrink-0 shadow-2xs ${isOutOfStock ? 'opacity-40 pointer-events-none' : ''}`}
                >
                  <button
                    type="button"
                    id="qty-minus-btn"
                    onClick={() => quantity > 1 && setQuantity(quantity - 1)}
                    className="w-11 h-full flex items-center justify-center text-stone hover:text-ink hover:bg-neutral-100 transition cursor-pointer"
                    aria-label="Giảm số lượng"
                  >
                    <svg
                      className="w-3.5 h-3.5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 12h-15" />
                    </svg>
                  </button>
                  <span
                    id="qty-display"
                    className="w-10 text-center font-bold text-sm text-ink select-none"
                  >
                    {quantity}
                  </span>
                  <button
                    type="button"
                    id="qty-plus-btn"
                    onClick={() => quantity < 99 && setQuantity(quantity + 1)}
                    className="w-11 h-full flex items-center justify-center text-stone hover:text-ink hover:bg-neutral-100 transition cursor-pointer"
                    aria-label="Tăng số lượng"
                  >
                    <svg
                      className="w-3.5 h-3.5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M12 4.5v15m7.5-7.5h-15"
                      />
                    </svg>
                  </button>
                </div>

                {/* Add to Cart Primary Button */}
                <button
                  type="button"
                  id="add-to-cart-btn"
                  disabled={isOutOfStock}
                  onClick={() => handleAddToCart(false)}
                  className={`flex-grow h-12 px-6 ${
                    isOutOfStock
                      ? 'bg-stone-200 text-stone-400 border border-stone-300 cursor-not-allowed'
                      : 'bg-ink hover:bg-neutral-800 text-white cursor-pointer active:scale-[0.99] shadow-sm hover:shadow-md'
                  } rounded-xl text-xs sm:text-sm font-semibold tracking-wide uppercase transition-all duration-200 flex items-center justify-center gap-2`}
                >
                  {isOutOfStock ? (
                    <>
                      <svg
                        className="w-4 h-4 text-stone-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636"
                        />
                      </svg>
                      <span>Tạm Hết Hàng</span>
                    </>
                  ) : (
                    <>
                      <svg
                        className="w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25c-.67 0-1.19-.578-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007z"
                        />
                      </svg>
                      <span>Thêm Vào Giỏ Hàng</span>
                    </>
                  )}
                </button>

                {/* Wishlist Heart Button */}
                <button
                  type="button"
                  id="product-wishlist-toggle"
                  onClick={handleToggleWishlist}
                  className={`wishlist-btn w-12 h-12 rounded-xl border flex items-center justify-center transition duration-200 cursor-pointer shrink-0 ${
                    isWishlisted
                      ? 'is-active bg-white border-crimson/30 text-crimson'
                      : 'bg-white border-stone-200 text-stone hover:text-crimson hover:border-stone-300'
                  }`}
                  title="Lưu vào danh sách yêu thích"
                >
                  <svg
                    className="w-5 h-5 transition-transform"
                    fill={isWishlisted ? '#E60012' : 'none'}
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
              </div>

              {/* Buy Now Secondary Button */}
              <button
                type="button"
                id="buy-now-btn"
                disabled={isOutOfStock}
                onClick={() => handleAddToCart(true)}
                className={`w-full h-11 ${
                  isOutOfStock
                    ? 'bg-stone-100 text-stone-400 border border-stone-200 cursor-not-allowed'
                    : 'bg-white hover:bg-neutral-50 text-ink border border-ink/80 cursor-pointer'
                } rounded-xl text-xs sm:text-sm font-semibold tracking-wide uppercase transition duration-200 flex items-center justify-center gap-2`}
              >
                <span>
                  {isOutOfStock ? 'Sản Phẩm Đang Tạm Hết Hàng' : 'Mua Ngay (Thanh toán hỏa tốc)'}
                </span>
                {!isOutOfStock && (
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"
                    />
                  </svg>
                )}
              </button>

              {/* Back In Stock Trigger Link */}
              <div className="mt-2.5 text-center">
                <button
                  type="button"
                  id="btn-stock-alert-trigger"
                  onClick={handleOpenStockAlert}
                  className={`text-[11px] ${isOutOfStock ? 'text-crimson font-bold' : 'text-stone hover:text-ink'} transition inline-flex items-center gap-1 cursor-pointer`}
                >
                  <span>
                    🔔{' '}
                    {isOutOfStock
                      ? 'Báo tôi khi sản phẩm này có hàng trở lại'
                      : 'Bạn cần size hoặc màu khác? Báo tôi khi có hàng'}
                  </span>
                </button>
              </div>
            </div>

            {/* Value Proposition / Trust Badges */}
            <div className="grid grid-cols-2 gap-3 py-4 border-t border-b border-subtle text-stone text-xs">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-washi flex items-center justify-center shrink-0 text-ink">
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
                      d="M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 01-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 00-3.213-9.193 2.056 2.056 0 00-1.58-.86H14.25M16.5 18.75h-2.25m0-11.175V3.75c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75"
                    />
                  </svg>
                </div>
                <div>
                  <strong className="text-ink block font-medium">Miễn phí giao hàng</strong>
                  <span className="text-[11px]">Đơn hàng từ 499.000đ</span>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-washi flex items-center justify-center shrink-0 text-ink">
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
                      d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99"
                    />
                  </svg>
                </div>
                <div>
                  <strong className="text-ink block font-medium">30 ngày đổi trả</strong>
                  <span className="text-[11px]">Dễ dàng tại mọi showroom</span>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-washi flex items-center justify-center shrink-0 text-ink">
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
                      d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z"
                    />
                  </svg>
                </div>
                <div>
                  <strong className="text-ink block font-medium">100% Chính Hãng</strong>
                  <span className="text-[11px]">Bảo hành tiêu chuẩn H2T</span>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-washi flex items-center justify-center shrink-0 text-ink">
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
                      d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </div>
                <div>
                  <strong className="text-ink block font-medium">Hỗ trợ 24/7</strong>
                  <span className="text-[11px]">Tư vấn chọn size tận tâm</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 3. Product Tabs Section (Mô tả, Chất liệu, Kích thước) */}
        <div className="mt-16 sm:mt-24 pt-10 border-t border-subtle">
          {/* Tab Headers */}
          <div className="flex items-center gap-2 sm:gap-6 border-b border-subtle pb-px overflow-x-auto">
            <button
              type="button"
              data-tab-key="description"
              onClick={() => setActiveTab('description')}
              className={`tab-nav-btn pb-4 px-2 text-xs sm:text-sm font-semibold transition-all border-b-2 cursor-pointer ${
                activeTab === 'description'
                  ? 'border-ink text-ink'
                  : 'border-transparent text-stone hover:text-ink'
              }`}
            >
              Đặc Điểm & Triết Lý Thiết Kế
            </button>
            <button
              type="button"
              data-tab-key="materials"
              onClick={() => setActiveTab('materials')}
              className={`tab-nav-btn pb-4 px-2 text-xs sm:text-sm font-semibold transition-all border-b-2 cursor-pointer ${
                activeTab === 'materials'
                  ? 'border-ink text-ink'
                  : 'border-transparent text-stone hover:text-ink'
              }`}
            >
              Chất Liệu & Hướng Dẫn Giặt Ủi
            </button>
            <button
              type="button"
              data-tab-key="specs"
              onClick={() => setActiveTab('specs')}
              className={`tab-nav-btn pb-4 px-2 text-xs sm:text-sm font-semibold transition-all border-b-2 cursor-pointer ${
                activeTab === 'specs'
                  ? 'border-ink text-ink'
                  : 'border-transparent text-stone hover:text-ink'
              }`}
            >
              Thông Số Kích Cỡ Chi Tiết
            </button>
          </div>

          {/* Tab Content Panes */}
          <div className="py-8 text-stone leading-relaxed text-xs sm:text-sm" id="tab-content-area">
            {activeTab === 'materials' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <h3 className="text-sm font-bold text-ink uppercase tracking-wider mb-3">
                    Thành Phần Chất Liệu
                  </h3>
                  <p className="mb-4">
                    Sản phẩm được chế tác từ nguồn nguyên liệu tuyển chọn:{' '}
                    <strong className="text-ink">
                      {product.material || '100% Sợi Tự Nhiên Cao Cấp'}
                    </strong>
                    , mang lại cảm giác mềm mại, thoáng mát và có độ bền vượt trội theo thời gian.
                  </p>
                  <ul className="space-y-2 text-xs">
                    <li className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-ink"></span>
                      <span>Khả năng thấm hút mồ hôi và thoát nhiệt tối ưu.</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-ink"></span>
                      <span>Hạn chế xù lông và co rút sau nhiều lần giặt.</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-ink"></span>
                      <span>Thân thiện tuyệt đối với làn da nhạy cảm.</span>
                    </li>
                  </ul>
                </div>

                <div>
                  <h3 className="text-sm font-bold text-ink uppercase tracking-wider mb-3">
                    Hướng Dẫn Giặt & Bảo Quản
                  </h3>
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="p-3 rounded-xl border border-subtle bg-washi flex items-start gap-2.5">
                      <span className="text-base">🧺</span>
                      <div>
                        <strong className="text-ink block font-medium">Giặt máy</strong>
                        <span className="text-[11px] text-stone">
                          Nhiệt độ tối đa 30°C, chế độ nhẹ
                        </span>
                      </div>
                    </div>
                    <div className="p-3 rounded-xl border border-subtle bg-washi flex items-start gap-2.5">
                      <span className="text-base">🚫</span>
                      <div>
                        <strong className="text-ink block font-medium">Không tẩy</strong>
                        <span className="text-[11px] text-stone">Không dùng hóa chất chứa clo</span>
                      </div>
                    </div>
                    <div className="p-3 rounded-xl border border-subtle bg-washi flex items-start gap-2.5">
                      <span className="text-base">💨</span>
                      <div>
                        <strong className="text-ink block font-medium">Phơi trong bóng râm</strong>
                        <span className="text-[11px] text-stone">Tránh ánh nắng gắt trực tiếp</span>
                      </div>
                    </div>
                    <div className="p-3 rounded-xl border border-subtle bg-washi flex items-start gap-2.5">
                      <span className="text-base">⚡</span>
                      <div>
                        <strong className="text-ink block font-medium">Ủi nhiệt độ vừa</strong>
                        <span className="text-[11px] text-stone">
                          Nhiệt độ mặt bàn ủi dưới 150°C
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'specs' && (
              <div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-subtle text-ink font-semibold uppercase text-[11px]">
                        <th className="py-3 px-4 bg-washi rounded-l-lg">Kích Cỡ (Size)</th>
                        <th className="py-3 px-4 bg-washi">Rộng Vai (cm)</th>
                        <th className="py-3 px-4 bg-washi">Vòng Ngực (cm)</th>
                        <th className="py-3 px-4 bg-washi">Dài Áo (cm)</th>
                        <th className="py-3 px-4 bg-washi rounded-r-lg">Dài Tay (cm)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-subtle/60 text-stone">
                      <tr>
                        <td className="py-3 px-4 font-semibold text-ink">S</td>
                        <td className="py-3 px-4">44</td>
                        <td className="py-3 px-4">98</td>
                        <td className="py-3 px-4">68</td>
                        <td className="py-3 px-4">21</td>
                      </tr>
                      <tr>
                        <td className="py-3 px-4 font-semibold text-ink">M</td>
                        <td className="py-3 px-4">46</td>
                        <td className="py-3 px-4">102</td>
                        <td className="py-3 px-4">70</td>
                        <td className="py-3 px-4">22</td>
                      </tr>
                      <tr>
                        <td className="py-3 px-4 font-semibold text-ink">L</td>
                        <td className="py-3 px-4">48</td>
                        <td className="py-3 px-4">106</td>
                        <td className="py-3 px-4">72</td>
                        <td className="py-3 px-4">23</td>
                      </tr>
                      <tr>
                        <td className="py-3 px-4 font-semibold text-ink">XL</td>
                        <td className="py-3 px-4">50</td>
                        <td className="py-3 px-4">110</td>
                        <td className="py-3 px-4">74</td>
                        <td className="py-3 px-4">24</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <p className="text-[11px] text-stone mt-3 italic">
                  * Thông số thực tế có thể chênh lệch 1 - 2 cm do đặc tính độ co giãn tự nhiên của
                  sợi vải.
                </p>
              </div>
            )}

            {activeTab === 'description' && (
              <div className="space-y-4">
                <p>
                  Lấy cảm hứng từ triết lý <strong>LifeWear tối giản Nhật Bản</strong>, mẫu{' '}
                  <strong>{product.name}</strong> mang đến sự cân bằng hoàn hảo giữa tính thẩm mỹ
                  trang nhã và công năng ứng dụng thường nhật.
                </p>
                <p>
                  Đường nét may cắt sắc sảo, phom dáng chuẩn mực vừa vặn giúp tôn vinh đường nét
                  người mặc mà vẫn đảm bảo sự linh hoạt, tự do trong từng cử động.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                  <div className="p-4 rounded-xl bg-washi border border-stone-200/50">
                    <h4 className="text-xs font-bold text-ink uppercase mb-1">
                      Phong Cách Tinh Tế
                    </h4>
                    <p className="text-xs text-stone">
                      Dễ dàng phối đồ linh hoạt trong mọi hoàn cảnh, từ nơi công sở thanh lịch đến
                      những buổi gặp gỡ cuối tuần.
                    </p>
                  </div>
                  <div className="p-4 rounded-xl bg-washi border border-stone-200/50">
                    <h4 className="text-xs font-bold text-ink uppercase mb-1">Độ Bền Vượt Trội</h4>
                    <p className="text-xs text-stone">
                      Chất lượng đường may 2 kim gia cố các điểm chịu lực, duy trì chuẩn phom dáng
                      sau thời gian dài sử dụng.
                    </p>
                  </div>
                  <div className="p-4 rounded-xl bg-washi border border-stone-200/50">
                    <h4 className="text-xs font-bold text-ink uppercase mb-1">
                      Thân Thiện Môi Trường
                    </h4>
                    <p className="text-xs text-stone">
                      Quy trình sản xuất tuân thủ tiêu chuẩn tiết kiệm nước và hạn chế tối đa rác
                      thải dệt nhuộm.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* 4. Customer Reviews Section */}
        <div className="mt-12 pt-10 border-t border-subtle">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-ink mb-1">
                Đánh Giá Từ Khách Hàng
              </h2>
              <p className="text-xs text-stone">
                Phản hồi thực tế từ những khách hàng đã mua và trải nghiệm sản phẩm.
              </p>
            </div>

            <button
              type="button"
              id="write-review-btn"
              onClick={handleOpenReviewModal}
              className="px-5 py-2.5 bg-white hover:bg-neutral-50 text-ink border border-ink/40 rounded-xl text-xs font-semibold transition cursor-pointer self-start sm:self-auto"
            >
              Viết đánh giá của bạn
            </button>
          </div>

          {/* Rating Overview & Breakdown Grid */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 p-6 bg-washi rounded-2xl border border-stone-200/60 mb-8">
            {/* Overall Score */}
            <div className="md:col-span-4 flex flex-col items-center justify-center text-center p-4 border-b md:border-b-0 md:border-r border-stone-200">
              <span className="text-4xl sm:text-5xl font-extrabold text-ink mb-2">
                {dbReviewsSummary?.averageRating || product.rating || 5.0}
              </span>
              <div className="flex items-center text-amber-500 mb-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <svg
                    key={star}
                    className={`w-4 h-4 ${(dbReviewsSummary?.averageRating || product.rating || 5) >= star ? 'fill-current text-amber-500' : 'text-stone-300'}`}
                    viewBox="0 0 20 20"
                  >
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                ))}
              </div>
              <span className="text-xs text-stone">
                Dựa trên{' '}
                {dbReviewsSummary?.totalReviews
                  ? `${dbReviewsSummary.totalReviews} đánh giá thực tế`
                  : `${Math.floor((product.salesCount || 1000) / 10)} lượt mua đã xác thực`}
              </span>
            </div>

            {/* Rating Distribution Bars */}
            <div className="md:col-span-8 flex flex-col justify-center gap-2">
              {[5, 4, 3, 2, 1].map((stars) => {
                const pct =
                  dbReviewsSummary?.starPercentages?.[stars] !== undefined
                    ? dbReviewsSummary.starPercentages[stars]
                    : stars === 5
                      ? 100
                      : 0;
                const count =
                  dbReviewsSummary?.starCounts?.[stars] !== undefined
                    ? `${dbReviewsSummary.starCounts[stars]} lượt`
                    : `${pct}%`;
                return (
                  <div key={stars} className="flex items-center gap-3 text-xs">
                    <span className="w-12 text-stone font-medium">{stars} sao</span>
                    <div className="flex-grow h-2 bg-stone-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-amber-500 rounded-full transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      ></div>
                    </div>
                    <span className="w-8 text-right text-stone text-[11px]">{count}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Review Cards List */}
          <div className="space-y-4">
            {allReviews.map((rev, idx) => (
              <div
                key={idx}
                className="p-5 rounded-2xl border border-subtle bg-white hover:border-ink/20 transition-all shadow-2xs"
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-3">
                    {rev.avatar ? (
                      <img
                        src={resolveAvatarUrl(rev.avatar)}
                        alt={rev.name}
                        className="w-8 h-8 rounded-full object-cover border border-stone-200 shrink-0 shadow-2xs"
                        onError={(e) => {
                          e.currentTarget.outerHTML = `<div class="w-8 h-8 rounded-full bg-ink text-white font-bold text-xs flex items-center justify-center uppercase shrink-0">${(rev.name || 'H').charAt(0)}</div>`;
                        }}
                      />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-ink text-white font-bold text-xs flex items-center justify-center uppercase shrink-0">
                        {(rev.name || 'H').charAt(0)}
                      </div>
                    )}
                    <div>
                      <strong className="text-xs font-semibold text-ink block">{rev.name}</strong>
                      <span className="text-[10px] text-emerald-600 font-medium flex items-center gap-1">
                        <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                          <path
                            fillRule="evenodd"
                            d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                            clipRule="evenodd"
                          />
                        </svg>
                        Đã mua hàng chính hãng
                      </span>
                    </div>
                  </div>
                  <span className="text-[11px] text-stone">{rev.date}</span>
                </div>

                <div className="flex items-center gap-2 mb-2">
                  <div className="flex text-amber-500">
                    {Array(rev.stars)
                      .fill(0)
                      .map((_, sIdx) => (
                        <svg key={sIdx} className="w-3.5 h-3.5 fill-current" viewBox="0 0 20 20">
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                      ))}
                  </div>
                  <span className="text-[11px] text-stone font-mono">{rev.variant}</span>
                </div>

                <p className="text-xs text-ink/90 leading-relaxed">{rev.comment}</p>
              </div>
            ))}
          </div>
        </div>

        {/* 5. Related Products Section (Có thể bạn cũng thích) */}
        <div className="mt-16 sm:mt-24 pt-10 border-t border-subtle">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-ink">Gợi Ý Phối Đồ Phù Hợp</h2>
              <p className="text-xs text-stone mt-1">
                Hoàn thiện phong cách hàng ngày cùng các thiết kế hài hòa trong cùng bộ sưu tập.
              </p>
            </div>
            <Link
              to={`/catalog?gender=${product.gender}`}
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-ink hover:text-crimson transition group"
            >
              <span>Xem tất cả</span>
              <span className="transition-transform group-hover:translate-x-1">&rarr;</span>
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3.5 sm:gap-5">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      </div>

      {/* 6. Mobile Sticky Bottom Action Bar */}
      <div className="md:hidden fixed bottom-0 inset-x-0 z-50 bg-white/95 backdrop-blur-md border-t border-stone-200/90 px-4 py-2.5 flex items-center justify-between gap-3 shadow-[0_-4px_20px_rgba(0,0,0,0.08)]">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <img
            src={galleryImages[activeImageIndex] || product.coverImage || product.image || ''}
            alt={product.name}
            className="w-12 h-12 rounded-xl object-cover border border-black/10 shrink-0"
          />
          <div className="min-w-0">
            <div className="text-xs font-bold text-ink truncate">{formatPrice(product.price)}</div>
            <div className="text-[11px] text-stone truncate flex items-center gap-1.5 mt-0.5">
              <span
                className="inline-block w-2.5 h-2.5 rounded-full border border-black/15 shrink-0"
                style={{ backgroundColor: selectedColorHex }}
              ></span>
              <span className="truncate">
                {selectedSize} · {getColorName(selectedColorHex)}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            id="mobile-sticky-wishlist-btn"
            onClick={handleToggleWishlist}
            className="w-11 h-11 rounded-xl border border-stone-200 flex items-center justify-center text-stone hover:text-crimson hover:border-stone-300 transition cursor-pointer active:scale-95 shrink-0"
            title="Yêu thích"
          >
            <svg
              className="w-5 h-5"
              fill={isWishlisted ? '#E60012' : 'none'}
              stroke={isWishlisted ? '#E60012' : 'currentColor'}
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

          <button
            type="button"
            id="mobile-buy-btn"
            disabled={isOutOfStock}
            onClick={() => handleAddToCart(false)}
            className={`h-11 px-5 ${
              isOutOfStock
                ? 'bg-stone-300 text-stone-500 cursor-not-allowed'
                : 'bg-ink hover:bg-neutral-800 text-white active:scale-95 shadow-xs'
            } text-xs font-semibold rounded-xl uppercase tracking-wider transition flex items-center gap-1.5 shrink-0 cursor-pointer`}
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25c-.67 0-1.19-.578-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007z"
              />
            </svg>
            <span>{isOutOfStock ? 'Hết Hàng' : 'Thêm Vào Giỏ'}</span>
          </button>
        </div>
      </div>

      {/* 7. Size Guide Modal Popup */}
      {isSizeModalOpen && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center p-4 bg-ink/60 backdrop-blur-xs transition-opacity duration-300">
          <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-stone-200 p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-subtle mb-4">
              <div>
                <h3 className="text-base font-bold text-ink">Bảng Quy Đổi Kích Cỡ Chuẩn</h3>
                <p className="text-xs text-stone">Gợi ý chọn size dựa theo chiều cao và cân nặng</p>
              </div>
              <button
                type="button"
                id="close-size-modal-btn"
                onClick={() => setIsSizeModalOpen(false)}
                className="p-1 rounded-lg text-stone hover:text-ink hover:bg-neutral-100 transition cursor-pointer"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="overflow-x-auto mb-6">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-subtle text-ink font-semibold uppercase text-[11px] bg-washi">
                    <th className="py-2.5 px-3">Size</th>
                    <th className="py-2.5 px-3">Chiều Cao</th>
                    <th className="py-2.5 px-3">Cân Nặng</th>
                    <th className="py-2.5 px-3">Vòng Ngực</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-subtle text-stone">
                  <tr>
                    <td className="py-2.5 px-3 font-bold text-ink">S</td>
                    <td className="py-2.5 px-3">1m55 - 1m65</td>
                    <td className="py-2.5 px-3">48kg - 56kg</td>
                    <td className="py-2.5 px-3">86 - 92 cm</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-3 font-bold text-ink">M</td>
                    <td className="py-2.5 px-3">1m65 - 1m72</td>
                    <td className="py-2.5 px-3">57kg - 65kg</td>
                    <td className="py-2.5 px-3">92 - 98 cm</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-3 font-bold text-ink">L</td>
                    <td className="py-2.5 px-3">1m72 - 1m78</td>
                    <td className="py-2.5 px-3">66kg - 74kg</td>
                    <td className="py-2.5 px-3">98 - 104 cm</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-3 font-bold text-ink">XL</td>
                    <td className="py-2.5 px-3">1m78 - 1m85</td>
                    <td className="py-2.5 px-3">75kg - 84kg</td>
                    <td className="py-2.5 px-3">104 - 110 cm</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-3 font-bold text-ink">XXL</td>
                    <td className="py-2.5 px-3">1m80 - 1m90</td>
                    <td className="py-2.5 px-3">85kg - 95kg</td>
                    <td className="py-2.5 px-3">110 - 118 cm</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="p-3.5 bg-washi rounded-xl text-xs text-stone space-y-1">
              <strong className="text-ink block">Mẹo chọn size chuẩn:</strong>
              <p>
                • Nếu thông số của bạn nằm giữa 2 size, hãy chọn size lớn hơn để có form mặc thoải
                mái theo tinh thần LifeWear.
              </p>
              <p>
                • Bạn cần tư vấn thêm? Liên hệ ngay Hotline miễn phí: <strong>1800 6868</strong>.
              </p>
            </div>

            <div className="mt-5 text-right">
              <button
                type="button"
                id="confirm-size-modal-btn"
                onClick={() => setIsSizeModalOpen(false)}
                className="px-5 py-2.5 bg-ink hover:bg-neutral-800 text-white rounded-xl text-xs font-semibold uppercase tracking-wider transition cursor-pointer"
              >
                Đã hiểu
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

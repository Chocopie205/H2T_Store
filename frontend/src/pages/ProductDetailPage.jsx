import React, { useState } from "react";
import { useShop } from "../context/ShopContext";
import ProductCard from "../components/ProductCard";
import {
  Heart,
  ShoppingBag,
  Truck,
  RotateCcw,
  ShieldCheck,
  ChevronRight,
  Check,
  X,
  Ruler,
  Star,
  Sparkles,
  CreditCard,
  CheckCircle2,
  Gift,
  ArrowRight,
  Share2
} from "lucide-react";

export default function ProductDetailPage() {
  const {
    selectedProductId,
    PRODUCTS,
    products,
    addToCart,
    toggleWishlist,
    isInWishlist,
    formatVND,
    navigateTo,
    showToast,
    language,
    t,
  } = useShop();

  const allProducts = products || PRODUCTS || [];
  const product =
    allProducts.find((p) => p.id === selectedProductId) || allProducts[0];

  const [activeImage, setActiveImage] = useState(product.image);
  const [selectedColor, setSelectedColor] = useState(
    product.colors?.[0]?.name || "Đen Onyx"
  );
  const [selectedSize, setSelectedSize] = useState(product.sizes?.[0] || "M");
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState("DESCRIPTION"); // 'DESCRIPTION' | 'CARE' | 'SHIPPING'

  const isFavorite = isInWishlist(product.id);
  const recommended = allProducts
    .filter((p) => p.id !== product.id && p.category === product.category)
    .slice(0, 4);

  const handleBuyNow = () => {
    addToCart(product, selectedColor, selectedSize, quantity);
    navigateTo("checkout");
  };

  const handleAddToCart = () => {
    addToCart(product, selectedColor, selectedSize, quantity);
    showToast(
      language === "vi"
        ? `ĐÃ THÊM "${product.name}" VÀO GIỎ HÀNG THÀNH CÔNG!`
        : `ADDED "${product.name}" TO YOUR BAG!`
    );
  };

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      showToast(language === "vi" ? "ĐÃ SAO CHÉP LIÊN KẾT SẢN PHẨM" : "PRODUCT LINK COPIED");
    }
  };

  const galleryImages = product.gallery || [
    product.image,
    "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?q=80&w=1000&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?q=80&w=1000&auto=format&fit=crop"
  ];

  const discountPercent = product.originalPrice
    ? Math.round(
        ((product.originalPrice - product.price) / product.originalPrice) * 100
      )
    : null;

  return (
    <div className="bg-[#F8F9FB] text-neutral-900 min-h-screen font-sans selection:bg-black selection:text-white pb-24">
      
      {/* 1. BREADCRUMB NAVIGATION */}
      <div className="bg-white border-b border-neutral-200/80 py-3.5 px-4 md:px-8 shadow-2xs">
        <div className="max-w-[1440px] mx-auto text-xs text-neutral-500 flex items-center space-x-2">
          <button
            onClick={() => navigateTo("home")}
            className="hover:text-black transition font-semibold"
          >
            {language === "vi" ? "Trang chủ" : "Home"}
          </button>
          <span className="text-neutral-300">/</span>
          <button
            onClick={() => navigateTo("catalog", product.category)}
            className="hover:text-black uppercase transition font-semibold"
          >
            {product.category}
          </button>
          <span className="text-neutral-300">/</span>
          <span className="text-neutral-900 font-bold line-clamp-1">
            {language === "en" ? product.nameEn || product.name : product.name}
          </span>
        </div>
      </div>

      {/* 2. MAIN PDP PRODUCT CONTAINER */}
      <div className="max-w-[1440px] mx-auto px-4 md:px-8 pt-8 space-y-16">
        
        <div className="bg-white p-6 sm:p-10 rounded-3xl border border-neutral-200/80 shadow-md">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
            
            {/* Left Column: Image Gallery (7 Cols) */}
            <div className="lg:col-span-7 flex flex-col-reverse md:flex-row gap-4">
              
              {/* Thumbnails list */}
              <div className="flex md:flex-col gap-3 overflow-x-auto md:overflow-y-auto shrink-0 pb-2 md:pb-0">
                {galleryImages.map((imgUrl, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImage(imgUrl)}
                    className={`w-16 h-20 md:w-20 md:h-24 rounded-xl bg-neutral-50 border-2 transition-all duration-200 overflow-hidden shrink-0 ${
                      activeImage === imgUrl
                        ? "border-black shadow-md scale-105"
                        : "border-neutral-200 hover:border-neutral-400 opacity-70 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={imgUrl}
                      alt={`${product.name} thumbnail ${idx + 1}`}
                      className="w-full h-full object-cover object-center"
                    />
                  </button>
                ))}
              </div>

              {/* Main Active Image with Zoom aesthetic */}
              <div className="flex-1 bg-neutral-50 aspect-[4/5] rounded-2xl overflow-hidden border border-neutral-200/80 relative shadow-inner group">
                <img
                  src={activeImage}
                  alt={product.name}
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                />

                {/* Floating Discount Tag if on sale */}
                {discountPercent ? (
                  <div className="absolute top-4 left-4 z-10 bg-gradient-to-r from-red-600 to-rose-600 text-white text-xs font-black px-3.5 py-1.5 rounded-full shadow-lg uppercase tracking-wider flex items-center gap-1.5">
                    <Sparkles size={12} />
                    <span>SALE -{discountPercent}%</span>
                  </div>
                ) : null}

                {/* Share Floating Button */}
                <button
                  onClick={handleShare}
                  className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-white/90 backdrop-blur-md text-neutral-700 hover:text-black hover:bg-white shadow-md flex items-center justify-center transition"
                  title="Chia sẻ sản phẩm"
                >
                  <Share2 size={15} />
                </button>
              </div>

            </div>

            {/* Right Column: Details, Sizes, Price, Actions (5 Cols) */}
            <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
              
              <div className="space-y-4">
                {/* Tag & Rating row */}
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black uppercase tracking-widest bg-amber-100 text-amber-900 border border-amber-300/80 px-3 py-1 rounded-full">
                    {product.tag || "EDITORIAL 2026"}
                  </span>
                  
                  <div className="flex items-center gap-1.5 text-xs text-neutral-600 font-bold">
                    <div className="flex text-amber-500">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} size={13} className="fill-amber-500 text-amber-500" />
                      ))}
                    </div>
                    <span>({product.reviewsCount || 128} {language === "vi" ? "Đánh giá" : "Reviews"})</span>
                  </div>
                </div>

                {/* Product Title */}
                <h1 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-neutral-950 leading-snug">
                  {language === "en" ? product.nameEn || product.name : product.name}
                </h1>

                {/* Price Row */}
                <div className="bg-neutral-50 p-4 rounded-2xl border border-neutral-200/80 space-y-2">
                  <div className="flex items-baseline space-x-3">
                    <span className="text-2xl sm:text-3xl font-black text-neutral-950 font-mono tracking-tight">
                      {formatVND(product.price)}
                    </span>
                    {product.originalPrice && (
                      <span className="text-sm text-neutral-400 line-through font-mono font-medium">
                        {formatVND(product.originalPrice)}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 text-[11px] text-amber-800 font-bold">
                    <CreditCard size={13} />
                    <span>{language === "vi" ? "Trả góp 0% qua thẻ tín dụng chỉ từ" : "0% Installment from"} {formatVND(Math.round(product.price / 3))}/tháng</span>
                  </div>
                </div>

                {/* Color Swatches */}
                <div className="space-y-2.5 pt-2 border-t border-neutral-100">
                  <div className="flex justify-between items-center text-xs font-bold">
                    <span className="text-neutral-700 uppercase tracking-wider">
                      {language === "vi" ? "MÀU SẮC" : "COLOR"}: <strong className="text-black">{selectedColor}</strong>
                    </span>
                  </div>
                  
                  <div className="flex space-x-3">
                    {[
                      { name: "Đen Onyx", hex: "#111111" },
                      { name: "Xám Xi Măng", hex: "#4A4A4A" },
                      { name: "Trắng Tinh Khôi", hex: "#FFFFFF" },
                      { name: "Xanh Indigo", hex: "#1C2841" }
                    ].map((c, i) => (
                      <button
                        key={i}
                        onClick={() => setSelectedColor(c.name)}
                        className={`w-9 h-9 rounded-full border-2 transition-all flex items-center justify-center shadow-xs ${
                          selectedColor === c.name
                            ? "border-black ring-2 ring-amber-400 ring-offset-2 scale-110"
                            : "border-neutral-300 hover:scale-105"
                        }`}
                        style={{ backgroundColor: c.hex }}
                        title={c.name}
                      >
                        {selectedColor === c.name && (
                          <Check
                            size={14}
                            className={c.hex === "#FFFFFF" ? "text-black" : "text-white"}
                          />
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Size Selector & Size Guide Link */}
                <div className="space-y-2.5 pt-2 border-t border-neutral-100">
                  <div className="flex justify-between items-center text-xs font-bold">
                    <span className="text-neutral-700 uppercase tracking-wider">
                      {language === "vi" ? "KÍCH THƯỚC (SIZE)" : "SIZE"}: <strong className="text-black">{selectedSize}</strong>
                    </span>
                    <button
                      onClick={() => navigateTo("size-guide")}
                      className="text-amber-700 hover:text-amber-900 text-xs font-bold uppercase tracking-wider flex items-center gap-1 transition"
                    >
                      <Ruler size={13} /> {language === "vi" ? "Bảng Tính Size Chuẩn" : "Size Guide"}
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-2.5">
                    {(product.sizes || ["S", "M", "L", "XL"]).map((sz) => (
                      <button
                        key={sz}
                        onClick={() => setSelectedSize(sz)}
                        className={`min-w-[48px] py-2.5 px-4 rounded-xl text-xs font-black uppercase tracking-wider border transition-all ${
                          selectedSize === sz
                            ? "bg-black text-white border-black shadow-md scale-105"
                            : "bg-white text-neutral-800 border-neutral-200 hover:border-black"
                        }`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Quantity & Actions */}
                <div className="space-y-3 pt-3 border-t border-neutral-100">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center border border-neutral-300 rounded-xl bg-neutral-50 overflow-hidden">
                      <button
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        className="px-3.5 py-2.5 text-sm font-black hover:bg-neutral-200 transition"
                      >
                        -
                      </button>
                      <span className="px-4 py-2.5 font-mono text-xs font-black text-black">
                        {quantity}
                      </span>
                      <button
                        onClick={() => setQuantity(quantity + 1)}
                        className="px-3.5 py-2.5 text-sm font-black hover:bg-neutral-200 transition"
                      >
                        +
                      </button>
                    </div>

                    <button
                      onClick={() => toggleWishlist(product.id)}
                      className={`p-3 rounded-xl border transition-all ${
                        isFavorite
                          ? "bg-red-50 text-red-600 border-red-200 shadow-xs"
                          : "bg-white text-neutral-600 border-neutral-300 hover:border-black"
                      }`}
                      title={language === "vi" ? "Lưu yêu thích" : "Wishlist"}
                    >
                      <Heart size={18} className={isFavorite ? "fill-red-500" : ""} />
                    </button>
                  </div>

                  {/* Dual Action Buttons */}
                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <button
                      onClick={handleAddToCart}
                      className="bg-neutral-100 hover:bg-neutral-200 text-neutral-950 py-3.5 rounded-xl text-xs font-black uppercase tracking-wider transition flex items-center justify-center gap-2 border border-neutral-300"
                    >
                      <ShoppingBag size={15} />
                      <span>{language === "vi" ? "THÊM VÀO GIỎ" : "ADD TO BAG"}</span>
                    </button>

                    <button
                      onClick={handleBuyNow}
                      className="bg-black hover:bg-neutral-800 text-white py-3.5 rounded-xl text-xs font-black uppercase tracking-wider transition shadow-md flex items-center justify-center gap-2 hover:scale-[1.02]"
                    >
                      <span>{language === "vi" ? "MUA NGAY" : "BUY NOW"}</span>
                      <ArrowRight size={15} />
                    </button>
                  </div>
                </div>

              </div>

              {/* 4 Guarantees Quick Box */}
              <div className="grid grid-cols-2 gap-2.5 pt-4 text-[11px] font-bold text-neutral-700 bg-neutral-50 p-4 rounded-2xl border border-neutral-200/80">
                <div className="flex items-center gap-1.5"><CheckCircle2 size={14} className="text-emerald-600 shrink-0" /> Đổi trả 15 ngày tận nhà</div>
                <div className="flex items-center gap-1.5"><CheckCircle2 size={14} className="text-emerald-600 shrink-0" /> Freeship đơn từ 1.5M</div>
                <div className="flex items-center gap-1.5"><CheckCircle2 size={14} className="text-emerald-600 shrink-0" /> 100% Sợi Supima Organic</div>
                <div className="flex items-center gap-1.5"><CheckCircle2 size={14} className="text-emerald-600 shrink-0" /> Chỉnh may gấu miễn phí</div>
              </div>

            </div>

          </div>
        </div>

        {/* 3. TABS: DESCRIPTION, CARE, SHIPPING, REVIEWS */}
        <div className="bg-white p-8 sm:p-12 rounded-3xl border border-neutral-200/80 shadow-md space-y-6">
          <div className="flex flex-wrap items-center gap-4 sm:gap-6 border-b border-neutral-200 pb-3">
            <button
              onClick={() => setActiveTab("DESCRIPTION")}
              className={`pb-2 text-xs font-black uppercase tracking-wider transition relative ${
                activeTab === "DESCRIPTION"
                  ? "text-black border-b-2 border-black"
                  : "text-neutral-500 hover:text-black"
              }`}
            >
              {language === "vi" ? "Mô Tả Sản Phẩm" : "Product Description"}
            </button>
            <button
              onClick={() => setActiveTab("CARE")}
              className={`pb-2 text-xs font-black uppercase tracking-wider transition relative ${
                activeTab === "CARE"
                  ? "text-black border-b-2 border-black"
                  : "text-neutral-500 hover:text-black"
              }`}
            >
              {language === "vi" ? "Chất Liệu & Giặt Ủi" : "Fabric & Care"}
            </button>
            <button
              onClick={() => setActiveTab("SHIPPING")}
              className={`pb-2 text-xs font-black uppercase tracking-wider transition relative ${
                activeTab === "SHIPPING"
                  ? "text-black border-b-2 border-black"
                  : "text-neutral-500 hover:text-black"
              }`}
            >
              {language === "vi" ? "Vận Chuyển & Đóng Gói" : "Shipping & Packaging"}
            </button>
            <button
              onClick={() => setActiveTab("REVIEWS")}
              className={`pb-2 text-xs font-black uppercase tracking-wider transition relative flex items-center gap-1.5 ${
                activeTab === "REVIEWS"
                  ? "text-black border-b-2 border-black"
                  : "text-neutral-500 hover:text-black"
              }`}
            >
              <span>{language === "vi" ? "Đánh Giá Khách Hàng" : "Client Reviews"}</span>
              <span className="bg-amber-100 text-amber-900 text-[10px] font-bold px-2 py-0.5 rounded-full">
                ★ 5.0
              </span>
            </button>
          </div>

          <div className="text-xs sm:text-sm text-neutral-600 leading-relaxed font-normal space-y-4">
            {activeTab === "DESCRIPTION" && (
              <>
                <p>
                  {product.description ||
                    "Thiết kế cao cấp từ H2T Fashion mang phong cách Minimal Luxury đương đại. Từng đường kim mũi chỉ, cấu trúc ve áo và độ rũ tự nhiên của chất liệu vải được nghiên cứu kỹ lưỡng để mang lại cảm giác thoải mái tối đa và sự lịch lãm cho người mặc."}
                </p>
                <p>
                  Phù hợp cho cả môi trường công sở sang trọng, các buổi gặp gỡ đối tác quan trọng hoặc dạo phố cuối tuần đầy phóng khoáng.
                </p>
              </>
            )}

            {activeTab === "CARE" && (
              <ul className="list-disc pl-5 space-y-1.5">
                <li>Chất liệu: 100% Organic Supima Cotton dệt mật độ cao kết hợp sợi lụa tự nhiên.</li>
                <li>Giặt tay hoặc giặt máy ở chế độ nhẹ (Delicate Cycle) với nước lạnh dưới 30°C.</li>
                <li>Không sử dụng chất tẩy rửa chứa Clo hoặc chất làm trắng mạnh.</li>
                <li>Ủi ở nhiệt độ trung bình (dưới 150°C), nên sử dụng bàn là hơi nước.</li>
              </ul>
            )}

            {activeTab === "SHIPPING" && (
              <p>
                Sản phẩm được đóng gói trong hộp quà Signature Box cao cấp chống va đập, bọc giấy nến thơm và túi bảo quản chống bụi sinh học. Giao hàng hỏa tốc trong 2-4h tại Hà Nội & TP.HCM, và 1-2 ngày đối với các tỉnh thành khác trên toàn quốc.
              </p>
            )}

            {activeTab === "REVIEWS" && (
              <div className="space-y-6">
                <div className="bg-neutral-50 p-6 rounded-2xl border border-neutral-200 space-y-4">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-neutral-200 pb-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-2xl font-black text-black">5.0 / 5.0</span>
                        <div className="flex text-amber-500">
                          {[...Array(5)].map((_, i) => (
                            <Star key={i} size={16} className="fill-amber-500 text-amber-500" />
                          ))}
                        </div>
                      </div>
                      <span className="text-xs text-neutral-500">
                        100% {language === "vi" ? "khách hàng đánh giá hài lòng về phom dáng & chất lượng vải" : "verified buyers recommend this garment"}
                      </span>
                    </div>
                  </div>

                  {/* Sample Reviews */}
                  <div className="space-y-3 pt-2">
                    <div className="bg-white p-4 rounded-xl border border-neutral-200/80 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-black">Nguyễn Hải Đăng</span>
                        <span className="text-emerald-700 font-bold text-[10px] bg-emerald-50 px-2 py-0.5 rounded-full">Đã mua hàng ✓</span>
                      </div>
                      <div className="flex text-amber-400">★★★★★</div>
                      <p className="text-xs text-neutral-600">
                        "Áo mặc rất đứng phom và mát, chất liệu vải sợi tự nhiên thoáng khí, giao hàng hỏa tốc 2 tiếng nhận được ngay tại Hà Nội."
                      </p>
                    </div>

                    <div className="bg-white p-4 rounded-xl border border-neutral-200/80 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-black">Vũ Minh Trí</span>
                        <span className="text-emerald-700 font-bold text-[10px] bg-emerald-50 px-2 py-0.5 rounded-full">Đã mua hàng ✓</span>
                      </div>
                      <div className="flex text-amber-400">★★★★★</div>
                      <p className="text-xs text-neutral-600">
                        "Đóng gói hộp quà đẹp như mua ở boutique cao cấp, có kèm thiệp cảm ơn và túi thơm. 10/10 điểm cho H2T!"
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* 4. RECOMMENDED PRODUCTS */}
        {recommended.length > 0 && (
          <div className="space-y-6">
            <div className="flex justify-between items-end border-b border-neutral-200 pb-3">
              <div>
                <span className="text-[10px] font-black uppercase tracking-widest text-neutral-400 block">
                  COMPLETE THE LOOK
                </span>
                <h3 className="text-xl font-black uppercase tracking-tight text-neutral-950">
                  {language === "vi" ? "SẢN PHẨM GỢI Ý CÙNG PHONG CÁCH" : "SIMILAR RECOMMENDATIONS"}
                </h3>
              </div>
              <button
                onClick={() => navigateTo("catalog", product.category)}
                className="text-xs font-bold text-neutral-500 hover:text-black uppercase transition"
              >
                {language === "vi" ? "Xem tất cả" : "View All"}
              </button>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              {recommended.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </div>
        )}

      </div>

    </div>
  );
}

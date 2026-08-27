import React, { useState } from "react";
import { useShop } from "../context/ShopContext";
import ProductCard from "../components/ProductCard";
import {
  Heart,
  ShoppingBag,
  Truck,
  RefreshCw,
  ShieldCheck,
  ChevronRight,
  Check,
  X,
  Ruler,
} from "lucide-react";

export default function ProductDetailPage() {
  const {
    selectedProductId,
    PRODUCTS,
    addToCart,
    toggleWishlist,
    isInWishlist,
    formatVND,
    navigateTo,
    language,
    t,
  } = useShop();

  const product =
    PRODUCTS.find((p) => p.id === selectedProductId) || PRODUCTS[0];

  const [activeImage, setActiveImage] = useState(product.image);
  const [selectedColor, setSelectedColor] = useState(
    product.colors[0]?.name || "",
  );
  const [selectedSize, setSelectedSize] = useState(product.sizes[0] || "M");
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState("DESCRIPTION");
  const [showSizeGuide, setShowSizeGuide] = useState(false);

  const isFavorite = isInWishlist(product.id);
  const recommended = PRODUCTS.filter(
    (p) => p.id !== product.id && p.category === product.category,
  ).slice(0, 4);

  const handleBuyNow = () => {
    addToCart(product, selectedColor, selectedSize, quantity);
    navigateTo("checkout");
  };

  const discountPercent = product.originalPrice
    ? Math.round(
        ((product.originalPrice - product.price) / product.originalPrice) * 100,
      )
    : null;

  return (
    <div className="max-w-[1440px] mx-auto px-4 md:px-8 py-8 font-sans text-black">
      {/* Breadcrumb Navigation */}
      <nav className="flex items-center space-x-2 text-xs uppercase tracking-wider text-neutral-400 mb-8 font-semibold">
        <button
          onClick={() => navigateTo("home")}
          className="hover:text-black transition"
        >
          {language === "vi" ? "TRANG CHỦ" : "HOME"}
        </button>
        <ChevronRight size={12} />
        <button
          onClick={() => navigateTo("catalog", product.category)}
          className="hover:text-black transition"
        >
          {product.category}
        </button>
        <ChevronRight size={12} />
        <span className="text-black font-bold truncate max-w-xs">
          {product.name}
        </span>
      </nav>

      {/* Main PDP Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 mb-20">
        {/* Left Column: Image Gallery */}
        <div className="lg:col-span-7 flex flex-col-reverse md:flex-row gap-4">
          {/* Thumbnails list */}
          <div className="flex md:flex-col gap-3 shrink-0 overflow-x-auto md:overflow-y-auto max-h-[600px] no-scrollbar">
            {(product.gallery || [product.image]).map((imgUrl, idx) => (
              <button
                key={idx}
                onClick={() => setActiveImage(imgUrl)}
                className={`w-20 h-24 bg-[#FAFAFA] border transition shrink-0 overflow-hidden ${
                  activeImage === imgUrl
                    ? "border-black ring-1 ring-black"
                    : "border-neutral-200 hover:border-black"
                }`}
              >
                <img
                  src={imgUrl}
                  alt=""
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>

          {/* Main Selected Image */}
          <div className="flex-1 bg-[#FAFAFA] aspect-[4/5] overflow-hidden border border-neutral-200 relative">
            <img
              src={activeImage}
              alt={product.name}
              className="w-full h-full object-cover object-center"
            />
            {product.tag && (
              <span className="absolute top-4 left-4 bg-black text-white text-[10px] font-bold tracking-[0.2em] uppercase px-3 py-1">
                {product.tag}
              </span>
            )}
          </div>
        </div>

        {/* Right Column: Product Specs & CTAs */}
        <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
          <div>
            {/* Rating & Reviews */}
            <div className="text-xs text-neutral-500 font-semibold mb-2">
              ★★★★★ ({product.reviewsCount || 124} {language === "vi" ? "Đánh giá" : "Reviews"})
            </div>

            {/* Product Title */}
            <h1 className="text-3xl md:text-4xl font-extrabold uppercase tracking-tight text-black mb-3">
              {language === "en"
                ? product.nameEn || product.name
                : product.name}
            </h1>

            {/* Price Row */}
            <div className="flex items-center space-x-3 mb-6">
              <span className="text-2xl font-black text-black tracking-tight">
                {formatVND(product.price)}
              </span>
              {product.originalPrice && (
                <>
                  <span className="text-sm text-neutral-400 line-through font-medium">
                    {formatVND(product.originalPrice)}
                  </span>
                  <span className="bg-red-50 text-red-600 border border-red-200 px-2 py-0.5 text-[11px] font-extrabold uppercase tracking-wider">
                    {language === "vi" ? "GIẢM 25%" : "25% OFF"}
                  </span>
                </>
              )}
            </div>

            {/* Color Swatches */}
            <div className="mb-6 pt-4 border-t border-neutral-200">
              <span className="block text-xs font-bold uppercase tracking-wider mb-3 text-black">
                {language === "vi" ? "MÀU SẮC" : "COLOR"}:{" "}
                <span className="text-neutral-500 font-normal">
                  {selectedColor || "ĐEN ONYX"}
                </span>
              </span>
              <div className="flex space-x-3">
                {[
                  { name: "Đen Onyx", hex: "#111111" },
                  { name: "Xám Xi Măng", hex: "#4A4A4A" },
                  { name: "Trắng Tinh Khôi", hex: "#FFFFFF" },
                ].map((c, i) => (
                  <button
                    key={i}
                    onClick={() => setSelectedColor(c.name)}
                    className={`w-8 h-8 rounded-full border-2 transition-all flex items-center justify-center ${
                      selectedColor === c.name
                        ? "border-black ring-2 ring-black ring-offset-2"
                        : "border-transparent hover:scale-105"
                    }`}
                    style={{ backgroundColor: c.hex }}
                    title={c.name}
                  >
                    {selectedColor === c.name && (
                      <Check
                        size={12}
                        className={
                          c.hex === "#FFFFFF" ? "text-black" : "text-white"
                        }
                      />
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Size Selector */}
            <div className="mb-6">
              <div className="flex justify-between items-center mb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-black">
                  {language === "vi" ? "KÍCH THƯỚC (SIZE)" : "SIZE"}
                </span>
                <button
                  onClick={() => setShowSizeGuide(!showSizeGuide)}
                  className="text-xs font-bold text-neutral-500 hover:text-black uppercase underline transition flex items-center gap-1"
                >
                  <Ruler size={14} />{" "}
                  {language === "vi" ? "HƯỚNG DẪN CHỌN SIZE" : "SIZE GUIDE"}
                </button>
              </div>

              <div className="grid grid-cols-6 gap-2">
                {["XS", "S", "M", "L", "XL", "XXL"].map((s) => (
                  <button
                    key={s}
                    onClick={() => setSelectedSize(s)}
                    className={`py-3 text-xs font-extrabold uppercase transition-all border ${
                      selectedSize === s
                        ? "bg-black text-white border-black"
                        : "bg-white text-black border-neutral-200 hover:border-black"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* Size Guide Modal/Drawer */}
            {showSizeGuide && (
              <div className="mb-6 p-4 bg-neutral-50 border border-neutral-200 text-xs space-y-2 animate-fadeIn">
                <div className="flex justify-between items-center font-bold uppercase text-black border-b pb-2">
                  <span>
                    {language === "vi"
                      ? "BẢNG QUY ĐỔI KÍCH THƯỚC H2T"
                      : "H2T SIZE CHART"}
                  </span>
                  <button
                    onClick={() => setShowSizeGuide(false)}
                    className="text-neutral-500 hover:text-black"
                  >
                    <X size={16} />
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-2 py-2 text-center text-[11px]">
                  <div className="bg-white p-2 border">
                    Size S: 50-60kg (1m60 - 1m68)
                  </div>
                  <div className="bg-white p-2 border">
                    Size M: 60-68kg (1m68 - 1m75)
                  </div>
                  <div className="bg-white p-2 border">
                    Size L: 68-76kg (1m75 - 1m80)
                  </div>
                  <div className="bg-white p-2 border">
                    Size XL: 76-85kg (1m80 - 1m85)
                  </div>
                </div>
              </div>
            )}

            {/* CTAs */}
            <div className="space-y-3 pt-4">
              <div className="flex gap-3">
                <button
                  onClick={() =>
                    addToCart(product, selectedColor, selectedSize, quantity)
                  }
                  className="flex-1 bg-black text-white py-4 px-6 text-xs font-extrabold uppercase tracking-[0.2em] hover:bg-neutral-800 transition-all flex items-center justify-center gap-2"
                >
                  <ShoppingBag size={16} />{" "}
                  {language === "vi" ? "THÊM VÀO GIỎ HÀNG" : "ADD TO CART"}
                </button>

                <button
                  onClick={() => toggleWishlist(product.id)}
                  className={`p-4 border border-neutral-300 bg-white transition flex items-center justify-center ${
                    isFavorite
                      ? "border-red-500 text-red-600"
                      : "text-black hover:border-black"
                  }`}
                  title={language === "vi" ? "Yêu thích" : "Wishlist"}
                >
                  <Heart
                    size={18}
                    className={
                      isFavorite
                        ? "text-red-600 fill-red-600"
                        : "text-black fill-none"
                    }
                  />
                </button>
              </div>

              <button
                onClick={handleBuyNow}
                className="w-full border border-neutral-300 bg-white text-black py-4 text-xs font-extrabold uppercase tracking-[0.2em] hover:border-black transition-all"
              >
                {language === "vi" ? "MUA NGAY" : "BUY IT NOW"}
              </button>
            </div>
          </div>

          {/* Accordion Tabs */}
          <div className="border-t border-neutral-200 pt-6 space-y-4">
            <div className="border-b border-neutral-200 pb-3">
              <button
                onClick={() =>
                  setActiveTab(activeTab === "DESCRIPTION" ? "" : "DESCRIPTION")
                }
                className="w-full flex justify-between items-center text-xs font-bold uppercase tracking-wider text-black text-left"
              >
                <span>
                  {language === "vi" ? "MÔ TẢ SẢN PHẨM" : "DESCRIPTION"}
                </span>
                <span>{activeTab === "DESCRIPTION" ? "−" : "+"}</span>
              </button>
              {activeTab === "DESCRIPTION" && (
                <p className="mt-3 text-xs text-neutral-600 leading-relaxed font-normal">
                  {(language === "en"
                    ? product.descriptionEn
                    : product.description) ||
                    (language === "vi"
                      ? "Tuyệt phẩm thời trang phong cách tối giản. Đường may tinh tế, phom dáng chuẩn phong thái hiện đại và thoải mái tuyệt đối."
                      : "A masterclass in minimalist fashion. Constructed with precision for exceptional comfort.")}
                </p>
              )}
            </div>

            <div className="border-b border-neutral-200 pb-3">
              <button
                onClick={() =>
                  setActiveTab(activeTab === "MATERIAL" ? "" : "MATERIAL")
                }
                className="w-full flex justify-between items-center text-xs font-bold uppercase tracking-wider text-black text-left"
              >
                <span>
                  {language === "vi"
                    ? "CHẤT LIỆU & BẢO QUẢN"
                    : "MATERIAL & CARE"}
                </span>
                <span>{activeTab === "MATERIAL" ? "−" : "+"}</span>
              </button>
              {activeTab === "MATERIAL" && (
                <p className="mt-3 text-xs text-neutral-600 leading-relaxed font-normal">
                  {product.material ||
                    (language === "vi"
                      ? "100% Cotton Supima & Sợi len cao cấp. Khuyến khích giặt tay hoặc giặt chế độ nhẹ."
                      : "100% Supima Cotton & Wool Thread. Dry clean only.")}
                </p>
              )}
            </div>

            <div className="border-b border-neutral-200 pb-3">
              <button
                onClick={() =>
                  setActiveTab(activeTab === "SHIPPING" ? "" : "SHIPPING")
                }
                className="w-full flex justify-between items-center text-xs font-bold uppercase tracking-wider text-black text-left"
              >
                <span>
                  {language === "vi" ? "CHÍNH SÁCH VẬN CHUYỂN" : "SHIPPING"}
                </span>
                <span>{activeTab === "SHIPPING" ? "−" : "+"}</span>
              </button>
              {activeTab === "SHIPPING" && (
                <p className="mt-3 text-xs text-neutral-600 leading-relaxed font-normal">
                  {language === "vi"
                    ? "Miễn phí giao hàng hỏa tốc toàn quốc cho đơn hàng từ 1.500.000₫. Thời gian giao nhận từ 1 - 2 ngày làm việc."
                    : "Complimentary express shipping on orders over 1.500.000₫. Delivery within 1 - 2 business days."}
                </p>
              )}
            </div>

            <div className="border-b border-neutral-200 pb-3">
              <button
                onClick={() =>
                  setActiveTab(activeTab === "RETURNS" ? "" : "RETURNS")
                }
                className="w-full flex justify-between items-center text-xs font-bold uppercase tracking-wider text-black text-left"
              >
                <span>
                  {language === "vi" ? "CHÍNH SÁCH ĐỔI TRẢ" : "RETURNS"}
                </span>
                <span>{activeTab === "RETURNS" ? "−" : "+"}</span>
              </button>
              {activeTab === "RETURNS" && (
                <p className="mt-3 text-xs text-neutral-600 leading-relaxed font-normal">
                  {language === "vi"
                    ? "Hỗ trợ đổi size và trả hàng dễ dàng trong vòng 30 ngày trên toàn bộ hệ thống cửa hàng H2T."
                    : "Easy 30-day returns and size exchange policy."}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

import React, { useState, useEffect } from "react";
import { useShop } from "../context/ShopContext";
import { CATEGORIES } from "../data/products";
import ProductCard from "../components/ProductCard";
import {
  SlidersHorizontal,
  X,
  ChevronDown,
  ChevronRight,
  RefreshCw,
  Sparkles,
  Search,
  Check,
  Tag,
  Layers,
  ArrowUpDown,
  Grid,
  Filter
} from "lucide-react";

export default function CatalogPage() {
  const {
    selectedCategory,
    setSelectedCategory,
    PRODUCTS,
    products,
    formatVND,
    language,
    t,
    navigateTo,
    showToast
  } = useShop();

  const allProducts = products || PRODUCTS || [];

  const [priceRange, setPriceRange] = useState(5000000);
  const [selectedSize, setSelectedSize] = useState("ALL");
  const [selectedColor, setSelectedColor] = useState("ALL");
  const [sortBy, setSortBy] = useState("DEFAULT");
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Expanded menu states for sidebar
  const [expandedMenus, setExpandedMenus] = useState({
    men: true,
    women: true,
    pants: false,
    accessories: false,
  });

  // Automatically expand corresponding category accordion whenever selectedCategory updates
  useEffect(() => {
    if (["women", "dresses", "skirts"].includes(selectedCategory)) {
      setExpandedMenus({ men: false, women: true, pants: false, accessories: false });
    } else if (
      [
        "men",
        "t-shirts",
        "shirts",
        "pants",
        "jeans",
        "jackets",
        "hoodies",
      ].includes(selectedCategory)
    ) {
      setExpandedMenus({ men: true, women: false, pants: false, accessories: false });
    } else if (selectedCategory === "accessories") {
      setExpandedMenus({ men: false, women: false, pants: false, accessories: true });
    }
  }, [selectedCategory]);

  const toggleSubmenu = (key) => {
    setExpandedMenus((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(12);

  const sizes = [
    "ALL",
    "S",
    "M",
    "L",
    "XL",
    "XXL",
    "29",
    "30",
    "31",
    "32",
    "33",
  ];

  const colors = [
    { name: "ALL", label: language === "vi" ? "Tất Cả" : "All", hex: null },
    { name: "Pure White", label: language === "vi" ? "Trắng" : "White", hex: "#FFFFFF" },
    { name: "Onyx Black", label: language === "vi" ? "Đen" : "Black", hex: "#111111" },
    { name: "Concrete Gray", label: language === "vi" ? "Xám" : "Gray", hex: "#888888" },
    { name: "Raw Indigo", label: language === "vi" ? "Indigo" : "Indigo", hex: "#1C2841" },
    { name: "Beige Cream", label: language === "vi" ? "Be / Kem" : "Beige", hex: "#E8D8C8" },
  ];

  // Quick categories list for top horizontal pills
  const quickCategories = [
    { id: "all", nameVi: "Tất Cả Sản Phẩm", nameEn: "All Products" },
    { id: "men", nameVi: "Thời Trang Nam", nameEn: "Men" },
    { id: "women", nameVi: "Thời Trang Nữ", nameEn: "Women" },
    { id: "shirts", nameVi: "Sơ Mi & Blazer", nameEn: "Shirts & Blazers" },
    { id: "t-shirts", nameVi: "Áo Thun & Polo", nameEn: "T-Shirts & Polos" },
    { id: "pants", nameVi: "Quần Âu & Kaki", nameEn: "Trousers & Chinos" },
    { id: "jeans", nameVi: "Quần Jeans Denim", nameEn: "Denim Jeans" },
    { id: "sale", nameVi: "Ưu Đãi SALE 🔥", nameEn: "Sale Specials 🔥" },
  ];

  let filtered = allProducts.filter((product) => {
    if (selectedCategory !== "all") {
      if (selectedCategory === "sale") {
        if (!product.originalPrice || product.originalPrice <= product.price)
          return false;
      } else if (selectedCategory === "men") {
        const menCats = [
          "t-shirts",
          "shirts",
          "pants",
          "jeans",
          "jackets",
          "hoodies",
          "sweaters",
        ];
        const isMen =
          menCats.includes(product.category) || product.gender === "men";
        if (!isMen) return false;
      } else if (selectedCategory === "women") {
        const womenCats = ["dresses", "skirts", "accessories"];
        const isWomen =
          womenCats.includes(product.category) || product.gender === "women";
        if (!isWomen) return false;
      } else if (product.category !== selectedCategory) {
        return false;
      }
    }
    if (product.price > priceRange) {
      return false;
    }
    if (selectedSize !== "ALL" && !product.sizes?.includes(selectedSize)) {
      return false;
    }
    if (selectedColor !== "ALL") {
      const hasColor = product.colors?.some((c) =>
        c.name.toLowerCase().includes(selectedColor.toLowerCase())
      );
      if (!hasColor) return false;
    }
    return true;
  });

  if (sortBy === "PRICE_LOW") {
    filtered.sort((a, b) => a.price - b.price);
  } else if (sortBy === "PRICE_HIGH") {
    filtered.sort((a, b) => b.price - a.price);
  } else if (sortBy === "RATING") {
    filtered.sort((a, b) => (b.rating || 5) - (a.rating || 5));
  }

  // Pagination calculation
  const totalItems = filtered.length;
  const isShowAll = itemsPerPage === "ALL";
  const limit = isShowAll ? totalItems : Number(itemsPerPage);
  const totalPages = isShowAll ? 1 : Math.ceil(totalItems / limit) || 1;
  const safePage = Math.min(Math.max(1, currentPage), totalPages);

  const startIndex =
    totalItems === 0 ? 0 : isShowAll ? 0 : (safePage - 1) * limit;
  const endIndex = isShowAll
    ? totalItems
    : Math.min(startIndex + limit, totalItems);
  const paginatedProducts = filtered.slice(startIndex, endIndex);

  const activeCategoryObj =
    CATEGORIES.find((c) => c.id === selectedCategory) || {
      name: language === "vi" ? "Tất Cả Sản Phẩm" : "All Products",
      nameEn: "All Products",
      desc: language === "vi"
        ? "Bộ sưu tập trang phục may đo cao cấp với chất liệu 100% Supima Cotton và thiết kế tối giản đương đại."
        : "Contemporary bespoke minimal luxury collection crafted with premium organic Supima cotton."
    };

  const handleCategorySelect = (catId) => {
    setSelectedCategory(catId);
    setCurrentPage(1);
    setMobileFilterOpen(false);
  };

  const resetFilters = () => {
    setSelectedCategory("all");
    setPriceRange(5000000);
    setSelectedSize("ALL");
    setSelectedColor("ALL");
    setSortBy("DEFAULT");
    setCurrentPage(1);
    showToast(language === "vi" ? "ĐÃ ĐẶT LẠI TẤT CẢ BỘ LỌC" : "ALL FILTERS RESET");
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 320, behavior: "smooth" });
  };

  return (
    <div className="bg-[#F8F9FB] text-neutral-900 min-h-screen font-sans selection:bg-black selection:text-white pb-24">
      
      {/* 1. HERO BANNER - LIGHT LUXURY */}
      <div className="relative bg-gradient-to-b from-[#FFFDF9] via-[#FAF6F0] to-[#F4EFE6] text-neutral-900 pt-12 pb-20 px-4 md:px-8 border-b border-amber-200/60 overflow-hidden shadow-xs">
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-amber-200/30 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-10 w-80 h-80 bg-orange-100/40 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-[1440px] mx-auto text-center relative z-10 space-y-4">
          <div className="inline-flex items-center gap-2 bg-amber-100/90 text-amber-950 border border-amber-300/80 px-4 py-1.5 rounded-full text-[11px] font-black uppercase tracking-[0.25em] shadow-2xs">
            <Sparkles size={13} className="text-amber-600" />
            <span>H2T ATELIER CATALOG • {filtered.length} {language === "vi" ? "THIẾT KẾ SẴN CÓ" : "ITEMS AVAILABLE"}</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black uppercase tracking-tight text-neutral-950 leading-tight">
            {selectedCategory === "all"
              ? (language === "vi" ? "TẤT CẢ SẢN PHẨM" : "ALL COLLECTIONS")
              : (language === "en" ? activeCategoryObj.nameEn || activeCategoryObj.name : activeCategoryObj.name)}
          </h1>

          <p className="text-xs sm:text-sm text-neutral-600 max-w-2xl mx-auto leading-relaxed font-medium">
            {activeCategoryObj.desc || (language === "vi"
              ? "Khám phá các thiết kế thời trang may đo chuẩn phom dáng, chất liệu vải thượng hạng và phong cách thanh lịch vượt thời gian."
              : "Explore master-tailored garments crafted with certified natural organic fabrics and effortless minimal silhouettes.")}
          </p>

          {/* Quick Horizontal Category Pills */}
          <div className="flex flex-wrap items-center justify-center gap-2 pt-2 max-w-4xl mx-auto">
            {quickCategories.map((qc) => (
              <button
                key={qc.id}
                onClick={() => handleCategorySelect(qc.id)}
                className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all duration-200 shadow-2xs ${
                  selectedCategory === qc.id
                    ? "bg-black text-white shadow-md scale-105"
                    : "bg-white text-neutral-700 hover:text-black hover:bg-neutral-100 border border-neutral-200/80"
                }`}
              >
                {language === "vi" ? qc.nameVi : qc.nameEn}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 2. MAIN CATALOG BODY (LEFT FILTER + RIGHT PRODUCT GRID) */}
      <div className="max-w-[1440px] mx-auto px-4 md:px-8 pt-8 space-y-6">
        
        {/* Top Control Bar: Active Filter Chips & Sorting Dropdown */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-neutral-200/80 shadow-sm flex flex-wrap items-center justify-between gap-4">
          
          {/* Left: Filter Toggle for Mobile & Active Chips */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setMobileFilterOpen(true)}
              className="lg:hidden bg-black text-white px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-2 shadow-xs"
            >
              <SlidersHorizontal size={14} />
              <span>{language === "vi" ? "Bộ Lọc" : "Filters"}</span>
            </button>

            {/* Active Chips */}
            {selectedCategory !== "all" && (
              <span className="inline-flex items-center gap-1.5 bg-neutral-100 text-neutral-900 border border-neutral-300 px-3 py-1.5 rounded-xl text-xs font-bold">
                {language === "vi" ? "Danh mục:" : "Cat:"} {selectedCategory.toUpperCase()}
                <X size={12} className="cursor-pointer hover:text-red-600" onClick={() => setSelectedCategory("all")} />
              </span>
            )}

            {selectedSize !== "ALL" && (
              <span className="inline-flex items-center gap-1.5 bg-neutral-100 text-neutral-900 border border-neutral-300 px-3 py-1.5 rounded-xl text-xs font-bold">
                Size: {selectedSize}
                <X size={12} className="cursor-pointer hover:text-red-600" onClick={() => setSelectedSize("ALL")} />
              </span>
            )}

            {selectedColor !== "ALL" && (
              <span className="inline-flex items-center gap-1.5 bg-neutral-100 text-neutral-900 border border-neutral-300 px-3 py-1.5 rounded-xl text-xs font-bold">
                Color: {selectedColor}
                <X size={12} className="cursor-pointer hover:text-red-600" onClick={() => setSelectedColor("ALL")} />
              </span>
            )}

            {priceRange < 5000000 && (
              <span className="inline-flex items-center gap-1.5 bg-neutral-100 text-neutral-900 border border-neutral-300 px-3 py-1.5 rounded-xl text-xs font-bold">
                ≤ {formatVND(priceRange)}
                <X size={12} className="cursor-pointer hover:text-red-600" onClick={() => setPriceRange(5000000)} />
              </span>
            )}
          </div>

          {/* Right: Sorting & Items count */}
          <div className="flex items-center gap-3 ml-auto">
            <span className="text-xs text-neutral-500 font-medium hidden sm:inline">
              {filtered.length} {language === "vi" ? "sản phẩm" : "items"}
            </span>

            <div className="flex items-center gap-1.5">
              <ArrowUpDown size={14} className="text-neutral-500" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-neutral-50 border border-neutral-300 focus:border-black p-2 rounded-xl text-xs font-bold text-neutral-900 outline-none"
              >
                <option value="DEFAULT">{language === "vi" ? "Mặc định (Mới nhất)" : "Default (Newest)"}</option>
                <option value="PRICE_LOW">{language === "vi" ? "Giá: Thấp đến Cao" : "Price: Low to High"}</option>
                <option value="PRICE_HIGH">{language === "vi" ? "Giá: Cao đến Thấp" : "Price: High to Low"}</option>
                <option value="RATING">{language === "vi" ? "Đánh giá cao nhất ★" : "Top Rated ★"}</option>
              </select>
            </div>
          </div>

        </div>

        {/* Main Grid with Sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Sidebar Filter (Desktop) - 3 Cols */}
          <aside className="hidden lg:block lg:col-span-3 bg-white p-7 rounded-3xl border border-neutral-200/80 shadow-md space-y-6 sticky top-24">
            
            <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
              <h2 className="text-sm font-black uppercase tracking-wider text-neutral-950 flex items-center gap-2">
                <SlidersHorizontal size={15} />
                <span>{language === "vi" ? "BỘ LỌC TÌM KIẾM" : "CATALOG FILTERS"}</span>
              </h2>
              <button
                onClick={resetFilters}
                className="text-[11px] font-bold text-neutral-500 hover:text-black uppercase flex items-center gap-1 transition"
              >
                <RefreshCw size={11} /> {language === "vi" ? "Đặt lại" : "Reset"}
              </button>
            </div>

            {/* 1. Category Tree */}
            <div className="space-y-2">
              <span className="text-[10px] font-black uppercase tracking-widest text-neutral-400 block">
                {language === "vi" ? "DANH MỤC" : "CATEGORIES"}
              </span>
              <div className="space-y-1 text-xs font-bold text-neutral-700">
                <button
                  onClick={() => handleCategorySelect("all")}
                  className={`w-full text-left px-3 py-2 rounded-xl transition ${
                    selectedCategory === "all" ? "bg-black text-white font-black" : "hover:bg-neutral-100 text-neutral-800"
                  }`}
                >
                  {language === "vi" ? "Tất Cả Sản Phẩm" : "All Products"}
                </button>
                <button
                  onClick={() => handleCategorySelect("men")}
                  className={`w-full text-left px-3 py-2 rounded-xl transition ${
                    selectedCategory === "men" ? "bg-black text-white font-black" : "hover:bg-neutral-100 text-neutral-800"
                  }`}
                >
                  {language === "vi" ? "Thời Trang Nam" : "Men's Collection"}
                </button>
                <button
                  onClick={() => handleCategorySelect("women")}
                  className={`w-full text-left px-3 py-2 rounded-xl transition ${
                    selectedCategory === "women" ? "bg-black text-white font-black" : "hover:bg-neutral-100 text-neutral-800"
                  }`}
                >
                  {language === "vi" ? "Thời Trang Nữ" : "Women's Collection"}
                </button>
                <button
                  onClick={() => handleCategorySelect("shirts")}
                  className={`w-full text-left px-3 py-2 rounded-xl transition ${
                    selectedCategory === "shirts" ? "bg-black text-white font-black" : "hover:bg-neutral-100 text-neutral-800"
                  }`}
                >
                  {language === "vi" ? "Sơ Mi & Blazer" : "Shirts & Blazers"}
                </button>
                <button
                  onClick={() => handleCategorySelect("pants")}
                  className={`w-full text-left px-3 py-2 rounded-xl transition ${
                    selectedCategory === "pants" ? "bg-black text-white font-black" : "hover:bg-neutral-100 text-neutral-800"
                  }`}
                >
                  {language === "vi" ? "Quần Âu & Kaki" : "Trousers & Chinos"}
                </button>
                <button
                  onClick={() => handleCategorySelect("jeans")}
                  className={`w-full text-left px-3 py-2 rounded-xl transition ${
                    selectedCategory === "jeans" ? "bg-black text-white font-black" : "hover:bg-neutral-100 text-neutral-800"
                  }`}
                >
                  {language === "vi" ? "Quần Jeans Denim" : "Denim Jeans"}
                </button>
                <button
                  onClick={() => handleCategorySelect("sale")}
                  className={`w-full text-left px-3 py-2 rounded-xl transition ${
                    selectedCategory === "sale" ? "bg-red-600 text-white font-black" : "hover:bg-red-50 text-red-600 font-bold"
                  }`}
                >
                  {language === "vi" ? "Khuyến Mãi SALE 🔥" : "Sale Specials 🔥"}
                </button>
              </div>
            </div>

            {/* 2. Price Range Slider */}
            <div className="space-y-2.5 pt-3 border-t border-neutral-100">
              <div className="flex justify-between items-center text-xs font-bold">
                <span className="text-[10px] font-black uppercase tracking-widest text-neutral-400">
                  {language === "vi" ? "KHOẢNG GIÁ" : "PRICE RANGE"}
                </span>
                <span className="font-mono text-black font-black text-[11px] bg-neutral-100 px-2 py-0.5 rounded-md">
                  ≤ {formatVND(priceRange)}
                </span>
              </div>
              <input
                type="range"
                min="200000"
                max="5000000"
                step="100000"
                value={priceRange}
                onChange={(e) => {
                  setPriceRange(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="w-full h-1.5 bg-neutral-200 rounded-lg appearance-none cursor-pointer accent-black"
              />
              <div className="flex justify-between text-[10px] text-neutral-400 font-mono">
                <span>200K</span>
                <span>5.000K</span>
              </div>
            </div>

            {/* 3. Color Swatches */}
            <div className="space-y-2.5 pt-3 border-t border-neutral-100">
              <span className="text-[10px] font-black uppercase tracking-widest text-neutral-400 block">
                {language === "vi" ? "MÀU SẮC" : "COLORS"}
              </span>
              <div className="flex flex-wrap gap-2">
                {colors.map((c, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      setSelectedColor(c.name);
                      setCurrentPage(1);
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${
                      selectedColor === c.name
                        ? "bg-black text-white shadow-xs"
                        : "bg-neutral-100 text-neutral-700 hover:text-black border border-neutral-200"
                    }`}
                  >
                    {c.hex && (
                      <span
                        className="w-3 h-3 rounded-full border border-neutral-400"
                        style={{ backgroundColor: c.hex }}
                      />
                    )}
                    <span>{c.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* 4. Size Pills */}
            <div className="space-y-2.5 pt-3 border-t border-neutral-100">
              <span className="text-[10px] font-black uppercase tracking-widest text-neutral-400 block">
                {language === "vi" ? "KÍCH THƯỚC (SIZE)" : "SIZES"}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {sizes.map((sz) => (
                  <button
                    key={sz}
                    onClick={() => {
                      setSelectedSize(sz);
                      setCurrentPage(1);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-black uppercase transition ${
                      selectedSize === sz
                        ? "bg-black text-white shadow-xs"
                        : "bg-neutral-100 text-neutral-700 hover:text-black border border-neutral-200"
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>

          </aside>

          {/* Right Product Grid (9 Cols) */}
          <main className="lg:col-span-9 space-y-8">
            {paginatedProducts.length === 0 ? (
              <div className="bg-white p-12 sm:p-16 rounded-3xl border border-neutral-200/80 shadow-md text-center space-y-4">
                <div className="w-16 h-16 bg-neutral-100 text-neutral-400 rounded-full flex items-center justify-center mx-auto">
                  <SlidersHorizontal size={28} />
                </div>
                <h3 className="text-lg font-black uppercase tracking-tight text-neutral-950">
                  {language === "vi" ? "KHÔNG TÌM THẤY SẢN PHẨM PHÙ HỢP" : "NO MATCHING PRODUCTS FOUND"}
                </h3>
                <p className="text-xs text-neutral-500 max-w-sm mx-auto">
                  {language === "vi"
                    ? "Vui lòng điều chỉnh lại bộ lọc giá, kích thước hoặc màu sắc để xem các mẫu thiết kế khác."
                    : "Please adjust your filter criteria or reset filters to discover other available pieces."}
                </p>
                <button
                  onClick={resetFilters}
                  className="bg-black hover:bg-neutral-800 text-white px-7 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition shadow-md"
                >
                  {language === "vi" ? "ĐẶT LẠI BỘ LỌC" : "RESET FILTERS"}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">
                {paginatedProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="bg-white p-4 rounded-2xl border border-neutral-200/80 shadow-sm flex items-center justify-between">
                <button
                  onClick={() => handlePageChange(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition ${
                    currentPage === 1 ? "opacity-30 cursor-not-allowed text-neutral-400" : "hover:bg-neutral-100 text-black"
                  }`}
                >
                  {language === "vi" ? "← Trang Trước" : "← Previous"}
                </button>

                <div className="flex items-center gap-1.5">
                  {[...Array(totalPages)].map((_, i) => (
                    <button
                      key={i}
                      onClick={() => handlePageChange(i + 1)}
                      className={`w-8 h-8 rounded-xl text-xs font-mono font-black transition ${
                        currentPage === i + 1
                          ? "bg-black text-white shadow-xs"
                          : "hover:bg-neutral-100 text-neutral-700"
                      }`}
                    >
                      {i + 1}
                    </button>
                  ))}
                </div>

                <button
                  onClick={() => handlePageChange(Math.min(totalPages, currentPage + 1))}
                  disabled={currentPage === totalPages}
                  className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition ${
                    currentPage === totalPages ? "opacity-30 cursor-not-allowed text-neutral-400" : "hover:bg-neutral-100 text-black"
                  }`}
                >
                  {language === "vi" ? "Trang Sau →" : "Next →"}
                </button>
              </div>
            )}

          </main>

        </div>

      </div>

      {/* 3. MOBILE FILTER SLIDE-OVER DRAWER */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm animate-fadeIn lg:hidden">
          <div className="bg-white w-full max-w-xs h-full p-6 shadow-2xl overflow-y-auto space-y-6 flex flex-col justify-between">
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
                <h3 className="text-base font-black uppercase tracking-wider text-black flex items-center gap-2">
                  <SlidersHorizontal size={16} />
                  <span>{language === "vi" ? "BỘ LỌC TÌM KIẾM" : "FILTERS"}</span>
                </h3>
                <button
                  onClick={() => setMobileFilterOpen(false)}
                  className="p-1 text-neutral-400 hover:text-black rounded-full hover:bg-neutral-100"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Category selector */}
              <div className="space-y-2">
                <span className="text-[10px] font-black uppercase tracking-widest text-neutral-400 block">
                  {language === "vi" ? "DANH MỤC" : "CATEGORIES"}
                </span>
                <div className="space-y-1 text-xs font-bold">
                  {quickCategories.map((qc) => (
                    <button
                      key={qc.id}
                      onClick={() => handleCategorySelect(qc.id)}
                      className={`w-full text-left px-3 py-2 rounded-xl transition ${
                        selectedCategory === qc.id ? "bg-black text-white font-black" : "hover:bg-neutral-100 text-neutral-800"
                      }`}
                    >
                      {language === "vi" ? qc.nameVi : qc.nameEn}
                    </button>
                  ))}
                </div>
              </div>

              {/* Price range */}
              <div className="space-y-2 border-t border-neutral-100 pt-3">
                <div className="flex justify-between items-center text-xs font-bold">
                  <span className="text-[10px] font-black uppercase tracking-widest text-neutral-400">
                    {language === "vi" ? "KHOẢNG GIÁ" : "PRICE"}
                  </span>
                  <span className="font-mono text-black font-black text-xs">≤ {formatVND(priceRange)}</span>
                </div>
                <input
                  type="range"
                  min="200000"
                  max="5000000"
                  step="100000"
                  value={priceRange}
                  onChange={(e) => setPriceRange(Number(e.target.value))}
                  className="w-full h-1.5 bg-neutral-200 rounded-lg appearance-none cursor-pointer accent-black"
                />
              </div>

              {/* Sizes */}
              <div className="space-y-2 border-t border-neutral-100 pt-3">
                <span className="text-[10px] font-black uppercase tracking-widest text-neutral-400 block">
                  {language === "vi" ? "KÍCH THƯỚC" : "SIZES"}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {sizes.map((sz) => (
                    <button
                      key={sz}
                      onClick={() => setSelectedSize(sz)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-black uppercase transition ${
                        selectedSize === sz ? "bg-black text-white" : "bg-neutral-100 text-neutral-700"
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-neutral-100 space-y-2">
              <button
                onClick={() => setMobileFilterOpen(false)}
                className="w-full bg-black text-white py-3 rounded-xl text-xs font-black uppercase tracking-wider"
              >
                {language === "vi" ? `ÁP DỤNG (${filtered.length} SẢN PHẨM)` : `APPLY (${filtered.length} ITEMS)`}
              </button>
              <button
                onClick={resetFilters}
                className="w-full bg-neutral-100 text-neutral-800 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider"
              >
                {language === "vi" ? "Đặt lại bộ lọc" : "Reset"}
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}

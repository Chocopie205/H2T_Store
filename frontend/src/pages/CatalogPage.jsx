import React, { useState } from "react";
import { useShop } from "../context/ShopContext";
import { CATEGORIES } from "../data/products";
import ProductCard from "../components/ProductCard";
import {
  SlidersHorizontal,
  X,
  ChevronDown,
  ChevronRight,
  RefreshCw,
} from "lucide-react";

export default function CatalogPage() {
  const {
    selectedCategory,
    setSelectedCategory,
    PRODUCTS,
    language,
    t,
    navigateTo,
  } = useShop();

  const [priceRange, setPriceRange] = useState(5000000);
  const [selectedSize, setSelectedSize] = useState("ALL");
  const [selectedColor, setSelectedColor] = useState("ALL");
  const [sortBy, setSortBy] = useState("DEFAULT");
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Expanded menu states for sidebar
  const [expandedMenus, setExpandedMenus] = useState({
    men: true,
    women: false,
    pants: false,
    accessories: false,
  });

  const toggleSubmenu = (key) => {
    setExpandedMenus((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(12); // 6 | 12 | 24 | 'ALL'

  const sizes = [
    "ALL",
    "XS",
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
    { name: "ALL", label: language === "vi" ? "TẤT CẢ" : "ALL", hex: null },
    {
      name: "Pure White",
      label: language === "vi" ? "Trắng" : "White",
      hex: "#FFFFFF",
    },
    {
      name: "Onyx Black",
      label: language === "vi" ? "Đen" : "Black",
      hex: "#111111",
    },
    {
      name: "Concrete Gray",
      label: language === "vi" ? "Xám" : "Gray",
      hex: "#888888",
    },
    {
      name: "Raw Indigo",
      label: language === "vi" ? "Indigo" : "Indigo",
      hex: "#1C2841",
    },
  ];

  let filtered = PRODUCTS.filter((product) => {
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
    if (selectedSize !== "ALL" && !product.sizes.includes(selectedSize)) {
      return false;
    }
    if (selectedColor !== "ALL") {
      const hasColor = product.colors.some((c) =>
        c.name.toLowerCase().includes(selectedColor.toLowerCase()),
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
    filtered.sort((a, b) => b.rating - a.rating);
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
    CATEGORIES.find((c) => c.id === selectedCategory) || CATEGORIES[0];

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
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 180, behavior: "smooth" });
  };

  return (
    <div className="font-sans text-black">
      {/* Top Breadcrumb Bar */}
      <div className="bg-[#F8F9FA] py-2.5 px-4 md:px-8 border-b border-neutral-200">
        <div className="max-w-[1440px] mx-auto text-xs text-neutral-600 flex items-center space-x-2">
          <button
            onClick={() => navigateTo("home")}
            className="hover:text-black transition"
          >
            {language === "vi" ? "Trang chủ" : "Home"}
          </button>
          <span className="text-neutral-400">/</span>
          <span className="text-black font-semibold">
            {language === "en"
              ? activeCategoryObj.nameEn || activeCategoryObj.name
              : activeCategoryObj.name}
          </span>
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto px-4 md:px-8 py-6 space-y-6">
        {/* Main Layout: Left Sidebar Filter + Right Product Catalog */}
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          {/* Left Sidebar Filter (Desktop) */}
          <aside className="hidden lg:block w-64 shrink-0 space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-200">
              <h2 className="text-lg font-bold text-black flex items-center gap-2">
                {language === "vi" ? "Bộ lọc" : "Filters"}
              </h2>
              <button
                id="btnResetFilter"
                onClick={resetFilters}
                className="text-[11px] text-neutral-500 hover:text-black uppercase font-bold flex items-center gap-1 transition"
                title="Reset filters"
              >
                <RefreshCw size={11} />{" "}
                {language === "vi" ? "Đặt lại" : "Reset"}
              </button>
            </div>

            {/* Sidebar Section 1: Danh mục sản phẩm */}
            <div className="space-y-3" id="filterCategoriesSection">
              <span className="text-xs font-bold text-black uppercase tracking-wider block">
                {language === "vi" ? "Danh mục sản phẩm" : "Product Categories"}
              </span>
              <div className="space-y-1 text-xs font-medium text-neutral-700">
                {/* 1. Trang chủ */}
                <button
                  id="cat_home"
                  onClick={() => navigateTo("home")}
                  className="block w-full text-left py-1.5 transition hover:text-black text-neutral-700 font-semibold"
                >
                  {language === "vi" ? "Trang chủ" : "Home"}
                </button>

                {/* 2. Sản phẩm mới */}
                <button
                  id="cat_all"
                  onClick={() => handleCategorySelect("all")}
                  className={`block w-full text-left py-1.5 transition hover:text-black ${
                    selectedCategory === "all" ? "text-black font-bold" : ""
                  }`}
                >
                  {language === "vi" ? "Sản phẩm mới" : "New Arrivals"}
                </button>

                {/* 3. Thời trang Nam with Accordion */}
                <div className="pt-1">
                  <div
                    className="flex items-center justify-between py-1.5 cursor-pointer group"
                    onClick={() => toggleSubmenu("men")}
                  >
                    <button
                      id="cat_men"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleCategorySelect("men");
                      }}
                      className={`text-left hover:text-black transition ${
                        [
                          "men",
                          "t-shirts",
                          "shirts",
                          "pants",
                          "jeans",
                          "jackets",
                          "hoodies",
                          "sweaters",
                        ].includes(selectedCategory)
                          ? "text-black font-bold"
                          : ""
                      }`}
                    >
                      {language === "vi" ? "Thời trang Nam" : "Men Collection"}
                    </button>
                    <ChevronDown
                      size={14}
                      className={`text-neutral-400 transition-transform ${expandedMenus.men ? "rotate-180" : ""}`}
                    />
                  </div>
                  {expandedMenus.men && (
                    <div className="pl-3 space-y-1.5 py-1 border-l-2 border-neutral-200 ml-1">
                      <button
                        id="cat_men_all"
                        onClick={() => handleCategorySelect("men")}
                        className={`block w-full text-left py-1 transition hover:text-black font-bold ${selectedCategory === "men" ? "text-black" : "text-neutral-600"}`}
                      >
                        {language === "vi"
                          ? "Tất cả đồ Nam"
                          : "All Men Products"}
                      </button>
                      <button
                        id="cat_t-shirts"
                        onClick={() => handleCategorySelect("t-shirts")}
                        className={`block w-full text-left py-1 transition hover:text-black ${selectedCategory === "t-shirts" ? "text-black font-bold" : "text-neutral-500"}`}
                      >
                        {language === "vi" ? "Áo thun (T-Shirts)" : "T-Shirts"}
                      </button>
                      <button
                        id="cat_shirts"
                        onClick={() => handleCategorySelect("shirts")}
                        className={`block w-full text-left py-1 transition hover:text-black ${selectedCategory === "shirts" ? "text-black font-bold" : "text-neutral-500"}`}
                      >
                        {language === "vi" ? "Áo sơ mi (Shirts)" : "Shirts"}
                      </button>
                      <button
                        id="cat_jackets"
                        onClick={() => handleCategorySelect("jackets")}
                        className={`block w-full text-left py-1 transition hover:text-black ${selectedCategory === "jackets" ? "text-black font-bold" : "text-neutral-500"}`}
                      >
                        {language === "vi"
                          ? "Áo khoác & Blazer"
                          : "Jackets & Blazers"}
                      </button>
                      <button
                        id="cat_hoodies"
                        onClick={() => handleCategorySelect("hoodies")}
                        className={`block w-full text-left py-1 transition hover:text-black ${selectedCategory === "hoodies" ? "text-black font-bold" : "text-neutral-500"}`}
                      >
                        {language === "vi"
                          ? "Áo hoodie & Len"
                          : "Hoodies & Knitwear"}
                      </button>
                      <button
                        id="cat_pants"
                        onClick={() => handleCategorySelect("pants")}
                        className={`block w-full text-left py-1 transition hover:text-black ${selectedCategory === "pants" ? "text-black font-bold" : "text-neutral-500"}`}
                      >
                        {language === "vi"
                          ? "Quần âu & Vải"
                          : "Pants & Trousers"}
                      </button>
                      <button
                        id="cat_jeans"
                        onClick={() => handleCategorySelect("jeans")}
                        className={`block w-full text-left py-1 transition hover:text-black ${selectedCategory === "jeans" ? "text-black font-bold" : "text-neutral-500"}`}
                      >
                        {language === "vi"
                          ? "Quần jeans (Denim)"
                          : "Jeans & Denim"}
                      </button>
                    </div>
                  )}
                </div>

                {/* 4. Thời trang Nữ with Accordion */}
                <div className="pt-1">
                  <div
                    className="flex items-center justify-between py-1.5 cursor-pointer group"
                    onClick={() => toggleSubmenu("women")}
                  >
                    <button
                      id="cat_women"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleCategorySelect("women");
                      }}
                      className={`text-left hover:text-black transition ${
                        ["women", "dresses", "skirts"].includes(
                          selectedCategory,
                        )
                          ? "text-black font-bold"
                          : ""
                      }`}
                    >
                      {language === "vi" ? "Thời trang Nữ" : "Women Collection"}
                    </button>
                    <ChevronDown
                      size={14}
                      className={`text-neutral-400 transition-transform ${expandedMenus.women ? "rotate-180" : ""}`}
                    />
                  </div>
                  {expandedMenus.women && (
                    <div className="pl-3 space-y-1.5 py-1 border-l-2 border-neutral-200 ml-1">
                      <button
                        id="cat_women_all"
                        onClick={() => handleCategorySelect("women")}
                        className={`block w-full text-left py-1 transition hover:text-black font-bold ${selectedCategory === "women" ? "text-black" : "text-neutral-600"}`}
                      >
                        {language === "vi"
                          ? "Tất cả đồ Nữ"
                          : "All Women Products"}
                      </button>
                      <button
                        id="cat_dresses"
                        onClick={() => handleCategorySelect("dresses")}
                        className={`block w-full text-left py-1 transition hover:text-black ${selectedCategory === "dresses" ? "text-black font-bold" : "text-neutral-500"}`}
                      >
                        {language === "vi"
                          ? "Đầm thiết kế (Dresses)"
                          : "Designer Dresses"}
                      </button>
                      <button
                        id="cat_skirts"
                        onClick={() => handleCategorySelect("skirts")}
                        className={`block w-full text-left py-1 transition hover:text-black ${selectedCategory === "skirts" ? "text-black font-bold" : "text-neutral-500"}`}
                      >
                        {language === "vi" ? "Chân váy (Skirts)" : "Skirts"}
                      </button>
                      <button
                        id="cat_jackets_women"
                        onClick={() => handleCategorySelect("jackets")}
                        className={`block w-full text-left py-1 transition hover:text-black ${selectedCategory === "jackets" ? "text-black font-bold" : "text-neutral-500"}`}
                      >
                        {language === "vi"
                          ? "Áo khoác & Trench Coat"
                          : "Jackets & Outerwear"}
                      </button>
                      <button
                        id="cat_sweaters"
                        onClick={() => handleCategorySelect("sweaters")}
                        className={`block w-full text-left py-1 transition hover:text-black ${selectedCategory === "sweaters" ? "text-black font-bold" : "text-neutral-500"}`}
                      >
                        {language === "vi"
                          ? "Áo len đan (Knitwear)"
                          : "Knitwear & Sweaters"}
                      </button>
                    </div>
                  )}
                </div>

                {/* 5. Phụ kiện with Accordion */}
                <div className="pt-1">
                  <div
                    className="flex items-center justify-between py-1.5 cursor-pointer group"
                    onClick={() => toggleSubmenu("accessories")}
                  >
                    <button
                      id="cat_accessories"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleCategorySelect("accessories");
                      }}
                      className={`text-left hover:text-black transition ${
                        selectedCategory === "accessories"
                          ? "text-black font-bold"
                          : ""
                      }`}
                    >
                      {language === "vi" ? "Phụ kiện" : "Accessories"}
                    </button>
                    <ChevronDown
                      size={14}
                      className={`text-neutral-400 transition-transform ${expandedMenus.accessories ? "rotate-180" : ""}`}
                    />
                  </div>
                  {expandedMenus.accessories && (
                    <div className="pl-3 space-y-1.5 py-1 border-l-2 border-neutral-200 ml-1">
                      <button
                        id="cat_bags"
                        onClick={() => handleCategorySelect("accessories")}
                        className="block w-full text-left py-1 text-neutral-500 hover:text-black transition"
                      >
                        {language === "vi"
                          ? "Túi xách & Balo da"
                          : "Leather Bags"}
                      </button>
                      <button
                        id="cat_belts"
                        onClick={() => handleCategorySelect("accessories")}
                        className="block w-full text-left py-1 text-neutral-500 hover:text-black transition"
                      >
                        {language === "vi"
                          ? "Thắt lưng da & Ví"
                          : "Belts & Wallets"}
                      </button>
                    </div>
                  )}
                </div>

                {/* 6. Danh mục sale */}
                <button
                  id="cat_sale"
                  onClick={() => handleCategorySelect("sale")}
                  className={`block w-full text-left py-1.5 transition hover:text-red-700 ${
                    selectedCategory === "sale"
                      ? "text-red-600 font-extrabold"
                      : "text-red-600 font-semibold"
                  }`}
                >
                  {language === "vi" ? "Danh mục sale" : "Sale Items"}
                </button>

                {/* 7. Hệ thống cửa hàng */}
                <button
                  id="cat_store_locator"
                  onClick={() => navigateTo("contact-us")}
                  className="block w-full text-left py-1.5 transition hover:text-black text-neutral-700"
                >
                  {language === "vi" ? "Hệ thống cửa hàng" : "Store Locator"}
                </button>
              </div>
            </div>

            {/* Sidebar Section 2: Khoảng giá */}
            <div className="space-y-3 border-t border-neutral-200 pt-5">
              <span className="text-xs font-bold text-black uppercase tracking-wider block">
                {language === "vi" ? "Khoảng giá" : "Price Range"}
              </span>
              <input
                id="priceRange"
                name="priceRange"
                type="range"
                min={300000}
                max={5000000}
                step={100000}
                value={priceRange}
                onChange={(e) => {
                  setPriceRange(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="w-full accent-black cursor-pointer"
              />
              <div className="flex justify-between text-xs text-neutral-500 font-semibold">
                <span id="minPriceDisplay">0₫</span>
                <span id="maxPriceDisplay" className="text-black font-bold">
                  {priceRange.toLocaleString("vi-VN")}₫
                </span>
              </div>
            </div>

            {/* Sidebar Section 3: Kích thước */}
            <div
              className="space-y-3 border-t border-neutral-200 pt-5"
              id="filterSizesSection"
            >
              <span className="text-xs font-bold text-black uppercase tracking-wider block">
                {language === "vi" ? "Kích thước" : "Size"}
              </span>
              <div className="grid grid-cols-4 gap-1.5">
                {sizes.map((sz) => (
                  <button
                    key={sz}
                    id={`filter_size_${sz}`}
                    data-size={sz}
                    onClick={() => {
                      setSelectedSize(sz);
                      setCurrentPage(1);
                    }}
                    className={`py-1.5 text-xs font-semibold border transition-all duration-300 ${
                      selectedSize === sz
                        ? "bg-black text-white border-black"
                        : "bg-white text-neutral-700 border-neutral-200 hover:border-black"
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>

            {/* Sidebar Section 4: Màu sắc */}
            <div
              className="space-y-3 border-t border-neutral-200 pt-5"
              id="filterColorsSection"
            >
              <span className="text-xs font-bold text-black uppercase tracking-wider block">
                {language === "vi" ? "Màu sắc" : "Color"}
              </span>
              <div className="flex flex-wrap gap-2">
                {colors.map((c) => (
                  <button
                    key={c.name}
                    id={`filter_color_${c.name.replace(/\s+/g, "_")}`}
                    data-color={c.name}
                    onClick={() => {
                      setSelectedColor(c.name);
                      setCurrentPage(1);
                    }}
                    className={`px-2.5 py-1 text-xs font-medium border flex items-center gap-1.5 transition-all ${
                      selectedColor === c.name
                        ? "border-black bg-black text-white font-bold"
                        : "border-neutral-200 text-neutral-700 bg-white hover:border-black"
                    }`}
                  >
                    {c.hex && (
                      <span
                        className="w-2.5 h-2.5 rounded-full border border-neutral-300 shrink-0"
                        style={{ backgroundColor: c.hex }}
                      />
                    )}
                    <span>{c.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </aside>

          {/* Right Product Section */}
          <main className="flex-1 w-full space-y-6">
            {/* Top Control Bar: Category Title + Count & Sort Select */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-4 border-b border-neutral-200 gap-4">
              <div className="flex items-baseline gap-2">
                <h1
                  className="text-xl sm:text-2xl font-bold text-black"
                  id="categoryTitle"
                >
                  {language === "en"
                    ? activeCategoryObj.nameEn || activeCategoryObj.name
                    : activeCategoryObj.name}
                </h1>
                <span
                  className="text-xs sm:text-sm text-neutral-500 font-medium"
                  id="totalItemsCount"
                >
                  {totalItems} {language === "vi" ? "sản phẩm" : "items"}
                </span>
              </div>

              <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
                {/* Mobile Filter Button */}
                <button
                  id="btnFilterMobile"
                  onClick={() => setMobileFilterOpen(true)}
                  className="lg:hidden bg-black text-white px-3.5 py-2 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5"
                >
                  <SlidersHorizontal size={13} />{" "}
                  {language === "vi" ? "Bộ lọc" : "Filters"}
                </button>

                {/* Sort Dropdown */}
                <div className="flex items-center space-x-2">
                  <span className="text-xs font-semibold text-neutral-500 whitespace-nowrap hidden sm:inline">
                    {language === "vi" ? "Sắp xếp theo:" : "Sort by:"}
                  </span>
                  <div className="relative">
                    <select
                      id="selectSortBy"
                      name="sortBy"
                      value={sortBy}
                      onChange={(e) => {
                        setSortBy(e.target.value);
                        setCurrentPage(1);
                      }}
                      className="bg-white border border-neutral-300 text-xs font-semibold text-black px-3 py-2 pr-8 focus:outline-none focus:border-black appearance-none cursor-pointer rounded-[2px]"
                    >
                      <option value="DEFAULT">
                        {language === "vi" ? "Sản phẩm nổi bật" : "Featured"}
                      </option>
                      <option value="PRICE_LOW">
                        {language === "vi"
                          ? "Giá: Thấp đến cao"
                          : "Price: Low to High"}
                      </option>
                      <option value="PRICE_HIGH">
                        {language === "vi"
                          ? "Giá: Cao đến thấp"
                          : "Price: High to Low"}
                      </option>
                      <option value="RATING">
                        {language === "vi" ? "Đánh giá cao" : "Top Rated"}
                      </option>
                    </select>
                    <ChevronDown
                      size={13}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-600 pointer-events-none"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Product Grid (4 columns) */}
            {paginatedProducts.length === 0 ? (
              <div
                className="text-center py-20 bg-neutral-50 border border-dashed border-neutral-300 space-y-4"
                id="emptyProductMessage"
              >
                <p className="text-sm font-semibold uppercase tracking-wider text-neutral-500">
                  {language === "vi"
                    ? "Không tìm thấy sản phẩm phù hợp với bộ lọc"
                    : "No products match your criteria"}
                </p>
                <button
                  id="btnClearFilters"
                  onClick={resetFilters}
                  className="bg-black text-white px-6 py-2.5 text-xs font-bold uppercase tracking-widest hover:bg-neutral-800 transition"
                >
                  {language === "vi"
                    ? "XÓA TẤT CẢ BỘ LỌC"
                    : "CLEAR ALL FILTERS"}
                </button>
              </div>
            ) : (
              <div
                id="productGrid"
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6"
              >
                {paginatedProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="pt-8 border-t border-neutral-200 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="text-xs text-neutral-500 font-medium">
                  {language === "vi" ? "Hiển thị" : "Showing"}{" "}
                  <strong className="text-black font-bold">
                    {startIndex + 1} - {endIndex}
                  </strong>{" "}
                  {language === "vi" ? "trên tổng số" : "of"}{" "}
                  <strong className="text-black font-bold">{totalItems}</strong>{" "}
                  {language === "vi" ? "sản phẩm" : "products"}
                </div>

                <div className="flex items-center space-x-1.5">
                  <button
                    onClick={() => handlePageChange(safePage - 1)}
                    disabled={safePage === 1}
                    className="px-3 py-1.5 border border-neutral-300 text-xs font-semibold text-black disabled:opacity-40 disabled:cursor-not-allowed hover:bg-black hover:text-white transition"
                  >
                    ‹
                  </button>

                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                    (page) => (
                      <button
                        key={page}
                        onClick={() => handlePageChange(page)}
                        className={`w-8 h-8 text-xs font-semibold border transition-all ${
                          safePage === page
                            ? "bg-black text-white border-black font-bold"
                            : "bg-white text-neutral-700 border-neutral-300 hover:border-black"
                        }`}
                      >
                        {page}
                      </button>
                    ),
                  )}

                  <button
                    onClick={() => handlePageChange(safePage + 1)}
                    disabled={safePage === totalPages}
                    className="px-3 py-1.5 border border-neutral-300 text-xs font-semibold text-black disabled:opacity-40 disabled:cursor-not-allowed hover:bg-black hover:text-white transition"
                  >
                    ›
                  </button>
                </div>
              </div>
            )}
          </main>
        </div>
      </div>

      {/* Mobile Filters Drawer */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setMobileFilterOpen(false)}
          />
          <div className="relative w-4/5 max-w-xs bg-white h-full shadow-2xl flex flex-col justify-between p-6 z-10 overflow-y-auto">
            <div className="space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-neutral-200">
                <h3 className="text-base font-bold text-black uppercase">
                  {language === "vi" ? "Bộ lọc" : "Filters"}
                </h3>
                <button
                  onClick={() => setMobileFilterOpen(false)}
                  className="p-1 text-black"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Danh mục */}
              <div className="space-y-2">
                <span className="text-xs font-bold text-black uppercase block">
                  {language === "vi" ? "Danh mục" : "Category"}
                </span>
                <div className="space-y-1 text-xs">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => handleCategorySelect(cat.id)}
                      className={`block w-full text-left py-1.5 ${
                        selectedCategory === cat.id
                          ? "font-bold text-black"
                          : "text-neutral-600"
                      }`}
                    >
                      {language === "en" ? cat.nameEn || cat.name : cat.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Khoảng giá */}
              <div className="space-y-2 border-t border-neutral-200 pt-4">
                <span className="text-xs font-bold text-black uppercase block">
                  {language === "vi" ? "Khoảng giá" : "Max Price"}
                </span>
                <input
                  type="range"
                  min={300000}
                  max={5000000}
                  step={100000}
                  value={priceRange}
                  onChange={(e) => {
                    setPriceRange(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                  className="w-full accent-black cursor-pointer"
                />
                <div className="text-xs font-bold text-black">
                  ≤ {priceRange.toLocaleString("vi-VN")}₫
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-neutral-200 space-y-2">
              <button
                onClick={() => setMobileFilterOpen(false)}
                className="w-full bg-black text-white py-2.5 text-xs font-bold uppercase tracking-wider"
              >
                {language === "vi" ? "ÁP DỤNG" : "APPLY"}
              </button>
              <button
                onClick={resetFilters}
                className="w-full bg-neutral-100 text-neutral-800 py-2.5 text-xs font-bold uppercase tracking-wider"
              >
                {language === "vi" ? "ĐẶT LẠI" : "RESET"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

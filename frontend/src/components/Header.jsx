import React, { useState } from 'react';
import { useShop } from '../context/ShopContext';
import { Search, ShoppingBag, Heart, User, Menu, X, ChevronDown, ShieldAlert } from 'lucide-react';

const VietnamFlag = () => (
  <svg viewBox="0 0 900 600" className="w-5 h-3.5 shrink-0 rounded-[2px] shadow-2xs border border-black/10 inline-block align-middle">
    <rect width="900" height="600" fill="#da251d"/>
    <polygon points="450,150 488,267 612,267 512,340 550,457 450,384 350,457 388,340 288,267 412,267" fill="#ffff00"/>
  </svg>
);

const UkFlag = () => (
  <svg viewBox="0 0 60 30" className="w-5 h-3.5 shrink-0 rounded-[2px] shadow-2xs border border-black/10 inline-block align-middle">
    <rect width="60" height="30" fill="#012169"/>
    <path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" strokeWidth="6"/>
    <path d="M0,0 L60,30 M60,0 L0,30" stroke="#C8102E" strokeWidth="2"/>
    <path d="M30,0 v30 M0,15 h60" stroke="#fff" strokeWidth="10"/>
    <path d="M30,0 v30 M0,15 h60" stroke="#C8102E" strokeWidth="6"/>
  </svg>
);

export default function Header() {
  const {
    language,
    toggleLanguage,
    t,
    currentPage,
    selectedCategory,
    navigateTo,
    cartCount,
    wishlist,
    setIsCartOpen,
    isSearchOpen,
    setIsSearchOpen,
    user,
    openAuth,
    PRODUCTS,
    viewProductDetail,
    formatVND
  } = useShop();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [showScamModal, setShowScamModal] = useState(false);

  const filteredProducts = searchTerm.trim()
    ? PRODUCTS.filter(
        (p) =>
          p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          p.category.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : [];

  const popularSearches = t('popularTags') || [
    'SẢN PHẨM MỚI', 'ÁO THUN', 'QUẦN JEANS', 'ÁO KHOÁC', 'PHỤ KIỆN', 'COTTON SUPIMA'
  ];

  const handleSelectProduct = (product) => {
    setIsSearchOpen(false);
    setSearchTerm('');
    viewProductDetail(product);
  };

  return (
    <>
      {/* Top Editorial Sub-bar */}
      <div className="w-full bg-[#000000] border-b border-neutral-800">
        <div className="max-w-[1440px] mx-auto px-3 sm:px-6 md:px-8 py-2 flex justify-between items-center text-white text-[9px] sm:text-[10px] font-semibold tracking-[0.2em] sm:tracking-[0.25em] uppercase">
          <div className="flex items-center space-x-2 sm:space-x-4 truncate">
            <span className="font-bold text-white truncate">{t('freeShipping')}</span>
            <span className="hidden sm:inline text-neutral-400">• {t('freeShippingSub')}</span>
          </div>

          <div className="flex items-center space-x-3 sm:space-x-6 text-neutral-300 font-medium shrink-0">
            <button onClick={() => navigateTo('catalog', 'all')} className="hidden md:inline hover:text-white transition">
              {t('newCollection')}
            </button>
            <button onClick={() => navigateTo('catalog', 'all')} className="hidden md:inline hover:text-white transition">
              {t('storeLocator')}
            </button>

            {/* Language Toggle Button in Top Bar */}
            <button
              onClick={toggleLanguage}
              className="flex items-center gap-1.5 sm:gap-2 bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-white px-2.5 py-1 rounded-full text-[9px] sm:text-[10px] font-extrabold uppercase tracking-widest transition-all duration-300 shadow-sm whitespace-nowrap shrink-0"
              title={language === 'vi' ? 'Chuyển sang English' : 'Switch to Tiếng Việt'}
            >
              {language === 'vi' ? <VietnamFlag /> : <UkFlag />}
              <span className="font-black whitespace-nowrap">{language === 'vi' ? 'VIỆT NAM (VI)' : 'ENGLISH (EN)'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Sticky Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-neutral-200 shadow-sm transition-all w-full">
        <div className="max-w-[1440px] mx-auto px-3 sm:px-6 md:px-8 h-16 sm:h-20 flex items-center justify-between gap-2">
          
          {/* Left: Mobile Hamburger & Brand Logo */}
          <div className="flex items-center space-x-2 sm:space-x-4 min-w-0 shrink-0">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-1.5 text-black hover:text-neutral-600 transition shrink-0"
              aria-label="Open menu"
            >
              <Menu size={22} />
            </button>

            {/* Logo: H2T FASHION */}
            <button
              onClick={() => navigateTo('home')}
              className="text-left group flex flex-col justify-center shrink-0"
            >
              <div className="flex items-center gap-1.5">
                <span className="text-lg sm:text-2xl md:text-3xl font-black tracking-tighter uppercase text-black transition-colors duration-300 whitespace-nowrap">
                  H2T FASHION
                </span>
              </div>
            </button>
          </div>

          {/* Center Navigation Links (Balanced Men & Women Fashion Collections) */}
          <nav className="hidden lg:flex items-center space-x-4 xl:space-x-7 shrink-0">
            {/* 1. Trang chủ */}
            <button
              onClick={() => navigateTo('home')}
              className={`whitespace-nowrap text-[12px] font-bold uppercase tracking-wider py-1 transition-colors relative ${
                currentPage === 'home'
                  ? 'text-black font-extrabold border-b-2 border-black'
                  : 'text-neutral-700 hover:text-black'
              }`}
            >
              {language === 'vi' ? 'Trang chủ' : 'Home'}
            </button>

            {/* 2. Sản phẩm mới */}
            <button
              onClick={() => navigateTo('catalog', 'all')}
              className={`whitespace-nowrap text-[12px] font-bold uppercase tracking-wider py-1 transition-colors relative ${
                currentPage === 'catalog' && selectedCategory === 'all'
                  ? 'text-black font-extrabold border-b-2 border-black'
                  : 'text-neutral-700 hover:text-black'
              }`}
            >
              {language === 'vi' ? 'Sản phẩm mới' : 'New Arrivals'}
            </button>

            {/* 3. Thời trang Nam with Dropdown */}
            <div className="relative group py-2">
              <button
                onClick={() => navigateTo('catalog', 'men')}
                className={`flex items-center gap-1 whitespace-nowrap text-[12px] font-bold uppercase tracking-wider transition-colors ${
                  ['men', 't-shirts', 'shirts', 'pants', 'jeans', 'jackets', 'hoodies', 'sweaters'].includes(selectedCategory) && currentPage === 'catalog'
                    ? 'text-black font-extrabold border-b-2 border-black'
                    : 'text-neutral-700 hover:text-black'
                }`}
              >
                <span>{language === 'vi' ? 'Thời trang Nam' : 'Men'}</span>
                <ChevronDown size={13} className="transition-transform group-hover:rotate-180 text-neutral-500" />
              </button>
              {/* Dropdown Menu */}
              <div className="absolute top-full left-0 w-52 bg-white border border-neutral-200 shadow-xl py-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                <button onClick={() => navigateTo('catalog', 'men')} className="block w-full text-left px-4 py-2 text-xs font-bold text-black border-b border-neutral-100 hover:bg-neutral-50">
                  {language === 'vi' ? 'TẤT CẢ ĐỒ NAM' : 'ALL MEN PRODUCTS'}
                </button>
                <button onClick={() => navigateTo('catalog', 't-shirts')} className="block w-full text-left px-4 py-2 text-xs font-semibold text-neutral-700 hover:bg-neutral-50 hover:text-black">
                  {language === 'vi' ? 'Áo thun (T-Shirts)' : 'T-Shirts'}
                </button>
                <button onClick={() => navigateTo('catalog', 'shirts')} className="block w-full text-left px-4 py-2 text-xs font-semibold text-neutral-700 hover:bg-neutral-50 hover:text-black">
                  {language === 'vi' ? 'Áo sơ mi (Shirts)' : 'Shirts'}
                </button>
                <button onClick={() => navigateTo('catalog', 'jackets')} className="block w-full text-left px-4 py-2 text-xs font-semibold text-neutral-700 hover:bg-neutral-50 hover:text-black">
                  {language === 'vi' ? 'Áo khoác & Blazer' : 'Jackets & Blazers'}
                </button>
                <button onClick={() => navigateTo('catalog', 'hoodies')} className="block w-full text-left px-4 py-2 text-xs font-semibold text-neutral-700 hover:bg-neutral-50 hover:text-black">
                  {language === 'vi' ? 'Áo hoodie & Sweaters' : 'Hoodies & Sweaters'}
                </button>
                <button onClick={() => navigateTo('catalog', 'pants')} className="block w-full text-left px-4 py-2 text-xs font-semibold text-neutral-700 hover:bg-neutral-50 hover:text-black">
                  {language === 'vi' ? 'Quần âu & Vải may đo' : 'Pants & Trousers'}
                </button>
                <button onClick={() => navigateTo('catalog', 'jeans')} className="block w-full text-left px-4 py-2 text-xs font-semibold text-neutral-700 hover:bg-neutral-50 hover:text-black">
                  {language === 'vi' ? 'Quần jeans (Denim)' : 'Jeans & Denim'}
                </button>
              </div>
            </div>

            {/* 4. Thời trang Nữ with Dropdown */}
            <div className="relative group py-2">
              <button
                onClick={() => navigateTo('catalog', 'women')}
                className={`flex items-center gap-1 whitespace-nowrap text-[12px] font-bold uppercase tracking-wider transition-colors ${
                  ['women', 'dresses', 'skirts'].includes(selectedCategory) && currentPage === 'catalog'
                    ? 'text-black font-extrabold border-b-2 border-black'
                    : 'text-neutral-700 hover:text-black'
                }`}
              >
                <span>{language === 'vi' ? 'Thời trang Nữ' : 'Women'}</span>
                <ChevronDown size={13} className="transition-transform group-hover:rotate-180 text-neutral-500" />
              </button>
              <div className="absolute top-full left-0 w-52 bg-white border border-neutral-200 shadow-xl py-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                <button onClick={() => navigateTo('catalog', 'women')} className="block w-full text-left px-4 py-2 text-xs font-bold text-black border-b border-neutral-100 hover:bg-neutral-50">
                  {language === 'vi' ? 'TẤT CẢ ĐỒ NỮ' : 'ALL WOMEN PRODUCTS'}
                </button>
                <button onClick={() => navigateTo('catalog', 'dresses')} className="block w-full text-left px-4 py-2 text-xs font-semibold text-neutral-700 hover:bg-neutral-50 hover:text-black">
                  {language === 'vi' ? 'Đầm thiết kế (Dresses)' : 'Designer Dresses'}
                </button>
                <button onClick={() => navigateTo('catalog', 'skirts')} className="block w-full text-left px-4 py-2 text-xs font-semibold text-neutral-700 hover:bg-neutral-50 hover:text-black">
                  {language === 'vi' ? 'Chân váy (Skirts)' : 'Skirts'}
                </button>
                <button onClick={() => navigateTo('catalog', 'jackets')} className="block w-full text-left px-4 py-2 text-xs font-semibold text-neutral-700 hover:bg-neutral-50 hover:text-black">
                  {language === 'vi' ? 'Áo khoác & Trench Coat' : 'Jackets & Outerwear'}
                </button>
                <button onClick={() => navigateTo('catalog', 'sweaters')} className="block w-full text-left px-4 py-2 text-xs font-semibold text-neutral-700 hover:bg-neutral-50 hover:text-black">
                  {language === 'vi' ? 'Áo len đan (Knitwear)' : 'Knitwear & Sweaters'}
                </button>
              </div>
            </div>

            {/* 5. Phụ kiện with Dropdown */}
            <div className="relative group py-2">
              <button
                onClick={() => navigateTo('catalog', 'accessories')}
                className={`flex items-center gap-1 whitespace-nowrap text-[12px] font-bold uppercase tracking-wider transition-colors ${
                  selectedCategory === 'accessories' && currentPage === 'catalog'
                    ? 'text-black font-extrabold border-b-2 border-black'
                    : 'text-neutral-700 hover:text-black'
                }`}
              >
                <span>{language === 'vi' ? 'Phụ kiện' : 'Accessories'}</span>
                <ChevronDown size={13} className="transition-transform group-hover:rotate-180 text-neutral-500" />
              </button>
              <div className="absolute top-full left-0 w-48 bg-white border border-neutral-200 shadow-xl py-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                <button onClick={() => navigateTo('catalog', 'accessories')} className="block w-full text-left px-4 py-2 text-xs font-bold text-black border-b border-neutral-100 hover:bg-neutral-50">
                  {language === 'vi' ? 'TẤT CẢ PHỤ KIỆN' : 'ALL ACCESSORIES'}
                </button>
                <button onClick={() => navigateTo('catalog', 'accessories')} className="block w-full text-left px-4 py-2 text-xs font-semibold text-neutral-700 hover:bg-neutral-50 hover:text-black">
                  {language === 'vi' ? 'Túi xách & Balo da' : 'Leather Bags'}
                </button>
                <button onClick={() => navigateTo('catalog', 'accessories')} className="block w-full text-left px-4 py-2 text-xs font-semibold text-neutral-700 hover:bg-neutral-50 hover:text-black">
                  {language === 'vi' ? 'Thắt lưng da & Ví' : 'Belts & Wallets'}
                </button>
              </div>
            </div>

            {/* 6. Danh mục sale */}
            <button
              onClick={() => navigateTo('catalog', 'sale')}
              className={`whitespace-nowrap text-[12px] font-bold uppercase tracking-wider py-1 transition-colors relative ${
                currentPage === 'catalog' && selectedCategory === 'sale'
                  ? 'text-red-600 font-extrabold border-b-2 border-red-600'
                  : 'text-red-600 hover:text-red-700 font-bold'
              }`}
            >
              {language === 'vi' ? 'Danh mục sale' : 'Sale'}
            </button>

            {/* 7. Hệ thống cửa hàng */}
            <button
              onClick={() => navigateTo('contact-us')}
              className={`whitespace-nowrap text-[12px] font-bold uppercase tracking-wider py-1 transition-colors ${
                currentPage === 'contact-us' ? 'text-black font-extrabold border-b-2 border-black' : 'text-neutral-700 hover:text-black'
              }`}
            >
              {language === 'vi' ? 'Hệ thống cửa hàng' : 'Store Locator'}
            </button>
          </nav>

          {/* Right Action Icons (Search | User | Cart) */}
          <div className="flex items-center space-x-2 sm:space-x-3 shrink-0">
            {/* Search Icon */}
            <button
              id="btnOpenSearch"
              onClick={() => setIsSearchOpen(!isSearchOpen)}
              className={`p-1.5 transition-transform duration-300 hover:scale-110 ${
                isSearchOpen ? 'text-black' : 'text-neutral-800 hover:text-black'
              }`}
              title="Tìm kiếm"
            >
              {isSearchOpen ? <X size={20} /> : <Search size={20} />}
            </button>

            {/* User Account Icon */}
            <button
              id="btnUserAccount"
              onClick={() => openAuth('login')}
              className="p-1.5 text-neutral-800 hover:text-black transition-transform duration-300 hover:scale-105 flex items-center gap-1.5"
              title={user ? user.name : t('account')}
            >
              {user ? (
                <div className="w-7 h-7 bg-black text-white rounded-full flex items-center justify-center text-xs font-black uppercase border border-black shadow-sm shrink-0">
                  {user.name.trim().charAt(0).toUpperCase()}
                </div>
              ) : (
                <User size={20} />
              )}
            </button>

            {/* Shopping Bag Icon with Red Badge */}
            <button
              id="btnOpenCart"
              onClick={() => setIsCartOpen(true)}
              className="p-1.5 text-neutral-800 hover:text-black transition-transform duration-300 hover:scale-110 relative flex items-center"
              title={t('cart')}
            >
              <ShoppingBag size={20} />
              <span id="cartBadgeCount" className="bg-[#E53935] text-white text-[9px] font-black w-4 h-4 rounded-full flex items-center justify-center absolute -top-0.5 -right-0.5 shadow-sm">
                {cartCount}
              </span>
            </button>
          </div>
        </div>

        {/* DEDICATED INLINE SEARCH STRIP */}
        {isSearchOpen && (
          <div className="bg-white border-t border-neutral-200 shadow-xl z-50 animate-fadeIn">
            <div className="max-w-[1440px] mx-auto px-4 md:px-8 py-5 space-y-4">
              <div className="flex items-center space-x-4 border-b-2 border-black pb-2">
                <Search size={22} className="text-black shrink-0" />
                <input
                  type="text"
                  placeholder={t('searchPlaceholder')}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  autoFocus
                  className="w-full bg-transparent text-sm md:text-base font-bold uppercase tracking-wider text-black placeholder-neutral-400 focus:outline-none"
                />
                {searchTerm && (
                  <button
                    onClick={() => setSearchTerm('')}
                    className="text-xs text-neutral-500 hover:text-black font-bold uppercase tracking-widest"
                  >
                    {t('clear')}
                  </button>
                )}
              </div>

              {searchTerm.trim() === '' ? (
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <span className="text-[11px] font-bold text-neutral-500 uppercase tracking-widest mr-2">
                    {t('popularSearches')}
                  </span>
                  {popularSearches.map((tag, idx) => (
                    <button
                      key={idx}
                      onClick={() => setSearchTerm(tag)}
                      className="border border-neutral-300 hover:border-black px-3 py-1.5 text-[11px] font-semibold uppercase text-black hover:bg-black hover:text-white transition-all duration-300"
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              ) : filteredProducts.length === 0 ? (
                <div className="text-center py-6 text-xs text-neutral-500 font-bold uppercase tracking-widest">
                  {t('noProductsFound')} "{searchTerm}"
                </div>
              ) : (
                <div className="space-y-3 pt-1">
                  <div className="text-[11px] font-bold uppercase tracking-editorial text-neutral-500 flex justify-between">
                    <span>{t('searchResults')} ({filteredProducts.length})</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 max-h-80 overflow-y-auto">
                    {filteredProducts.map((p) => (
                      <div
                        key={p.id}
                        onClick={() => handleSelectProduct(p)}
                        className="flex items-center space-x-3 p-2.5 border border-neutral-200 hover:border-black cursor-pointer group transition bg-[#F9F9F9]"
                      >
                        <img
                          src={p.image}
                          alt={p.name}
                          className="w-14 h-16 object-cover shrink-0 bg-white border border-neutral-200"
                        />
                        <div className="flex-1 min-w-0">
                          <h4 className="text-[11px] font-bold uppercase text-black truncate group-hover:underline transition-colors">
                            {p.name}
                          </h4>
                          <span className="text-[10px] text-neutral-500 block uppercase font-medium">
                            {p.category}
                          </span>
                          <span className="text-[11px] font-extrabold text-black block mt-0.5">
                            {formatVND(p.price)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-4/5 max-w-sm bg-white h-full shadow-2xl flex flex-col justify-between p-6 z-10 overflow-y-auto">
            <div>
              <div className="flex items-center justify-between pb-6 border-b border-neutral-200">
                <div className="flex items-center gap-1">
                  <span className="text-xl font-black uppercase text-black">H2T FASHION</span>
                </div>
                <button onClick={() => setMobileMenuOpen(false)} className="p-1 text-black">
                  <X size={22} />
                </button>
              </div>

              <div className="py-6 space-y-4 text-xs font-bold uppercase tracking-widest">
                {/* Mobile Language Switcher */}
                <div className="pb-4 mb-3 border-b border-neutral-200 space-y-2">
                  <div className="text-neutral-400 text-[10px] font-extrabold uppercase tracking-widest">
                    NGÔN NGỮ / LANGUAGE:
                  </div>
                  <button
                    onClick={toggleLanguage}
                    className="w-full flex items-center justify-center gap-2.5 bg-black text-white px-4 py-2.5 rounded-full text-xs font-extrabold tracking-wider transition-all duration-300 shadow-sm hover:bg-neutral-800"
                  >
                    {language === 'vi' ? <VietnamFlag /> : <UkFlag />}
                    <span className="whitespace-nowrap font-black">{language === 'vi' ? 'TIẾNG VIỆT (VI)' : 'ENGLISH (EN)'}</span>
                  </button>
                </div>

                {/* Mobile Menu Links */}
                <button
                  onClick={() => {
                    navigateTo('home');
                    setMobileMenuOpen(false);
                  }}
                  className="block w-full text-left py-2.5 border-b border-gray-100 text-black font-bold"
                >
                  {language === 'vi' ? 'Trang chủ' : 'Home'}
                </button>
                <button
                  onClick={() => {
                    navigateTo('catalog', 'all');
                    setMobileMenuOpen(false);
                  }}
                  className="block w-full text-left py-2.5 border-b border-gray-100 text-black font-bold"
                >
                  {language === 'vi' ? 'Sản phẩm mới' : 'New Arrivals'}
                </button>
                <button
                  onClick={() => {
                    navigateTo('catalog', 'men');
                    setMobileMenuOpen(false);
                  }}
                  className="block w-full text-left py-2.5 border-b border-gray-100 text-black font-medium"
                >
                  {language === 'vi' ? 'Thời trang Nam' : 'Men Collection'}
                </button>
                <button
                  onClick={() => {
                    navigateTo('catalog', 'women');
                    setMobileMenuOpen(false);
                  }}
                  className="block w-full text-left py-2.5 border-b border-gray-100 text-black font-medium"
                >
                  {language === 'vi' ? 'Thời trang Nữ' : 'Women Collection'}
                </button>
                <button
                  onClick={() => {
                    navigateTo('catalog', 'accessories');
                    setMobileMenuOpen(false);
                  }}
                  className="block w-full text-left py-2.5 border-b border-gray-100 text-black font-medium"
                >
                  {language === 'vi' ? 'Phụ kiện' : 'Accessories'}
                </button>
                <button
                  onClick={() => {
                    navigateTo('catalog', 'sale');
                    setMobileMenuOpen(false);
                  }}
                  className="block w-full text-left py-2.5 border-b border-gray-100 text-red-600 font-extrabold"
                >
                  {language === 'vi' ? 'Danh mục sale' : 'Sale Items'}
                </button>
                <button
                  onClick={() => {
                    navigateTo('contact-us');
                    setMobileMenuOpen(false);
                  }}
                  className="block w-full text-left py-2.5 border-b border-gray-100 text-black font-medium"
                >
                  {language === 'vi' ? 'Hệ thống cửa hàng' : 'Store Locator'}
                </button>
                <button
                  onClick={() => {
                    openAuth('login');
                    setMobileMenuOpen(false);
                  }}
                  className="block w-full text-left py-2.5 border-b border-gray-100 text-black flex items-center gap-2"
                >
                  <User size={16} /> {user ? `${t('account')} (${user.name})` : `${t('login')} / ${t('register')}`}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

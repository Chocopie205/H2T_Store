import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { authService, resolveAvatarUrl } from '../services/authService.js';
import { productService } from '../services/productService.js';
import { cartService } from '../services/cartService.js';
import { wishlistService } from '../services/wishlistService.js';
import { showToast } from '../utils/toast.js';
import { isUserAdmin } from '../utils/authHelpers.js';

export default function Header({ isSolidWhite = false }) {
  const navigate = useNavigate();
  const location = useLocation();

  const [isScrolled, setIsScrolled] = useState(false);
  const [isHoveredMega, setIsHoveredMega] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null); // 'MEN' | 'WOMEN' | null

  // User & Stats
  const [user, setUser] = useState(() => authService.getCurrentUser());
  const [cartCount, setCartCount] = useState(() => cartService.getCount());
  const [wishlistCount, setWishlistCount] = useState(() => wishlistService.getWishlistCount());

  // Account dropdown
  const [isAccountMenuOpen, setIsAccountMenuOpen] = useState(false);
  const accountRef = useRef(null);

  // Mobile menu drawer
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMobileNamOpen, setIsMobileNamOpen] = useState(false);
  const [isMobileNuOpen, setIsMobileNuOpen] = useState(false);

  // Search Desktop
  const [desktopSearchQuery, setDesktopSearchQuery] = useState('');
  const [isSearchSuggestionsOpen, setIsSearchSuggestionsOpen] = useState(false);
  const [searchResults, setSearchResults] = useState([]);
  const searchWrapperRef = useRef(null);

  // Search Mobile
  const [mobileSearchQuery, setMobileSearchQuery] = useState('');

  const isAdmin = isUserAdmin(user);

  const curPath = location.pathname;
  const isHome = curPath === '/' || curPath === '/index.html';
  const isCatalog = curPath.startsWith('/catalog');
  const isWishlist = curPath.startsWith('/wishlist');
  const isProfile = curPath.startsWith('/profile') || curPath.startsWith('/orders');
  const isProductDetail = curPath.startsWith('/product-detail');
  const isAboutPage = curPath.startsWith('/about');

  // Scroll listener
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 40);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Sync auth, cart, wishlist
  useEffect(() => {
    const handleAuthChange = () => {
      setUser(authService.getCurrentUser());
    };
    const handleCartChange = () => {
      setCartCount(cartService.getCount());
    };
    const handleWishlistChange = () => {
      setWishlistCount(wishlistService.getWishlistCount());
    };

    window.addEventListener('h2t:auth-changed', handleAuthChange);
    window.addEventListener('h2t:cart-updated', handleCartChange);
    window.addEventListener('h2t:wishlist-updated', handleWishlistChange);

    return () => {
      window.removeEventListener('h2t:auth-changed', handleAuthChange);
      window.removeEventListener('h2t:cart-updated', handleCartChange);
      window.removeEventListener('h2t:wishlist-updated', handleWishlistChange);
    };
  }, []);

  // Click outside to close search suggestions and account menu
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchWrapperRef.current && !searchWrapperRef.current.contains(e.target)) {
        setIsSearchSuggestionsOpen(false);
      }
      if (accountRef.current && !accountRef.current.contains(e.target)) {
        setIsAccountMenuOpen(false);
      }
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  // Handle mobile menu body scroll lock
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
  }, [isMobileMenuOpen]);

  // Desktop search execution
  const executeSearch = (q) => {
    const query = (q !== undefined ? q : desktopSearchQuery).trim();
    setIsSearchSuggestionsOpen(false);
    if (!query) return;
    navigate(`/catalog?q=${encodeURIComponent(query)}`);
  };

  const handleSearchInput = (val) => {
    setDesktopSearchQuery(val);
    const q = val.trim();
    if (!q || q.length < 2) {
      setSearchResults([]);
    } else {
      const res = productService.searchProducts(q, 4);
      setSearchResults(res || []);
    }
    setIsSearchSuggestionsOpen(true);
  };

  const handleLogout = () => {
    authService.logout(false);
    showToast({
      title: 'Đã đăng xuất',
      message: 'Hẹn gặp lại bạn tại H2T LifeWear!',
      type: 'info',
    });
    setIsAccountMenuOpen(false);
    setIsMobileMenuOpen(false);
    if (isProfile || curPath.startsWith('/admin')) {
      navigate('/login');
    }
  };

  // Determine header appearance
  const shouldBeWhite = isSolidWhite || isScrolled || isHoveredMega || isMobileMenuOpen;

  const headerClass = `fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
    isHoveredMega ? 'dropdown-open ' : ''
  }${
    shouldBeWhite
      ? 'bg-white/95 backdrop-blur-md shadow-xs border-b border-subtle/80 text-ink'
      : 'bg-gradient-to-b from-black/75 via-black/35 to-transparent text-white'
  }`;

  const brandTextClass = `font-sans font-bold text-sm sm:text-base tracking-[0.22em] uppercase ${
    shouldBeWhite ? 'text-ink' : 'text-white'
  } transition-colors duration-300`;

  const navItemTextClass = `nav-item flex items-center gap-1.5 transition py-2 ${
    shouldBeWhite ? 'text-ink' : 'text-white'
  } group-hover:text-sand`;

  return (
    <>
      <header id="site-header" className={headerClass}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-20 gap-4 sm:gap-6">
            {/* Left: Logo & Nav Links */}
            <div className="flex items-center gap-6 md:gap-8 lg:gap-10 h-full">
              {/* Brand Logo */}
              <Link to="/" className="flex items-center gap-3 group shrink-0">
                <div className="brand-badge">
                  <span>H2T</span>
                </div>
                <span id="header-brand-text" className={brandTextClass}>
                  LifeWear
                </span>
                {isAdmin && (
                  <span
                    id="header-admin-badge"
                    className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-[10px] font-bold tracking-normal normal-case shrink-0 shadow-2xs"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse"></span>
                    <span>Admin (Chế độ xem)</span>
                  </span>
                )}
              </Link>

              {/* Desktop Horizontal Nav Menu with Mega Dropdowns */}
              <nav
                id="header-nav"
                className="hidden lg:flex items-center gap-7 text-xs sm:text-[13px] font-medium tracking-wider uppercase h-full"
              >
                {/* 1. NAM Menu Item with Mega Dropdown */}
                <div
                  className={`nav-dropdown-item group h-full flex items-center ${
                    openDropdown === 'MEN' ? 'is-open' : ''
                  }`}
                  onMouseEnter={() => {
                    setIsHoveredMega(true);
                    setOpenDropdown('MEN');
                  }}
                  onMouseLeave={() => {
                    setIsHoveredMega(false);
                    setOpenDropdown(null);
                  }}
                >
                  <Link to="/catalog?gender=MEN" className={navItemTextClass}>
                    <span className="font-semibold">NAM</span>
                    <svg
                      className="w-3 h-3 transition-transform duration-300 group-hover:rotate-180 opacity-70"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M19 9l-7 7-7-7"
                      />
                    </svg>
                  </Link>

                  {/* Mega Dropdown Panel for NAM */}
                  <div
                    className={`mega-dropdown fixed left-0 right-0 top-16 sm:top-20 bg-white text-ink border-t border-b border-subtle shadow-xl transition-all duration-200 z-50 ${
                      openDropdown === 'MEN'
                        ? 'visible opacity-100 pointer-events-auto'
                        : 'invisible opacity-0 pointer-events-none'
                    }`}
                  >
                    <div className="max-w-5xl mx-auto px-6 sm:px-8 py-6">
                      <div className="grid grid-cols-4 gap-8 text-left">
                        {/* Col 1: Áo Nam */}
                        <div>
                          <h3 className="text-xs font-bold uppercase tracking-wider text-ink pb-2 mb-3 border-b border-subtle">
                            Áo Nam
                          </h3>
                          <ul className="space-y-2 text-xs text-stone normal-case">
                            <li>
                              <Link
                                to="/catalog?gender=MEN&cat=ao-thun"
                                className="hover:text-ink transition block"
                              >
                                Áo Thun &amp; Polo
                              </Link>
                            </li>
                            <li>
                              <Link
                                to="/catalog?gender=MEN&cat=ao-so-mi"
                                className="hover:text-ink transition block"
                              >
                                Áo Sơ Mi
                              </Link>
                            </li>
                            <li>
                              <Link
                                to="/catalog?gender=MEN&cat=ao-ni-hoodie"
                                className="hover:text-ink transition block"
                              >
                                Áo Nỉ &amp; Hoodie
                              </Link>
                            </li>
                            <li>
                              <Link
                                to="/catalog?gender=MEN&cat=ao-len-cardigan"
                                className="hover:text-ink transition block"
                              >
                                Áo Len &amp; Cardigan
                              </Link>
                            </li>
                          </ul>
                        </div>

                        {/* Col 2: Quần Nam */}
                        <div>
                          <h3 className="text-xs font-bold uppercase tracking-wider text-ink pb-2 mb-3 border-b border-subtle">
                            Quần Nam
                          </h3>
                          <ul className="space-y-2 text-xs text-stone normal-case">
                            <li>
                              <Link
                                to="/catalog?gender=MEN&cat=quan-jean"
                                className="hover:text-ink transition block"
                              >
                                Quần Jean &amp; Denim
                              </Link>
                            </li>
                            <li>
                              <Link
                                to="/catalog?gender=MEN&cat=quan-kaki-chino"
                                className="hover:text-ink transition block"
                              >
                                Quần Kaki &amp; Quần Âu
                              </Link>
                            </li>
                            <li>
                              <Link
                                to="/catalog?gender=MEN&cat=quan-short"
                                className="hover:text-ink transition block"
                              >
                                Quần Short
                              </Link>
                            </li>
                            <li>
                              <Link
                                to="/catalog?gender=MEN&cat=quan-jogger"
                                className="hover:text-ink transition block"
                              >
                                Quần Jogger &amp; Thể Thao
                              </Link>
                            </li>
                          </ul>
                        </div>

                        {/* Col 3: Áo Khoác Nam */}
                        <div>
                          <h3 className="text-xs font-bold uppercase tracking-wider text-ink pb-2 mb-3 border-b border-subtle">
                            Áo Khoác Nam
                          </h3>
                          <ul className="space-y-2 text-xs text-stone normal-case">
                            <li>
                              <Link
                                to="/catalog?gender=MEN&cat=ao-khoac-gio"
                                className="hover:text-ink transition block"
                              >
                                Áo Khoác Gió &amp; Phao
                              </Link>
                            </li>
                            <li>
                              <Link
                                to="/catalog?gender=MEN&cat=blazer-vest"
                                className="hover:text-ink transition block"
                              >
                                Áo Blazer &amp; Vest
                              </Link>
                            </li>
                            <li>
                              <Link
                                to="/catalog?gender=MEN&cat=ao-bomber-denim"
                                className="hover:text-ink transition block"
                              >
                                Áo Bomber &amp; Khoác Bò
                              </Link>
                            </li>
                          </ul>
                        </div>

                        {/* Col 4: Mặc Nhà & Thể Thao */}
                        <div>
                          <h3 className="text-xs font-bold uppercase tracking-wider text-ink pb-2 mb-3 border-b border-subtle">
                            Mặc Nhà &amp; Thể Thao
                          </h3>
                          <ul className="space-y-2 text-xs text-stone normal-case">
                            <li>
                              <Link
                                to="/catalog?gender=MEN&cat=do-mac-nha-pyjama"
                                className="hover:text-ink transition block"
                              >
                                Đồ Mặc Nhà &amp; Pyjama
                              </Link>
                            </li>
                            <li>
                              <Link
                                to="/catalog?gender=MEN&cat=do-the-thao"
                                className="hover:text-ink transition block"
                              >
                                Đồ Thể Thao Nam
                              </Link>
                            </li>
                            <li>
                              <Link
                                to="/catalog?gender=MEN&cat=quan-boxer"
                                className="hover:text-ink transition block"
                              >
                                Đồ Lót &amp; Tất Vớ
                              </Link>
                            </li>
                            <li className="pt-2">
                              <Link
                                to="/catalog?gender=MEN"
                                className="text-ink font-semibold hover:underline block"
                              >
                                Xem tất cả đồ Nam &rarr;
                              </Link>
                            </li>
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 2. NỮ Menu Item with Mega Dropdown */}
                <div
                  className={`nav-dropdown-item group h-full flex items-center ${
                    openDropdown === 'WOMEN' ? 'is-open' : ''
                  }`}
                  onMouseEnter={() => {
                    setIsHoveredMega(true);
                    setOpenDropdown('WOMEN');
                  }}
                  onMouseLeave={() => {
                    setIsHoveredMega(false);
                    setOpenDropdown(null);
                  }}
                >
                  <Link to="/catalog?gender=WOMEN" className={navItemTextClass}>
                    <span className="font-semibold">NỮ</span>
                    <svg
                      className="w-3 h-3 transition-transform duration-300 group-hover:rotate-180 opacity-70"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M19 9l-7 7-7-7"
                      />
                    </svg>
                  </Link>

                  {/* Mega Dropdown Panel for NỮ */}
                  <div
                    className={`mega-dropdown fixed left-0 right-0 top-16 sm:top-20 bg-white text-ink border-t border-b border-subtle shadow-xl transition-all duration-200 z-50 ${
                      openDropdown === 'WOMEN'
                        ? 'visible opacity-100 pointer-events-auto'
                        : 'invisible opacity-0 pointer-events-none'
                    }`}
                  >
                    <div className="max-w-5xl mx-auto px-6 sm:px-8 py-6">
                      <div className="grid grid-cols-4 gap-8 text-left">
                        {/* Col 1: Áo & Đầm Nữ */}
                        <div>
                          <h3 className="text-xs font-bold uppercase tracking-wider text-ink pb-2 mb-3 border-b border-subtle">
                            Áo &amp; Đầm Nữ
                          </h3>
                          <ul className="space-y-2 text-xs text-stone normal-case">
                            <li>
                              <Link
                                to="/catalog?gender=WOMEN&cat=dam-lien"
                                className="hover:text-ink transition block"
                              >
                                Đầm Liền &amp; Chân Váy
                              </Link>
                            </li>
                            <li>
                              <Link
                                to="/catalog?gender=WOMEN&cat=ao-so-mi-nu"
                                className="hover:text-ink transition block"
                              >
                                Áo Sơ Mi &amp; Áo Kiểu
                              </Link>
                            </li>
                            <li>
                              <Link
                                to="/catalog?gender=WOMEN&cat=ao-thun-nu"
                                className="hover:text-ink transition block"
                              >
                                Áo Thun &amp; Croptop
                              </Link>
                            </li>
                            <li>
                              <Link
                                to="/catalog?gender=WOMEN&cat=ao-len-det-kim"
                                className="hover:text-ink transition block"
                              >
                                Áo Len &amp; Dệt Kim
                              </Link>
                            </li>
                          </ul>
                        </div>

                        {/* Col 2: Quần Nữ */}
                        <div>
                          <h3 className="text-xs font-bold uppercase tracking-wider text-ink pb-2 mb-3 border-b border-subtle">
                            Quần Nữ
                          </h3>
                          <ul className="space-y-2 text-xs text-stone normal-case">
                            <li>
                              <Link
                                to="/catalog?gender=WOMEN&cat=quan-jean-nu"
                                className="hover:text-ink transition block"
                              >
                                Quần Jean Nữ
                              </Link>
                            </li>
                            <li>
                              <Link
                                to="/catalog?gender=WOMEN&cat=quan-tay-ong-suong"
                                className="hover:text-ink transition block"
                              >
                                Quần Tây &amp; Ống Rộng
                              </Link>
                            </li>
                            <li>
                              <Link
                                to="/catalog?gender=WOMEN&cat=quan-kaki-baggy"
                                className="hover:text-ink transition block"
                              >
                                Quần Kaki &amp; Baggy
                              </Link>
                            </li>
                            <li>
                              <Link
                                to="/catalog?gender=WOMEN&cat=quan-short-nu"
                                className="hover:text-ink transition block"
                              >
                                Quần Short Nữ
                              </Link>
                            </li>
                          </ul>
                        </div>

                        {/* Col 3: Áo Khoác Nữ */}
                        <div>
                          <h3 className="text-xs font-bold uppercase tracking-wider text-ink pb-2 mb-3 border-b border-subtle">
                            Áo Khoác Nữ
                          </h3>
                          <ul className="space-y-2 text-xs text-stone normal-case">
                            <li>
                              <Link
                                to="/catalog?gender=WOMEN&cat=blazer-nu"
                                className="hover:text-ink transition block"
                              >
                                Áo Blazer &amp; Vest Nữ
                              </Link>
                            </li>
                            <li>
                              <Link
                                to="/catalog?gender=WOMEN&cat=cardigan-nu"
                                className="hover:text-ink transition block"
                              >
                                Áo Khoác Cardigan
                              </Link>
                            </li>
                            <li>
                              <Link
                                to="/catalog?gender=WOMEN&cat=ao-khoac-phao-nu"
                                className="hover:text-ink transition block"
                              >
                                Áo Khoác Gió &amp; Phao
                              </Link>
                            </li>
                          </ul>
                        </div>

                        {/* Col 4: Mặc Nhà & Nội Y */}
                        <div>
                          <h3 className="text-xs font-bold uppercase tracking-wider text-ink pb-2 mb-3 border-b border-subtle">
                            Mặc Nhà &amp; Nội Y
                          </h3>
                          <ul className="space-y-2 text-xs text-stone normal-case">
                            <li>
                              <Link
                                to="/catalog?gender=WOMEN&cat=pyjama-nu"
                                className="hover:text-ink transition block"
                              >
                                Đồ Mặc Nhà &amp; Pyjama
                              </Link>
                            </li>
                            <li>
                              <Link
                                to="/catalog?gender=WOMEN&cat=do-tap-gym-yoga"
                                className="hover:text-ink transition block"
                              >
                                Đồ Tập Gym &amp; Yoga
                              </Link>
                            </li>
                            <li>
                              <Link
                                to="/catalog?gender=WOMEN&cat=ao-lot-bralette"
                                className="hover:text-ink transition block"
                              >
                                Đồ Lót &amp; Bralette
                              </Link>
                            </li>
                            <li className="pt-2">
                              <Link
                                to="/catalog?gender=WOMEN"
                                className="text-ink font-semibold hover:underline block"
                              >
                                Xem tất cả đồ Nữ &rarr;
                              </Link>
                            </li>
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 3. PHỤ KIỆN */}
                <Link
                  to="/catalog?category=phu-kien"
                  className={`nav-item hover:opacity-80 transition py-2 ${
                    shouldBeWhite ? 'text-ink' : 'text-white'
                  }`}
                >
                  PHỤ KIỆN
                </Link>

                {/* 4. VỀ H2T */}
                <Link
                  to="/about"
                  className={`nav-item hover:opacity-80 transition py-2 ${
                    shouldBeWhite ? 'text-ink' : 'text-neutral-200'
                  } ${isAboutPage ? 'font-semibold border-b-2 border-ink' : ''}`}
                >
                  VỀ H2T
                </Link>
              </nav>
            </div>

            {/* Right: Search Bar & Actions */}
            <div className="flex items-center gap-2 sm:gap-3 lg:gap-4 shrink-0">
              {/* Desktop Pill Search Bar */}
              <div
                ref={searchWrapperRef}
                className="hidden sm:block relative w-48 md:w-60 lg:w-72"
                id="header-search-wrapper"
              >
                <input
                  id="header-search-input"
                  type="text"
                  autoComplete="off"
                  value={desktopSearchQuery}
                  onChange={(e) => handleSearchInput(e.target.value)}
                  onClick={() => setIsSearchSuggestionsOpen(true)}
                  onFocus={() => setIsSearchSuggestionsOpen(true)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      executeSearch();
                    } else if (e.key === 'Escape') {
                      setIsSearchSuggestionsOpen(false);
                    }
                  }}
                  placeholder="Bạn đang tìm sản phẩm gì?"
                  className="w-full bg-white text-ink text-xs placeholder-neutral-500 rounded-full pl-5 pr-14 py-2.5 shadow-sm border border-transparent focus:border-neutral-300 focus:outline-none transition-all duration-200"
                />

                {/* Quick Clear Button (X) */}
                {desktopSearchQuery && (
                  <button
                    type="button"
                    id="header-search-clear-btn"
                    onClick={() => {
                      setDesktopSearchQuery('');
                      setSearchResults([]);
                    }}
                    className="absolute right-8 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-ink transition p-1 cursor-pointer"
                    title="Xóa tìm kiếm"
                    aria-label="Xóa nội dung tìm kiếm"
                  >
                    <svg
                      className="w-3.5 h-3.5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                )}

                <button
                  type="button"
                  id="header-search-btn"
                  onClick={() => executeSearch()}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-600 hover:text-ink transition p-1 cursor-pointer"
                  aria-label="Tìm kiếm"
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
                      d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"
                    />
                  </svg>
                </button>

                {/* Live Auto-Suggest Popup Dropdown */}
                {isSearchSuggestionsOpen && (
                  <div
                    id="header-search-suggestions"
                    className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-2xl border border-stone-200/90 overflow-hidden z-50 text-ink select-none divide-y divide-subtle max-h-96 overflow-y-auto"
                  >
                    {desktopSearchQuery.trim().length >= 2 ? (
                      searchResults.length === 0 ? (
                        <div className="p-4 text-center text-xs text-stone bg-white">
                          <p className="font-medium text-ink">
                            Không tìm thấy sản phẩm cho "{desktopSearchQuery}"
                          </p>
                          <p className="text-[11px] text-stone mt-1">
                            Gợi ý: Thử nhấp vào các từ khóa phổ biến bên dưới
                          </p>
                          <div className="flex flex-wrap gap-1.5 justify-center mt-3">
                            {['Áo thun', 'Áo sơ mi', 'Quần âu', 'Áo khoác'].map((k) => (
                              <button
                                key={k}
                                type="button"
                                onClick={() => {
                                  setDesktopSearchQuery(k);
                                  executeSearch(k);
                                }}
                                className="quick-hot-tag px-2.5 py-1 rounded-full bg-neutral-100 hover:bg-ink hover:text-white text-[11px] text-stone-700 transition cursor-pointer"
                              >
                                {k}
                              </button>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <>
                          <div className="px-3 py-2 bg-neutral-50 flex items-center justify-between text-[11px] text-stone">
                            <span className="font-bold uppercase tracking-wider text-ink">
                              Gợi ý sản phẩm ({searchResults.length})
                            </span>
                            <span className="text-[10px]">Nhấp chuột để chọn</span>
                          </div>
                          <div className="py-1 divide-y divide-subtle/60 bg-white">
                            {searchResults.map((p) => (
                              <Link
                                key={p.id}
                                to={`/product-detail?id=${p.id}`}
                                onClick={() => {
                                  setIsSearchSuggestionsOpen(false);
                                  setDesktopSearchQuery('');
                                }}
                                className="suggestion-product-link flex items-center gap-3 p-2.5 hover:bg-neutral-50 transition group"
                              >
                                <div className="w-10 h-10 rounded-lg overflow-hidden bg-neutral-100 shrink-0 border border-subtle">
                                  <img
                                    src={p.image}
                                    alt={p.name}
                                    className="w-full h-full object-cover group-hover:scale-105 transition"
                                  />
                                </div>
                                <div className="min-w-0 flex-grow">
                                  <div className="text-xs font-semibold text-ink group-hover:text-crimson transition truncate">
                                    {p.name}
                                  </div>
                                  <div className="flex items-center gap-2 mt-0.5 text-[11px]">
                                    <span className="font-bold text-ink">
                                      {productService.formatPrice(p.price)}
                                    </span>
                                    {p.originalPrice && (
                                      <span className="line-through text-stone text-[10px]">
                                        {productService.formatPrice(p.originalPrice)}
                                      </span>
                                    )}
                                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-neutral-100 text-stone uppercase tracking-tight">
                                      {p.subCategoryName || p.group}
                                    </span>
                                  </div>
                                </div>
                                <svg
                                  className="w-3.5 h-3.5 text-stone group-hover:text-ink group-hover:translate-x-0.5 transition shrink-0"
                                  fill="none"
                                  stroke="currentColor"
                                  viewBox="0 0 24 24"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2"
                                    d="M9 5l7 7-7 7"
                                  />
                                </svg>
                              </Link>
                            ))}
                          </div>
                          <button
                            type="button"
                            id="search-view-all-btn"
                            onClick={() => executeSearch()}
                            className="w-full py-2.5 px-3 bg-neutral-50 hover:bg-neutral-100 text-ink text-xs font-bold text-center flex items-center justify-center gap-1.5 transition cursor-pointer"
                          >
                            <span>Xem tất cả kết quả cho "{desktopSearchQuery}"</span>
                            <span className="text-crimson font-bold">&rarr;</span>
                          </button>
                        </>
                      )
                    ) : (
                      /* Quick Hot Tags when empty */
                      <div className="p-4 bg-white">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-ink block mb-2">
                          Tìm kiếm phổ biến
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {[
                            'Áo sơ mi Oxford',
                            'French Linen',
                            'Quần âu Smart-Fit',
                            'Áo Polo Supima',
                            'Áo thun Dry-Ex',
                          ].map((k) => (
                            <button
                              key={k}
                              type="button"
                              onClick={() => {
                                setDesktopSearchQuery(k);
                                executeSearch(k);
                              }}
                              className="px-2.5 py-1 rounded-full bg-neutral-100 hover:bg-ink hover:text-white text-[11px] text-stone-700 transition cursor-pointer"
                            >
                              {k}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Mobile Search Icon Trigger */}
              <button
                id="header-mobile-search-trigger"
                onClick={() => setIsMobileMenuOpen(true)}
                className={`sm:hidden w-10 h-10 flex items-center justify-center rounded-full hover:bg-black/5 ${
                  shouldBeWhite ? 'text-ink' : 'text-white'
                } transition cursor-pointer shrink-0`}
                aria-label="Tìm kiếm"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"
                  />
                </svg>
              </button>

              {/* Action Icons Group (Wishlist, Account, Cart, Menu) */}
              <div
                id="header-action-icons"
                className={`flex items-center gap-1 sm:gap-2 shrink-0 ${
                  shouldBeWhite ? 'text-ink' : 'text-white'
                } transition-colors duration-300`}
              >
                {/* 1. Wishlist / Heart Icon (hidden for Admin) */}
                {!isAdmin && (
                  <Link
                    to="/wishlist"
                    id="header-wishlist-btn"
                    className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-black/5 transition relative shrink-0"
                    title="Sản phẩm yêu thích"
                  >
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.4"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"
                      />
                    </svg>
                    {wishlistCount > 0 && (
                      <span
                        id="wishlist-counter"
                        className="absolute top-1 right-1 min-w-[16px] h-[16px] px-1 rounded-full bg-crimson text-white text-[9px] font-bold flex items-center justify-center shadow-xs"
                      >
                        {wishlistCount > 99 ? '99+' : wishlistCount}
                      </span>
                    )}
                  </Link>
                )}

                {/* 2. Account / User Container */}
                <div
                  ref={accountRef}
                  id="header-account-container"
                  className="relative flex items-center shrink-0"
                >
                  {user ? (
                    <div className="relative">
                      <button
                        type="button"
                        id="header-user-btn"
                        onClick={() => setIsAccountMenuOpen(!isAccountMenuOpen)}
                        className="flex items-center gap-2 p-1.5 rounded-full hover:bg-black/5 transition cursor-pointer"
                        title={user.name}
                      >
                        <div className="w-7 h-7 rounded-full bg-ink text-white flex items-center justify-center text-xs font-bold uppercase overflow-hidden border border-subtle">
                          {user.avatar ? (
                            <img
                              src={resolveAvatarUrl(user.avatar)}
                              alt={user.name}
                              className="w-full h-full object-cover"
                            />
                          ) : user.name ? (
                            user.name[0].toUpperCase()
                          ) : (
                            'U'
                          )}
                        </div>
                      </button>

                      {/* Dropdown Menu */}
                      <div
                        className={`account-dropdown-menu absolute right-0 top-full mt-2 w-56 bg-white text-ink rounded-2xl shadow-xl border border-stone-200 p-2 z-50 transition-all duration-200 ${
                          isAccountMenuOpen ? 'visible opacity-100' : 'invisible opacity-0'
                        }`}
                      >
                        <div className="p-3 border-b border-subtle flex items-center gap-2.5">
                          <div className="w-9 h-9 rounded-full bg-ink text-white flex items-center justify-center text-sm font-bold uppercase overflow-hidden shrink-0">
                            {user.avatar ? (
                              <img
                                src={resolveAvatarUrl(user.avatar)}
                                alt={user.name}
                                className="w-full h-full object-cover"
                              />
                            ) : user.name ? (
                              user.name[0].toUpperCase()
                            ) : (
                              'U'
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="font-bold text-xs text-ink truncate flex items-center gap-1.5">
                              <span>
                                {user.name || (isAdmin ? 'Quản Trị Viên H2T' : 'Thành viên H2T')}
                              </span>
                              {isAdmin && (
                                <span className="px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 text-[9px] font-bold">
                                  ADMIN
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-stone truncate">
                              {user.email || ''}
                            </div>
                          </div>
                        </div>

                        <div className="py-1 text-xs">
                          {isAdmin ? (
                            <>
                              <Link
                                to="/profile"
                                onClick={() => setIsAccountMenuOpen(false)}
                                className="flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-neutral-100 transition font-medium"
                              >
                                <svg
                                  className="w-4 h-4 text-stone"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="1.8"
                                  viewBox="0 0 24 24"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z"
                                  />
                                </svg>
                                <span>Hồ sơ cá nhân</span>
                              </Link>
                              <Link
                                to="/admin"
                                onClick={() => setIsAccountMenuOpen(false)}
                                className="flex items-center gap-2 px-3 py-2 rounded-xl bg-rose-50/80 hover:bg-rose-100 font-semibold transition text-rose-800 my-1 border border-rose-200/80"
                              >
                                <svg
                                  className="w-4 h-4 text-crimson"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="2"
                                  viewBox="0 0 24 24"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M10.5 6a7.5 7.5 0 107.5 7.5h-7.5V6z"
                                  />
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M13.5 10.5H21A7.5 7.5 0 0013.5 3v7.5z"
                                  />
                                </svg>
                                <span>Cổng Quản Trị Hệ Thống</span>
                              </Link>
                            </>
                          ) : (
                            <>
                              <Link
                                to="/profile"
                                onClick={() => setIsAccountMenuOpen(false)}
                                className="flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-neutral-100 transition font-medium"
                              >
                                <svg
                                  className="w-4 h-4 text-stone"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="1.8"
                                  viewBox="0 0 24 24"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z"
                                  />
                                </svg>
                                <span>Hồ sơ cá nhân</span>
                              </Link>
                              <Link
                                to="/orders"
                                onClick={() => setIsAccountMenuOpen(false)}
                                className="flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-neutral-100 transition font-medium"
                              >
                                <svg
                                  className="w-4 h-4 text-stone"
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
                                <span>Đơn mua của tôi</span>
                              </Link>
                              <Link
                                to="/wishlist"
                                onClick={() => setIsAccountMenuOpen(false)}
                                className="flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-neutral-100 transition font-medium"
                              >
                                <svg
                                  className="w-4 h-4 text-stone"
                                  fill="none"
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
                                <span>Sản phẩm yêu thích</span>
                              </Link>
                            </>
                          )}
                        </div>

                        <div className="pt-1 border-t border-subtle">
                          <button
                            type="button"
                            id="header-logout-btn"
                            onClick={handleLogout}
                            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-crimson hover:bg-rose-50 font-medium transition cursor-pointer text-left"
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
                                d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12.75"
                              />
                            </svg>
                            <span>Đăng xuất</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      id="header-account-btn"
                      onClick={() => {
                        if (window.openAuthModal) window.openAuthModal({ mode: 'login' });
                      }}
                      className="p-1 hover:opacity-75 transition cursor-pointer shrink-0"
                      title="Đăng nhập / Đăng ký"
                      aria-label="Tài khoản"
                    >
                      <svg
                        className="w-5 h-5"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.4"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z"
                        />
                      </svg>
                    </button>
                  )}
                </div>

                {/* 3. Cart / Bag Icon (hidden for Admin) */}
                {!isAdmin && (
                  <button
                    type="button"
                    id="header-cart-btn"
                    onClick={() => {
                      if (window.cartDrawer) window.cartDrawer.open();
                    }}
                    className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-black/5 transition relative shrink-0 cursor-pointer"
                    title="Giỏ hàng"
                  >
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.4"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25c-.67 0-1.19-.578-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007z"
                      />
                    </svg>
                    {cartCount > 0 && (
                      <span
                        id="cart-counter"
                        className="absolute top-1 right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-crimson text-white text-[10px] font-bold flex items-center justify-center shadow-xs leading-none"
                      >
                        {cartCount > 99 ? '99+' : cartCount}
                      </span>
                    )}
                  </button>
                )}

                {/* 4. Menu Icon (Mobile Drawer Toggle) */}
                <button
                  type="button"
                  id="header-drawer-toggle"
                  onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                  className="lg:hidden w-10 h-10 flex items-center justify-center rounded-full hover:bg-black/5 transition shrink-0 cursor-pointer"
                  title="Tất cả chuyên mục"
                  aria-label="Mở menu danh mục"
                  aria-expanded={isMobileMenuOpen}
                >
                  {isMobileMenuOpen ? (
                    <svg
                      id="drawer-icon-close"
                      className="w-5 h-5 transition-transform duration-200"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  ) : (
                    <svg
                      id="drawer-icon-hamburger"
                      className="w-5 h-5 transition-transform duration-200"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"
                      />
                    </svg>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Dropdown Navigation */}
        <div
          id="mobile-menu"
          className={`${
            isMobileMenuOpen ? '' : 'hidden'
          } lg:hidden bg-white text-ink border-t border-subtle px-5 py-5 space-y-4 shadow-2xl max-h-[82vh] overflow-y-auto`}
        >
          {/* Mobile Menu Top Control Bar */}
          <div className="flex items-center justify-between pb-3 border-b border-subtle">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-ink">
                Chuyên Mục H2T
              </span>
              <span className="text-[10px] text-sand uppercase tracking-wider font-semibold">
                LifeWear 2026
              </span>
            </div>
            <button
              type="button"
              id="mobile-menu-close-btn"
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-stone-100 hover:bg-stone-200 text-ink text-xs font-medium transition cursor-pointer shadow-2xs"
              aria-label="Đóng menu"
            >
              <span>Đóng</span>
              <svg
                className="w-3.5 h-3.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Mobile Search */}
          <div className="sm:hidden mb-3 relative" id="mobile-search-wrapper">
            <input
              id="mobile-search-input"
              type="text"
              value={mobileSearchQuery}
              onChange={(e) => setMobileSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  setIsMobileMenuOpen(false);
                  navigate(`/catalog?q=${encodeURIComponent(mobileSearchQuery.trim())}`);
                }
              }}
              placeholder="Bạn đang tìm sản phẩm gì?"
              className="w-full bg-washi text-ink text-xs rounded-full pl-4 pr-10 py-2.5 border border-subtle focus:outline-none"
            />
            <button
              type="button"
              id="mobile-search-btn"
              onClick={() => {
                setIsMobileMenuOpen(false);
                navigate(`/catalog?q=${encodeURIComponent(mobileSearchQuery.trim())}`);
              }}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-stone hover:text-ink transition p-1 cursor-pointer"
              aria-label="Tìm kiếm"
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
                  d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"
                />
              </svg>
            </button>
          </div>

          {/* Accordion NAM */}
          <div className="border-b border-subtle pb-3">
            <button
              type="button"
              id="mobile-nam-toggle"
              onClick={() => setIsMobileNamOpen(!isMobileNamOpen)}
              className="w-full flex items-center justify-between text-sm font-bold uppercase tracking-wider text-ink py-2 cursor-pointer"
            >
              <span>THỜI TRANG NAM</span>
              <svg
                id="mobile-nam-chevron"
                className={`w-4 h-4 transition-transform duration-200 ${isMobileNamOpen ? 'rotate-180' : ''}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </button>

            <div
              id="mobile-nam-content"
              className={`${isMobileNamOpen ? '' : 'hidden'} pl-2 pt-2 space-y-3 text-xs`}
            >
              <div>
                <span className="font-semibold text-ink block mb-1 uppercase tracking-wider text-[11px] text-sand">
                  Áo Nam
                </span>
                <ul className="space-y-1 text-stone pl-2">
                  <li>
                    <Link
                      to="/catalog?gender=MEN&cat=ao-thun"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="block py-0.5 hover:text-ink"
                    >
                      Áo Thun &amp; Polo
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/catalog?gender=MEN&cat=ao-so-mi"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="block py-0.5 hover:text-ink"
                    >
                      Áo Sơ Mi
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/catalog?gender=MEN&cat=ao-ni-hoodie"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="block py-0.5 hover:text-ink"
                    >
                      Áo Nỉ &amp; Hoodie
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/catalog?gender=MEN&cat=ao-len-cardigan"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="block py-0.5 hover:text-ink"
                    >
                      Áo Len &amp; Cardigan
                    </Link>
                  </li>
                </ul>
              </div>
              <div>
                <span className="font-semibold text-ink block mb-1 uppercase tracking-wider text-[11px] text-sand">
                  Quần Nam
                </span>
                <ul className="space-y-1 text-stone pl-2">
                  <li>
                    <Link
                      to="/catalog?gender=MEN&cat=quan-jean"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="block py-0.5 hover:text-ink"
                    >
                      Quần Jean &amp; Denim
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/catalog?gender=MEN&cat=quan-kaki-chino"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="block py-0.5 hover:text-ink"
                    >
                      Quần Kaki &amp; Quần Âu
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/catalog?gender=MEN&cat=quan-short"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="block py-0.5 hover:text-ink"
                    >
                      Quần Short
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/catalog?gender=MEN&cat=quan-jogger"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="block py-0.5 hover:text-ink"
                    >
                      Quần Jogger &amp; Thể Thao
                    </Link>
                  </li>
                </ul>
              </div>
              <div>
                <span className="font-semibold text-ink block mb-1 uppercase tracking-wider text-[11px] text-sand">
                  Áo Khoác Nam
                </span>
                <ul className="space-y-1 text-stone pl-2">
                  <li>
                    <Link
                      to="/catalog?gender=MEN&cat=ao-khoac-gio"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="block py-0.5 hover:text-ink"
                    >
                      Áo Khoác Gió &amp; Phao
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/catalog?gender=MEN&cat=blazer-vest"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="block py-0.5 hover:text-ink"
                    >
                      Áo Blazer &amp; Vest
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/catalog?gender=MEN&cat=ao-bomber-denim"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="block py-0.5 hover:text-ink"
                    >
                      Áo Bomber &amp; Khoác Bò
                    </Link>
                  </li>
                </ul>
              </div>
              <div>
                <span className="font-semibold text-ink block mb-1 uppercase tracking-wider text-[11px] text-sand">
                  Mặc Nhà &amp; Thể Thao
                </span>
                <ul className="space-y-1 text-stone pl-2">
                  <li>
                    <Link
                      to="/catalog?gender=MEN&cat=do-mac-nha-pyjama"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="block py-0.5 hover:text-ink"
                    >
                      Đồ Mặc Nhà &amp; Pyjama
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/catalog?gender=MEN&cat=do-the-thao"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="block py-0.5 hover:text-ink"
                    >
                      Đồ Thể Thao
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/catalog?gender=MEN&cat=quan-boxer"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="block py-0.5 hover:text-ink"
                    >
                      Đồ Lót &amp; Tất Vớ
                    </Link>
                  </li>
                </ul>
              </div>
              <Link
                to="/catalog?gender=MEN"
                onClick={() => setIsMobileMenuOpen(false)}
                className="inline-block pt-1 font-semibold text-ink underline underline-offset-4"
              >
                Xem tất cả đồ Nam &rarr;
              </Link>
            </div>
          </div>

          {/* Accordion NỮ */}
          <div className="border-b border-subtle pb-3">
            <button
              type="button"
              id="mobile-nu-toggle"
              onClick={() => setIsMobileNuOpen(!isMobileNuOpen)}
              className="w-full flex items-center justify-between text-sm font-bold uppercase tracking-wider text-ink py-2 cursor-pointer"
            >
              <span>THỜI TRANG NỮ</span>
              <svg
                id="mobile-nu-chevron"
                className={`w-4 h-4 transition-transform duration-200 ${isMobileNuOpen ? 'rotate-180' : ''}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </button>

            <div
              id="mobile-nu-content"
              className={`${isMobileNuOpen ? '' : 'hidden'} pl-2 pt-2 space-y-3 text-xs`}
            >
              <div>
                <span className="font-semibold text-ink block mb-1 uppercase tracking-wider text-[11px] text-sand">
                  Áo &amp; Đầm Nữ
                </span>
                <ul className="space-y-1 text-stone pl-2">
                  <li>
                    <Link
                      to="/catalog?gender=WOMEN&cat=dam-lien"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="block py-0.5 hover:text-ink"
                    >
                      Đầm Liền &amp; Chân Váy
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/catalog?gender=WOMEN&cat=ao-so-mi-nu"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="block py-0.5 hover:text-ink"
                    >
                      Áo Sơ Mi &amp; Áo Kiểu
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/catalog?gender=WOMEN&cat=ao-thun-nu"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="block py-0.5 hover:text-ink"
                    >
                      Áo Thun &amp; Croptop
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/catalog?gender=WOMEN&cat=ao-len-det-kim"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="block py-0.5 hover:text-ink"
                    >
                      Áo Len &amp; Dệt Kim
                    </Link>
                  </li>
                </ul>
              </div>
              <div>
                <span className="font-semibold text-ink block mb-1 uppercase tracking-wider text-[11px] text-sand">
                  Quần Nữ
                </span>
                <ul className="space-y-1 text-stone pl-2">
                  <li>
                    <Link
                      to="/catalog?gender=WOMEN&cat=quan-jean-nu"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="block py-0.5 hover:text-ink"
                    >
                      Quần Jean Nữ
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/catalog?gender=WOMEN&cat=quan-tay-ong-suong"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="block py-0.5 hover:text-ink"
                    >
                      Quần Tây &amp; Ống Rộng
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/catalog?gender=WOMEN&cat=quan-kaki-baggy"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="block py-0.5 hover:text-ink"
                    >
                      Quần Kaki &amp; Baggy
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/catalog?gender=WOMEN&cat=quan-short-nu"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="block py-0.5 hover:text-ink"
                    >
                      Quần Short Nữ
                    </Link>
                  </li>
                </ul>
              </div>
              <div>
                <span className="font-semibold text-ink block mb-1 uppercase tracking-wider text-[11px] text-sand">
                  Áo Khoác Nữ
                </span>
                <ul className="space-y-1 text-stone pl-2">
                  <li>
                    <Link
                      to="/catalog?gender=WOMEN&cat=blazer-nu"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="block py-0.5 hover:text-ink"
                    >
                      Áo Blazer &amp; Vest Nữ
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/catalog?gender=WOMEN&cat=cardigan-nu"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="block py-0.5 hover:text-ink"
                    >
                      Áo Khoác Cardigan
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/catalog?gender=WOMEN&cat=ao-khoac-phao-nu"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="block py-0.5 hover:text-ink"
                    >
                      Áo Khoác Gió &amp; Phao
                    </Link>
                  </li>
                </ul>
              </div>
              <div>
                <span className="font-semibold text-ink block mb-1 uppercase tracking-wider text-[11px] text-sand">
                  Mặc Nhà &amp; Nội Y
                </span>
                <ul className="space-y-1 text-stone pl-2">
                  <li>
                    <Link
                      to="/catalog?gender=WOMEN&cat=pyjama-nu"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="block py-0.5 hover:text-ink"
                    >
                      Đồ Mặc Nhà &amp; Pyjama
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/catalog?gender=WOMEN&cat=do-tap-gym-yoga"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="block py-0.5 hover:text-ink"
                    >
                      Đồ Tập Gym &amp; Yoga
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/catalog?gender=WOMEN&cat=ao-lot-bralette"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="block py-0.5 hover:text-ink"
                    >
                      Đồ Lót &amp; Bralette
                    </Link>
                  </li>
                </ul>
              </div>
              <Link
                to="/catalog?gender=WOMEN"
                onClick={() => setIsMobileMenuOpen(false)}
                className="inline-block pt-1 font-semibold text-ink underline underline-offset-4"
              >
                Xem tất cả đồ Nữ &rarr;
              </Link>
            </div>
          </div>

          <Link
            to="/catalog?category=phu-kien"
            onClick={() => setIsMobileMenuOpen(false)}
            className="block text-sm font-medium uppercase tracking-wider text-ink hover:text-stone py-2 border-b border-subtle"
          >
            PHỤ KIỆN
          </Link>
          <Link
            to="/about"
            onClick={() => setIsMobileMenuOpen(false)}
            className="block text-sm font-medium uppercase tracking-wider text-stone hover:text-ink py-2"
          >
            VỀ H2T &amp; TRIẾT LÝ LIFEWEAR
          </Link>

          {/* Mobile Account Container */}
          <div id="mobile-account-container" className="pt-3 border-t border-subtle">
            {user ? (
              <div className="p-3 bg-washi rounded-xl space-y-3 border border-subtle">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-bold text-xs text-ink flex items-center gap-1.5">
                      <span>{user.name || (isAdmin ? 'Quản Trị Viên H2T' : 'Thành viên H2T')}</span>
                      {isAdmin && (
                        <span className="px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 text-[9px] font-bold">
                          ADMIN
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-stone">{user.email || ''}</div>
                  </div>
                  <button
                    type="button"
                    id="mobile-logout-btn"
                    onClick={handleLogout}
                    className="text-xs text-crimson font-medium hover:underline cursor-pointer"
                  >
                    Đăng xuất
                  </button>
                </div>

                {isAdmin ? (
                  <>
                    <Link
                      to="/admin"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="w-full flex items-center justify-center gap-2 py-2 px-3 bg-stone-900 text-amber-400 font-bold rounded-xl text-xs border border-stone-800 shadow-xs hover:bg-black transition"
                    >
                      <span>🛡️ Vào Dashboard Quản Trị &rarr;</span>
                    </Link>
                    <div className="pt-2 border-t border-subtle">
                      <Link
                        to="/profile"
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="block text-center py-1.5 px-2 bg-white rounded-lg text-[11px] font-medium text-ink hover:bg-neutral-100 border border-subtle"
                      >
                        Hồ sơ cá nhân
                      </Link>
                    </div>
                  </>
                ) : (
                  <div className="pt-2 border-t border-subtle flex gap-2">
                    <Link
                      to="/profile"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="flex-1 text-center py-1.5 px-2 bg-white rounded-lg text-[11px] font-medium text-ink hover:bg-neutral-100 border border-subtle"
                    >
                      Hồ sơ cá nhân
                    </Link>
                    <Link
                      to="/orders"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="flex-1 text-center py-1.5 px-2 bg-white rounded-lg text-[11px] font-medium text-ink hover:bg-neutral-100 border border-subtle"
                    >
                      Đơn mua
                    </Link>
                    <Link
                      to="/wishlist"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="flex-1 text-center py-1.5 px-2 bg-white rounded-lg text-[11px] font-medium text-ink hover:bg-neutral-100 border border-subtle"
                    >
                      Yêu thích
                    </Link>
                  </div>
                )}
              </div>
            ) : (
              <button
                type="button"
                id="mobile-login-btn"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  if (window.openAuthModal) window.openAuthModal({ mode: 'login' });
                }}
                className="w-full py-2.5 px-4 bg-ink text-white font-semibold rounded-xl text-xs uppercase tracking-wider text-center cursor-pointer shadow-xs"
              >
                Đăng Nhập / Đăng Ký
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Menu Backdrop Overlay */}
      <div
        id="mobile-menu-backdrop"
        onClick={() => setIsMobileMenuOpen(false)}
        className={`${
          isMobileMenuOpen ? '' : 'hidden'
        } fixed inset-0 bg-black/60 backdrop-blur-xs z-40 transition-opacity duration-300 lg:hidden cursor-pointer`}
        aria-hidden="true"
      />

      {/* Mobile & Tablet Bottom Navigation Bar (hidden on product detail page) */}
      {!isProductDetail && (
        <nav
          id="mobile-bottom-nav"
          className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-stone-200/90 shadow-[0_-4px_25px_rgba(0,0,0,0.06)] px-2 py-1.5 flex items-center justify-around select-none"
        >
          {/* 1. Home */}
          <Link
            to="/"
            className={`mobile-nav-tab flex flex-col items-center justify-center min-w-[56px] min-h-[44px] py-1 text-[10px] font-medium transition ${
              isHome ? 'text-ink font-bold' : 'text-stone-500 hover:text-ink'
            }`}
          >
            <svg
              className="w-5 h-5 mb-0.5"
              fill={isHome ? 'currentColor' : 'none'}
              stroke="currentColor"
              strokeWidth={isHome ? '2' : '1.5'}
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25"
              />
            </svg>
            <span>Trang chủ</span>
          </Link>

          {/* 2. Catalog / Shop */}
          <Link
            to="/catalog"
            className={`mobile-nav-tab flex flex-col items-center justify-center min-w-[56px] min-h-[44px] py-1 text-[10px] font-medium transition ${
              isCatalog ? 'text-ink font-bold' : 'text-stone-500 hover:text-ink'
            }`}
          >
            <svg
              className="w-5 h-5 mb-0.5"
              fill={isCatalog ? 'currentColor' : 'none'}
              stroke="currentColor"
              strokeWidth={isCatalog ? '2' : '1.5'}
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z"
              />
            </svg>
            <span>Sản phẩm</span>
          </Link>

          {/* 3. Wishlist with Badge */}
          {!isAdmin && (
            <Link
              to="/wishlist"
              id="mobile-nav-wishlist-link"
              className={`mobile-nav-tab flex flex-col items-center justify-center min-w-[56px] min-h-[44px] py-1 text-[10px] font-medium transition relative ${
                isWishlist ? 'text-ink font-bold' : 'text-stone-500 hover:text-ink'
              }`}
            >
              <div className="relative">
                <svg
                  className="w-5 h-5 mb-0.5"
                  fill={isWishlist ? 'currentColor' : 'none'}
                  stroke="currentColor"
                  strokeWidth={isWishlist ? '2' : '1.5'}
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"
                  />
                </svg>
                {wishlistCount > 0 && (
                  <span
                    id="mobile-nav-wishlist-badge"
                    className="absolute -top-1.5 -right-2.5 min-w-[15px] h-[15px] px-1 rounded-full bg-crimson text-white text-[9px] font-bold flex items-center justify-center shadow-xs"
                  >
                    {wishlistCount > 99 ? '99+' : wishlistCount}
                  </span>
                )}
              </div>
              <span>Yêu thích</span>
            </Link>
          )}

          {/* 4. Cart with Drawer Trigger & Badge */}
          {!isAdmin && (
            <button
              type="button"
              id="mobile-bottom-cart-btn"
              onClick={() => {
                if (window.cartDrawer) window.cartDrawer.open();
              }}
              className="mobile-nav-tab flex flex-col items-center justify-center min-w-[56px] min-h-[44px] py-1 text-[10px] font-medium text-stone-500 hover:text-ink transition relative cursor-pointer"
            >
              <div className="relative">
                <svg
                  className="w-5 h-5 mb-0.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25c-.67 0-1.19-.578-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007z"
                  />
                </svg>
                {cartCount > 0 && (
                  <span
                    id="mobile-nav-cart-badge"
                    className="absolute -top-1.5 -right-2.5 min-w-[15px] h-[15px] px-1 rounded-full bg-ink text-white text-[9px] font-bold flex items-center justify-center shadow-xs"
                  >
                    {cartCount > 99 ? '99+' : cartCount}
                  </span>
                )}
              </div>
              <span>Giỏ hàng</span>
            </button>
          )}

          {/* 5. Profile / Account */}
          <button
            type="button"
            id="mobile-bottom-account-btn"
            onClick={() => {
              if (!user) {
                if (window.openAuthModal) window.openAuthModal({ mode: 'login' });
              } else {
                navigate(isAdmin ? '/admin' : '/profile');
              }
            }}
            className={`mobile-nav-tab flex flex-col items-center justify-center min-w-[56px] min-h-[44px] py-1 text-[10px] font-medium transition cursor-pointer ${
              isProfile ? 'text-ink font-bold' : 'text-stone-500 hover:text-ink'
            }`}
          >
            <svg
              className="w-5 h-5 mb-0.5"
              fill={isProfile ? 'currentColor' : 'none'}
              stroke="currentColor"
              strokeWidth={isProfile ? '2' : '1.5'}
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z"
              />
            </svg>
            <span id="mobile-bottom-account-label">
              {user
                ? isAdmin
                  ? 'Admin'
                  : (user.name || '').trim().split(' ').pop() || 'Tôi'
                : 'Tài khoản'}
            </span>
          </button>
        </nav>
      )}
    </>
  );
}

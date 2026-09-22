import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';

// Bố cục khung giao diện (Layouts)
import StoreLayout from './layouts/StoreLayout.jsx';

// Các trang giao diện bán hàng (Storefront Pages)
import HomePage from './pages/store/HomePage.jsx';
import CatalogPage from './pages/store/CatalogPage.jsx';
import ProductDetailPage from './pages/store/ProductDetailPage.jsx';
import CheckoutPage from './pages/store/CheckoutPage.jsx';
import OrdersPage from './pages/store/OrdersPage.jsx';
import WishlistPage from './pages/store/WishlistPage.jsx';
import TrackOrderPage from './pages/store/TrackOrderPage.jsx';
import SizeGuidePage from './pages/store/SizeGuidePage.jsx';
import FaqPage from './pages/store/FaqPage.jsx';
import AboutPage from './pages/store/AboutPage.jsx';
import ContactPage from './pages/store/ContactPage.jsx';
import LookbookPage from './pages/store/LookbookPage.jsx';
import CareersPage from './pages/store/CareersPage.jsx';
import LoginPage from './pages/store/LoginPage.jsx';
import ProfilePage from './pages/store/ProfilePage.jsx';
import NotFoundPage from './pages/store/NotFoundPage.jsx';

// Cổng trang quản trị (Admin Portal)
import AdminPage from './pages/admin/AdminPage.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';

/**
 * Tự động cuộn lên đầu trang khi chuyển đổi tuyến đường URL
 */
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

/**
 * Điều hướng tương thích ngược cho URL cũ, giữ nguyên tham số tìm kiếm và hash
 */
function LegacyRedirect({ to }) {
  const location = useLocation();
  return (
    <Navigate
      to={{
        pathname: to,
        search: location.search,
        hash: location.hash,
      }}
      replace
    />
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <ScrollToTop />
        <Routes>
          {/* ================= CÁC TUYẾN ĐƯỜNG BÁN HÀNG (Được bao bọc bởi StoreLayout) ================= */}
          <Route element={<StoreLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/catalog" element={<CatalogPage />} />
            <Route path="/product-detail" element={<ProductDetailPage />} />
            <Route path="/product-detail/:id" element={<ProductDetailPage />} />
            <Route path="/product" element={<ProductDetailPage />} />
            <Route path="/product/:id" element={<ProductDetailPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/orders" element={<OrdersPage />} />
            <Route path="/wishlist" element={<WishlistPage />} />
            <Route path="/track-order" element={<TrackOrderPage />} />
            <Route path="/size-guide" element={<SizeGuidePage />} />
            <Route path="/faq" element={<FaqPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/lookbook" element={<LookbookPage />} />
            <Route path="/careers" element={<CareersPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/404" element={<NotFoundPage />} />
          </Route>

          {/* ================= CỔNG QUẢN TRỊ VIÊN (Bố cục độc lập) ================= */}
          <Route path="/admin" element={<AdminPage />} />

          {/* ================= TUYẾN ĐƯỜNG DỰ PHÒNG BẮT TẤT CẢ CÁC TRANG KHÔNG TỒN TẠI (404) ================= */}
          <Route element={<StoreLayout />}>
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ErrorBoundary>
  );
}

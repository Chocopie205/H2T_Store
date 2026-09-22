import React, { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Header from '../components/Header.jsx';
import Footer from '../components/Footer.jsx';
import FloatingContact from '../components/FloatingContact.jsx';
import LiveChatWidget from '../components/LiveChatWidget.jsx';
import CartDrawer from '../components/CartDrawer.jsx';
import AuthModal from '../components/AuthModal.jsx';
import ProductQuickView from '../components/ProductQuickView.jsx';
import ReviewModal from '../components/ReviewModal.jsx';
import BackInStockModal from '../components/BackInStockModal.jsx';
import SearchModal from '../components/SearchModal.jsx';
import PolicyModal from '../components/PolicyModal.jsx';
import Toast from '../components/Toast.jsx';

export default function StoreLayout() {
  const location = useLocation();

  // Tự động cuộn lên đầu trang khi thay đổi tuyến đường
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  // Logic isSolidWhite: Trang chủ ('/' hoặc '/index.html') và Giới thiệu ('/about') mặc định dùng Header trong suốt;
  // tất cả các trang bán hàng khác dùng Header nền trắng đặc.
  const path = location.pathname;
  const isTransparentPage = path === '/' || path === '/index.html' || path === '/about';
  const isSolidWhite = !isTransparentPage;

  // Khoảng đệm đáy trên giao diện di động cho thanh điều hướng đáy cố định (ngoại trừ trang chi tiết sản phẩm)
  const isProductDetail = path.startsWith('/product-detail') || path.startsWith('/product');

  return (
    <div className={`min-h-screen flex flex-col ${isProductDetail ? '' : 'pb-16 md:pb-0'}`}>
      <Header isSolidWhite={isSolidWhite} />

      <main id="main-content" className="flex-grow">
        <Outlet />
      </main>

      <Footer />

      {/* Toàn bộ Modal & Tiện ích nổi toàn hệ thống */}
      <PolicyModal />
      <FloatingContact />
      <LiveChatWidget />
      <CartDrawer />
      <AuthModal />
      <ProductQuickView />
      <ReviewModal />
      <BackInStockModal />
      <SearchModal />
      <Toast />
    </div>
  );
}

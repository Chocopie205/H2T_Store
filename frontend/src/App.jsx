import React from "react";
import { ShopProvider, useShop } from "./context/ShopContext";
import Header from "./components/Header";
import Footer from "./components/Footer";
import ProductQuickView from "./components/ProductQuickView";
import CartDrawer from "./components/CartDrawer";
import AuthModal from "./components/AuthModal";

import HomePage from "./pages/HomePage";
import CatalogPage from "./pages/CatalogPage";
import ProductDetailPage from "./pages/ProductDetailPage";
import CheckoutPage from "./pages/CheckoutPage";
import WishlistPage from "./pages/WishlistPage";
import AdminDashboard from "./admin/AdminDashboard";

import OurStoryPage from "./pages/OurStoryPage";
import Editorial2026Page from "./pages/Editorial2026Page";
import SustainabilityPage from "./pages/SustainabilityPage";
import CareersPage from "./pages/CareersPage";
import ShippingDeliveryPage from "./pages/ShippingDeliveryPage";
import ReturnsExchangesPage from "./pages/ReturnsExchangesPage";
import SizeGuidePage from "./pages/SizeGuidePage";
import ContactUsPage from "./pages/ContactUsPage";
import UserProfilePage from "./pages/UserProfilePage";

function MainApp() {
  const { currentPage, toastMessage } = useShop();

  const renderPage = () => {
    switch (currentPage) {
      case "catalog":
        return <CatalogPage />;
      case "pdp":
        return <ProductDetailPage />;
      case "checkout":
        return <CheckoutPage />;
      case "wishlist":
        return <WishlistPage />;
      case "profile":
        return <UserProfilePage />;
      case "admin":
        return <AdminDashboard />;
      case "our-story":
        return <OurStoryPage />;
      case "editorial-2026":
        return <Editorial2026Page />;
      case "sustainability":
        return <SustainabilityPage />;
      case "careers":
        return <CareersPage />;
      case "shipping-delivery":
        return <ShippingDeliveryPage />;
      case "returns-exchanges":
        return <ReturnsExchangesPage />;
      case "size-guide":
        return <SizeGuidePage />;
      case "contact-us":
        return <ContactUsPage />;
      case "home":
      default:
        return <HomePage />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-between bg-h2t-surface text-h2t-dark overflow-x-hidden w-full max-w-full">
      {/* Toast Notification Alert */}
      {toastMessage && (
        <div className="fixed top-20 right-6 z-50 bg-[#111111] text-white px-5 py-3 shadow-2xl border border-h2t-gold text-xs font-bold uppercase tracking-widest animate-bounce max-w-[90vw]">
          {toastMessage}
        </div>
      )}

      {/* Main Header */}
      {currentPage !== "admin" && <Header />}

      {/* Main Page View */}
      <main className="flex-1 w-full max-w-full overflow-x-hidden">{renderPage()}</main>

      {/* Drawers & Modals */}
      <CartDrawer />
      <ProductQuickView />
      <AuthModal />

      {/* Footer */}
      {currentPage !== "admin" && <Footer />}
    </div>
  );
}

export default function App() {
  return (
    <ShopProvider>
      <MainApp />
    </ShopProvider>
  );
}

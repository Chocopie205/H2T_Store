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

import { Sparkles, CheckCircle2, X } from "lucide-react";

function MainApp() {
  const { currentPage, toastMessage, setToastMessage } = useShop();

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
    <div className="min-h-screen flex flex-col justify-between bg-h2t-surface text-h2t-dark overflow-x-hidden w-full max-w-full relative">
      {/* High-End Floating Luxury Toast Notification (Bottom-Right, Zero Header Obstruction) */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-[99999] max-w-md w-[calc(100vw-3rem)] sm:w-auto bg-neutral-950/95 backdrop-blur-xl text-white p-4 sm:p-5 rounded-2xl border border-amber-400/40 shadow-2xl flex items-center gap-3.5 transition-all duration-300 transform translate-y-0 animate-fadeIn">
          <div className="w-9 h-9 rounded-xl bg-amber-400/20 text-amber-400 border border-amber-400/30 flex items-center justify-center shrink-0 shadow-inner">
            <CheckCircle2 size={20} />
          </div>
          
          <div className="flex-1 pr-2">
            <span className="text-[9px] font-mono font-black uppercase tracking-[0.2em] text-amber-400 block mb-0.5">
              H2T ATELIER NOTIFICATION
            </span>
            <p className="text-xs font-bold text-neutral-100 uppercase tracking-wider leading-snug">
              {toastMessage}
            </p>
          </div>

          <button
            onClick={() => setToastMessage && setToastMessage(null)}
            className="text-neutral-400 hover:text-white p-1.5 rounded-lg hover:bg-neutral-800 transition shrink-0"
            title="Đóng thông báo"
          >
            <X size={16} />
          </button>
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

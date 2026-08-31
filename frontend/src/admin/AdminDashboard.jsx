import React, { useState } from "react";
import { useShop } from "../context/ShopContext";
import AdminSidebar from "./components/AdminSidebar";
import AdminHeader from "./components/AdminHeader";
import AnalyticsTab from "./components/AnalyticsTab";
import ProductsTab from "./components/ProductsTab";
import OrdersTab from "./components/OrdersTab";
import CustomersTab from "./components/CustomersTab";
import ReviewsModerationTab from "./components/ReviewsModerationTab";
import AddProductModal from "./components/AddProductModal";
import {
  TrendingUp,
  ShoppingBag,
  Package,
  Users,
  Lock,
  Mail,
  ShieldCheck,
  ArrowRight,
  Trash2,
  X,
  Sparkles,
  AlertTriangle,
  Layers,
  BarChart3
} from "lucide-react";

export default function AdminDashboard() {
  const {
    PRODUCTS,
    products,
    deleteProduct,
    addProduct,
    resetProducts,
    formatVND,
    showToast,
    navigateTo,
    isAdmin,
    loginUser,
    logoutUser,
    orders = [],
    updateOrderStatus
  } = useShop();

  // Login Form state for Admin Login Screen
  const [adminEmailInput, setAdminEmailInput] = useState("");
  const [adminPasswordInput, setAdminPasswordInput] = useState("");
  const [loginError, setLoginError] = useState("");

  const [adminTab, setAdminTab] = useState("ANALYTICS"); // 'ANALYTICS' | 'PRODUCTS' | 'ORDERS' | 'CUSTOMERS'
  const productList = products || PRODUCTS || [];
  const [searchTerm, setSearchTerm] = useState("");

  // Delete Product Confirmation Modal State
  const [productToDelete, setProductToDelete] = useState(null);

  // Add Product Modal
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newProductName, setNewProductName] = useState("");
  const [newProductCategory, setNewProductCategory] = useState("shirts");
  const [newProductPrice, setNewProductPrice] = useState("");
  const [newProductImage, setNewProductImage] = useState("");
  const [newProductTag, setNewProductTag] = useState("NEW 2026");

  // Customers State
  const customers = [
    {
      id: "CUST-001",
      name: "NGUYỄN VĂN AN",
      email: "an.nguyen@domain.com",
      tier: "PLATINUM",
      spent: 15400000,
      ordersCount: 8,
    },
    {
      id: "CUST-002",
      name: "TRẦN THỊ BÍCH",
      email: "bich.tran@domain.com",
      tier: "GOLD",
      spent: 8900000,
      ordersCount: 5,
    },
    {
      id: "CUST-003",
      name: "LÊ HOÀNG NAM",
      email: "nam.le@domain.com",
      tier: "PLATINUM",
      spent: 22100000,
      ordersCount: 12,
    },
    {
      id: "CUST-004",
      name: "PHẠM MINH ANH",
      email: "minhanh.pham@domain.com",
      tier: "SILVER",
      spent: 3500000,
      ordersCount: 2,
    },
  ];

  // Admin Login submit handler
  const handleAdminLoginSubmit = (e) => {
    e.preventDefault();
    if (!adminEmailInput || !adminPasswordInput) {
      setLoginError("Vui lòng điền đầy đủ thông tin đăng nhập.");
      return;
    }

    const emailClean = adminEmailInput.trim().toLowerCase();
    if (emailClean === "admin@h2t.com" || emailClean === "admin") {
      if (adminPasswordInput !== "123456") {
        setLoginError("Mật khẩu không chính xác! Mật khẩu Admin mặc định là: 123456");
        return;
      }
      loginUser(emailClean, adminPasswordInput, "H2T ADMINISTRATOR");
      setLoginError("");
    } else {
      setLoginError(
        "Tài khoản không phải Admin. Vui lòng đăng nhập tài khoản: admin (mật khẩu: 123456)",
      );
    }
  };

  // Handlers
  const handleDeleteProduct = (id) => {
    const p = productList.find((item) => item.id === id);
    if (p) {
      setProductToDelete(p);
    } else {
      deleteProduct(id);
    }
  };

  const confirmDeleteProduct = () => {
    if (productToDelete) {
      deleteProduct(productToDelete.id);
      setProductToDelete(null);
    }
  };

  const handleCreateProduct = (e) => {
    e.preventDefault();
    if (!newProductName || !newProductPrice) {
      showToast("VUI LÒNG ĐIỀN TÊN VÀ GIÁ BÁN SẢN PHẨM");
      return;
    }
    const createdProduct = {
      id: `h2t-${Date.now().toString().slice(-4)}`,
      name: newProductName.toUpperCase(),
      category: newProductCategory,
      price: Number(newProductPrice),
      originalPrice: null,
      rating: 5.0,
      reviewsCount: 1,
      image:
        newProductImage ||
        "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?q=80&w=800&auto=format&fit=crop",
      colors: [
        { name: "Black", hex: "#111111" },
        { name: "White", hex: "#FFFFFF" },
      ],
      sizes: ["S", "M", "L", "XL"],
      tag: newProductTag,
      description: "Thiết kế cao cấp thuộc bộ sưu tập H2T FASHION 2026.",
      material: "100% Supima Organic Cotton Luxury Thread",
      careInstructions: "Giặt nhẹ bằng tay hoặc giặt khô.",
    };

    addProduct(createdProduct);
    setIsAddModalOpen(false);
    setNewProductName("");
    setNewProductPrice("");
    setNewProductImage("");
  };

  const handleUpdateOrderStatus = (orderId, newStatus) => {
    updateOrderStatus(orderId, newStatus);
  };

  // IF NOT ADMIN: Render Luxury Admin Login Screen
  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-neutral-950 via-black to-neutral-950 text-white flex items-center justify-center p-4 font-sans relative overflow-hidden">
        {/* Ambient Glows */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-neutral-800/40 rounded-full blur-3xl pointer-events-none" />

        <div className="w-full max-w-md bg-neutral-900/90 backdrop-blur-2xl border border-neutral-800 p-8 sm:p-10 rounded-3xl shadow-2xl space-y-8 animate-fadeIn relative z-10">
          
          <div className="text-center space-y-3">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-tr from-amber-500 via-amber-400 to-amber-200 text-neutral-950 shadow-lg mx-auto mb-2">
              <ShieldCheck size={28} />
            </div>
            <div>
              <h1 className="text-2xl font-black tracking-tight text-white uppercase">
                H2T ATELIER
              </h1>
              <span className="text-[10px] font-mono font-bold uppercase tracking-[0.25em] text-amber-400 block pt-1">
                RESTRICTED ADMIN PORTAL
              </span>
            </div>
            <p className="text-xs text-neutral-400 max-w-xs mx-auto leading-relaxed">
              Cổng xác thực bảo mật dành riêng cho ban quản trị và điều phối hệ thống.
            </p>
          </div>

          {/* Login Error Notification */}
          {loginError && (
            <div className="p-3.5 bg-red-950/80 border border-red-500/50 text-red-300 text-xs font-bold text-center uppercase tracking-wider rounded-xl animate-shake">
              {loginError}
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleAdminLoginSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-[10px] font-black uppercase tracking-wider text-neutral-400">
                TÀI KHOẢN ADMIN (Gợi ý: admin)
              </label>
              <div className="relative">
                <Mail
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-500"
                />
                <input
                  type="text"
                  placeholder="admin"
                  value={adminEmailInput}
                  onChange={(e) => setAdminEmailInput(e.target.value)}
                  className="w-full bg-neutral-800/90 border border-neutral-700 focus:border-amber-400 pl-10 pr-4 py-3 text-xs font-bold text-white uppercase rounded-xl outline-none transition"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-[10px] font-black uppercase tracking-wider text-neutral-400">
                MẬT KHẨU (Gợi ý: 123456)
              </label>
              <div className="relative">
                <Lock
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-500"
                />
                <input
                  type="password"
                  placeholder="••••••••"
                  value={adminPasswordInput}
                  onChange={(e) => setAdminPasswordInput(e.target.value)}
                  className="w-full bg-neutral-800/90 border border-neutral-700 focus:border-amber-400 pl-10 pr-4 py-3 text-xs font-bold text-white rounded-xl outline-none transition"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-gradient-to-r from-amber-400 via-amber-300 to-amber-500 text-neutral-950 py-3.5 rounded-xl text-xs font-black uppercase tracking-[0.2em] hover:scale-[1.02] transition-all duration-200 flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 mt-2"
            >
              <span>XÁC THỰC VÀO PORTAL</span>
              <ArrowRight size={16} />
            </button>
          </form>

          {/* Quick Back to Website button */}
          <div className="pt-4 border-t border-neutral-800/80 text-center">
            <button
              onClick={() => navigateTo("home")}
              className="text-[11px] font-bold uppercase text-neutral-400 hover:text-white transition tracking-widest"
            >
              ← QUAY LẠI TRANG MUA SẮM
            </button>
          </div>
        </div>
      </div>
    );
  }

  // IF ADMIN LOGGED IN: Render Full Luxury Admin Dashboard
  return (
    <div className="min-h-screen bg-[#F8F9FB] text-neutral-900 flex font-sans selection:bg-black selection:text-white">
      {/* 1. Left Navigation Sidebar */}
      <AdminSidebar
        adminTab={adminTab}
        setAdminTab={setAdminTab}
        navigateTo={navigateTo}
        handleLogout={logoutUser}
      />

      {/* 2. Right Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* Top Header */}
        <AdminHeader
          adminTab={adminTab}
          navigateTo={navigateTo}
          setIsAddModalOpen={setIsAddModalOpen}
        />

        {/* Workspace Body */}
        <main className="flex-1 p-6 md:p-8 space-y-8 overflow-y-auto">
          
          {/* Top 4 Luxury KPI Stat Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            
            {/* Card 1: Revenue */}
            <div className="bg-white p-6 rounded-3xl border border-neutral-200/80 shadow-md hover:shadow-xl transition space-y-3 flex flex-col justify-between">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-black uppercase tracking-[0.25em] text-neutral-400">
                  TOTAL REVENUE
                </span>
                <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center">
                  <TrendingUp size={18} />
                </div>
              </div>
              <div>
                <div className="text-2xl font-black font-mono text-neutral-950 tracking-tight">
                  {formatVND(100600000)}
                </div>
                <span className="text-[11px] font-bold text-emerald-600 flex items-center gap-1 mt-0.5">
                  ↑ +24.8% so với tháng trước
                </span>
              </div>
            </div>

            {/* Card 2: Orders */}
            <div className="bg-white p-6 rounded-3xl border border-neutral-200/80 shadow-md hover:shadow-xl transition space-y-3 flex flex-col justify-between">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-black uppercase tracking-[0.25em] text-neutral-400">
                  TOTAL ORDERS
                </span>
                <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center">
                  <ShoppingBag size={18} />
                </div>
              </div>
              <div>
                <div className="text-2xl font-black font-mono text-neutral-950 tracking-tight">
                  {orders.length + 48}
                </div>
                <span className="text-[11px] font-bold text-blue-600 flex items-center gap-1 mt-0.5">
                  ✓ 94% giao thành công
                </span>
              </div>
            </div>

            {/* Card 3: Products */}
            <div className="bg-white p-6 rounded-3xl border border-neutral-200/80 shadow-md hover:shadow-xl transition space-y-3 flex flex-col justify-between">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-black uppercase tracking-[0.25em] text-neutral-400">
                  INVENTORY
                </span>
                <div className="w-10 h-10 rounded-2xl bg-neutral-100 text-neutral-800 flex items-center justify-center">
                  <Package size={18} />
                </div>
              </div>
              <div>
                <div className="text-2xl font-black font-mono text-neutral-950 tracking-tight">
                  {productList.length}
                </div>
                <span className="text-[11px] font-bold text-neutral-500 flex items-center gap-1 mt-0.5">
                  ✦ 100% Sẵn sàng mở bán
                </span>
              </div>
            </div>

            {/* Card 4: Customers */}
            <div className="bg-white p-6 rounded-3xl border border-neutral-200/80 shadow-md hover:shadow-xl transition space-y-3 flex flex-col justify-between">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-black uppercase tracking-[0.25em] text-neutral-400">
                  VIP CLIENTS
                </span>
                <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-900 flex items-center justify-center">
                  <Users size={18} />
                </div>
              </div>
              <div>
                <div className="text-2xl font-black font-mono text-neutral-950 tracking-tight">
                  1,245
                </div>
                <span className="text-[11px] font-bold text-amber-700 flex items-center gap-1 mt-0.5">
                  ★ Hạng Platinum & Gold
                </span>
              </div>
            </div>

          </div>

          {/* Active Tab Content Render */}
          {adminTab === "ANALYTICS" && <AnalyticsTab />}

          {adminTab === "PRODUCTS" && (
            <ProductsTab
              productList={productList}
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
              setIsAddModalOpen={setIsAddModalOpen}
              handleDeleteProduct={handleDeleteProduct}
              resetProducts={resetProducts}
              formatVND={formatVND}
            />
          )}

          {adminTab === "ORDERS" && (
            <OrdersTab
              orders={orders}
              handleUpdateOrderStatus={handleUpdateOrderStatus}
              formatVND={formatVND}
            />
          )}

          {adminTab === "REVIEWS" && <ReviewsModerationTab />}

          {adminTab === "CUSTOMERS" && (
            <CustomersTab customers={customers} formatVND={formatVND} />
          )}

          {(adminTab === "CATEGORIES" ||
            adminTab === "REPORTS" ||
            adminTab === "SETTINGS") && (
            <div className="bg-white p-14 rounded-3xl border border-neutral-200/80 shadow-md text-center space-y-4 max-w-xl mx-auto">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center mx-auto">
                <BarChart3 size={24} />
              </div>
              <h3 className="text-base font-black uppercase tracking-wider text-neutral-950">
                MODULE {adminTab} SẴN SÀNG KẾT NỐI
              </h3>
              <p className="text-xs text-neutral-500 max-w-md mx-auto leading-relaxed">
                Hệ thống backend đã được thiết lập kiến trúc đồng bộ sẵn sàng cho phân mục {adminTab}.
              </p>
            </div>
          )}
        </main>
      </div>

      {/* Add Product Modal */}
      {isAddModalOpen && (
        <AddProductModal
          setIsAddModalOpen={setIsAddModalOpen}
          handleCreateProduct={handleCreateProduct}
          newProductName={newProductName}
          setNewProductName={setNewProductName}
          newProductCategory={newProductCategory}
          setNewProductCategory={setNewProductCategory}
          newProductPrice={newProductPrice}
          setNewProductPrice={setNewProductPrice}
          newProductTag={newProductTag}
          setNewProductTag={setNewProductTag}
          newProductImage={newProductImage}
          setNewProductImage={setNewProductImage}
        />
      )}

      {/* Delete Product Confirmation Modal */}
      {productToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
          <div className="relative bg-white w-full max-w-md p-7 rounded-3xl shadow-2xl border border-neutral-200 space-y-5 text-neutral-950">
            <div className="flex justify-between items-center border-b border-neutral-100 pb-3">
              <h3 className="text-sm font-black uppercase tracking-wider text-red-600 flex items-center gap-2">
                <Trash2 size={18} /> XÁC NHẬN XÓA SẢN PHẨM
              </h3>
              <button
                onClick={() => setProductToDelete(null)}
                className="p-1.5 text-neutral-400 hover:text-black rounded-full hover:bg-neutral-100 transition"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex items-center space-x-4 bg-neutral-50 p-4 rounded-2xl border border-neutral-200">
              <img
                src={productToDelete.image}
                alt={productToDelete.name}
                className="w-14 h-16 object-cover rounded-xl border border-neutral-300 shrink-0 bg-white"
              />
              <div className="space-y-1">
                <h4 className="text-xs font-bold text-neutral-950 uppercase line-clamp-2">
                  {productToDelete.name}
                </h4>
                <p className="text-[10px] text-neutral-400 font-mono">
                  SKU: {productToDelete.id}
                </p>
                <p className="text-xs font-black text-amber-900 font-mono">
                  {formatVND(productToDelete.price)}
                </p>
              </div>
            </div>

            <p className="text-xs text-neutral-600 leading-relaxed">
              Bạn có chắc chắn muốn xóa sản phẩm này? Sau khi xóa, sản phẩm sẽ lập tức biến mất khỏi danh mục của cửa hàng.
            </p>

            <div className="flex justify-end gap-3 pt-2 border-t border-neutral-100">
              <button
                onClick={() => setProductToDelete(null)}
                className="px-5 py-2.5 rounded-xl text-xs font-bold uppercase border border-neutral-300 text-neutral-700 hover:bg-neutral-100 transition tracking-wider"
              >
                HỦY BỎ
              </button>
              <button
                onClick={confirmDeleteProduct}
                className="px-5 py-2.5 rounded-xl text-xs font-bold uppercase bg-red-600 text-white hover:bg-red-700 transition tracking-wider flex items-center gap-1.5 shadow-md"
              >
                <Trash2 size={14} /> XÁC NHẬN XÓA
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

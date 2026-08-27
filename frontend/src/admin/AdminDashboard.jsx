import React, { useState } from "react";
import { useShop } from "../context/ShopContext";
import AdminSidebar from "./components/AdminSidebar";
import AdminHeader from "./components/AdminHeader";
import AnalyticsTab from "./components/AnalyticsTab";
import ProductsTab from "./components/ProductsTab";
import OrdersTab from "./components/OrdersTab";
import CustomersTab from "./components/CustomersTab";
import AddProductModal from "./components/AddProductModal";
import {
  TrendingUp,
  ShoppingBag,
  Truck,
  Package,
  Users,
  Lock,
  Mail,
  ShieldCheck,
  ArrowRight,
} from "lucide-react";

export default function AdminDashboard() {
  const {
    PRODUCTS,
    formatVND,
    showToast,
    navigateTo,
    isAdmin,
    loginUser,
    logoutUser,
  } = useShop();

  // Login Form state for Admin Login Screen
  const [adminEmailInput, setAdminEmailInput] = useState("");
  const [adminPasswordInput, setAdminPasswordInput] = useState("");
  const [loginError, setLoginError] = useState("");

  const [adminTab, setAdminTab] = useState("ANALYTICS"); // 'ANALYTICS' | 'PRODUCTS' | 'ORDERS' | 'CUSTOMERS'
  const [productList, setProductList] = useState(PRODUCTS);
  const [searchTerm, setSearchTerm] = useState("");

  // Add Product Modal
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newProductName, setNewProductName] = useState("");
  const [newProductCategory, setNewProductCategory] = useState("shirts");
  const [newProductPrice, setNewProductPrice] = useState("");
  const [newProductImage, setNewProductImage] = useState("");
  const [newProductTag, setNewProductTag] = useState("NEW 2026");

  // Orders State
  const [orders, setOrders] = useState([
    {
      id: "H2T-9042",
      customer: "NGUYỄN VĂN AN",
      email: "an.nguyen@domain.com",
      date: "11/08/2026",
      total: 2450000,
      status: "DELIVERED",
      items: "Áo Blazer Wool Tailored (M) x1",
    },
    {
      id: "H2T-9041",
      customer: "TRẦN THỊ BÍCH",
      email: "bich.tran@domain.com",
      date: "11/08/2026",
      total: 1850000,
      status: "SHIPPED",
      items: "Quần Jeans Wide Leg Indigo (31) x1",
    },
    {
      id: "H2T-9040",
      customer: "LÊ HOÀNG NAM",
      email: "nam.le@domain.com",
      date: "10/08/2026",
      total: 3200000,
      status: "PROCESSING",
      items: "Áo Sơ Mi Silk Satin (L) x2",
    },
    {
      id: "H2T-9039",
      customer: "PHẠM MINH ANH",
      email: "minhanh.pham@domain.com",
      date: "09/08/2026",
      total: 1250000,
      status: "DELIVERED",
      items: "Kính Mát Minimalist Black (OneSize) x1",
    },
  ]);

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
        setLoginError("Mật khẩu không chính xác! Mật khẩu Admin là: 123456");
        return;
      }
      loginUser(emailClean, adminPasswordInput, "H2T ADMINISTRATOR");
      setLoginError("");
    } else {
      setLoginError(
        "Tài khoản không phải Admin. Vui lòng đăng nhập tài khoản: admin",
      );
    }
  };

  // Handlers
  const handleDeleteProduct = (id) => {
    if (
      window.confirm("Bạn có chắc chắn muốn xóa sản phẩm này khỏi hệ thống?")
    ) {
      setProductList((prev) => prev.filter((p) => p.id !== id));
      showToast("ĐÃ XÓA SẢN PHẨM THÀNH CÔNG");
    }
  };

  const handleCreateProduct = (e) => {
    e.preventDefault();
    if (!newProductName || !newProductPrice) {
      alert("Vui lòng điền tên và giá sản phẩm");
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
      description: "Sản phẩm mới thuộc bộ sưu tập H2T FASHION 2026.",
      material: "100% Supima Cotton Luxury Thread",
      careInstructions: "Giặt nhẹ bằng tay hoặc giặt khô.",
    };

    setProductList([createdProduct, ...productList]);
    setIsAddModalOpen(false);
    showToast(`ĐÃ THÊM SẢN PHẨM MỚI: ${createdProduct.name}`);
    setNewProductName("");
    setNewProductPrice("");
    setNewProductImage("");
  };

  const handleUpdateOrderStatus = (orderId, newStatus) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o)),
    );
    showToast(`ĐÃ CẬP NHẬT ĐƠN HÀNG #${orderId} THÀNH ${newStatus}`);
  };

  // IF NOT ADMIN: Render Dedicated Admin Login Screen (Matches Stitch Admin Portal Access)
  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#0F0F0F] text-white flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-[#161616] border border-h2t-gold/30 p-8 shadow-2xl space-y-8 animate-fadeIn">
          {/* Logo & Header */}
          <div className="text-center space-y-3">
            <div className="inline-flex items-center justify-center w-12 h-12 bg-h2t-gold text-h2t-dark rounded-full mb-2">
              <ShieldCheck size={28} />
            </div>
            <div className="flex items-center justify-center gap-2">
              <span className="text-3xl font-black tracking-tighter text-white">
                H2T
              </span>
              <span className="w-2.5 h-2.5 bg-h2t-gold rounded-full inline-block"></span>
            </div>
            <p className="text-[10px] font-extrabold uppercase tracking-[0.3em] text-h2t-gold">
              RESTRICTED ADMIN PORTAL LOGIN
            </p>
          </div>

          {loginError && (
            <div className="bg-red-950/60 border border-red-800 text-red-300 p-3 text-xs font-bold text-center">
              {loginError}
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleAdminLoginSubmit} className="space-y-5">
            <div className="space-y-2">
              <label className="block text-[10px] font-extrabold uppercase tracking-[0.2em] text-gray-400">
                ADMIN EMAIL / USERNAME
              </label>
              <div className="relative">
                <Mail
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-h2t-gold"
                />
                <input
                  type="text"
                  placeholder="admin@h2t.com"
                  value={adminEmailInput}
                  onChange={(e) => setAdminEmailInput(e.target.value)}
                  className="w-full bg-[#1F1F1F] border border-gray-800 pl-10 pr-4 py-3 text-xs text-white font-mono focus:border-h2t-gold focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-[10px] font-extrabold uppercase tracking-[0.2em] text-gray-400">
                PASSWORD
              </label>
              <div className="relative">
                <Lock
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-h2t-gold"
                />
                <input
                  type="password"
                  placeholder="••••••••"
                  value={adminPasswordInput}
                  onChange={(e) => setAdminPasswordInput(e.target.value)}
                  className="w-full bg-[#1F1F1F] border border-gray-800 pl-10 pr-4 py-3 text-xs text-white font-mono focus:border-h2t-gold focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-h2t-gold text-h2t-dark font-black py-4 text-xs uppercase tracking-[0.25em] hover:bg-white transition-all duration-300 flex items-center justify-center gap-2 shadow-lg"
            >
              ACCESS ADMIN DASHBOARD <ArrowRight size={16} />
            </button>
          </form>

          <div className="text-center pt-4 border-t border-gray-800">
            <button
              onClick={() => navigateTo("home")}
              className="text-xs text-gray-400 hover:text-h2t-gold transition font-bold uppercase tracking-wider"
            >
              ← RETURN TO H2T STOREFRONT
            </button>
          </div>
        </div>
      </div>
    );
  }

  // IF ADMIN: Render Full Dashboard with Stitch Admin Sidebar & Content
  return (
    <div className="flex min-h-screen bg-[#F9F9FB] text-h2t-dark font-sans">
      {/* Left Sidebar Menu matching Stitch layout */}
      <AdminSidebar
        adminTab={adminTab}
        setAdminTab={setAdminTab}
        navigateTo={navigateTo}
        handleLogout={logoutUser}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <AdminHeader navigateTo={navigateTo} />

        <main className="p-6 md:p-10 space-y-8 overflow-y-auto">
          
          {/* Main Section Title */}
          <div>
            <h2 className="text-3xl font-black uppercase tracking-tight text-black">
              DASHBOARD
            </h2>
          </div>

          {/* KPI Stat Cards (4 Cards matching Stitch Wireframe) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Card 1: Revenue */}
            <div className="bg-white p-6 border border-gray-200 space-y-2">
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-gray-400 block">
                TOTAL REVENUE
              </span>
              <div className="text-2xl font-black text-black tracking-tight">
                125,500,000đ
              </div>
            </div>

            {/* Card 2: Orders */}
            <div className="bg-white p-6 border border-gray-200 space-y-2">
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-gray-400 block">
                TOTAL ORDERS
              </span>
              <div className="text-2xl font-black text-black tracking-tight">
                324
              </div>
            </div>

            {/* Card 3: Products */}
            <div className="bg-white p-6 border border-gray-200 space-y-2">
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-gray-400 block">
                TOTAL PRODUCTS
              </span>
              <div className="text-2xl font-black text-black tracking-tight">
                128
              </div>
            </div>

            {/* Card 4: Customers */}
            <div className="bg-white p-6 border border-gray-200 space-y-2">
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-gray-400 block">
                TOTAL CUSTOMERS
              </span>
              <div className="text-2xl font-black text-black tracking-tight">
                1,245
              </div>
            </div>
          </div>

          {/* Tab Content Render */}
          {adminTab === "ANALYTICS" && <AnalyticsTab />}

          {adminTab === "PRODUCTS" && (
            <ProductsTab
              productList={productList}
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
              setIsAddModalOpen={setIsAddModalOpen}
              handleDeleteProduct={handleDeleteProduct}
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

          {adminTab === "CUSTOMERS" && (
            <CustomersTab customers={customers} formatVND={formatVND} />
          )}

          {(adminTab === "CATEGORIES" ||
            adminTab === "REPORTS" ||
            adminTab === "SETTINGS") && (
            <div className="bg-white p-12 border border-h2t-border text-center space-y-4">
              <h3 className="text-lg font-black uppercase tracking-wider text-h2t-dark">
                MODULE {adminTab} DANG DUOC CAP NHAT
              </h3>
              <p className="text-xs text-h2t-gray max-w-md mx-auto">
                Hệ thống đang sẵn sàng kết nối với dữ liệu backend thực tế cho
                phân mục {adminTab}.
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
    </div>
  );
}

import React, { useState } from "react";
import { useShop } from "../context/ShopContext";
import {
  TrendingUp,
  Package,
  ShoppingBag,
  Users,
  Plus,
  Edit,
  Trash2,
  CheckCircle,
  Clock,
  Truck,
  ArrowUpRight,
  ShieldCheck,
  Search,
  X,
  Sparkles,
} from "lucide-react";

export default function AdminPage() {
  const { PRODUCTS, formatVND, showToast, navigateTo, language } = useShop();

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
      customer: "PHAM MINH ANH",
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

  // Actions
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

  const filteredProducts = productList.filter(
    (p) =>
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.category.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  return (
    <div className="min-h-screen bg-[#F8F8F6] text-h2t-dark">
      {/* Top Admin Header Strip */}
      <div className="bg-[#111111] text-white border-b border-h2t-gold/30">
        <div className="max-w-[1440px] mx-auto px-4 md:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="flex items-center gap-2">
              <span className="text-2xl font-black tracking-tighter text-white">
                H2T
              </span>
              <span className="w-2 h-2 bg-h2t-gold rounded-full"></span>
              <span className="text-[10px] font-extrabold tracking-[0.3em] text-h2t-gold uppercase">
                ADMIN PORTAL
              </span>
            </div>
            <span className="hidden md:inline-block text-xs text-gray-500 font-mono">
              v2.5.0 • EDITORIAL CONTROL CENTER
            </span>
          </div>

          <div className="flex items-center space-x-4">
            <button
              onClick={() => navigateTo("home")}
              className="text-xs font-bold uppercase tracking-widest text-h2t-gold hover:text-white transition flex items-center gap-1.5"
            >
              {language === 'vi' ? 'XEM TRANG CHỦ STORE' : 'VIEW STORE HOME'} <ArrowUpRight size={14} />
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto px-4 md:px-8 py-10 space-y-8">
        {/* KPI Stat Cards (4 Cards) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Card 1: Revenue */}
          <div className="bg-white p-6 border border-h2t-border shadow-sm flex justify-between items-start">
            <div className="space-y-2">
              <span className="text-[10px] font-extrabold uppercase tracking-[0.25em] text-h2t-gray block">
                {language === 'vi' ? 'DOANH THU THÁNG 8' : 'AUGUST REVENUE'}
              </span>
              <div className="text-2xl font-black text-h2t-dark tracking-tight">
                {formatVND(348250000)}
              </div>
              <div className="flex items-center gap-1 text-[11px] font-bold text-emerald-600">
                <TrendingUp size={14} /> {language === 'vi' ? '+18.4% so với tháng trước' : '+18.4% vs last month'}
              </div>
            </div>
            <div className="p-3 bg-[#111111] text-h2t-gold">
              <ShoppingBag size={22} />
            </div>
          </div>

          {/* Card 2: Orders */}
          <div className="bg-white p-6 border border-h2t-border shadow-sm flex justify-between items-start">
            <div className="space-y-2">
              <span className="text-[10px] font-extrabold uppercase tracking-[0.25em] text-h2t-gray block">
                {language === 'vi' ? 'TỔNG ĐƠN HÀNG' : 'TOTAL ORDERS'}
              </span>
              <div className="text-2xl font-black text-h2t-dark tracking-tight">
                242 {language === 'vi' ? 'Đơn' : 'Orders'}
              </div>
              <div className="flex items-center gap-1 text-[11px] font-bold text-emerald-600">
                <TrendingUp size={14} /> {language === 'vi' ? '+12.6% đơn hoàn tất' : '+12.6% completed'}
              </div>
            </div>
            <div className="p-3 bg-[#111111] text-h2t-gold">
              <Truck size={22} />
            </div>
          </div>

          {/* Card 3: Products */}
          <div className="bg-white p-6 border border-h2t-border shadow-sm flex justify-between items-start">
            <div className="space-y-2">
              <span className="text-[10px] font-extrabold uppercase tracking-[0.25em] text-h2t-gray block">
                {language === 'vi' ? 'SẢN PHẨM HOẠT ĐỘNG' : 'ACTIVE PRODUCTS'}
              </span>
              <div className="text-2xl font-black text-h2t-dark tracking-tight">
                {productList.length} SKUs
              </div>
              <div className="text-[11px] font-bold text-h2t-gold">
                {language === 'vi' ? '100% Đang hiển thị Store' : '100% Active in Store'}
              </div>
            </div>
            <div className="p-3 bg-[#111111] text-h2t-gold">
              <Package size={22} />
            </div>
          </div>

          {/* Card 4: Customers */}
          <div className="bg-white p-6 border border-h2t-border shadow-sm flex justify-between items-start">
            <div className="space-y-2">
              <span className="text-[10px] font-extrabold uppercase tracking-[0.25em] text-h2t-gray block">
                {language === 'vi' ? 'KHÁCH HÀNG THÀNH VIÊN' : 'TOTAL MEMBERS'}
              </span>
              <div className="text-2xl font-black text-h2t-dark tracking-tight">
                1,520
              </div>
              <div className="text-[11px] font-bold text-h2t-dark">
                ★ {language === 'vi' ? '458 Thành viên Platinum' : '458 Platinum Members'}
              </div>
            </div>
            <div className="p-3 bg-[#111111] text-h2t-gold">
              <Users size={22} />
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-h2t-border space-x-6 bg-white px-6 pt-4">
          <button
            onClick={() => setAdminTab("ANALYTICS")}
            className={`pb-4 text-xs font-black uppercase tracking-[0.25em] border-b-2 transition ${
              adminTab === "ANALYTICS"
                ? "border-h2t-gold text-h2t-dark"
                : "border-transparent text-h2t-gray hover:text-h2t-dark"
            }`}
          >
            {language === 'vi' ? 'TỔNG QUAN & THỐNG KÊ' : 'OVERVIEW & ANALYTICS'}
          </button>

          <button
            onClick={() => setAdminTab("PRODUCTS")}
            className={`pb-4 text-xs font-black uppercase tracking-[0.25em] border-b-2 transition ${
              adminTab === "PRODUCTS"
                ? "border-h2t-gold text-h2t-dark"
                : "border-transparent text-h2t-gray hover:text-h2t-dark"
            }`}
          >
            {language === 'vi' ? `QUẢN LÝ SẢN PHẨM (${productList.length})` : `PRODUCTS (${productList.length})`}
          </button>

          <button
            onClick={() => setAdminTab("ORDERS")}
            className={`pb-4 text-xs font-black uppercase tracking-[0.25em] border-b-2 transition ${
              adminTab === "ORDERS"
                ? "border-h2t-gold text-h2t-dark"
                : "border-transparent text-h2t-gray hover:text-h2t-dark"
            }`}
          >
            {language === 'vi' ? `QUẢN LÝ ĐƠN HÀNG (${orders.length})` : `ORDERS (${orders.length})`}
          </button>

          <button
            onClick={() => setAdminTab("CUSTOMERS")}
            className={`pb-4 text-xs font-black uppercase tracking-[0.25em] border-b-2 transition ${
              adminTab === "CUSTOMERS"
                ? "border-h2t-gold text-h2t-dark"
                : "border-transparent text-h2t-gray hover:text-h2t-dark"
            }`}
          >
            {language === 'vi' ? 'DANH SÁCH KHÁCH HÀNG' : 'CUSTOMERS LIST'}
          </button>
        </div>

        {/* TAB 1: ANALYTICS & OVERVIEW */}
        {adminTab === "ANALYTICS" && (
          <div className="space-y-8">
            <div className="bg-white p-8 border border-h2t-border space-y-6">
              <div className="flex justify-between items-center border-b border-h2t-border pb-4">
                <div>
                  <span className="text-[10px] font-extrabold uppercase tracking-[0.3em] text-h2t-gold block mb-1">
                    PERFORMANCE OVERVIEW
                  </span>
                  <h3 className="text-xl font-black uppercase tracking-wider">
                    BÁO CÁO DOANH THU &amp; DANH MỤC BÁN CHẠY
                  </h3>
                </div>
                <span className="text-xs font-bold uppercase text-h2t-gray">
                  Cập nhật: {new Date().toLocaleDateString("vi-VN")}
                </span>
              </div>

              {/* Progress bars per category */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-2">
                <div className="space-y-4">
                  <h4 className="text-xs font-black uppercase tracking-widest text-h2t-dark">
                    TỶ TRỌNG DOANH THU THEO BỘ SƯU TẬP
                  </h4>

                  <div className="space-y-3 text-xs font-bold uppercase">
                    <div>
                      <div className="flex justify-between mb-1">
                        <span>JACKETS &amp; BLAZERS (MEN)</span>
                        <span className="text-h2t-gold">
                          42% (146.260.000₫)
                        </span>
                      </div>
                      <div className="w-full bg-gray-100 h-2">
                        <div className="bg-[#111111] h-full w-[42%]" />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between mb-1">
                        <span>DRESSES &amp; SILK (WOMEN)</span>
                        <span className="text-h2t-gold">
                          30% (104.475.000₫)
                        </span>
                      </div>
                      <div className="w-full bg-gray-100 h-2">
                        <div className="bg-h2t-gold h-full w-[30%]" />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between mb-1">
                        <span>SHIRTS &amp; T-SHIRTS</span>
                        <span className="text-h2t-gold">18% (62.685.000₫)</span>
                      </div>
                      <div className="w-full bg-gray-100 h-2">
                        <div className="bg-gray-700 h-full w-[18%]" />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between mb-1">
                        <span>ACCESSORIES &amp; BAGS</span>
                        <span className="text-h2t-gold">10% (34.830.000₫)</span>
                      </div>
                      <div className="w-full bg-gray-100 h-2">
                        <div className="bg-gray-400 h-full w-[10%]" />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-4 bg-[#111111] text-white p-6">
                  <span className="text-[10px] font-extrabold uppercase tracking-[0.3em] text-h2t-gold block">
                    EDITORIAL INSIGHTS
                  </span>
                  <h4 className="text-lg font-black uppercase">
                    CHỈ SỐ TĂNG TRƯỞNG NỔI BẬT
                  </h4>
                  <ul className="space-y-3 text-xs text-gray-300 font-medium">
                    <li className="flex items-start gap-2">
                      <Sparkles
                        size={16}
                        className="text-h2t-gold shrink-0 mt-0.5"
                      />
                      <span>
                        Sản phẩm bán chạy nhất tuần:{" "}
                        <strong>BOMBER JACKET SATIN BLACK</strong> (78 đơn).
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Sparkles
                        size={16}
                        className="text-h2t-gold shrink-0 mt-0.5"
                      />
                      <span>
                        Tỷ lệ hoàn tất giỏ hàng đạt <strong>74.2%</strong> sau
                        khi nâng cấp giao diện Inline Search &amp; Bag Drawer.
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Sparkles
                        size={16}
                        className="text-h2t-gold shrink-0 mt-0.5"
                      />
                      <span>
                        Giá trị đơn hàng trung bình (AOV):{" "}
                        <strong>1.820.000₫</strong>.
                      </span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: PRODUCTS MANAGEMENT */}
        {adminTab === "PRODUCTS" && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white p-6 border border-h2t-border">
              <div className="relative w-full sm:w-80">
                <Search
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-h2t-gold"
                />
                <input
                  type="text"
                  placeholder="TÌM SẢN PHẨM TRONG HỆ THỐNG..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full border-b border-h2t-border pl-10 pr-3 py-2 text-xs font-bold uppercase focus:border-h2t-gold focus:outline-none"
                />
              </div>

              <button
                onClick={() => setIsAddModalOpen(true)}
                className="bg-[#111111] text-white py-3.5 px-6 text-xs font-extrabold uppercase tracking-[0.2em] hover:bg-h2t-gold hover:text-h2t-dark transition-all duration-300 flex items-center gap-2"
              >
                <Plus size={16} /> THÊM SẢN PHẨM MỚI
              </button>
            </div>

            {/* Products Table */}
            <div className="bg-white border border-h2t-border overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#111111] text-white text-[11px] font-extrabold uppercase tracking-wider">
                    <th className="p-4 border-b border-gray-800">SẢN PHẨM</th>
                    <th className="p-4 border-b border-gray-800">DANH MỤC</th>
                    <th className="p-4 border-b border-gray-800">GIÁ BÁN</th>
                    <th className="p-4 border-b border-gray-800">BADGE TAG</th>
                    <th className="p-4 border-b border-gray-800">ĐÁNH GIÁ</th>
                    <th className="p-4 border-b border-gray-800 text-right">
                      THAO TÁC
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-h2t-border text-xs font-semibold">
                  {filteredProducts.map((product) => (
                    <tr
                      key={product.id}
                      className="hover:bg-h2t-offwhite transition"
                    >
                      <td className="p-4 flex items-center space-x-3">
                        <img
                          src={product.image}
                          alt={product.name}
                          className="w-12 h-14 object-cover border border-h2t-border shrink-0 bg-[#F5F5F3]"
                        />
                        <div>
                          <span className="font-bold uppercase text-h2t-dark block">
                            {product.name}
                          </span>
                          <span className="text-[10px] text-h2t-gray font-mono">
                            SKU: {product.id}
                          </span>
                        </div>
                      </td>

                      <td className="p-4 uppercase text-h2t-gray font-bold">
                        {product.category}
                      </td>

                      <td className="p-4 font-black text-h2t-dark">
                        {formatVND(product.price)}
                      </td>

                      <td className="p-4">
                        {product.tag ? (
                          <span className="bg-[#111111] text-h2t-gold text-[9px] font-extrabold tracking-widest px-2.5 py-1 uppercase">
                            {product.tag}
                          </span>
                        ) : (
                          <span className="text-gray-400 text-[10px] uppercase font-mono">
                            STANDARD
                          </span>
                        )}
                      </td>

                      <td className="p-4">
                        ★ {product.rating} ({product.reviewsCount})
                      </td>

                      <td className="p-4 text-right space-x-2">
                        <button
                          onClick={() => handleDeleteProduct(product.id)}
                          className="p-2 border border-red-200 text-red-600 hover:bg-red-600 hover:text-white transition"
                          title="Xóa sản phẩm"
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: ORDERS MANAGEMENT */}
        {adminTab === "ORDERS" && (
          <div className="bg-white border border-h2t-border p-6 space-y-6">
            <div className="flex justify-between items-center border-b border-h2t-border pb-4">
              <h3 className="text-sm font-black uppercase tracking-wider">
                DANH SÁCH ĐƠN HÀNG MỚI NHẤT
              </h3>
              <span className="text-xs font-bold text-h2t-gold uppercase">
                {orders.length} ĐƠN HÀNG HỆ THỐNG
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#111111] text-white text-[11px] font-extrabold uppercase tracking-wider">
                    <th className="p-4 border-b border-gray-800">
                      MÃ ĐƠN HÀNG
                    </th>
                    <th className="p-4 border-b border-gray-800">KHÁCH HÀNG</th>
                    <th className="p-4 border-b border-gray-800">SẢN PHẨM</th>
                    <th className="p-4 border-b border-gray-800">NGÀY ĐẶT</th>
                    <th className="p-4 border-b border-gray-800">TỔNG TIỀN</th>
                    <th className="p-4 border-b border-gray-800">TRẠNG THÁI</th>
                    <th className="p-4 border-b border-gray-800 text-right">
                      ĐỔI TRẠNG THÁI
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-h2t-border text-xs font-semibold">
                  {orders.map((order) => (
                    <tr
                      key={order.id}
                      className="hover:bg-h2t-offwhite transition"
                    >
                      <td className="p-4 font-black text-h2t-dark">
                        #{order.id}
                      </td>

                      <td className="p-4">
                        <span className="font-bold uppercase text-h2t-dark block">
                          {order.customer}
                        </span>
                        <span className="text-[10px] text-h2t-gray">
                          {order.email}
                        </span>
                      </td>

                      <td className="p-4 text-h2t-gray max-w-xs truncate">
                        {order.items}
                      </td>

                      <td className="p-4 font-mono text-h2t-gray">
                        {order.date}
                      </td>

                      <td className="p-4 font-black text-h2t-dark">
                        {formatVND(order.total)}
                      </td>

                      <td className="p-4">
                        {order.status === "DELIVERED" && (
                          <span className="bg-emerald-100 text-emerald-800 text-[10px] font-black px-2.5 py-1 uppercase tracking-widest border border-emerald-300">
                            ĐÃ GIAO HÀNG
                          </span>
                        )}
                        {order.status === "SHIPPED" && (
                          <span className="bg-amber-100 text-amber-900 text-[10px] font-black px-2.5 py-1 uppercase tracking-widest border border-amber-300">
                            ĐANG VẬN CHUYỂN
                          </span>
                        )}
                        {order.status === "PROCESSING" && (
                          <span className="bg-gray-100 text-gray-800 text-[10px] font-black px-2.5 py-1 uppercase tracking-widest border border-gray-300">
                            ĐANG XỬ LÝ
                          </span>
                        )}
                      </td>

                      <td className="p-4 text-right">
                        <select
                          value={order.status}
                          onChange={(e) =>
                            handleUpdateOrderStatus(order.id, e.target.value)
                          }
                          className="bg-white border border-h2t-border text-[11px] font-bold uppercase px-2 py-1 focus:outline-none focus:border-h2t-gold"
                        >
                          <option value="PROCESSING">ĐANG XỬ LÝ</option>
                          <option value="SHIPPED">ĐANG VẬN CHUYỂN</option>
                          <option value="DELIVERED">ĐÃ GIAO HÀNG</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: CUSTOMERS MANAGEMENT */}
        {adminTab === "CUSTOMERS" && (
          <div className="bg-white border border-h2t-border p-6 space-y-6">
            <div className="flex justify-between items-center border-b border-h2t-border pb-4">
              <h3 className="text-sm font-black uppercase tracking-wider">
                DANH SÁCH THÀNH VIÊN KHÁCH HÀNG
              </h3>
              <span className="text-xs font-bold text-h2t-gold uppercase">
                {customers.length} THÀNH VIÊN VIP
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#111111] text-white text-[11px] font-extrabold uppercase tracking-wider">
                    <th className="p-4 border-b border-gray-800">MÃ KH</th>
                    <th className="p-4 border-b border-gray-800">HỌ VÀ TÊN</th>
                    <th className="p-4 border-b border-gray-800">EMAIL</th>
                    <th className="p-4 border-b border-gray-800">
                      CẤP THÀNH VIÊN
                    </th>
                    <th className="p-4 border-b border-gray-800">
                      SỐ ĐƠN HÀNG
                    </th>
                    <th className="p-4 border-b border-gray-800 text-right">
                      TỔNG CHI TIÊU
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-h2t-border text-xs font-semibold">
                  {customers.map((c) => (
                    <tr key={c.id} className="hover:bg-h2t-offwhite transition">
                      <td className="p-4 font-mono font-bold text-h2t-dark">
                        {c.id}
                      </td>

                      <td className="p-4 font-bold uppercase text-h2t-dark">
                        {c.name}
                      </td>

                      <td className="p-4 text-h2t-gray">{c.email}</td>

                      <td className="p-4">
                        <span className="bg-[#111111] text-h2t-gold text-[9px] font-black tracking-widest px-2.5 py-1 uppercase">
                          ★ {c.tier} MEMBER
                        </span>
                      </td>

                      <td className="p-4 font-bold text-h2t-dark">
                        {c.ordersCount} đơn
                      </td>

                      <td className="p-4 text-right font-black text-h2t-dark">
                        {formatVND(c.spent)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* CREATE NEW PRODUCT MODAL */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setIsAddModalOpen(false)}
          />

          <div className="relative bg-white w-full max-w-md p-6 shadow-2xl z-10 border border-h2t-border space-y-6 animate-fadeIn">
            <div className="flex justify-between items-center border-b border-h2t-border pb-4">
              <h3 className="text-sm font-black uppercase tracking-widest text-h2t-dark">
                THÊM SẢN PHẨM MỚI
              </h3>
              <button onClick={() => setIsAddModalOpen(false)}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateProduct} className="space-y-4">
              <div className="space-y-1">
                <label className="block text-[11px] font-extrabold uppercase tracking-widest text-h2t-dark">
                  TÊN SẢN PHẨM *
                </label>
                <input
                  type="text"
                  placeholder="VD: ÁO BLAZER SILK BLACK"
                  value={newProductName}
                  onChange={(e) => setNewProductName(e.target.value)}
                  required
                  className="w-full border-b border-h2t-border py-2 text-xs font-bold uppercase focus:border-h2t-gold focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-[11px] font-extrabold uppercase tracking-widest text-h2t-dark">
                    DANH MỤC *
                  </label>
                  <select
                    value={newProductCategory}
                    onChange={(e) => setNewProductCategory(e.target.value)}
                    className="w-full border-b border-h2t-border py-2 text-xs font-bold uppercase focus:border-h2t-gold focus:outline-none bg-transparent"
                  >
                    <option value="jackets">JACKETS &amp; BLAZERS</option>
                    <option value="shirts">SHIRTS</option>
                    <option value="tshirts">T-SHIRTS</option>
                    <option value="dresses">DRESSES</option>
                    <option value="jeans">JEANS &amp; PANTS</option>
                    <option value="accessories">ACCESSORIES</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-[11px] font-extrabold uppercase tracking-widest text-h2t-dark">
                    GIÁ BÁN (VNĐ) *
                  </label>
                  <input
                    type="number"
                    placeholder="1250000"
                    value={newProductPrice}
                    onChange={(e) => setNewProductPrice(e.target.value)}
                    required
                    className="w-full border-b border-h2t-border py-2 text-xs font-bold uppercase focus:border-h2t-gold focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] font-extrabold uppercase tracking-widest text-h2t-dark">
                  BADGE TAG
                </label>
                <select
                  value={newProductTag}
                  onChange={(e) => setNewProductTag(e.target.value)}
                  className="w-full border-b border-h2t-border py-2 text-xs font-bold uppercase focus:border-h2t-gold focus:outline-none bg-transparent"
                >
                  <option value="NEW 2026">NEW 2026</option>
                  <option value="BEST SELLER">BEST SELLER</option>
                  <option value="LIMITED DROP">LIMITED DROP</option>
                  <option value="HOT EDIT">HOT EDIT</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="block text-[11px] font-extrabold uppercase tracking-widest text-h2t-dark">
                  LINK HÌNH ẢNH (IMAGE URL)
                </label>
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/..."
                  value={newProductImage}
                  onChange={(e) => setNewProductImage(e.target.value)}
                  className="w-full border-b border-h2t-border py-2 text-xs font-bold focus:border-h2t-gold focus:outline-none"
                />
              </div>

              <div className="pt-4">
                <button
                  type="submit"
                  className="w-full bg-[#111111] text-white py-3.5 text-xs font-extrabold uppercase tracking-[0.25em] hover:bg-h2t-gold hover:text-h2t-dark transition-all duration-300"
                >
                  LƯU SẢN PHẨM VÀO STORE
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

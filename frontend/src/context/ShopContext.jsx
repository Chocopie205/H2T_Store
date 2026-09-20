import React, { createContext, useContext, useState, useEffect } from "react";
import { PRODUCTS } from "../data/products";
import { TRANSLATIONS } from "../data/translations";
import { formatVND } from "../utils/formatters";
import { validateAdmin, createUserData, getUserStorageKey } from "../utils/authHelpers";
import {
  calculateCartTotal,
  calculateCartCount,
  addItemToCart,
  removeItemFromCart,
  updateItemQuantity,
} from "../utils/cartHelpers";

const ShopContext = createContext();

export const ShopProvider = ({ children }) => {
  const [currentPage, setCurrentPage] = useState("home"); // 'home' | 'catalog' | 'pdp' | 'checkout' | 'wishlist'
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedProductId, setSelectedProductId] = useState(null);

  // Language state (Default: 'vi')
  const [language, setLanguage] = useState(() => {
    try {
      return localStorage.getItem("h2t_lang") || "vi";
    } catch {
      return "vi";
    }
  });

  const toggleLanguage = () => {
    setLanguage((prev) => {
      const nextLang = prev === "vi" ? "en" : "vi";
      try {
        localStorage.setItem("h2t_lang", nextLang);
      } catch (e) {
        console.error(e);
      }
      return nextLang;
    });
  };

  // Products state (persisted to localStorage)
  const [products, setProducts] = useState(() => {
    try {
      const local = localStorage.getItem("h2t_products");
      if (local) {
        const parsed = JSON.parse(local);
        if (Array.isArray(parsed) && parsed.length >= PRODUCTS.length) {
          return parsed;
        }
      }
      return PRODUCTS;
    } catch {
      return PRODUCTS;
    }
  });

  // Sync products to localStorage whenever products change
  useEffect(() => {
    try {
      localStorage.setItem("h2t_products", JSON.stringify(products));
    } catch (e) {
      console.error(e);
    }
  }, [products]);

  const deleteProduct = (id) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
    setCart((prev) =>
      prev.filter(
        (item) => (item.product?.id || item.id) !== id && item.productId !== id,
      ),
    );
    setWishlist((prev) => prev.filter((productId) => productId !== id));
    showToast(
      language === "vi"
        ? "ĐÃ XÓA SẢN PHẨM KHỎI HỆ THỐNG"
        : "PRODUCT DELETED FROM SYSTEM",
    );
  };

  const addProduct = (newProduct) => {
    setProducts((prev) => [newProduct, ...prev]);
    showToast(
      language === "vi"
        ? `ĐÃ THÊM SẢN PHẨM: ${newProduct.name}`
        : `ADDED PRODUCT: ${newProduct.name}`,
    );
  };

  const updateProduct = (id, updatedFields) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...updatedFields } : p)),
    );
    showToast(
      language === "vi"
        ? "ĐÃ CẬP NHẬT SẢN PHẨM THÀNH CÔNG"
        : "PRODUCT UPDATED SUCCESSFULLY",
    );
  };

  const resetProducts = () => {
    setProducts(PRODUCTS);
    try {
      localStorage.removeItem("h2t_products");
    } catch (e) {
      console.error(e);
    }
    showToast(
      language === "vi"
        ? "ĐÃ KHÔI PHỤC DANH SÁCH SẢN PHẨM GỐC"
        : "RESTORED DEFAULT PRODUCTS",
    );
  };

  const t = (key) => {
    const langObj = TRANSLATIONS[language] || TRANSLATIONS["vi"];
    return langObj?.[key] || TRANSLATIONS["vi"]?.[key] || key;
  };

  // User state
  const [user, setUser] = useState(() => {
    try {
      const local = localStorage.getItem("h2t_user");
      return local ? JSON.parse(local) : null;
    } catch {
      return null;
    }
  });

  const isAdmin = user?.role === "ADMIN";

  const loginUser = (email, password, name) => {
    const adminCheck = validateAdmin(email, password);

    if (adminCheck.isAdmin && !adminCheck.isValid) {
      showToast(adminCheck.error);
      return false;
    }

    const loggedInUser = createUserData(email, name);
    setUser(loggedInUser);
    setIsAuthOpen(false);

    if (loggedInUser.role === "ADMIN") {
      showToast(language === "vi" ? "ĐÃ ĐĂNG NHẬP QUYỀN ADMIN PORTAL" : "LOGGED IN TO ADMIN PORTAL");
      setCurrentPage("admin");
    } else {
      showToast(`${language === "vi" ? "XIN CHÀO" : "WELCOME"} ${loggedInUser.name}`);
    }
    return true;
  };

  const updateUserProfile = (updatedData) => {
    setUser((prev) => {
      const updated = { ...prev, ...updatedData };
      try {
        localStorage.setItem("h2t_user", JSON.stringify(updated));
      } catch (e) {
        console.error(e);
      }
      return updated;
    });
    showToast(language === "vi" ? "ĐÃ CẬP NHẬT THÔNG TIN TÀI KHOẢN THÀNH CÔNG" : "ACCOUNT PROFILE UPDATED SUCCESSFULLY");
  };

  const logoutUser = () => {
    setUser(null);
    showToast(language === "vi" ? "ĐÃ ĐĂNG XUẤT THÀNH CÔNG" : "LOGGED OUT SUCCESSFULLY");
    if (currentPage === "admin") {
      setCurrentPage("home");
    }
  };

  // Auth modal state
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState("login"); // 'login' | 'register'

  const openAuth = (mode = "login") => {
    setAuthMode(mode);
    setIsAuthOpen(true);
  };

  // Cart state initialization
  const [cart, setCart] = useState(() => {
    try {
      const initialUser = JSON.parse(
        localStorage.getItem("h2t_user") || "null"
      );
      const key = getUserStorageKey(initialUser, "cart");
      const local = localStorage.getItem(key);
      return local ? JSON.parse(local) : [];
    } catch {
      return [];
    }
  });

  // Wishlist state initialization
  const [wishlist, setWishlist] = useState(() => {
    try {
      const initialUser = JSON.parse(
        localStorage.getItem("h2t_user") || "null"
      );
      const key = getUserStorageKey(initialUser, "wishlist");
      const local = localStorage.getItem(key);
      return local ? JSON.parse(local) : [];
    } catch {
      return [];
    }
  });

  // Modals & Drawers state
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);

  // Sync user and load user-specific cart & wishlist on login/logout
  useEffect(() => {
    try {
      if (user) {
        localStorage.setItem("h2t_user", JSON.stringify(user));

        const cartKey = getUserStorageKey(user, "cart");
        const savedCart = localStorage.getItem(cartKey);
        setCart(savedCart ? JSON.parse(savedCart) : []);

        const wishlistKey = getUserStorageKey(user, "wishlist");
        const savedWishlist = localStorage.getItem(wishlistKey);
        setWishlist(savedWishlist ? JSON.parse(savedWishlist) : []);
      } else {
        localStorage.removeItem("h2t_user");
        setCart([]);
        setWishlist([]);
      }
    } catch (e) {
      console.error(e);
    }
  }, [user]);

  // Sync cart for active user whenever cart changes
  useEffect(() => {
    try {
      const key = getUserStorageKey(user, "cart");
      localStorage.setItem(key, JSON.stringify(cart));
    } catch (e) {
      console.error(e);
    }
  }, [cart, user]);

  // Sync wishlist for active user whenever wishlist changes
  useEffect(() => {
    try {
      const key = getUserStorageKey(user, "wishlist");
      localStorage.setItem(key, JSON.stringify(wishlist));
    } catch (e) {
      console.error(e);
    }
  }, [wishlist, user]);

  // Orders State (persisted to localStorage)
  const defaultInitialOrders = [
    {
      id: "H2T-9042",
      customer: "NGUYỄN VĂN AN",
      email: "an.nguyen@domain.com",
      phone: "0988776655",
      date: "11/08/2026",
      total: 2450000,
      subtotal: 2450000,
      shippingFee: 0,
      discount: 0,
      status: "DELIVERED",
      paymentMethod: "COD",
      items: "Áo Blazer Wool Tailored (M) x1",
      itemsList: [
        { name: "Áo Blazer Wool Tailored", size: "M", color: "Đen", qty: 1, price: 2450000 }
      ]
    },
    {
      id: "H2T-9041",
      customer: "TRẦN THỊ BÍCH",
      email: "bich.tran@domain.com",
      phone: "0912345678",
      date: "11/08/2026",
      total: 1850000,
      subtotal: 1850000,
      shippingFee: 0,
      discount: 0,
      status: "SHIPPED",
      paymentMethod: "BANK",
      items: "Quần Jeans Wide Leg Indigo (31) x1",
      itemsList: [
        { name: "Quần Jeans Wide Leg Indigo", size: "31", color: "Indigo", qty: 1, price: 1850000 }
      ]
    },
    {
      id: "H2T-9040",
      customer: "LÊ HOÀNG NAM",
      email: "nam.le@domain.com",
      phone: "0909888999",
      date: "10/08/2026",
      total: 3200000,
      subtotal: 3200000,
      shippingFee: 0,
      discount: 0,
      status: "PROCESSING",
      paymentMethod: "COD",
      items: "Áo Sơ Mi Silk Satin (L) x2",
      itemsList: [
        { name: "Áo Sơ Mi Silk Satin", size: "L", color: "Trắng", qty: 2, price: 1600000 }
      ]
    }
  ];

  const [orders, setOrders] = useState(() => {
    try {
      const local = localStorage.getItem("h2t_orders");
      return local ? JSON.parse(local) : defaultInitialOrders;
    } catch {
      return defaultInitialOrders;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("h2t_orders", JSON.stringify(orders));
    } catch (e) {
      console.error(e);
    }
  }, [orders]);

  const addOrder = (newOrder) => {
    setOrders((prev) => [newOrder, ...prev]);
    return newOrder;
  };

  const updateOrderStatus = (orderId, newStatus) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
    );
    showToast(language === "vi" ? `ĐÃ CẬP NHẬT TRẠNG THÁI ĐƠN HÀNG #${orderId}` : `UPDATED STATUS FOR #${orderId}`);
  };

  // Client Reviews Moderation State (persisted to localStorage)
  const defaultInitialReviews = [
    {
      id: "REV-101",
      name: "NGUYỄN MINH QUÂN",
      role: "CEO & Creative Director • Hà Nội",
      rating: 5,
      content: "Chất lượng áo Blazer và Quần Âu của H2T thực sự vượt xa kỳ vọng. Phom dáng may đo tinh tế, tôn dáng và cực kỳ đứng phom.",
      date: "12/08/2026",
      status: "APPROVED"
    },
    {
      id: "REV-102",
      name: "LÊ TRẦN THU THẢO",
      role: "Fashion Editor • TP. Hồ Chí Minh",
      rating: 5,
      content: "Chất liệu lụa Satin và bông Supima cực kỳ thoáng mát, bao bì đóng gói chuẩn hộp quà xa xỉ. Dịch vụ đổi hàng tận nhà 15 ngày rất chu đáo.",
      date: "10/08/2026",
      status: "APPROVED"
    },
    {
      id: "REV-103",
      name: "TRẦN HOÀNG NAM",
      role: "Senior Architect • Đà Nẵng",
      rating: 5,
      content: "Tôi luôn tìm kiếm phong cách Quiet Luxury tối giản và H2T đáp ứng hoàn hảo mọi tiêu chuẩn về đường kim mũi chỉ và sự chỉn chu.",
      date: "08/08/2026",
      status: "APPROVED"
    },
    {
      id: "REV-104",
      name: "HÀ QUANG THỊNH",
      role: "Khách hàng thân thiết • Hà Nội",
      rating: 5,
      content: "Đồ của H2T mặc rất tôn dáng, vải dày dặn và thoáng mát, mình đã mua 3 chiếc áo polo và 2 chiếc sơ mi đều rất ưng ý!",
      date: "29/08/2026",
      status: "APPROVED"
    }
  ];

  const [reviews, setReviews] = useState(() => {
    try {
      const local = localStorage.getItem("h2t_client_reviews");
      return local ? JSON.parse(local) : defaultInitialReviews;
    } catch {
      return defaultInitialReviews;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("h2t_client_reviews", JSON.stringify(reviews));
    } catch (e) {
      console.error(e);
    }
  }, [reviews]);

  const addReview = (newReview) => {
    const reviewObj = {
      id: `REV-${Math.floor(1000 + Math.random() * 9000)}`,
      date: new Date().toLocaleDateString('vi-VN'),
      status: 'PENDING',
      ...newReview
    };
    setReviews((prev) => [reviewObj, ...prev]);
    showToast(
      language === "vi"
        ? "CẢM ƠN BẠN! ĐÁNH GIÁ ĐÃ ĐƯỢC GỬI VÀ ĐANG CHỜ ADMIN KIỂM DUYỆT TRƯỚC KHI HIỂN THỊ."
        : "THANK YOU! REVIEW SUBMITTED AND AWAITING ADMIN APPROVAL."
    );
    return reviewObj;
  };

  const approveReview = (reviewId) => {
    setReviews((prev) =>
      prev.map((r) => (r.id === reviewId ? { ...r, status: "APPROVED" } : r))
    );
    showToast(language === "vi" ? `ĐÃ DUYỆT ĐÁNH GIÁ #${reviewId}! ĐÃ HIỂN THỊ LÊN TRANG CHỦ.` : `APPROVED REVIEW #${reviewId}`);
  };

  const rejectReview = (reviewId) => {
    setReviews((prev) =>
      prev.map((r) => (r.id === reviewId ? { ...r, status: "REJECTED" } : r))
    );
    showToast(language === "vi" ? `ĐÃ TỪ CHỐI / ẨN ĐÁNH GIÁ #${reviewId}` : `REJECTED REVIEW #${reviewId}`);
  };

  const deleteReview = (reviewId) => {
    setReviews((prev) => prev.filter((r) => r.id !== reviewId));
    showToast(language === "vi" ? `ĐÃ XÓA VĨNH VIỄN ĐÁNH GIÁ #${reviewId}` : `DELETED REVIEW #${reviewId}`);
  };

  // Toast notification helper
  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  // Cart operations
  const addToCart = (product, selectedColor, selectedSize, quantity = 1) => {
    if (!user) {
      showToast(
        language === "vi"
          ? "VUI LÒNG ĐĂNG NHẬP ĐỂ THÊM SẢN PHẨM VÀO GIỎ HÀNG"
          : "PLEASE LOG IN TO ADD ITEMS TO CART"
      );
      openAuth("login");
      return false;
    }

    setCart((prevCart) =>
      addItemToCart(prevCart, product, selectedColor, selectedSize, quantity)
    );

    showToast(
      language === "vi"
        ? `Đã thêm "${product.name}" vào giỏ hàng`
        : `Added "${product.name}" to cart`
    );
  };

  const removeFromCartHandler = (cartItemId) => {
    setCart((prev) => removeItemFromCart(prev, cartItemId));
  };

  const updateCartQuantityHandler = (cartItemId, newQty) => {
    setCart((prev) => updateItemQuantity(prev, cartItemId, newQty));
  };

  const clearCart = () => {
    setCart([]);
  };

  const cartTotal = calculateCartTotal(cart);
  const cartCount = calculateCartCount(cart);

  // Wishlist operations
  const toggleWishlist = (productId) => {
    if (!user) {
      showToast(
        language === "vi"
          ? "VUI LÒNG ĐĂNG NHẬP ĐỂ LƯU SẢN PHẨM YÊU THÍCH"
          : "PLEASE LOG IN TO SAVE WISHLIST"
      );
      openAuth("login");
      return false;
    }

    setWishlist((prev) => {
      if (prev.includes(productId)) {
        showToast(
          language === "vi"
            ? "Đã xóa khỏi danh sách yêu thích"
            : "Removed from wishlist"
        );
        return prev.filter((id) => id !== productId);
      } else {
        showToast(
          language === "vi"
            ? "Đã thêm vào danh sách yêu thích"
            : "Added to wishlist"
        );
        return [...prev, productId];
      }
    });
  };

  const isInWishlist = (productId) => wishlist.includes(productId);

  // Navigation handlers
  const navigateTo = (page, categoryId = "all", productId = null) => {
    if (page === "checkout" && !user) {
      showToast(
        language === "vi"
          ? "VUI LÒNG ĐĂNG NHẬP ĐỂ TIẾN HÀNH THANH TOÁN"
          : "PLEASE LOG IN TO PROCEED TO CHECKOUT"
      );
      openAuth("login");
      return false;
    }

    setCurrentPage(page);
    if (categoryId) setSelectedCategory(categoryId);
    if (productId) setSelectedProductId(productId);
    if (typeof window !== "undefined" && window.scrollTo) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const viewProductDetail = (productOrId) => {
    const id = typeof productOrId === "string" ? productOrId : productOrId.id;
    setSelectedProductId(id);
    setCurrentPage("pdp");
    if (typeof window !== "undefined" && window.scrollTo) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <ShopContext.Provider
      value={{
        language,
        setLanguage,
        toggleLanguage,
        t,
        currentPage,
        setCurrentPage,
        selectedCategory,
        setSelectedCategory,
        selectedProductId,
        setSelectedProductId,
        user,
        setUser,
        isAdmin,
        loginUser,
        updateUserProfile,
        logoutUser,
        isAuthOpen,
        setIsAuthOpen,
        authMode,
        setAuthMode,
        openAuth,
        cart,
        addToCart,
        removeFromCart: removeFromCartHandler,
        updateCartQuantity: updateCartQuantityHandler,
        clearCart,
        cartTotal,
        cartCount,
        wishlist,
        toggleWishlist,
        isInWishlist,
        isCartOpen,
        setIsCartOpen,
        isSearchOpen,
        setIsSearchOpen,
        quickViewProduct,
        setQuickViewProduct,
        toastMessage,
        setToastMessage,
        showToast,
        navigateTo,
        viewProductDetail,
        formatVND,
        PRODUCTS: products,
        products,
        deleteProduct,
        addProduct,
        updateProduct,
        resetProducts,
        orders,
        addOrder,
        updateOrderStatus,
        reviews,
        addReview,
        approveReview,
        rejectReview,
        deleteReview,
      }}
    >
      {children}
    </ShopContext.Provider>
  );
};

export const useShop = () => useContext(ShopContext);

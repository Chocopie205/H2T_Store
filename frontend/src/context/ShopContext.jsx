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
        showToast,
        navigateTo,
        viewProductDetail,
        formatVND,
        PRODUCTS,
      }}
    >
      {children}
    </ShopContext.Provider>
  );
};

export const useShop = () => useContext(ShopContext);

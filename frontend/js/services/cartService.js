/**
 * cartService.js
 * Quản lý giỏ hàng H2T LifeWear 2026:
 * - Đồng bộ 100% với CSDL SQLite Backend qua apiClient (/api/cart)
 * - Tách biệt giỏ hàng tuyệt đối theo từng User ID (user_id trong bảng cart_items)
 * - Tự động dọn sạch cache dùng chung cũ (h2t_cart, h2t_cart_khachhang_h2t_com)
 * - Tự động phát sự kiện 'h2t:cart-updated' cho Header, Drawer & Checkout
 */

import { authService } from "./authService.js";
import { apiClient } from "./apiClient.js";
import { openAuthModal } from "../components/authModal.js";

function getCartKey() {
  const user = authService.getCurrentUser();
  if (!user || !user.id) return "h2t_cart_guest";
  return `h2t_cart_user_${user.id}`;
}

function getVoucherKey() {
  const user = authService.getCurrentUser();
  if (!user || !user.id) return "h2t_applied_voucher_guest";
  return `h2t_applied_voucher_user_${user.id}`;
}

/**
 * Xóa bỏ triệt để các key cache cũ gây chia sẻ giỏ hàng giữa các tài khoản
 */
function purgeLegacyCarts() {
  try {
    localStorage.removeItem("h2t_cart");
    localStorage.removeItem("h2t_cart_khachhang_h2t_com");
    localStorage.removeItem("h2t_cart_guest");
    sessionStorage.removeItem("h2t_cart");
  } catch (e) {
    // ignore
  }
}

purgeLegacyCarts();

const FREE_SHIPPING_THRESHOLD = 499000; // 499.000₫
const DEFAULT_SHIPPING_FEE = 30000; // 30.000₫

export const cartService = {
  FREE_SHIPPING_THRESHOLD,
  DEFAULT_SHIPPING_FEE,
  _items: null,

  /**
   * Lưu cache giỏ hàng cho tài khoản hiện tại
   */
  _saveToLocalCache(items) {
    try {
      const key = getCartKey();
      localStorage.setItem(key, JSON.stringify(items || []));
    } catch (e) {
      console.warn("Lỗi khi lưu giỏ hàng vào cache:", e);
    }
  },

  /**
   * Lấy danh sách sản phẩm trong giỏ hàng (từ bộ nhớ RAM / Cache của user hiện tại)
   * @returns {Array}
   */
  getItems() {
    const user = authService.getCurrentUser();
    // Chưa đăng nhập hoặc tài khoản admin thì giỏ hàng trống
    if (!user || !user.id) {
      return [];
    }
    if (
      (user.role || "").toLowerCase() === "admin" ||
      user.email === "admin@h2tstore.vn" ||
      user.username === "admin"
    ) {
      return [];
    }

    if (this._items !== null && Array.isArray(this._items)) {
      return this._items;
    }

    try {
      const data = localStorage.getItem(getCartKey());
      this._items = data ? JSON.parse(data) : [];
      return this._items;
    } catch (e) {
      console.error("Lỗi khi đọc giỏ hàng từ cache:", e);
      this._items = [];
      return [];
    }
  },

  /**
   * Đồng bộ giỏ hàng từ SQLite Backend API (/api/cart)
   */
  async fetchCart() {
    const user = authService.getCurrentUser();
    const token = apiClient.getToken();

    if (!user || !user.id || !token) {
      this._items = [];
      this._saveToLocalCache([]);
      this._notifyUpdate();
      return [];
    }

    if (
      (user.role || "").toLowerCase() === "admin" ||
      user.email === "admin@h2tstore.vn" ||
      user.username === "admin"
    ) {
      this._items = [];
      this._saveToLocalCache([]);
      this._notifyUpdate();
      return [];
    }

    try {
      const res = await apiClient.get("/cart");
      const cartDto = res.data?.data || res.data;
      const rawItems = cartDto?.items || [];

      this._items = rawItems.map((dto) => ({
        id: dto.productId,
        cartItemId: dto.id,
        productId: dto.productId,
        name: dto.productName,
        price: Number(dto.price) || 0,
        originalPrice: Number(dto.originalPrice || dto.price) || 0,
        image: dto.productImage || "",
        size: dto.size || "M",
        color: dto.color || "#1A1A1A",
        quantity: Number(dto.quantity) || 1,
      }));

      this._saveToLocalCache(this._items);
      this._notifyUpdate();
      return this._items;
    } catch (err) {
      console.warn("Lỗi khi tải giỏ hàng từ SQLite server:", err);
      return this.getItems();
    }
  },

  /**
   * Phát sự kiện cart-updated toàn cục
   */
  _notifyUpdate() {
    const detail = {
      items: this.getItems(),
      count: this.getCount(),
      subtotal: this.getSubtotal(),
      appliedVoucher: this.getAppliedVoucher(),
    };
    window.dispatchEvent(new CustomEvent("h2t:cart-updated", { detail }));
  },

  /**
   * Thêm sản phẩm vào giỏ hàng của User ID hiện tại
   * Gọi trực tiếp POST /api/cart/items để lưu vào CSDL SQLite
   */
  async addItem({
    id,
    name,
    price,
    originalPrice = 0,
    image,
    size = "M",
    color = "#1A1A1A",
    quantity = 1,
  }) {
    const user = authService.getCurrentUser();
    const token = apiClient.getToken();

    if (!user || !user.id || !token) {
      if (typeof window !== "undefined") {
        if (typeof window.openAuthModal === "function") {
          window.openAuthModal({ mode: "login" });
        } else {
          openAuthModal({ mode: "login" });
        }
      }
      throw new Error(
        "Vui lòng đăng nhập tài khoản để thêm sản phẩm vào giỏ hàng",
      );
    }

    if (
      (user.role || "").toLowerCase() === "admin" ||
      user.email === "admin@h2tstore.vn" ||
      user.username === "admin"
    ) {
      throw new Error("Tài khoản Quản trị viên không thể mua hàng");
    }

    try {
      const res = await apiClient.post("/cart/items", {
        productId: id,
        size: size || "M",
        color: color || "#1A1A1A",
        quantity: Math.max(1, Number(quantity) || 1),
      });

      const cartDto = res.data?.data || res.data;
      const rawItems = cartDto?.items || [];

      this._items = rawItems.map((dto) => ({
        id: dto.productId,
        cartItemId: dto.id,
        productId: dto.productId,
        name: dto.productName,
        price: Number(dto.price) || 0,
        originalPrice: Number(dto.originalPrice || dto.price) || 0,
        image: dto.productImage || "",
        size: dto.size || "M",
        color: dto.color || "#1A1A1A",
        quantity: Number(dto.quantity) || 1,
      }));

      this._saveToLocalCache(this._items);
      this._notifyUpdate();
      return this._items;
    } catch (err) {
      console.error("Lỗi khi thêm sản phẩm vào giỏ hàng SQLite:", err);
      throw err;
    }
  },

  /**
   * Cập nhật số lượng sản phẩm (gọi PUT /api/cart/items/{cartItemId} hoặc DELETE nếu <= 0)
   */
  async updateQuantity(idOrCartItemId, size, color, newQuantity) {
    const items = this.getItems();
    const target = items.find(
      (i) =>
        (i.cartItemId && String(i.cartItemId) === String(idOrCartItemId)) ||
        (String(i.id) === String(idOrCartItemId) &&
          i.size === size &&
          i.color === color),
    );

    if (!target) return items;

    const numQty = Number(newQuantity);
    const cartItemId = target.cartItemId;

    // Cập nhật lạc quan trên cache ngay lập tức để giao diện không bị giật
    if (numQty <= 0) {
      this._items = items.filter((i) => i !== target);
    } else {
      target.quantity = numQty;
    }
    this._saveToLocalCache(this._items);
    this._notifyUpdate();

    // Đồng bộ lên SQLite Backend
    const user = authService.getCurrentUser();
    const token = apiClient.getToken();
    if (user && token && cartItemId) {
      try {
        if (numQty <= 0) {
          await apiClient.delete(`/cart/items/${cartItemId}`);
        } else {
          await apiClient.put(`/cart/items/${cartItemId}`, {
            quantity: numQty,
          });
        }
      } catch (err) {
        console.warn("Lỗi đồng bộ cập nhật số lượng giỏ hàng:", err);
      }
    }
    return this._items;
  },

  /**
   * Xóa một sản phẩm khỏi giỏ hàng (gọi DELETE /api/cart/items/{cartItemId})
   */
  async removeItem(idOrCartItemId, size, color) {
    const items = this.getItems();
    const target = items.find(
      (i) =>
        (i.cartItemId && String(i.cartItemId) === String(idOrCartItemId)) ||
        (String(i.id) === String(idOrCartItemId) &&
          i.size === size &&
          i.color === color),
    );

    if (!target) return items;

    const cartItemId = target.cartItemId;

    // Xóa lạc quan ngay trên cache
    this._items = items.filter((i) => i !== target);
    this._saveToLocalCache(this._items);
    this._notifyUpdate();

    // Đồng bộ lên SQLite Backend
    const user = authService.getCurrentUser();
    const token = apiClient.getToken();
    if (user && token && cartItemId) {
      try {
        await apiClient.delete(`/cart/items/${cartItemId}`);
      } catch (err) {
        console.warn("Lỗi đồng bộ xóa sản phẩm khỏi giỏ:", err);
      }
    }
    return this._items;
  },

  /**
   * Xóa toàn bộ giỏ hàng của User ID hiện tại
   * Gọi POST /api/cart/clear
   */
  async clearCart() {
    this._items = [];
    this._saveToLocalCache([]);
    this._notifyUpdate();

    const user = authService.getCurrentUser();
    const token = apiClient.getToken();
    if (user && token) {
      try {
        await apiClient.post("/cart/clear");
      } catch (err) {
        console.warn("Lỗi đồng bộ dọn sạch giỏ hàng:", err);
      }
    }
  },

  /**
   * Quản lý sản phẩm Mua Ngay trực tiếp (Direct Checkout)
   */
  setBuyNowItem(item) {
    try {
      sessionStorage.setItem("h2t_buy_now_item", JSON.stringify(item));
    } catch (e) {
      console.error("Lỗi khi lưu buy now item:", e);
    }
  },

  getBuyNowItem() {
    try {
      const data = sessionStorage.getItem("h2t_buy_now_item");
      return data ? JSON.parse(data) : null;
    } catch (e) {
      return null;
    }
  },

  clearBuyNowItem() {
    sessionStorage.removeItem("h2t_buy_now_item");
  },

  /**
   * Lấy tổng số lượng item trong giỏ (dùng cho badge header)
   */
  getCount() {
    const items = this.getItems();
    return items.reduce((acc, item) => acc + (Number(item.quantity) || 0), 0);
  },

  /**
   * Định dạng số tiền VNĐ chuẩn
   */
  formatPrice(amount = 0) {
    const num = Number(amount) || 0;
    return `${Math.round(num).toLocaleString("vi-VN")}₫`;
  },

  /**
   * Lấy tạm tính tiền hàng (hỗ trợ truyền danh sách item tùy chọn)
   */
  getSubtotal(customItems = null) {
    const items = customItems || this.getItems();
    return items.reduce(
      (acc, item) => acc + (Number(item.price) * Number(item.quantity) || 0),
      0,
    );
  },

  /**
   * Lấy thông tin voucher đang áp dụng
   */
  getAppliedVoucher() {
    try {
      const key = getVoucherKey();
      let data = null;
      try {
        if (typeof sessionStorage !== "undefined") {
          data = sessionStorage.getItem(key);
        }
      } catch {}
      if (!data) {
        try {
          if (typeof localStorage !== "undefined") {
            data = localStorage.getItem(key);
          }
        } catch {}
      }
      return data ? JSON.parse(data) : null;
    } catch (e) {
      return null;
    }
  },

  /**
   * Áp dụng mã giảm giá voucher
   * @param {string} rawCode 
   * @returns {Object} { success: boolean, message: string, voucher?: Object }
  /**
   * Áp dụng mã giảm giá voucher bằng cách gọi API /api/vouchers/validate từ Backend
   * @param {string} rawCode 
   * @param {number} customSubtotal 
   * @returns {Promise<Object>} { success: boolean, message: string, voucher?: Object }
   */
  async applyVoucher(rawCode, customSubtotal = null) {
    if (!rawCode || typeof rawCode !== "string" || !rawCode.trim()) {
      return { success: false, message: "Vui lòng nhập mã ưu đãi" };
    }

    const code = rawCode.trim().toUpperCase();
    const currentUser = authService.getCurrentUser();
    const token = apiClient.getToken();

    if (!currentUser || !token) {
      return {
        success: false,
        message: "Vui lòng đăng nhập để sử dụng mã ưu đãi trong ví của bạn",
      };
    }

    const orderTotal =
      customSubtotal !== null ? customSubtotal : this.getSubtotal();

    try {
      const res = await apiClient.post("/vouchers/validate", {
        code,
        orderTotal,
      });

      const data = res.data?.data || res.data;
      if (res.status >= 400 || !data || !data.valid) {
        return {
          success: false,
          message:
            res.data?.message || "Mã giảm giá không hợp lệ hoặc đã hết hạn",
        };
      }

      const voucherData = {
        code: data.code,
        title: data.title,
        description: data.description,
        discountAmount: Number(data.discountAmount) || 0,
        discount: Number(data.discountAmount) || 0,
        type: data.code === "FREESHIP" ? "freeship" : "fixed",
        finalTotal: data.finalTotal,
      };

      const key = getVoucherKey();
      localStorage.setItem(key, JSON.stringify(voucherData));
      this._notifyUpdate();

      return {
        success: true,
        message: data.message || `Áp dụng thành công mã "${voucherData.code}"!`,
        voucher: voucherData,
      };
    } catch (err) {
      const errMsg =
        err.data?.message ||
        err.response?.data?.message ||
        err.message ||
        `Không thể áp dụng mã "${code}"`;
      return {
        success: false,
        message: errMsg,
      };
    }
  },

  /**
   * Gỡ bỏ mã giảm giá hiện tại
   */
  removeVoucher() {
    const key = getVoucherKey();
    try {
      if (typeof localStorage !== "undefined") {
        localStorage.removeItem(key);
      }
    } catch {}
    try {
      if (typeof sessionStorage !== "undefined") {
        sessionStorage.removeItem(key);
      }
    } catch {}
    this._notifyUpdate();
    return true;
  },

  /**
   * Tính số tiền giảm giá theo voucher
   * @param {number} subtotal
   * @param {string} shippingMethod
   */
  getDiscountAmount(subtotal = null, shippingMethod = "standard") {
    const currentSubtotal = subtotal !== null ? subtotal : this.getSubtotal();
    const voucher = this.getAppliedVoucher();
    if (!voucher || currentSubtotal <= 0) return 0;

    // Voucher FREESHIP miễn giảm cước phí giao hàng (tối đa 30.000₫)
    if (voucher.code === "FREESHIP" || voucher.type === "freeship") {
      const baseShipping = shippingMethod === "express" 
        ? 45000 
        : (currentSubtotal >= FREE_SHIPPING_THRESHOLD ? 0 : DEFAULT_SHIPPING_FEE);
      return Math.min(30000, baseShipping);
    }

    const discountVal = Number(voucher.discountAmount ?? voucher.discount ?? 0);
    return Math.min(discountVal, currentSubtotal);
  },

  /**
   * Tính phí giao hàng gốc
   * @param {number} subtotal
   * @param {string} shippingMethod 'standard' | 'express'
   */
  getShippingFee(subtotal = null, shippingMethod = "standard") {
    const currentSubtotal = subtotal !== null ? subtotal : this.getSubtotal();
    if (currentSubtotal <= 0) return 0;

    if (shippingMethod === "express") {
      return 45000;
    }

    // Tiêu chuẩn: Nếu >= 499k thì mặc định miễn phí 0đ
    if (currentSubtotal >= FREE_SHIPPING_THRESHOLD) {
      return 0;
    }

    return DEFAULT_SHIPPING_FEE;
  },

  /**
   * Tính tổng tiền thanh toán cuối cùng
   * @param {string} shippingMethod
   */
  getTotal(shippingMethod = "standard") {
    const subtotal = this.getSubtotal();
    if (subtotal <= 0) return 0;

    const discount = this.getDiscountAmount(subtotal, shippingMethod);
    const shippingFee = this.getShippingFee(subtotal, shippingMethod);

    return Math.max(0, subtotal - discount + shippingFee);
  },

  /**
   * Format tiền tệ Việt Nam (VND)
   * @param {number} amount
   * @returns {string} ví dụ: 450.000₫
   */
  formatPrice(amount) {
    return new Intl.NumberFormat("vi-VN").format(Math.round(amount || 0)) + "₫";
  },
};

// Lắng nghe sự kiện đăng nhập / đăng xuất để tự động tải giỏ hàng đúng của tài khoản
if (typeof window !== "undefined") {
  window.cartService = cartService;

  window.addEventListener("h2t:auth-changed", () => {
    purgeLegacyCarts();
    const user = authService.getCurrentUser();
    if (user && user.id) {
      cartService.fetchCart();
    } else {
      cartService._items = [];
      cartService._saveToLocalCache([]);
      cartService._notifyUpdate();
    }
  });

  // Tự động tải giỏ hàng khi nạp trang nếu đã đăng nhập
  const currentUser = authService.getCurrentUser();
  if (currentUser && currentUser.id) {
    cartService.fetchCart();
  }
}

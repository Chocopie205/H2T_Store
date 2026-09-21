/**
 * wishlistService.js
 * Quản lý danh sách sản phẩm yêu thích (Wishlist) của khách hàng - H2T LifeWear 2026.
 * - Lưu trữ và đồng bộ 100% với CSDL SQLite qua API Backend (/api/wishlist)
 * - Hỗ trợ reactive event 'h2t:wishlist-updated' để cập nhật đồng bộ badge Header và các nút Heart
 */

import { productService } from './productService.js';
import { showToast } from '../components/toastNotification.js';
import { authService } from './authService.js';
import { apiClient } from './apiClient.js';
import { isUserAdmin } from '../utils/authHelpers.js';

let wishlistCache = [];
let isInitialized = false;

async function syncWishlistFromApi() {
  const user = authService.getCurrentUser();
  if (!user || isUserAdmin(user)) {
    wishlistCache = [];
    isInitialized = true;
    notifyWishlistUpdated();
    return;
  }

  try {
    const res = await apiClient.get('/wishlist');
    let ids = [];
    if (res && res.data) {
      if (Array.isArray(res.data.data)) {
        ids = res.data.data;
      } else if (Array.isArray(res.data)) {
        ids = res.data;
      } else if (res.data.data && Array.isArray(res.data.data.wishlistIds)) {
        ids = res.data.data.wishlistIds;
      } else if (Array.isArray(res.data.wishlistIds)) {
        ids = res.data.wishlistIds;
      }
    }
    wishlistCache = ids;
  } catch (err) {
    console.warn('[wishlistService] Chưa thể tải wishlist từ backend:', err);
    wishlistCache = [];
  } finally {
    isInitialized = true;
    notifyWishlistUpdated();
  }
}

function notifyWishlistUpdated(productId = null, isSaved = null) {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent('h2t:wishlist-updated', {
        detail: { productId, isSaved, count: wishlistCache.length },
      })
    );
  }
}

// Khởi chạy đồng bộ ngay khi load module
if (typeof window !== 'undefined') {
  syncWishlistFromApi();
}

export const wishlistService = {
  /**
   * Lấy danh sách ID sản phẩm đã yêu thích
   */
  getWishlistIds() {
    const user = authService.getCurrentUser();
    if (!user || user.role === 'admin') {
      return [];
    }
    if (!isInitialized) {
      syncWishlistFromApi();
    }
    return wishlistCache || [];
  },

  /**
   * Lấy danh sách đầy đủ thông tin các sản phẩm đã yêu thích (đồng bộ)
   */
  getWishlistProducts() {
    const ids = this.getWishlistIds();
    const products = ids.map((id) => productService.getProductById(id)).filter(Boolean);

    // Nếu có ID nhưng chưa tìm thấy do danh mục sản phẩm đang tải từ backend
    if (ids.length > 0 && products.length === 0) {
      productService.ensureLoaded().then(() => {
        notifyWishlistUpdated();
      });
    }

    return products;
  },

  /**
   * Lấy danh sách sản phẩm yêu thích (bất đồng bộ - đảm bảo dữ liệu sản phẩm từ API đã sẵn sàng)
   */
  async getWishlistProductsAsync() {
    await productService.ensureLoaded();
    const ids = this.getWishlistIds();
    return ids.map((id) => productService.getProductById(id)).filter(Boolean);
  },

  /**
   * Số lượng sản phẩm yêu thích
   */
  getWishlistCount() {
    return this.getWishlistIds().length;
  },

  /**
   * Kiểm tra xem sản phẩm có trong wishlist không
   */
  isInWishlist(productId) {
    if (!productId) return false;
    const ids = this.getWishlistIds();
    return ids.includes(productId);
  },

  /**
   * Thêm hoặc bỏ sản phẩm khỏi wishlist (Đồng bộ trực tiếp với CSDL SQLite)
   */
  async toggleWishlist(productId, showNotification = true) {
    if (!productId) return false;

    const user = authService.getCurrentUser();
    if (!user) {
      notifyWishlistUpdated(productId, false);
      if (showNotification) {
        showToast({
          title: 'Yêu cầu đăng nhập',
          message: 'Vui lòng đăng nhập để lưu sản phẩm vào danh sách yêu thích.',
          type: 'warning',
          duration: 3000,
        });
      }
      return false;
    }

    const wasIn = wishlistCache.includes(productId);
    const willBeIn = !wasIn;

    // Optimistic UI update
    if (willBeIn) {
      wishlistCache.push(productId);
    } else {
      wishlistCache = wishlistCache.filter((id) => id !== productId);
    }
    notifyWishlistUpdated(productId, willBeIn);

    try {
      const res = await apiClient.post(`/wishlist/${encodeURIComponent(productId)}`);
      let ids = null;
      if (res && res.data) {
        if (res.data.data && Array.isArray(res.data.data.wishlistIds)) {
          ids = res.data.data.wishlistIds;
        } else if (Array.isArray(res.data.wishlistIds)) {
          ids = res.data.wishlistIds;
        } else if (Array.isArray(res.data.data)) {
          ids = res.data.data;
        }
      }
      if (Array.isArray(ids)) {
        wishlistCache = ids;
      }
      notifyWishlistUpdated(productId, willBeIn);

      if (showNotification) {
        const prod = productService.getProductById(productId);
        if (willBeIn) {
          showToast({
            title: 'Đã lưu yêu thích',
            message: prod
              ? `"${prod.name}" đã được lưu vào danh sách yêu thích.`
              : 'Đã thêm sản phẩm vào danh sách yêu thích.',
            type: 'success',
            duration: 2500,
          });
        } else {
          showToast({
            title: 'Đã bỏ yêu thích',
            message: prod
              ? `Đã gỡ "${prod.name}" khỏi danh sách yêu thích.`
              : 'Đã bỏ sản phẩm khỏi danh sách yêu thích.',
            type: 'info',
            duration: 2500,
          });
        }
      }
      return willBeIn;
    } catch (err) {
      console.error('[wishlistService] Lỗi khi toggle wishlist trên CSDL:', err);
      // Rollback nếu thất bại
      if (wasIn) {
        if (!wishlistCache.includes(productId)) wishlistCache.push(productId);
      } else {
        wishlistCache = wishlistCache.filter((id) => id !== productId);
      }
      notifyWishlistUpdated(productId, wasIn);
      return wasIn;
    }
  },

  /**
   * Xóa một sản phẩm khỏi danh sách
   */
  async removeFromWishlist(productId) {
    if (!productId) return;
    wishlistCache = wishlistCache.filter((id) => id !== productId);
    notifyWishlistUpdated(productId, false);

    try {
      await apiClient.delete(`/wishlist/${encodeURIComponent(productId)}`);
    } catch (err) {
      console.warn('[wishlistService] Lỗi khi xóa item wishlist trên CSDL:', err);
    }
  },

  /**
   * Xóa toàn bộ danh sách yêu thích
   */
  async clearWishlist() {
    wishlistCache = [];
    notifyWishlistUpdated(null, false);

    try {
      await apiClient.delete('/wishlist');
    } catch (err) {
      console.warn('[wishlistService] Lỗi khi clear wishlist trên CSDL:', err);
    }
  },

  /**
   * Tải lại dữ liệu wishlist từ server
   */
  async refresh() {
    await syncWishlistFromApi();
  },
};

// Lắng nghe sự kiện đăng nhập / đăng xuất để tự động cập nhật badge Wishlist
if (typeof window !== 'undefined') {
  window.wishlistService = wishlistService;
  window.addEventListener('h2t:auth-changed', () => {
    syncWishlistFromApi();
  });
}

export default wishlistService;

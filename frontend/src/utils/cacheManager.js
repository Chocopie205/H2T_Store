/**
 * H2T LifeWear - Cache & Data Synchronization Manager 2026
 * Tự động quét và dọn sạch dữ liệu giả lập cũ (mock data / local cache)
 * Đảm bảo mọi giao diện luôn hiển thị dữ liệu mới nhất từ CSDL SQLite Backend
 */

import { STORAGE_KEYS } from '../constants/storageKeys.js';
import { apiClient } from '../services/apiClient.js';
import { isUserAdmin } from './authHelpers.js';

export const CURRENT_CACHE_VERSION = 'h2t_sqlite_v6.4_2026';

// Danh sách các khóa lưu trữ cũ cần xóa bỏ triệt để
const LEGACY_CACHE_KEYS = [
  'h2t_users_db',
  'h2t_registered_users',
  'h2t_saved_users',
  'h2t_admin_customers_list',
  'h2t_customers',
  'h2t_customer_list',
  'h2t_admin_custom_products',
  'h2t_deleted_product_ids',
  'h2t_product_inventory',
  'h2t_support_tickets',
  'h2t_reviews',
  'h2t_orders',
  'h2t_applied_coupon',
  'h2t_recently_viewed_products',
  'h2t_recent_searches',
];

/**
 * Tự động xóa sạch các dữ liệu cache/mock cũ khi phát hiện phiên bản mới
 */
export async function autoPurgeLegacyCache(force = false) {
  if (typeof window === 'undefined' || !window.localStorage) return;

  try {
    const activeVersion = localStorage.getItem('h2t_cache_version');
    if (!force && activeVersion === CURRENT_CACHE_VERSION) {
      return;
    }

    console.info(
      `[H2T Cache Manager] Phát hiện phiên bản cache cũ (${activeVersion || 'chưa có'}). Đang dọn sạch để nạp CSDL SQLite mới...`
    );

    // 1. Xóa các key trong danh sách cũ
    LEGACY_CACHE_KEYS.forEach((key) => {
      try {
        localStorage.removeItem(key);
      } catch {}
    });

    // 2. Quét và xóa các key bắt đầu bằng h2t_membership_
    try {
      const keysToRemove = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && (k.startsWith('h2t_membership') || k.startsWith('h2t_customer_'))) {
          keysToRemove.push(k);
        }
      }
      keysToRemove.forEach((k) => localStorage.removeItem(k));
    } catch {}

    // Dọn dẹp token và session admin bị rò rỉ vào cửa hàng
    try {
      localStorage.removeItem('h2t_admin_token');
      localStorage.removeItem('h2t_admin_session');
      sessionStorage.removeItem('h2t_admin_session');
      const currentUserStr = localStorage.getItem('h2t_current_user');
      if (currentUserStr) {
        const u = JSON.parse(currentUserStr);
        if (u && isUserAdmin(u)) {
          localStorage.removeItem('h2t_current_user');
          localStorage.removeItem(STORAGE_KEYS.AUTH_USER);
          localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
          localStorage.removeItem('h2t_auth_token');
          window.dispatchEvent(new CustomEvent('h2t:auth-changed', { detail: { user: null } }));
        }
      }
    } catch {}

    // 3. Nếu khách hàng thực sự đang đăng nhập (có token và user), tự động lấy thông tin mới nhất từ SQLite
    // Tuyệt đối KHÔNG kiểm tra h2t_admin_token ở đây vì sẽ làm ô nhiễm tài khoản khách hàng
    const token =
      localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN) || localStorage.getItem('h2t_auth_token');
    const existingUser =
      localStorage.getItem('h2t_current_user') || localStorage.getItem(STORAGE_KEYS.AUTH_USER);
    if (token && existingUser) {
      try {
        const res = await apiClient.get(`/users/me?_t=${Date.now()}`, {
          headers: {
            Authorization: `Bearer ${token}`,
            'Cache-Control': 'no-cache, no-store, must-revalidate',
            Pragma: 'no-cache',
          },
        });
        const freshUser = res.data?.data || res.data;
        if (freshUser && freshUser.id) {
          localStorage.setItem('h2t_current_user', JSON.stringify(freshUser));
          localStorage.setItem(STORAGE_KEYS.AUTH_USER, JSON.stringify(freshUser));
          window.dispatchEvent(
            new CustomEvent('h2t:auth-changed', { detail: { user: freshUser } })
          );
          console.info(
            '[H2T Cache Manager] Đã đồng bộ tài khoản người dùng từ SQLite backend:',
            freshUser.email
          );
        }
      } catch (err) {
        // Nếu token hết hạn hoặc không hợp lệ, xóa session khách hàng để tránh lỗi
        if (err?.status === 401 || err?.response?.status === 401) {
          localStorage.removeItem('h2t_current_user');
          localStorage.removeItem(STORAGE_KEYS.AUTH_USER);
          localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
          localStorage.removeItem('h2t_auth_token');
          window.dispatchEvent(new CustomEvent('h2t:auth-changed', { detail: { user: null } }));
        }
      }
    }

    // 4. Cập nhật cờ phiên bản cache mới
    localStorage.setItem('h2t_cache_version', CURRENT_CACHE_VERSION);
    console.info(
      '[H2T Cache Manager] ✅ Dọn sạch cache thành công! Ứng dụng đã sẵn sàng với CSDL SQLite mới nhất.'
    );
  } catch (err) {
    console.warn('[H2T Cache Manager] Lỗi khi dọn dẹp cache:', err);
  }
}

/**
 * Xóa toàn bộ Cache & LocalStorage rồi tải lại trang
 * (Có thể gọi từ Console bằng: window.clearH2TCache())
 */
export async function clearAllH2TCache(reload = true) {
  if (typeof window === 'undefined') return;

  try {
    const confirmed = confirm(
      'Bạn có muốn dọn sạch bộ nhớ đệm cũ và tải lại dữ liệu mới nhất từ CSDL SQLite không?'
    );
    if (!confirmed) return;

    // Giữ lại session khách hàng nếu đang thực sự đăng nhập
    const token =
      localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN) || localStorage.getItem('h2t_auth_token');
    const currentUser =
      localStorage.getItem('h2t_current_user') || localStorage.getItem(STORAGE_KEYS.AUTH_USER);

    localStorage.clear();
    sessionStorage.clear();

    // Khôi phục lại session đăng nhập khách hàng (nếu có)
    if (token && currentUser) {
      localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, token);
      localStorage.setItem('h2t_auth_token', token);
      localStorage.setItem('h2t_current_user', currentUser);
      localStorage.setItem(STORAGE_KEYS.AUTH_USER, currentUser);
    }

    // Xóa CacheStorage của trình duyệt nếu có
    if ('caches' in window) {
      try {
        const cacheKeys = await caches.keys();
        await Promise.all(cacheKeys.map((k) => caches.delete(k)));
      } catch {}
    }

    // Đánh dấu lại phiên bản
    localStorage.setItem('h2t_cache_version', CURRENT_CACHE_VERSION);

    if (reload) {
      window.location.reload();
    }
  } catch (e) {
    console.error('Lỗi khi xóa toàn bộ cache:', e);
  }
}

// Gắn các tiện ích ra window để người dùng / dev có thể gọi bất kỳ lúc nào
if (typeof window !== 'undefined') {
  window.clearH2TCache = clearAllH2TCache;
  window.refreshH2TData = () => autoPurgeLegacyCache(true);
}

// Tự động chạy ngay khi module được nạp
autoPurgeLegacyCache();

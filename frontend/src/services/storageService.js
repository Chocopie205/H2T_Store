/**
 * H2T LifeWear - Storage Service
 * Thao tác an toàn với LocalStorage & SessionStorage kèm hỗ trợ TTL (thời gian sống) và try/catch
 */

export const storageService = {
  /**
   * Lưu dữ liệu vào LocalStorage
   * @param {string} key
   * @param {any} value
   * @param {number|null} ttlSeconds - Thời gian sống tính bằng giây (tùy chọn)
   * @returns {boolean}
   */
  set(key, value, ttlSeconds = null) {
    if (!key) return false;
    try {
      const item = {
        data: value,
        timestamp: Date.now(),
        expiresAt: ttlSeconds ? Date.now() + ttlSeconds * 1000 : null,
      };
      localStorage.setItem(key, JSON.stringify(item));
      return true;
    } catch (e) {
      console.warn(`[storageService] Lỗi khi ghi key "${key}":`, e);
      return false;
    }
  },

  /**
   * Lấy dữ liệu từ LocalStorage, tự động kiểm tra TTL
   * @param {string} key
   * @param {any} defaultValue
   * @returns {any}
   */
  get(key, defaultValue = null) {
    if (!key) return defaultValue;
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return defaultValue;

      try {
        const parsed = JSON.parse(raw);
        // Hỗ trợ cả dữ liệu dạng wrapper { data, expiresAt } lẫn raw JSON cũ
        if (parsed && typeof parsed === 'object' && 'data' in parsed) {
          if (parsed.expiresAt && Date.now() > parsed.expiresAt) {
            localStorage.removeItem(key);
            return defaultValue;
          }
          return parsed.data;
        }
        return parsed;
      } catch (jsonErr) {
        // Nếu giá trị là chuỗi thô (như JWT token), trả về chính giá trị đó thay vì lỗi
        return raw;
      }
    } catch (e) {
      console.warn(`[storageService] Lỗi khi đọc key "${key}":`, e);
      return defaultValue;
    }
  },

  /**
   * Xóa một key khỏi LocalStorage
   * @param {string} key
   * @returns {boolean}
   */
  remove(key) {
    if (!key) return false;
    try {
      localStorage.removeItem(key);
      return true;
    } catch (e) {
      console.warn(`[storageService] Lỗi khi xóa key "${key}":`, e);
      return false;
    }
  },

  /**
   * Xóa toàn bộ dữ liệu có tiền tố 'h2t_'
   */
  clearAppStorage() {
    try {
      const keysToRemove = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith('h2t_')) {
          keysToRemove.push(k);
        }
      }
      keysToRemove.forEach((k) => localStorage.removeItem(k));
      return true;
    } catch (e) {
      console.warn('[storageService] Lỗi khi clear app storage:', e);
      return false;
    }
  },

  /**
   * Thao tác tương tự với SessionStorage
   */
  session: {
    set(key, value) {
      try {
        sessionStorage.setItem(key, JSON.stringify(value));
        return true;
      } catch (e) {
        return false;
      }
    },
    get(key, defaultValue = null) {
      try {
        const raw = sessionStorage.getItem(key);
        if (!raw) return defaultValue;
        try {
          return JSON.parse(raw);
        } catch {
          return raw;
        }
      } catch (e) {
        return defaultValue;
      }
    },
    remove(key) {
      try {
        sessionStorage.removeItem(key);
        return true;
      } catch (e) {
        return false;
      }
    },
  },
};

export default storageService;

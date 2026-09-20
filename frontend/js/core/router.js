/**
 * H2T LifeWear - Router Utilities
 * Xử lý điều hướng trang, trích xuất và cập nhật URL query parameters mượt mà
 */

import { resolveRoute, ROUTES } from '../constants/routes.js';

export const router = {
  /**
   * Lấy toàn bộ query parameters từ URL hiện tại
   * @returns {object} { id: 'prod-01', gender: 'MEN' }
   */
  getQueryParams() {
    if (typeof window === 'undefined') return {};
    const params = new URLSearchParams(window.location.search);
    const result = {};
    for (const [k, v] of params.entries()) {
      result[k] = v;
    }
    return result;
  },

  /**
   * Lấy giá trị của một query param cụ thể
   * @param {string} paramName
   * @param {string|null} defaultValue
   * @returns {string|null}
   */
  getQueryParam(paramName, defaultValue = null) {
    if (typeof window === 'undefined') return defaultValue;
    const params = new URLSearchParams(window.location.search);
    return params.get(paramName) || defaultValue;
  },

  /**
   * Cập nhật query params trên thanh địa chỉ mà không reload trang (History API)
   * @param {object} newParams
   */
  updateQueryParams(newParams = {}) {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    Object.entries(newParams).forEach(([k, v]) => {
      if (v === null || v === undefined || v === '') {
        url.searchParams.delete(k);
      } else {
        url.searchParams.set(k, v);
      }
    });
    window.history.replaceState({}, '', url.toString());
  },

  /**
   * Điều hướng sang một route mới
   * @param {string} routeName
   * @param {object} params
   */
  navigate(routeName, params = {}) {
    if (typeof window === 'undefined') return;
    const targetUrl = resolveRoute(routeName, params);
    window.location.href = targetUrl;
  }
};

export default router;

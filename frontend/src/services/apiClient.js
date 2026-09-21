/**
 * H2T LifeWear - API Client Wrapper
 * HTTP Fetch Client tự động đính kèm Authorization Header, timeout và chuẩn hóa phản hồi
 *
 * [KIẾN TRÚC GIAO TIẾP HAI SERVER]:
 * - Backend Spring Boot chạy tại: http://localhost:8080
 * - Frontend tĩnh chạy tại: http://localhost:5500 (Live Server)
 * - Mọi request gọi qua client này sẽ gửi tới API_BASE_URL = 'http://localhost:8080/api'
 *   và được Backend chấp thuận qua chính sách CORS trong CorsConfig.java.
 */

import { BASE_URL } from '../constants/apiEndpoints.js';
import { STORAGE_KEYS } from '../constants/storageKeys.js';
import { storageService } from './storageService.js';

function getApiBaseUrl() {
  if (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_API_BASE_URL) {
    return import.meta.env.VITE_API_BASE_URL;
  }
  if (typeof window !== 'undefined' && window.location) {
    const host = window.location.hostname || 'localhost';
    return `http://${host}:8080/api`;
  }
  return 'http://localhost:8080/api';
}

const DEFAULT_TIMEOUT_MS = 10000;

class ApiClient {
  constructor() {
    this._baseUrl = null;
  }

  get baseUrl() {
    return this._baseUrl || getApiBaseUrl();
  }

  set baseUrl(url) {
    this._baseUrl = url;
  }

  /**
   * Lấy Bearer Token từ storage
   */
  getToken() {
    let token = storageService.get(STORAGE_KEYS.AUTH_TOKEN, null);
    if (token && typeof token === 'string' && token.trim()) {
      return token.trim();
    }
    try {
      const isInsideAdmin =
        typeof window !== 'undefined' &&
        window.location &&
        typeof window.location.pathname === 'string' &&
        window.location.pathname.includes('admin');
      token =
        localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN) ||
        localStorage.getItem('h2t_auth_token') ||
        (isInsideAdmin ? localStorage.getItem('h2t_admin_token') : null) ||
        sessionStorage.getItem(STORAGE_KEYS.AUTH_TOKEN) ||
        sessionStorage.getItem('h2t_auth_token') ||
        null;
      if (token && typeof token === 'string' && token.trim()) {
        return token.trim();
      }

      // Fallback an toàn: đọc token lưu kèm trong session user nếu có
      const userStr =
        localStorage.getItem(STORAGE_KEYS.AUTH_USER) || localStorage.getItem('h2t_current_user');
      if (userStr) {
        try {
          const u = JSON.parse(userStr);
          if (u && typeof u.token === 'string' && u.token.trim()) return u.token.trim();
          if (u && typeof u.accessToken === 'string' && u.accessToken.trim())
            return u.accessToken.trim();
        } catch (parseErr) {}
      }
    } catch (e) {}
    return null;
  }

  /**
   * Tạo headers mặc định kèm token nếu có (loại trừ các endpoint public auth như register, login)
   */
  getHeaders(customHeaders = {}, endpoint = '') {
    const headers = {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...customHeaders,
    };

    // Tuyệt đối không đính kèm Bearer token cho các endpoint đăng ký / đăng nhập công khai
    const isPublicAuth =
      endpoint.includes('/auth/register') ||
      endpoint.includes('/auth/login') ||
      endpoint.includes('/auth/google');
    if (!isPublicAuth && !headers['Authorization']) {
      const token = this.getToken();
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
    }

    return headers;
  }

  /**
   * Request chung với timeout
   */
  async request(endpoint, options = {}) {
    const url = endpoint.startsWith('http')
      ? endpoint
      : `${this.baseUrl}${endpoint.startsWith('/') ? '' : '/'}${endpoint}`;
    const timeout = options.timeout || DEFAULT_TIMEOUT_MS;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    const config = {
      ...options,
      headers: this.getHeaders(options.headers, endpoint),
      signal: controller.signal,
    };

    try {
      const response = await fetch(url, config);
      clearTimeout(timeoutId);

      // Thử parse JSON
      let data = null;
      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        data = await response.json();
      } else {
        data = await response.text();
      }

      if (!response.ok) {
        const errorMessage =
          (data && data.message) || `Lỗi HTTP ${response.status}: ${response.statusText}`;
        const error = new Error(errorMessage);
        error.status = response.status;
        error.data = data;
        throw error;
      }

      return {
        success: true,
        status: response.status,
        data,
      };
    } catch (err) {
      clearTimeout(timeoutId);
      if (err.name === 'AbortError') {
        throw new Error(
          `Yêu cầu mạng quá thời gian (${timeout}ms). Vui lòng kiểm tra lại kết nối.`
        );
      }
      throw err;
    }
  }

  get(endpoint, options = {}) {
    return this.request(endpoint, { ...options, method: 'GET' });
  }

  post(endpoint, body, options = {}) {
    return this.request(endpoint, {
      ...options,
      method: 'POST',
      body: typeof body === 'string' ? body : JSON.stringify(body),
    });
  }

  put(endpoint, body, options = {}) {
    return this.request(endpoint, {
      ...options,
      method: 'PUT',
      body: typeof body === 'string' ? body : JSON.stringify(body),
    });
  }

  patch(endpoint, body, options = {}) {
    return this.request(endpoint, {
      ...options,
      method: 'PATCH',
      body: typeof body === 'string' ? body : JSON.stringify(body),
    });
  }

  delete(endpoint, options = {}) {
    return this.request(endpoint, { ...options, method: 'DELETE' });
  }

  /**
   * Upload file multipart/form-data (U-01)
   * Không set Content-Type để trình duyệt tự động sinh multipart boundary hợp lệ
   */
  async uploadFile(endpoint, formData, options = {}) {
    const url = endpoint.startsWith('http')
      ? endpoint
      : `${this.baseUrl}${endpoint.startsWith('/') ? '' : '/'}${endpoint}`;
    const timeout = options.timeout || 30000;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    const headers = {
      Accept: 'application/json',
      ...options.headers,
    };

    if (!headers['Authorization']) {
      const token = this.getToken();
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
    }

    try {
      const response = await fetch(url, {
        ...options,
        method: 'POST',
        headers,
        body: formData,
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      let data = null;
      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        data = await response.json();
      } else {
        data = await response.text();
      }

      if (!response.ok) {
        const errorMessage =
          (data && data.message) || `Lỗi HTTP ${response.status}: ${response.statusText}`;
        const error = new Error(errorMessage);
        error.status = response.status;
        error.data = data;
        throw error;
      }

      return {
        success: true,
        status: response.status,
        data,
      };
    } catch (err) {
      clearTimeout(timeoutId);
      if (err.name === 'AbortError') {
        throw new Error(`Upload file quá thời gian (${timeout}ms). Vui lòng kiểm tra lại kết nối.`);
      }
      throw err;
    }
  }
}

export const apiClient = new ApiClient();
export default apiClient;

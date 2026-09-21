/**
 * H2T LifeWear - Google Authentication Service
 * Chức năng đăng nhập Google (BE-GAP: Spring Boot chưa tích hợp OAuth2 Google)
 */

import { showToast } from '../utils/toast.js';

export const googleAuthService = {
  CLIENT_ID: '',

  /**
   * Khởi tạo Google Client (nếu có thư viện và cấu hình hợp lệ)
   */
  initGoogleClient(onSuccessCallback) {
    if (
      typeof window !== 'undefined' &&
      window.google &&
      window.google.accounts &&
      this.CLIENT_ID
    ) {
      try {
        window.google.accounts.id.initialize({
          client_id: this.CLIENT_ID,
          callback: (response) => {
            this.handleCredentialResponse(response, onSuccessCallback);
          },
          auto_select: false,
        });
      } catch (err) {
        console.warn('[googleAuthService] Không thể khởi tạo Google GIS:', err);
      }
    }
  },

  /**
   * Xử lý token credential trả về từ Google GIS
   */
  handleCredentialResponse(response, callback) {
    showToast({
      title: 'Thông báo',
      message: 'Đăng nhập bằng Google hiện chưa khả dụng. Vui lòng sử dụng Email và Mật khẩu.',
      type: 'warning',
    });
  },

  /**
   * Đăng nhập bằng Google
   */
  signInWithGoogle(callback) {
    showToast({
      title: 'Thông báo',
      message: 'Đăng nhập bằng Google hiện chưa khả dụng. Vui lòng sử dụng Email và Mật khẩu.',
      type: 'warning',
    });
  },
};

export default googleAuthService;

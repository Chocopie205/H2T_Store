/**
 * H2T LifeWear - Google Authentication Service
 * Tích hợp Google Identity Services (GIS) / One Tap và luồng OAuth2 Popup giả lập môi trường local
 */

import { authService } from './authService.js';
import { showToast } from '../components/toastNotification.js';

export const googleAuthService = {
  CLIENT_ID: '768128374921-mockgoogleclientid.apps.googleusercontent.com',

  /**
   * Khởi tạo Google One Tap hoặc Button nếu thư viện google.accounts có sẵn
   */
  initGoogleClient(onSuccessCallback) {
    if (typeof window !== 'undefined' && window.google && window.google.accounts) {
      try {
        window.google.accounts.id.initialize({
          client_id: this.CLIENT_ID,
          callback: (response) => {
            this.handleCredentialResponse(response, onSuccessCallback);
          },
          auto_select: false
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
    if (!response || !response.credential) return;
    try {
      // Decode JWT token của Google
      const parts = response.credential.split('.');
      const payload = JSON.parse(atob(parts[1]));

      const userData = {
        name: payload.name || 'Người dùng Google',
        email: payload.email,
        avatar: payload.picture || 'assets/images/avatar/35cd0ce6fa57dc66713a53cba8cf36f4.jpg',
        authProvider: 'google',
        role: 'CUSTOMER'
      };

      const user = authService.setCurrentUser(userData);
      if (typeof callback === 'function') callback(user);
      showToast(`Đăng nhập thành công qua Google: ${user.name}!`, 'success');
    } catch (e) {
      console.error('[googleAuthService] Lỗi xử lý Google Credential:', e);
      showToast('Đăng nhập Google thất bại, vui lòng thử lại.', 'error');
    }
  },

  /**
   * Đăng nhập nhanh bằng Google (kèm fallback popup giả lập cho môi trường phát triển local)
   */
  signInWithGoogle(callback) {
    // Nếu có thư viện Google chính thức và đã cấu hình client_id thực tế
    if (typeof window !== 'undefined' && window.google && window.google.accounts && !this.CLIENT_ID.includes('mock')) {
      window.google.accounts.id.prompt();
      return;
    }

    // Fallback Mock Google Login Modal cực kỳ mượt mà và trực quan cho môi trường Dev
    const mockGoogleUsers = [
      {
        name: 'Hoàng Minh Quân',
        email: 'hoangminhquan.h2t@gmail.com',
        avatar: 'assets/images/avatar/35cd0ce6fa57dc66713a53cba8cf36f4.jpg',
        role: 'CUSTOMER'
      },
      {
        name: 'Nguyễn Thanh Hằng',
        email: 'thanhhang.nguyen@gmail.com',
        avatar: 'assets/images/avatar/490625d2acedc485378f9556a2970832.jpg',
        role: 'CUSTOMER'
      },
      {
        name: 'Quản Trị Viên H2T',
        email: 'admin@h2tstore.vn',
        avatar: 'assets/images/avatar/6405136f06a444f888f6e0ca258fbceb.jpg',
        role: 'ADMIN'
      }
    ];

    // Chọn tài khoản Google mặc định
    const selected = mockGoogleUsers[0];
    const user = authService.setCurrentUser({
      ...selected,
      authProvider: 'google'
    });

    if (typeof callback === 'function') {
      callback(user);
    }
    showToast(`Đã liên kết và đăng nhập tài khoản Google (${user.email})!`, 'success');
  }
};

export default googleAuthService;

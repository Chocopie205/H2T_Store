/**
 * H2T LifeWear - Admin Profile & Audit Logs Service
 * Quản lý thông tin hồ sơ và nhật ký kiểm toán cho Quản trị viên
 */

import { authService } from './authService.js';
import { isUserAdmin } from '../utils/authHelpers.js';

const ADMIN_AUDIT_LOGS_KEY = 'h2t_admin_audit_logs';

export const adminAuthService = {
  /**
   * Lấy thông tin quản trị viên hiện tại từ phiên làm việc thực tế
   */
  getCurrentAdmin() {
    const user = authService.getCurrentUser();
    if (user && isUserAdmin(user)) {
      return user;
    }
    return null;
  },

  /**
   * Lấy cấu hình / thông tin hồ sơ quản trị viên
   */
  getConfig() {
    const admin = this.getCurrentAdmin();
    if (admin) return admin;
    return {
      name: 'Quản Trị Viên Trưởng H2T',
      email: '',
      role: 'ADMIN',
    };
  },

  /**
   * Cập nhật thông tin hồ sơ quản trị viên
   */
  updateProfile({ name, email, phone, avatar }) {
    const current = this.getCurrentAdmin() || {};
    const updated = {
      ...current,
      name: name || current.name,
      email: email || current.email,
      phone: phone !== undefined ? phone : current.phone,
      avatar: avatar || current.avatar,
    };
    authService.setCurrentUser(updated);
    this.logAudit('PROFILE_UPDATE', `Cập nhật hồ sơ quản trị viên: ${updated.name}`);
    return updated;
  },

  /**
   * Đổi mật khẩu quản trị viên (BE-GAP: Spring Boot chưa có API đổi mật khẩu)
   */
  changePassword(currentPassword, newPassword) {
    this.logAudit('PASSWORD_CHANGE_ATTEMPT', 'Thử đổi mật khẩu quản trị viên');
    return {
      success: false,
      message: 'Chức năng đổi mật khẩu trực tuyến hiện chưa khả dụng.',
    };
  },

  /**
   * Đăng xuất quản trị viên và xóa phiên làm việc
   */
  logout(redirectUrl = null) {
    this.logAudit('LOGOUT', 'Quản trị viên đăng xuất khỏi phiên làm việc');
    authService.logout(false);
    localStorage.removeItem('h2t_admin_token');
    localStorage.removeItem('h2t_admin_active_session');
    sessionStorage.removeItem('h2t_admin_active_session');

    if (redirectUrl) {
      window.location.href = redirectUrl;
    } else if (typeof window !== 'undefined') {
      window.location.href = '/login?redirect=admin.html';
    }
  },

  /**
   * Ghi nhận sự kiện kiểm toán bảo mật
   */
  logAudit(action, details) {
    try {
      const logs = JSON.parse(localStorage.getItem(ADMIN_AUDIT_LOGS_KEY) || '[]');
      const newLog = {
        id: 'log_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
        action,
        details,
        timestamp: new Date().toISOString(),
        userAgent:
          typeof navigator !== 'undefined' ? navigator.userAgent.substring(0, 80) : 'Browser',
      };
      logs.unshift(newLog);
      if (logs.length > 50) logs.pop();
      localStorage.setItem(ADMIN_AUDIT_LOGS_KEY, JSON.stringify(logs));
    } catch (e) {}
  },

  /**
   * Lấy danh sách nhật ký kiểm toán bảo mật
   */
  getAuditLogs() {
    try {
      return JSON.parse(localStorage.getItem(ADMIN_AUDIT_LOGS_KEY) || '[]');
    } catch (e) {
      return [];
    }
  },
};

export default adminAuthService;

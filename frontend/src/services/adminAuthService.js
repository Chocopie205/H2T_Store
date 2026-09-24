/**
 * H2T LifeWear - Admin Profile & Audit Logs Service
 * Quản lý thông tin hồ sơ và nhật ký kiểm toán cho Quản trị viên
 */

import { authService } from './authService.js';
import { isUserAdmin, getAdminAuthHeaders } from '../utils/authHelpers.js';
import { apiClient } from './apiClient.js';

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
   * Đổi mật khẩu quản trị viên (kết nối trực tiếp API Backend SQLite)
   */
  async changePassword(currentPassword, newPassword) {
    this.logAudit('PASSWORD_CHANGE_ATTEMPT', 'Thử đổi mật khẩu quản trị viên');
    try {
      const authHeaders = getAdminAuthHeaders();
      const res = await apiClient.put(
        '/admin/change-password',
        {
          currentPassword,
          newPassword,
        },
        authHeaders ? { headers: authHeaders } : undefined
      );

      if (res && (res.success || res.data)) {
        this.logAudit('PASSWORD_CHANGE_SUCCESS', 'Đổi mật khẩu quản trị viên thành công');
        return {
          success: true,
          message: 'Đổi mật khẩu thành công!',
        };
      }
      return {
        success: false,
        message: res?.message || 'Không thể đổi mật khẩu, vui lòng thử lại.',
      };
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Mật khẩu hiện tại không chính xác';
      return {
        success: false,
        message: msg,
      };
    }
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
      window.location.href = '/login';
    }
  },

  /**
   * Ghi nhận sự kiện kiểm toán bảo mật (Lưu SQLite backend + cache localStorage)
   */
  logAudit(action, details) {
    const userAgent =
      typeof navigator !== 'undefined' ? navigator.userAgent.substring(0, 80) : 'Browser';

    try {
      const logs = JSON.parse(localStorage.getItem(ADMIN_AUDIT_LOGS_KEY) || '[]');
      const newLog = {
        id: 'log_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
        action,
        details,
        timestamp: new Date().toISOString(),
        userAgent,
      };
      logs.unshift(newLog);
      if (logs.length > 50) logs.pop();
      localStorage.setItem(ADMIN_AUDIT_LOGS_KEY, JSON.stringify(logs));
    } catch (e) {}

    try {
      const authHeaders = getAdminAuthHeaders();
      if (authHeaders) {
        apiClient
          .post(
            '/admin/audit-logs',
            {
              action,
              details,
              userAgent,
            },
            { headers: authHeaders }
          )
          .catch(() => {});
      }
    } catch (e) {}
  },

  /**
   * Lấy danh sách nhật ký kiểm toán bảo mật từ CSDL SQLite
   */
  getAuditLogs() {
    try {
      const authHeaders = getAdminAuthHeaders();
      if (authHeaders && typeof window !== 'undefined' && !this._syncingLogs) {
        this._syncingLogs = true;
        apiClient
          .get('/admin/audit-logs', { headers: authHeaders })
          .then((res) => {
            const list = res.data?.data || res.data;
            if (Array.isArray(list) && list.length > 0) {
              const formatted = list.map((l) => ({
                id: l.id || 'log_' + l.createdAt,
                action: l.action,
                details: l.details,
                timestamp: l.createdAt,
                userAgent: l.userAgent || 'Browser',
              }));
              localStorage.setItem(ADMIN_AUDIT_LOGS_KEY, JSON.stringify(formatted));
            }
          })
          .catch(() => {})
          .finally(() => {
            this._syncingLogs = false;
          });
      }
    } catch (e) {}

    try {
      return JSON.parse(localStorage.getItem(ADMIN_AUDIT_LOGS_KEY) || '[]');
    } catch (e) {
      return [];
    }
  },

  async fetchAuditLogs() {
    try {
      const authHeaders = getAdminAuthHeaders();
      const res = await apiClient.get('/admin/audit-logs', authHeaders ? { headers: authHeaders } : undefined);
      const list = res.data?.data || res.data;
      if (Array.isArray(list)) {
        const formatted = list.map((l) => ({
          id: l.id || 'log_' + l.createdAt,
          action: l.action,
          details: l.details,
          timestamp: l.createdAt,
          userAgent: l.userAgent || 'Browser',
        }));
        localStorage.setItem(ADMIN_AUDIT_LOGS_KEY, JSON.stringify(formatted));
        return formatted;
      }
    } catch (e) {
      console.warn('Lỗi khi tải audit logs từ SQLite:', e);
    }
    return this.getAuditLogs();
  },
};

export default adminAuthService;

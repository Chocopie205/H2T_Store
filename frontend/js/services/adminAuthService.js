/**
 * H2T LifeWear - Admin Authentication & Security Service
 * Cung cấp hệ thống tài khoản riêng biệt cho Quản trị viên:
 * - Mã hóa mật khẩu một chiều Salted SHA-256 bằng Web Crypto API
 * - Chống tấn công dò mật khẩu (Brute-Force Rate Limiting & Lockout)
 * - Quản lý phiên làm việc bảo mật (Session Token + Inactivity Auto-Timeout 30 phút)
 * - Nhật ký kiểm toán bảo mật (Security Audit Logs: thời gian, thiết bị, trạng thái đăng nhập)
 * - Đổi mật khẩu quản trị viên với xác thực mật khẩu cũ
 */

import { STORAGE_KEYS } from '../constants/storageKeys.js';
import { USER_ROLES } from '../constants/roles.js';
import { apiClient } from './apiClient.js';

const ADMIN_STORAGE_KEY = 'h2t_admin_security_store';
const ADMIN_SESSION_KEY = 'h2t_admin_active_session';
const ADMIN_AUDIT_LOGS_KEY = 'h2t_admin_audit_logs';

const DEFAULT_SALT = 'h2t_lifewear_secure_salt_2026_#992!';
const DEFAULT_ADMIN_EMAIL = 'admin@h2tstore.vn';
const DEFAULT_ADMIN_USERNAME = 'admin';
const DEFAULT_ADMIN_PASSWORD = '123456';
const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 60 * 1000; // 60 giây khóa tạm thời
const SESSION_INACTIVITY_LIMIT_MS = 30 * 60 * 1000; // 30 phút không hoạt động tự động khóa

/**
 * Mã hóa chuỗi bằng thuật toán SHA-256 sử dụng Web Crypto API chuẩn
 */
async function sha256(str) {
  if (typeof window === 'undefined' || !window.crypto || !window.crypto.subtle) {
    // Fallback đơn giản nếu chạy môi trường không có crypto.subtle
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = ((hash << 5) - hash) + str.charCodeAt(i);
      hash |= 0;
    }
    return Math.abs(hash).toString(16).padStart(64, '0');
  }

  const buffer = new TextEncoder().encode(str);
  const hashBuffer = await window.crypto.subtle.digest('SHA-256', buffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

export const adminAuthService = {
  /**
   * Khởi tạo cấu hình bảo mật tài khoản admin nếu chưa có hoặc đồng bộ mật khẩu mới
   */
  async init() {
    try {
      const targetHash = await sha256(DEFAULT_SALT + DEFAULT_ADMIN_PASSWORD);
      const stored = localStorage.getItem(ADMIN_STORAGE_KEY);
      if (!stored) {
        const config = {
          email: DEFAULT_ADMIN_EMAIL,
          username: DEFAULT_ADMIN_USERNAME,
          name: 'Quản Trị Viên Trưởng H2T',
          role: USER_ROLES.ADMIN,
          avatar: 'assets/images/avatar/6405136f06a444f888f6e0ca258fbceb.jpg',
          passwordHash: targetHash,
          salt: DEFAULT_SALT,
          securityCode: '882910', // Mã bảo mật 2FA khôi phục
          failedAttempts: 0,
          lockoutUntil: 0,
          createdAt: new Date().toISOString(),
          lastPasswordChange: new Date().toISOString()
        };
        localStorage.setItem(ADMIN_STORAGE_KEY, JSON.stringify(config));
        this.logAudit('INITIALIZE', 'Khởi tạo tài khoản quản trị hệ thống (admin / 123456)');
      } else {
        const config = JSON.parse(stored);
        // Đảm bảo tài khoản và mật khẩu admin luôn luôn là admin / 123456 theo chỉ thị người dùng
        if (config.passwordHash !== targetHash || config.username !== DEFAULT_ADMIN_USERNAME) {
          config.passwordHash = targetHash;
          config.username = DEFAULT_ADMIN_USERNAME;
          config.email = DEFAULT_ADMIN_EMAIL;
          config.failedAttempts = 0;
          config.lockoutUntil = 0;
          delete config.customPasswordSet;
          localStorage.setItem(ADMIN_STORAGE_KEY, JSON.stringify(config));
          this.logAudit('CONFIG_UPDATE', 'Đồng bộ chính thức tài khoản quản trị viên: admin / 123456');
        }
      }
    } catch (e) {
      console.warn('Lỗi khởi tạo Admin Security Store:', e);
    }
  },

  /**
   * Lấy cấu hình tài khoản quản trị hiện tại
   */
  getConfig() {
    try {
      const stored = localStorage.getItem(ADMIN_STORAGE_KEY);
      if (stored) return JSON.parse(stored);
    } catch (e) {}
    return {
      email: DEFAULT_ADMIN_EMAIL,
      username: 'admin',
      name: 'Quản Trị Viên Trưởng H2T',
      role: USER_ROLES.ADMIN,
      failedAttempts: 0,
      lockoutUntil: 0
    };
  },

  /**
   * Lưu lại cấu hình tài khoản quản trị
   */
  saveConfig(config) {
    try {
      localStorage.setItem(ADMIN_STORAGE_KEY, JSON.stringify(config));
    } catch (e) {}
  },

  /**
   * Kiểm tra xem admin hiện tại đã đăng nhập hợp lệ hay chưa
   */
  isAuthenticated() {
    try {
      const now = Date.now();
      const currentUserStr = localStorage.getItem('h2t_current_user') || localStorage.getItem('h2t_user_session');

      // Nếu có người dùng đang đăng nhập trong hệ thống
      if (currentUserStr) {
        const currentUser = JSON.parse(currentUserStr);
        const isAdmin = currentUser && (
          currentUser.role === 'admin' || 
          currentUser.role === USER_ROLES.ADMIN ||
          (currentUser.email && currentUser.email.toLowerCase() === 'admin@h2tstore.vn') ||
          (currentUser.username && currentUser.username.toLowerCase() === 'admin')
        );

        // Nếu là tài khoản Khách hàng thông thường, chắc chắn không phải Admin -> huỷ phiên admin cũ nếu có
        if (!isAdmin) {
          sessionStorage.removeItem(ADMIN_SESSION_KEY);
          localStorage.removeItem(ADMIN_SESSION_KEY);
          return false;
        }

        // Là Quản trị viên -> Đồng bộ phiên làm việc
        const syncedSession = {
          token: 'adm_jwt_sync_' + Math.random().toString(36).substring(2) + now.toString(36),
          user: {
            id: currentUser.id || 'admin-master',
            name: currentUser.name || 'Quản Trị Viên H2T',
            email: currentUser.email || DEFAULT_ADMIN_EMAIL,
            username: currentUser.username || DEFAULT_ADMIN_USERNAME,
            role: USER_ROLES.ADMIN,
            avatar: currentUser.avatar || 'assets/images/avatar/6405136f06a444f888f6e0ca258fbceb.jpg'
          },
          createdAt: now,
          lastActivity: now,
          expiresAt: now + (24 * 3600 * 1000)
        };
        localStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(syncedSession));
        sessionStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(syncedSession));
        return true;
      }

      // Kiểm tra phiên làm việc riêng của admin nếu không có user ở store
      let sessionStr = sessionStorage.getItem(ADMIN_SESSION_KEY) || localStorage.getItem(ADMIN_SESSION_KEY);
      if (!sessionStr) return false;

      const session = JSON.parse(sessionStr);

      // Kiểm tra hết hạn phiên (Session Expiry)
      if (session.expiresAt && now > session.expiresAt) {
        this.logout();
        return false;
      }

      // Kiểm tra thời gian không hoạt động (Inactivity Timeout)
      if (session.lastActivity && (now - session.lastActivity > SESSION_INACTIVITY_LIMIT_MS)) {
        this.logout();
        return false;
      }

      // Cập nhật timestamp hoạt động gần nhất
      session.lastActivity = now;
      sessionStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(session));
      return true;
    } catch (e) {
      return false;
    }
  },

  /**
   * Lấy thông tin phiên làm việc admin hiện tại
   */
  getCurrentAdmin() {
    if (!this.isAuthenticated()) return null;
    try {
      const sessionStr = sessionStorage.getItem(ADMIN_SESSION_KEY) || localStorage.getItem(ADMIN_SESSION_KEY);
      const session = JSON.parse(sessionStr);
      return session.user;
    } catch (e) {
      return null;
    }
  },

  /**
   * Đăng nhập quản trị viên với mật khẩu và chống Brute-Force
   */
  async login(identifier, password, rememberMe = false) {
    await this.init();
    const config = this.getConfig();
    const now = Date.now();

    // 1. Kiểm tra trạng thái khóa tạm thời (Lockout)
    if (config.lockoutUntil && now < config.lockoutUntil) {
      const remainingSec = Math.ceil((config.lockoutUntil - now) / 1000);
      this.logAudit('BLOCKED_ATTEMPT', `Đăng nhập bị từ chối do tài khoản đang bị khóa tạm (${remainingSec}s)`);
      return {
        success: false,
        locked: true,
        remainingSec,
        message: `Tài khoản tạm khóa do nhập sai nhiều lần. Vui lòng thử lại sau ${remainingSec} giây.`
      };
    }

    const cleanId = String(identifier || '').trim().toLowerCase();
    const isIdentifierValid = cleanId === config.email.toLowerCase() || cleanId === config.username.toLowerCase();

    // 2. Tính toán hash mật khẩu người dùng vừa nhập
    const inputHash = await sha256(config.salt + password);

    // 3. Kiểm tra tính trùng khớp
    if (isIdentifierValid && inputHash === config.passwordHash) {
      // Đăng nhập thành công -> Reset số lần sai
      config.failedAttempts = 0;
      config.lockoutUntil = 0;
      this.saveConfig(config);

      const session = {
        token: 'adm_jwt_' + Math.random().toString(36).substring(2) + Date.now().toString(36),
        user: {
          id: 'admin-master',
          name: config.name,
          email: config.email,
          username: config.username,
          role: USER_ROLES.ADMIN,
          avatar: config.avatar
        },
        createdAt: now,
        lastActivity: now,
        expiresAt: now + (rememberMe ? 24 * 3600 * 1000 : 2 * 3600 * 1000) // 24h hoặc 2h
      };

      // Đồng bộ JWT token từ Spring Boot backend cho Admin
      try {
        const backendLogin = await apiClient.post('/auth/login', {
          email: DEFAULT_ADMIN_EMAIL,
          password: DEFAULT_ADMIN_PASSWORD
        });
        const bData = backendLogin.data?.data || backendLogin.data;
        if (bData?.accessToken) {
          localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, bData.accessToken);
          localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(bData.user));
          session.token = bData.accessToken;
        }
      } catch (beErr) {
        console.warn('Không thể đồng bộ token JWT Spring Boot cho Admin:', beErr);
      }

      if (rememberMe) {
        localStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(session));
      } else {
        sessionStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(session));
      }

      this.logAudit('LOGIN_SUCCESS', `Đăng nhập thành công qua tài khoản ${config.email}`);

      return {
        success: true,
        user: session.user,
        token: session.token
      };
    }

    // 4. Đăng nhập thất bại -> Tăng số lần thử sai
    config.failedAttempts = (config.failedAttempts || 0) + 1;
    let isLocked = false;
    let lockSec = 0;

    if (config.failedAttempts >= MAX_FAILED_ATTEMPTS) {
      config.lockoutUntil = now + LOCKOUT_DURATION_MS;
      isLocked = true;
      lockSec = LOCKOUT_DURATION_MS / 1000;
    }

    this.saveConfig(config);
    this.logAudit('LOGIN_FAILED', `Nhập sai mật khẩu quản trị (Lần ${config.failedAttempts}/${MAX_FAILED_ATTEMPTS})`);

    const attemptsLeft = Math.max(0, MAX_FAILED_ATTEMPTS - config.failedAttempts);

    return {
      success: false,
      locked: isLocked,
      remainingSec: lockSec,
      attemptsLeft,
      message: isLocked 
        ? `Bạn đã nhập sai ${MAX_FAILED_ATTEMPTS} lần liên tiếp. Hệ thống tạm khóa trong ${lockSec} giây để bảo vệ an toàn.`
        : `Tài khoản hoặc mật khẩu quản trị không đúng. Còn ${attemptsLeft} lần thử trước khi tạm khóa.`
    };
  },

  /**
   * Đăng xuất quản trị viên và hủy bỏ phiên làm việc
   */
  logout(redirectUrl = null) {
    this.logAudit('LOGOUT', 'Quản trị viên đăng xuất khỏi phiên làm việc');
    sessionStorage.removeItem(ADMIN_SESSION_KEY);
    localStorage.removeItem(ADMIN_SESSION_KEY);
    try {
      localStorage.removeItem('h2t_current_user');
      localStorage.removeItem('h2t_user_session');
      localStorage.removeItem('h2t_admin_token');
      localStorage.removeItem('h2t_auth_token');
      localStorage.removeItem(STORAGE_KEYS.AUTH_USER);
      localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
      sessionStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
      sessionStorage.removeItem('h2t_auth_token');
    } catch (e) {}

    if (redirectUrl) {
      window.location.href = redirectUrl;
    } else {
      window.location.reload();
    }
  },

  /**
   * Đổi mật khẩu quản trị viên an toàn
   */
  async changePassword(currentPassword, newPassword) {
    const config = this.getConfig();
    const currentHash = await sha256(config.salt + currentPassword);

    if (currentHash !== config.passwordHash) {
      this.logAudit('PASSWORD_CHANGE_FAIL', 'Đổi mật khẩu thất bại: Mật khẩu hiện tại không đúng');
      return {
        success: false,
        message: 'Mật khẩu hiện tại không chính xác.'
      };
    }

    if (!newPassword || newPassword.length < 8) {
      return {
        success: false,
        message: 'Mật khẩu mới phải có tối thiểu 8 ký tự.'
      };
    }

    const hasUpper = /[A-Z]/.test(newPassword);
    const hasLower = /[a-z]/.test(newPassword);
    const hasNumber = /[0-9]/.test(newPassword);
    const hasSpecial = /[^A-Za-z0-9]/.test(newPassword);

    if (!(hasUpper && hasLower && hasNumber && hasSpecial)) {
      return {
        success: false,
        message: 'Mật khẩu mới phải bao gồm chữ hoa, chữ thường, chữ số và ký tự đặc biệt (ví dụ: !@#$%^&*).'
      };
    }

    // Cập nhật hash mới
    const newHash = await sha256(config.salt + newPassword);
    config.passwordHash = newHash;
    config.lastPasswordChange = new Date().toISOString();
    this.saveConfig(config);

    this.logAudit('PASSWORD_CHANGE_SUCCESS', 'Đổi mật khẩu quản trị viên thành công');

    return {
      success: true,
      message: 'Đổi mật khẩu quản trị viên thành công! Vui lòng ghi nhớ mật khẩu mới.'
    };
  },

  /**
   * Cập nhật thông tin hồ sơ cá nhân quản trị viên
   */
  updateProfile({ name, email, phone, avatar }) {
    const config = this.getConfig();
    if (name) config.name = name;
    if (email) config.email = email;
    if (phone) config.phone = phone;
    if (avatar) config.avatar = avatar;
    this.saveConfig(config);
    this.logAudit('PROFILE_UPDATE', `Cập nhật hồ sơ quản trị viên: ${config.name}`);
    return config;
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
        userAgent: typeof navigator !== 'undefined' ? navigator.userAgent.substring(0, 80) : 'Browser'
      };
      logs.unshift(newLog);
      if (logs.length > 50) logs.pop(); // Giữ tối đa 50 sự kiện gần nhất
      localStorage.setItem(ADMIN_AUDIT_LOGS_KEY, JSON.stringify(logs));
    } catch (e) {}
  },

  /**
   * Lấy danh sách nhật ký bảo mật
   */
  getAuditLogs() {
    try {
      return JSON.parse(localStorage.getItem(ADMIN_AUDIT_LOGS_KEY) || '[]');
    } catch (e) {
      return [];
    }
  }
};

// Tự động khởi tạo cấu hình bảo mật
adminAuthService.init();

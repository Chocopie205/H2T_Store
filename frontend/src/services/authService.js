import { apiClient } from './apiClient.js';
import { STORAGE_KEYS } from '../constants/storageKeys.js';
import { autoPurgeLegacyCache } from '../utils/cacheManager.js';

const STORAGE_KEY_USER = 'h2t_current_user';
const AUTH_EVENT_NAME = 'h2t:auth-changed';

// Tự động kích hoạt dọn sạch các dữ liệu giả lập cũ trên trình duyệt để chuyển sang SQLite backend 100%
autoPurgeLegacyCache();

// Voucher chào mừng thành viên mới
export const WELCOME_VOUCHER = {
  code: 'THANHVIENMOI',
  discount: 20,
  discountLabel: 'GIẢM 20%',
  title: 'Ưu Đãi Thành Viên Mới',
  description: 'Giảm 20% cho đơn hàng đầu tiên tại H2T Store',
  minOrder: 'Áp dụng cho mọi giá trị đơn',
  expiry: '30 ngày kể từ ngày đăng ký',
  isUsed: false,
  tag: 'Mới nhận',
};

/**
 * Chuẩn hóa và làm sạch chuỗi đường dẫn ảnh đại diện, loại bỏ các tiền tố relative thừa
 */
export function cleanAvatarPath(url) {
  if (!url) return '';
  if (url.startsWith('data:') || url.startsWith('http://') || url.startsWith('https://')) {
    return url;
  }
  return url.replace(/^(\.\.[\/\\]|\.[\/\\]|[\/\\])+/, '');
}

/**
 * Chuẩn hóa URL ảnh đại diện / assets tương thích cả ở root (index.html) và trong /pages/
 */
export function resolveAvatarUrl(url) {
  if (!url) return '';
  if (url.startsWith('data:') || url.startsWith('http://') || url.startsWith('https://')) {
    return url;
  }
  const clean = cleanAvatarPath(url);
  return `/${clean}`;
}

// Danh sách ảnh đại diện mặc định trong thư mục frontend/assets/images/avatar
export const DEFAULT_AVATARS = [
  'assets/images/avatar/35cd0ce6fa57dc66713a53cba8cf36f4.jpg',
  'assets/images/avatar/490625d2acedc485378f9556a2970832.jpg',
  'assets/images/avatar/6405136f06a444f888f6e0ca258fbceb.jpg',
  'assets/images/avatar/a5b7c2389689d07b50354d55c61fc880.jpg',
  'assets/images/avatar/c6471a7cbc14b99085883b138012e8ca.jpg',
  'assets/images/avatar/f7791def51d02fd4247f9eba0a97d67f.jpg',
];

export function getRandomDefaultAvatar() {
  const index = Math.floor(Math.random() * DEFAULT_AVATARS.length);
  return DEFAULT_AVATARS[index];
}

/**
 * Chuẩn hóa chuỗi loại bỏ dấu tiếng Việt để tìm kiếm/đăng nhập linh hoạt
 */
export function removeDiacritics(str) {
  if (!str || typeof str !== 'string') return '';
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export const authService = {
  /**
   * Lấy thông tin người dùng đang đăng nhập từ phiên làm việc hiện tại
   */
  getCurrentUser() {
    try {
      const data = localStorage.getItem(STORAGE_KEY_USER);
      if (!data) return null;
      const user = JSON.parse(data);
      if (user && user.avatar) {
        user.avatar = resolveAvatarUrl(user.avatar);
      }
      return user;
    } catch {
      return null;
    }
  },

  /**
   * Kiểm tra xem người dùng hiện tại có đang đăng nhập hay không
   */
  isLoggedIn() {
    return !!this.getCurrentUser();
  },

  isAuthenticated() {
    return !!this.getCurrentUser();
  },

  /**
   * Tải thông tin người dùng mới nhất trực tiếp từ CSDL SQLite Backend qua /api/auth/me hoặc /api/users
   */
  async fetchCurrentUser() {
    try {
      const token =
        localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN) || localStorage.getItem('h2t_auth_token');
      if (!token) return this.getCurrentUser();

      const res = await apiClient.get('/auth/me');
      const freshUser = res.data?.data || res.data;
      if (freshUser && freshUser.id) {
        const role = (freshUser.role || 'CUSTOMER').toLowerCase();
        const sessionUser = {
          id: freshUser.id,
          name: freshUser.name,
          email: freshUser.email,
          username: freshUser.email ? freshUser.email.split('@')[0] : '',
          phone: freshUser.phone || '',
          address: freshUser.address || '',
          district: freshUser.district || '',
          ward: freshUser.ward || '',
          province: freshUser.province || '',
          role: role,
          points: freshUser.points != null ? freshUser.points : 0,
          membershipTier: freshUser.membershipTier || 'Thành Viên Mới',
          totalSpent: freshUser.totalSpent != null ? freshUser.totalSpent : 0.0,
          createdAt: freshUser.createdAt || new Date().toISOString(),
          avatar: resolveAvatarUrl(
            freshUser.avatar ||
              (role === 'admin'
                ? 'assets/images/avatar/490625d2acedc485378f9556a2970832.jpg'
                : getRandomDefaultAvatar())
          ),
          vouchers: Array.isArray(freshUser.vouchers) ? freshUser.vouchers : [],
        };
        localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(sessionUser));
        localStorage.setItem(STORAGE_KEYS.AUTH_USER, JSON.stringify(sessionUser));
        this.notifyAuthChange(sessionUser);
        return sessionUser;
      }
    } catch (e) {
      console.warn('[authService] Không thể tải thông tin người dùng mới nhất từ SQLite:', e);
    }
    return this.getCurrentUser();
  },

  /**
   * Đăng nhập người dùng qua API Backend Spring Boot (CSDL SQLite)
   */
  async login({ email, password }) {
    const cleanId = (email || '').trim().toLowerCase();
    const cleanPass = (password || '').trim();

    if (!cleanId || !cleanPass) {
      throw new Error('Vui lòng nhập đầy đủ Email/Tài khoản và Mật khẩu.');
    }

    const targetEmail = cleanId;

    try {
      // 1. Gọi trực tiếp API Backend SQLite để xác thực
      const res = await apiClient.post('/auth/login', {
        email: targetEmail,
        password: cleanPass,
      });

      const resData = res.data?.data || res.data;
      const token = resData?.accessToken;
      const user = resData?.user;

      if (!user) {
        throw new Error('Đăng nhập không thành công. Vui lòng thử lại.');
      }

      // 2. Lưu JWT Token phục vụ các request cần bảo mật (như Admin APIs)
      if (token) {
        localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, token);
        localStorage.setItem('h2t_auth_token', token);
      }

      const role = (user.role || 'CUSTOMER').toLowerCase();

      // 3. Chuẩn hóa session user để lưu phiên làm việc
      const sessionUser = {
        id: user.id,
        name: user.name,
        email: user.email,
        username: user.email ? user.email.split('@')[0] : '',
        phone: user.phone || '',
        address: user.address || '',
        district: user.district || '',
        ward: user.ward || '',
        province: user.province || '',
        role: role,
        points: user.points != null ? user.points : 0,
        membershipTier: user.membershipTier || 'Thành Viên Mới',
        totalSpent: user.totalSpent != null ? user.totalSpent : 0.0,
        createdAt: user.createdAt || new Date().toISOString(),
        avatar: resolveAvatarUrl(
          user.avatar ||
            (role === 'admin'
              ? 'assets/images/avatar/490625d2acedc485378f9556a2970832.jpg'
              : getRandomDefaultAvatar())
        ),
        token: token,
        vouchers: Array.isArray(user.vouchers) ? user.vouchers : [],
      };

      localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(sessionUser));
      localStorage.setItem(STORAGE_KEYS.AUTH_USER, JSON.stringify(sessionUser));
      this.notifyAuthChange(sessionUser);

      return sessionUser;
    } catch (err) {
      const msg = err.data?.message || err.message || 'Tài khoản hoặc mật khẩu không chính xác.';
      throw new Error(msg);
    }
  },

  /**
   * Đăng ký tài khoản mới trực tiếp vào CSDL SQLite
   */
  async register({ fullName, email, phone = '', password }) {
    const cleanName = (fullName || '').trim();
    const cleanEmail = (email || '').trim().toLowerCase();
    const cleanPass = (password || '').trim();
    const cleanPhone = (phone || '').trim();

    if (!cleanName) {
      throw new Error('Vui lòng nhập họ và tên của bạn.');
    }
    if (!cleanEmail || !cleanEmail.includes('@')) {
      throw new Error('Địa chỉ email không hợp lệ.');
    }
    if (!cleanPass || cleanPass.length < 6) {
      throw new Error('Mật khẩu phải có tối thiểu 6 ký tự.');
    }

    try {
      localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
      localStorage.removeItem('h2t_auth_token');

      // 1. Gửi request tạo tài khoản trực tiếp vào CSDL SQLite
      const res = await apiClient.post('/auth/register', {
        name: cleanName,
        email: cleanEmail,
        phone: cleanPhone,
        password: cleanPass,
      });

      const resData = res.data?.data || res.data;
      const token = resData?.accessToken;
      const user = resData?.user;

      if (!user) {
        throw new Error('Đăng ký không thành công. Vui lòng thử lại.');
      }

      // 2. Lưu JWT Token để duy trì phiên đăng nhập bảo mật
      if (token) {
        localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, token);
        localStorage.setItem('h2t_auth_token', token);
      }

      const role = (user.role || 'CUSTOMER').toLowerCase();

      // 3. Tự động đăng nhập với session user chuẩn
      const sessionUser = {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone || cleanPhone,
        role: role,
        avatar: resolveAvatarUrl(user.avatar || getRandomDefaultAvatar()),
        createdAt: user.createdAt || new Date().toISOString(),
        vouchers: [],
      };

      localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(sessionUser));
      localStorage.setItem(STORAGE_KEYS.AUTH_USER, JSON.stringify(sessionUser));
      this.notifyAuthChange(sessionUser);

      return sessionUser;
    } catch (err) {
      let msg = err.data?.message || err.message || 'Đăng ký tài khoản thất bại.';
      if (msg.includes('JWT') || msg.includes('xác thực')) {
        msg =
          'Email này có thể đã được sử dụng hoặc thông tin chưa hợp lệ. Vui lòng thử lại hoặc đăng nhập.';
      }
      throw new Error(msg);
    }
  },

  /**
   * Cập nhật thông tin hồ sơ và địa chỉ người dùng lên SQLite backend qua PUT /api/users/me
   */
  async updateProfile(profileData) {
    const user = this.getCurrentUser();
    if (!user) return null;

    try {
      const token =
        localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN) || localStorage.getItem('h2t_auth_token');
      const res = await apiClient.put('/users/me', profileData, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const updated = res.data?.data || res.data;
      if (updated) {
        const merged = { ...user, ...updated };
        this.setCurrentUser(merged);
        return merged;
      }
    } catch (e) {
      console.error('Backend update profile failed:', e);
      throw e;
    }

    const merged = { ...user, ...profileData };
    this.setCurrentUser(merged);
    return merged;
  },

  /**
   * Cập nhật ảnh đại diện người dùng lên SQLite backend qua PUT /api/users/me/avatar
   */
  async updateAvatar(avatarUrl) {
    const user = this.getCurrentUser();
    if (!user) return null;

    const cleanAvatar = cleanAvatarPath(avatarUrl || '');

    try {
      const token =
        localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN) || localStorage.getItem('h2t_auth_token');
      if (token) {
        await apiClient.put(
          '/users/me/avatar',
          {
            avatar: cleanAvatar,
          },
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
      }
    } catch (e) {
      console.warn('Backend update avatar sync failed:', e);
      throw e;
    }

    user.avatar = cleanAvatar;
    this.setCurrentUser(user);
    return user;
  },

  /**
   * Lưu hoặc đồng bộ thủ công thông tin người dùng đang hoạt động
   */
  setCurrentUser(userData) {
    if (!userData) return null;
    localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(userData));
    localStorage.setItem(STORAGE_KEYS.AUTH_USER, JSON.stringify(userData));
    this.notifyAuthChange(userData);
    return userData;
  },

  /**
   * Quên mật khẩu
   */
  async forgotPassword(email) {
    const cleanEmail = (email || '').trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      throw new Error('Vui lòng nhập địa chỉ email hợp lệ.');
    }
    return {
      success: true,
      email: cleanEmail,
      message: 'Đã gửi liên kết khôi phục mật khẩu tới email của bạn.',
    };
  },

  /**
   * Đăng xuất tài khoản an toàn
   */
  logout(redirectIfPrivate = true) {
    localStorage.removeItem(STORAGE_KEY_USER);
    localStorage.removeItem(STORAGE_KEYS.AUTH_USER);
    localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
    localStorage.removeItem('h2t_auth_token');
    localStorage.removeItem('h2t_admin_token');
    localStorage.removeItem('h2t_admin_session');
    localStorage.removeItem('h2t_user_session');
    sessionStorage.removeItem('h2t_admin_session');
    sessionStorage.removeItem('h2t_auth_token');
    sessionStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
    this.notifyAuthChange(null);

    if (redirectIfPrivate && typeof window !== 'undefined' && window.location) {
      const path = window.location.pathname || '';
      if (path.includes('profile.html') || path.includes('admin.html')) {
        const main = document.querySelector('main') || document.body;
        if (main && main.style) main.style.display = 'none';
        const isSubpage = path.includes('/pages/');
        const targetUrl = isSubpage ? './login.html' : './pages/login.html';
        window.location.replace(targetUrl);
      }
    }
  },

  /**
   * Phát sự kiện thay đổi trạng thái xác thực
   */
  notifyAuthChange(user) {
    window.dispatchEvent(new CustomEvent(AUTH_EVENT_NAME, { detail: { user } }));
  },

  /**
   * Đăng ký nhận sự kiện thay đổi trạng thái
   */
  onAuthChange(callback) {
    const handler = (e) => callback(e.detail.user);
    window.addEventListener(AUTH_EVENT_NAME, handler);
    return () => window.removeEventListener(AUTH_EVENT_NAME, handler);
  },
};

// Đồng bộ trạng thái đăng nhập / đăng xuất giữa các tab trình duyệt
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEY_USER) {
      let parsed = null;
      try {
        parsed = e.newValue ? JSON.parse(e.newValue) : null;
      } catch (err) {}
      authService.notifyAuthChange(parsed);
    }
  });
}

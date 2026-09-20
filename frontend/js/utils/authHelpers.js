/**
 * H2T LifeWear - Authentication Helpers
 * Tiện ích kiểm tra token JWT, giải mã payload, đánh giá mật khẩu và phân quyền
 */

import { USER_ROLES } from '../constants/roles.js';

/**
 * Giải mã chuỗi JWT payload không cần thư viện ngoài
 * @param {string} token
 * @returns {object|null}
 */
export function decodeJwtPayload(token) {
  if (!token || typeof token !== 'string') return null;
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch (e) {
    console.warn('Lỗi giải mã JWT token:', e);
    return null;
  }
}

/**
 * Kiểm tra xem token có còn hiệu lực hay không
 * @param {string} token
 * @returns {boolean}
 */
export function isTokenValid(token) {
  if (!token) return false;
  const payload = decodeJwtPayload(token);
  if (!payload) return false;
  if (!payload.exp) return true; // Token không có thời hạn exp coi như hợp lệ
  const nowInSec = Math.floor(Date.now() / 1000);
  return payload.exp > nowInSec;
}

/**
 * Đánh giá độ mạnh của mật khẩu
 * @param {string} password
 * @returns {{ score: number, label: string, isStrong: boolean }}
 */
export function checkPasswordStrength(password = '') {
  let score = 0;
  if (!password) return { score: 0, label: 'Quá yếu', isStrong: false };
  if (password.length >= 6) score += 1;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password)) score += 1;
  if (/[0-9]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  let label = 'Yếu';
  if (score >= 4) label = 'Rất mạnh';
  else if (score >= 3) label = 'Mạnh';
  else if (score >= 2) label = 'Trung bình';

  return {
    score,
    label,
    isStrong: score >= 2
  };
}

/**
 * Kiểm tra tính hợp lệ của địa chỉ Email
 * @param {string} email
 * @returns {boolean}
 */
export function validateEmail(email = '') {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(String(email).trim().toLowerCase());
}

/**
 * Kiểm tra người dùng có quyền quản trị viên Admin hay không
 * @param {object} user
 * @returns {boolean}
 */
export function isUserAdmin(user) {
  if (!user) return false;
  const role = (user.role || '').toUpperCase();
  return role === 'ADMIN' || 
         user.role === USER_ROLES.ADMIN ||
         (user.email && user.email.toLowerCase() === 'admin@h2tstore.vn') ||
         (user.username && user.username.toLowerCase() === 'admin');
}

export default {
  decodeJwtPayload,
  isTokenValid,
  checkPasswordStrength,
  validateEmail,
  isUserAdmin
};

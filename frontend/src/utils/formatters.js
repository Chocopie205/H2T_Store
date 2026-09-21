/**
 * H2T LifeWear - Formatters Utilities
 * Định dạng tiền tệ VNĐ, ngày tháng, thời gian tương đối, số điện thoại
 */

/**
 * Định dạng số tiền sang định dạng tiền Việt Nam (ví dụ: 499000 -> "499.000₫")
 * @param {number|string} amount
 * @param {boolean} includeSymbol - Có kèm ký hiệu ₫ hay không
 * @returns {string}
 */
export function formatVND(amount = 0, includeSymbol = true) {
  const num = Number(amount) || 0;
  const formatted = Math.round(num).toLocaleString('vi-VN');
  return includeSymbol ? `${formatted}₫` : formatted;
}

/**
 * Định dạng ngày tháng năm chuẩn Việt Nam (ví dụ: 13/09/2026)
 * @param {Date|number|string} dateInput
 * @param {boolean} includeTime
 * @returns {string}
 */
export function formatDate(dateInput, includeTime = false) {
  if (!dateInput) return '';
  const date = new Date(dateInput);
  if (isNaN(date.getTime())) return String(dateInput);

  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();

  if (includeTime) {
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${hours}:${minutes} - ${day}/${month}/${year}`;
  }

  return `${day}/${month}/${year}`;
}

/**
 * Định dạng thời gian tương đối (ví dụ: "Vừa xong", "15 phút trước", "2 ngày trước", "1 tháng trước")
 * @param {Date|number|string} timestamp
 * @returns {string}
 */
export function formatRelativeTime(timestamp) {
  if (!timestamp) return 'Vừa xong';
  const time = new Date(timestamp).getTime();
  if (isNaN(time)) return String(timestamp);

  const now = Date.now();
  const diffSec = Math.max(0, Math.floor((now - time) / 1000));

  if (diffSec < 60) return 'Vừa xong';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} phút trước`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `${diffHours} giờ trước`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 30) return `${diffDays} ngày trước`;
  const diffMonths = Math.floor(diffDays / 30);
  if (diffMonths < 12) return `${diffMonths} tháng trước`;
  const diffYears = Math.floor(diffMonths / 12);
  return `${diffYears} năm trước`;
}

/**
 * Định dạng số điện thoại Việt Nam (ví dụ: 0912345678 -> "0912 345 678")
 * @param {string} phone
 * @returns {string}
 */
export function formatPhoneNumber(phone = '') {
  const clean = String(phone).replace(/\D/g, '');
  if (clean.length === 10) {
    return clean.replace(/(\d{4})(\d{3})(\d{3})/, '$1 $2 $3');
  }
  return phone;
}

/**
 * Rút gọn chuỗi văn bản quá dài kèm dấu ba chấm
 * @param {string} text
 * @param {number} maxLen
 * @returns {string}
 */
export function truncateText(text = '', maxLen = 60) {
  if (!text) return '';
  if (text.length <= maxLen) return text;
  return text.substring(0, maxLen).trim() + '...';
}

export default {
  formatVND,
  formatDate,
  formatRelativeTime,
  formatPhoneNumber,
  truncateText,
};

/**
 * Định dạng số tiền thành chuỗi VNĐ (VD: 490000 -> "490.000 ₫")
 * @param {number|string} amount 
 * @returns {string}
 */
export const formatVND = (amount) => {
  const num = Number(amount);
  if (isNaN(num) || num <= 0) return "0 ₫";
  return num.toLocaleString("vi-VN") + " ₫";
};

/**
 * Định dạng điểm đánh giá (VD: 4.8 -> "4.8 ★")
 * @param {number} rating 
 * @returns {string}
 */
export const formatRating = (rating) => {
  const num = Number(rating);
  if (isNaN(num) || num <= 0) return "0.0 ★";
  return `${num.toFixed(1)} ★`;
};

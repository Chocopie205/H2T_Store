/**
 * H2T LifeWear - Cart Helpers
 * Tính toán tiền hàng, phí vận chuyển, chiết khấu, hạn mức Freeship
 */

export const FREESHIP_THRESHOLD = 499000;
export const DEFAULT_SHIPPING_FEE = 30000;

/**
 * Tính tổng số lượng sản phẩm trong giỏ hàng
 * @param {Array} items
 * @returns {number}
 */
export function calculateCartTotalQuantity(items = []) {
  if (!Array.isArray(items)) return 0;
  return items.reduce((total, item) => total + (Number(item.quantity) || 1), 0);
}

/**
 * Tính tiền tạm tính (subtotal) của giỏ hàng
 * @param {Array} items
 * @returns {number}
 */
export function calculateCartSubtotal(items = []) {
  if (!Array.isArray(items)) return 0;
  return items.reduce((total, item) => {
    const price = Number(item.price) || 0;
    const qty = Number(item.quantity) || 1;
    return total + price * qty;
  }, 0);
}

/**
 * Tính phí giao hàng dựa trên tổng tiền tạm tính
 * @param {number} subtotal
 * @returns {number}
 */
export function calculateShippingFee(subtotal = 0) {
  return subtotal >= FREESHIP_THRESHOLD ? 0 : DEFAULT_SHIPPING_FEE;
}

/**
 * Tính số tiền còn thiếu để được miễn phí vận chuyển
 * @param {number} subtotal
 * @returns {number} 0 nếu đã đủ điều kiện
 */
export function calculateRemainingForFreeship(subtotal = 0) {
  return Math.max(0, FREESHIP_THRESHOLD - subtotal);
}

/**
 * Tính toán tổng thể giỏ hàng bao gồm tạm tính, ship, giảm giá, tổng cuối
 * @param {Array} items
 * @param {number} discountAmount
 * @returns {object}
 */
export function calculateCartSummary(items = [], discountAmount = 0) {
  const subtotal = calculateCartSubtotal(items);
  const totalQuantity = calculateCartTotalQuantity(items);
  const rawShippingFee = calculateShippingFee(subtotal);
  const cleanDiscount = Math.min(Number(discountAmount) || 0, subtotal + rawShippingFee);
  const finalTotal = Math.max(0, subtotal + rawShippingFee - cleanDiscount);
  const remainingForFreeship = calculateRemainingForFreeship(subtotal);

  return {
    totalQuantity,
    subtotal,
    shippingFee: rawShippingFee,
    discountAmount: cleanDiscount,
    finalTotal,
    isFreeship: rawShippingFee === 0,
    remainingForFreeship,
  };
}

export default {
  FREESHIP_THRESHOLD,
  DEFAULT_SHIPPING_FEE,
  calculateCartTotalQuantity,
  calculateCartSubtotal,
  calculateShippingFee,
  calculateRemainingForFreeship,
  calculateCartSummary,
};

/**
 * H2T LifeWear - Coupons & Promotions Constants
 * Danh sách mã khuyến mãi, chiết khấu và điều kiện áp dụng
 */

export const COUPONS = [
  {
    code: 'H2TNEW50',
    title: 'Giảm 50.000₫ đơn đầu tiên',
    description: 'Áp dụng cho khách hàng mới mua sắm tại H2T Store',
    discountType: 'FIXED',
    discountValue: 50000,
    minOrderValue: 299000,
    maxDiscount: 50000,
    expiryDate: '2026-12-31',
    badge: 'Khách Mới',
  },
  {
    code: 'LIFEWEAR10',
    title: 'Giảm 10% bộ sưu tập LifeWear',
    description: 'Ưu đãi phong cách sống thường nhật thanh lịch',
    discountType: 'PERCENT',
    discountValue: 10,
    minOrderValue: 599000,
    maxDiscount: 150000,
    expiryDate: '2026-12-31',
    badge: 'Bán Chạy',
  },
  {
    code: 'FREESHIP',
    title: 'Miễn phí vận chuyển toàn quốc',
    description: 'Giảm ngay 30.000₫ phí giao hàng tận nhà',
    discountType: 'SHIPPING',
    discountValue: 30000,
    minOrderValue: 499000,
    maxDiscount: 30000,
    expiryDate: '2026-12-31',
    badge: 'Miễn Phí Ship',
  },
  {
    code: 'VIP2026',
    title: 'Đặc quyền VIP giảm 15%',
    description: 'Áp dụng cho thành viên hạng Vàng và Bạch Kim',
    discountType: 'PERCENT',
    discountValue: 15,
    minOrderValue: 899000,
    maxDiscount: 300000,
    expiryDate: '2026-12-31',
    badge: 'VIP Member',
  },
  {
    code: 'LINEN20',
    title: 'Ưu đãi dòng French Linen',
    description: 'Giảm 20.000₫ cho các sản phẩm đầm & sơ mi vải lanh tự nhiên',
    discountType: 'FIXED',
    discountValue: 20000,
    minOrderValue: 400000,
    maxDiscount: 20000,
    expiryDate: '2026-10-31',
    badge: 'Linen Collection',
  },
];

export function validateCoupon(code, subtotal = 0) {
  if (!code) return { valid: false, message: 'Vui lòng nhập mã khuyến mãi.' };
  const cleanCode = code.trim().toUpperCase();
  const coupon = COUPONS.find((c) => c.code === cleanCode);

  if (!coupon) {
    return { valid: false, message: `Mã giảm giá "${cleanCode}" không tồn tại hoặc đã hết hạn.` };
  }

  if (subtotal < coupon.minOrderValue) {
    const missingAmount = coupon.minOrderValue - subtotal;
    return {
      valid: false,
      coupon,
      message: `Mã ${cleanCode} chỉ áp dụng cho đơn từ ${coupon.minOrderValue.toLocaleString('vi-VN')}₫ (Bạn cần mua thêm ${missingAmount.toLocaleString('vi-VN')}₫).`,
    };
  }

  let calculatedDiscount = 0;
  if (coupon.discountType === 'FIXED' || coupon.discountType === 'SHIPPING') {
    calculatedDiscount = coupon.discountValue;
  } else if (coupon.discountType === 'PERCENT') {
    calculatedDiscount = Math.min(
      Math.round((subtotal * coupon.discountValue) / 100),
      coupon.maxDiscount
    );
  }

  return {
    valid: true,
    coupon,
    discountAmount: calculatedDiscount,
    message: `Đã áp dụng thành công mã ${coupon.code}: Giảm ${calculatedDiscount.toLocaleString('vi-VN')}₫!`,
  };
}

export default COUPONS;

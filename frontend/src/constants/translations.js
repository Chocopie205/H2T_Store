/**
 * H2T LifeWear - Vietnamese UI Localization & Notifications
 * Từ điển các chuỗi thông báo chuẩn mực, trạng thái và lỗi form
 */

export const TRANSLATIONS = {
  // Tiêu đề thương hiệu
  BRAND_NAME: 'H2T LifeWear',
  BRAND_TAGLINE: 'Thiết Kế Tối Giản Cho Cuộc Sống Thường Nhật',
  CURRENCY_SYMBOL: '₫',

  // Thông báo giỏ hàng & đặt hàng
  CART_ADDED_SUCCESS: 'Đã thêm sản phẩm vào giỏ hàng thành công!',
  CART_EMPTY_TITLE: 'Giỏ hàng của bạn đang trống',
  CART_EMPTY_DESC: 'Khám phá ngay các thiết kế tối giản, thanh lịch mới nhất.',
  CHECKOUT_SUCCESS: 'Đặt hàng thành công! H2T sẽ sớm liên hệ xác nhận đơn hàng.',
  CHECKOUT_MIN_ALERT: 'Đơn hàng tối thiểu là 100.000₫.',
  FREESHIP_QUALIFIED: 'Bạn đã đủ điều kiện nhận Miễn Phí Vận Chuyển toàn quốc!',
  FREESHIP_REMAINING: (amount) => `Mua thêm ${amount} để được Freeship toàn quốc.`,

  // Thông báo xác thực
  LOGIN_SUCCESS: 'Đăng nhập thành công! Chào mừng bạn quay trở lại.',
  LOGOUT_SUCCESS: 'Đã đăng xuất tài khoản thành công.',
  REGISTER_SUCCESS: 'Đăng ký thành viên thành công! Bạn nhận được voucher H2TNEW50.',
  AUTH_REQUIRED: 'Vui lòng đăng nhập để tiếp tục thao tác.',
  INVALID_CREDENTIALS: 'Email hoặc mật khẩu không chính xác.',

  // Thông báo đánh giá
  REVIEW_SUBMITTED: 'Cảm ơn bạn đã gửi cảm nhận! Đánh giá đã được ghi nhận.',
  REVIEW_5STAR_HOMEPAGE_SYNC: 'Đánh giá 5 sao của bạn đã được đưa lên Trang Chủ!',

  // Form Validation
  FIELD_REQUIRED: 'Trường này không được để trống.',
  EMAIL_INVALID: 'Vui lòng nhập địa chỉ email hợp lệ.',
  PHONE_INVALID: 'Số điện thoại gồm 10 chữ số hợp lệ.',
  PASSWORD_TOO_SHORT: 'Mật khẩu phải chứa ít nhất 6 ký tự.',

  // Nút hành động
  BTN_BUY_NOW: 'Mua Ngay',
  BTN_ADD_TO_CART: 'Thêm Vào Giỏ Hàng',
  BTN_APPLY: 'Áp Dụng',
  BTN_CLOSE: 'Đóng',
  BTN_CONFIRM: 'Xác Nhận',
  BTN_BACK_TO_HOME: 'Quay Lại Trang Chủ',
};

export default TRANSLATIONS;

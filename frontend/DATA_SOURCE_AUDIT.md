# BẢNG AUDIT DỮ LIỆU FRONTEND (DATA SOURCE AUDIT) — H2TSTORE

Thời điểm lập: 21/09/2026.
Mục đích: Lập danh mục chi tiết mọi khóa LocalStorage/SessionStorage, biến mảng giả, mật khẩu cứng, endpoint gọi API cần loại bỏ hoặc chuẩn hóa theo yêu cầu `promtFixLocalData.md` và Bổ sung số 2.

---

## 1. Danh Mục Khóa LocalStorage / SessionStorage

| Khóa Storage | Hiện Trạng Trong Mã Nguồn | Phân Loại Xử Lý | Hành Động Kỹ Thuật |
|---|---|---|---|
| `h2t_auth_token` | Lưu JWT xác thực người dùng | **ĐƯỢC GIỮ** | Giữ nguyên, lưu JWT chuẩn từ `/api/auth/login`. |
| `h2t_auth_user` | Bản sao phiên người dùng hiện tại | **ĐƯỢC GIỮ** | Luôn làm mới từ `GET /api/auth/me`. |
| `h2t_remember_me` | Cờ ghi nhớ đăng nhập | **ĐƯỢC GIỮ** | Giữ nguyên. |
| `h2t_recent_searches` | Lịch sử từ khóa tìm kiếm gần đây | **ĐƯỢC GIỮ** | Giữ nguyên cho SearchModal. |
| `h2t_customer_active_conv_id` | ID phiên hội thoại Live Chat của khách | **ĐƯỢC GIỮ** | Giữ nguyên phục vụ kết nối `/api/chat/*`. |
| `h2t_applied_voucher_*` | Mã voucher tạm thời trong giỏ hàng | **ĐƯỢC GIỮ** | Server bắt buộc kiểm tra và validate lại khi đặt đơn. |
| `h2t_recent_order_ids` | Danh sách ID đơn vừa tạo của khách vãng lai | **ĐƯỢC GIỮ TỐI THIỂU** | Chỉ lưu ID mã đơn; nạp chi tiết qua `GET /api/orders/{id}`. |
| `h2t_last_order` | Bản sao đơn vừa đặt dùng cho trang cảm ơn | **ĐƯỢC GIỮ TẠM THỜI** | Lưu trong `sessionStorage`, xóa khi đổi phiên. |
| `h2t_product_inventory` | Tồn kho và số lượng bán theo sản phẩm | **BỎ HOÀN TOÀN** | Lấy trực tiếp từ `product.stockQuantity/salesCount`; thêm vào danh sách dọn dẹp của `cacheManager.js`. |
| `h2t_membership_*` | Điểm tích lũy, điểm thưởng ảo | **BỎ HOÀN TOÀN** | Lấy từ `/api/auth/me` (`points`, `membershipTier`, `totalSpent`); thêm vào `cacheManager.js`. |
| `h2t_support_tickets` | Danh sách ticket hỗ trợ lưu cục bộ | **BỎ HOÀN TOÀN** | Gửi thẳng lên `POST /api/support/tickets`; thêm vào `cacheManager.js`. |
| `h2t_orders` | Toàn bộ danh sách đơn hàng lưu offline | **BỎ HOÀN TOÀN** | Nạp từ API backend; thêm vào `cacheManager.js`. |
| `h2t_reviews` | Danh sách nhận xét đánh giá lưu offline | **BỎ HOÀN TOÀN** | Nạp từ `GET /api/reviews/product/{id}`; thêm vào `cacheManager.js`. |
| `h2t_admin_security_store` | Cấu hình mật khẩu admin băm SHA-256 cục bộ | **BỎ HOÀN TOÀN** | Xác thực qua backend API; thêm vào `cacheManager.js`. |
| `h2t_admin_audit_logs` | Nhật ký bảo mật admin lưu local | **BỎ HOÀN TOÀN** | Thêm vào `cacheManager.js`. |
| `h2t_admin_token` | Token admin cũ | **BỎ HOÀN TOÀN** | Dùng chung cơ chế `h2t_auth_token`. |
| `h2t_real_products_cache` | Cache sessionStorage sản phẩm | **BỎ HOÀN TOÀN** | Dùng in-memory module cache của `productService`. |

---

## 2. Danh Mục Dữ Liệu Giả Viết Cứng Cần Loại Bỏ

| Biến / Đoạn Code | Tệp Nguồn | Vấn Đề | Phương Án Thay Thế Bằng Dữ Liệu Thật |
|---|---|---|---|
| `DEFAULT_ADMIN_PASSWORD = '123456'` | `services/adminAuthService.js` | Mật khẩu admin viết cứng, token giả `adm_jwt_*` | Xóa bỏ hoàn toàn; xác thực qua backend API. |
| `password: '123456'` (login ngầm) | `DashboardTab`, `OrdersTab`, `AnalyticsTab`, `ReviewsModerationTab`, `CustomersTab` | Tự động đăng nhập ngầm bằng tài khoản admin | Xóa bỏ; dùng `getAdminAuthHeaders()`, nếu thiếu token thì chuyển hướng về `/login`. |
| Khung gợi ý `"admin@h2tstore.vn / 123456"` | `pages/store/LoginPage.jsx` (~L287-293) | Lộ mật khẩu admin công khai trên màn hình | Gỡ bỏ hoàn toàn khung và nút tự điền mật khẩu. |
| Dòng chữ `"(admin@h2tstore.vn / 123456)"` | `pages/admin/AdminPage.jsx` (~L102) | Lộ mật khẩu admin trên màn hình cảnh báo | Bỏ chuỗi mật khẩu, chỉ giữ hướng dẫn đăng nhập tài khoản Quản trị viên. |
| `defaultReviews` (3 review bịa) | `pages/store/ProductDetailPage.jsx` | Ghép review giả vào mọi sản phẩm | Xóa bỏ; chỉ hiển thị `dbReviews` từ API hoặc trạng thái chưa có đánh giá. |
| `INITIAL_REVIEWS` (12 review cứng) | `pages/store/HomePage.jsx` | Review giả, link sai sản phẩm (`prod-04`) | Xóa bỏ; nạp review 5★ thật từ các sản phẩm trong cache qua API. |
| `getTimeSeries`, `categoryData`, `recentActivities` | `pages/admin/tabs/AnalyticsTab.jsx` | Biểu đồ doanh thu tự vẽ từ mảng số cứng, fallback số | Tính toán từ danh sách đơn hàng thực tế của backend; fallback số chuyển thành `0` hoặc `—`. |
| `INITIAL_EMPLOYEES` (6 nhân viên mẫu) | `pages/admin/tabs/EmployeesTab.jsx` | Nhân viên mẫu ghi đè khi API rỗng | Xóa bỏ; hiển thị trạng thái rỗng/lỗi từ API (DB đã có sẵn 6 nhân viên thật). |
| Bưu tá "Nguyễn Văn Hùng / 0912 345 678", mã "GHN-..." | `pages/store/TrackOrderPage.jsx` | Bịa bưu tá và hãng vận chuyển | Hiển thị trung tính: *"Chưa cập nhật"*. Bỏ nhánh `getLocalOrders`. |
| `LOOKS` (giá/tên cứng lệch loại với DB) | `pages/store/LookbookPage.jsx` | `prod-03` là áo khoác (980k) thay vì áo thun (392k) | Nạp sản phẩm thật từ `productService.fetchProductById(id)`. |
| 4 sản phẩm tĩnh | `pages/store/NotFoundPage.jsx` | Ảnh Unsplash và giá tĩnh (`prod-03` ghi 392k) | Nạp 4 best-sellers thật từ `productService.fetchBestSellers(4)`. |
| Fallback `prod-01`, size `M`, màu `#000000` | `services/orderService.js` | Điền thông tin bịa khi thiếu dữ liệu đặt hàng | Ném lỗi validate dữ liệu bắt buộc; mã đơn và tiền lấy từ server. |
| Mật khẩu mặc định `'123456'` trong form thêm khách | `pages/admin/tabs/CustomersTab.jsx` (~L662, L675) | Tạo tài khoản khách với mật khẩu lộ sẵn | Bắt buộc admin nhập mật khẩu riêng (tối thiểu 6 ký tự). |

---

## 3. Danh Mục Hành Vi Báo Thành Công Giả & Nuốt Lỗi

| Tính Năng | Tệp Nguồn | Vấn Đề | Phương Án Chuẩn Hóa |
|---|---|---|---|
| Báo hàng về khi có lỗi | `components/BackInStockModal.jsx` | Nuốt lỗi API, vẫn toast thành công | Hiển thị toast lỗi; không đóng modal nếu API thất bại. |
| Nộp hồ sơ tuyển dụng | `pages/store/CareersPage.jsx` | Không lưu CV nhưng toast cảm ơn thành công | Hiển thị trung tính: *"Chức năng nộp hồ sơ trực tuyến hiện chưa khả dụng."* (không bịa email). |
| Đổi mật khẩu khách hàng | `pages/store/ProfilePage.jsx` | Gọi `authService.changePassword` không tồn tại | Hiển thị trung tính: *"Chức năng này hiện chưa khả dụng."* |
| Đặt lại mật khẩu khách hàng | `pages/admin/tabs/CustomersTab.jsx` | Không gọi API nhưng toast "đã đặt về 123456" | Hiển thị trung tính: *"Chức năng này hiện chưa khả dụng."* Bỏ `(123456)` khỏi tooltip. |
| Đổi mật khẩu / hồ sơ admin | `pages/admin/tabs/SecurityTab.jsx` | Lưu local giả vờ đã đổi | Hiển thị trung tính: *"Chức năng này hiện chưa khả dụng."* |

---

## 4. Danh Mục Mã Chết Cần Rà Soát

1. `services/googleAuthService.js`: Chứa client ID giả `mockgoogleclientid`, không được import sử dụng.
2. `constants/coupons.js`, `constants/translations.js`, `constants/categories.js`, `constants/routes.js`, `constants/orderStatus.js`: Không có import sử dụng trong `src`.
3. `adminAuthService.login()`, `adminAuthService.init()`, `adminAuthService.isAuthenticated()`: Mã chết không được gọi; đăng nhập admin qua `LoginPage.jsx` -> `authService.login()`.

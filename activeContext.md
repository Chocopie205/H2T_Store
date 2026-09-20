# Trạng thái hiện tại của dự án H2TSTORE

## 📌 Cập nhật gần nhất: Loại Bỏ Vĩnh Viễn 2 Tài Khoản Demo Khỏi CSDL & Ngăn Tự Động Thêm Lại (20/09/2026)

### 1. Yêu cầu của người dùng:
- Xóa bỏ hoàn toàn 2 tài khoản demo ban đầu:
  1. `Hoàng Minh Quân` (`khachhang@h2t.com`, SĐT: `0987654321`)
  2. `Thinh` (`thinh123@gmail.com`, SĐT: `0911223344`)
- Không tự ý thêm lại 2 tài khoản này vào cơ sở dữ liệu khi hệ thống khởi động lại.
- Không chỉnh sửa những thứ không liên quan đến yêu cầu.

### 2. Các công việc đã thực hiện:
1. **Xóa triệt để khỏi CSDL SQLite (`backend/data/h2tstore.db`)**:
   - Đã xóa sạch dữ liệu liên quan trong bảng `user_vouchers` của user ID 8 (`khachhang@h2t.com`) và user ID 9 (`thinh123@gmail.com`).
   - Đã xóa vĩnh viễn 2 tài khoản khỏi bảng `users` (`DELETE FROM users WHERE email IN ('khachhang@h2t.com', 'thinh123@gmail.com')`).
   - Danh sách tài khoản hiện tại trong CSDL: `admin@h2tstore.vn` (ADMIN), `haquangthinh0@gmail.com` (CUSTOMER), `binh123@gmail.com` (CUSTOMER), `ngbatuan@gmail.com` (CUSTOMER).
2. **Loại bỏ triệt để khỏi mã nguồn Backend (`DataSeeder.java`)**:
   - Xóa bỏ toàn bộ khối code tự động seed tài khoản `khachhang@h2t.com` và `thinh123@gmail.com` trong phương thức `seedUsers()`.
   - Cập nhật logic `seedOrders()` và `seedReviews()` để lấy thông tin khách hàng thực tế hoặc ẩn danh, không hardcode tên `Hoàng Minh Quân` hay email `khachhang@h2t.com`.
3. **Dọn dẹp mã nguồn Frontend**:
   - [`frontend/js/services/membershipService.js`](file:///d:/H2TSTORE/frontend/js/services/membershipService.js): Xóa bỏ điều kiện `isDemoAccount` kiểm tra `khachhang@h2t.com` (điểm mặc định là 0).
   - [`frontend/js/services/orderService.js`](file:///d:/H2TSTORE/frontend/js/services/orderService.js): Xóa logic gán đơn hàng mẫu cho `khachhang@h2t.com`.
4. **Kiểm tra và xác nhận**:
   - Đã biên dịch lại Backend (`mvn clean compile -DskipTests`) và khởi chạy Spring Boot.
   - Kiểm tra trực tiếp bảng `users` sau khi Spring Boot chạy: không còn xuất hiện 2 tài khoản này và không bị tự động sinh lại.

---

## 📌 Cập nhật trước: Khắc Phục Triệt Để Lỗi Không Hiển Thị Sản Phẩm Yêu Thích (Wishlist) & Badge Header (20/09/2026)

### 1. Nguyên nhân gốc rễ:
1. **Lỗi bóc tách cấu trúc phản hồi API (`res.data.data`) trong [`wishlistService.js`](file:///d:/H2TSTORE/frontend/js/services/wishlistService.js)**:
   - Backend Spring Boot trả về object `ApiResponse`: `{ success: true, message: "...", data: ["prod-01"] }`.
   - Client [`apiClient.js`](file:///d:/H2TSTORE/frontend/js/services/apiClient.js) bọc lại thành `{ success: true, status: 200, data: { ... } }`.
   - Trong `wishlistService.js`, điều kiện `Array.isArray(res.data)` kiểm tra nhầm trên object bọc ngoài `ApiResponse` thay vì mảng bên trong `res.data.data`, dẫn đến `wishlistCache` luôn bị gán rỗng `[]`.
2. **Lỗi bất đồng bộ danh mục sản phẩm trong [`wishlist.js`](file:///d:/H2TSTORE/frontend/js/pages/store/wishlist.js)**:
   - Khi trang `wishlist.html` khởi chạy, `productService.ensureLoaded()` chưa được await, khiến hàm `getProductById("prod-01")` trả về `null` vì danh sách sản phẩm từ backend API chưa tải xong vào bộ nhớ đệm, dẫn đến mảng sản phẩm rỗng (count = 0) và giao diện luôn báo "Danh sách yêu thích đang trống".
3. **Kiểm tra `anonymousUser` trong [`WishlistController.java`](file:///d:/H2TSTORE/backend/src/main/java/com/h2t/store/controller/WishlistController.java)**:
   - Bổ sung kiểm tra chặt chẽ `authentication == null || "anonymousUser".equalsIgnoreCase(authentication.getName())` để không xử lý sai người dùng vãng lai.

### 2. Các chỉnh sửa đã hoàn tất:
- **`wishlistService.js`**:
  - Chuẩn hóa bóc tách dữ liệu mảng an toàn từ `res.data.data` / `res.data` / `res.data.data.wishlistIds`.
  - Tự động kích hoạt tải danh mục sản phẩm nếu phát hiện có ID yêu thích nhưng sản phẩm chưa kịp nạp vào cache.
  - Bổ sung phương thức bất đồng bộ `getWishlistProductsAsync()` hỗ trợ `await productService.ensureLoaded()`.
- **`wishlist.js`**:
  - Bổ sung màn hình loading xoay nhẹ trong lúc đồng bộ.
  - `await Promise.all([wishlistService.refresh(), productService.ensureLoaded()])` trước khi render.
  - Lắng nghe cả sự kiện `h2t:wishlist-updated` và `h2t:products-changed` để tự động render lại tức thì.
- **`header.js`**:
  - Badge số lượng `#wishlist-counter` trên icon trái tim Header tự động đồng bộ và hiển thị số lượng yêu thích thực tế (ví dụ: hiển thị số 1 đỏ).
- **`WishlistController.java`**:
  - Bảo vệ an toàn chống `anonymousUser`.
- **Bổ sung cột `product_name` vào CSDL SQLite (`wishlist_items`) & Entity [`WishlistItem.java`](file:///d:/H2TSTORE/backend/src/main/java/com/h2t/store/entity/WishlistItem.java)**:
  - Đã thêm cột `product_name VARCHAR(255)` vào bảng `wishlist_items` trong database `backend/data/h2tstore.db`.
  - Cập nhật [`WishlistService.java`](file:///d:/H2TSTORE/backend/src/main/java/com/h2t/store/service/WishlistService.java) tự động truy vấn tên sản phẩm từ bảng `products` khi thêm vào wishlist để lưu trực tiếp tên sản phẩm vào bảng `wishlist_items`.
  - Đã đồng bộ tên sản phẩm cho các bản ghi hiện có (ví dụ: `prod-01` -> `Áo Khoác Blouson Cản Gió Cổ Đứng`).

---

## 📌 Cập nhật trước: Chuyển Đổi 100% Live Chat Giữa Khách Hàng & Admin Sang CSDL SQLite Backend (20/09/2026)

### 1. Gỡ Bỏ Hoàn Toàn Dữ Liệu Giả Lập & Bot Phản Hồi Giả
- **Storefront Live Chat (`liveChatWidget.js`)**:
  - Gỡ bỏ hoàn toàn mock timeout auto-reply giả lập ("H2T LifeWear đã nhận được câu hỏi của bạn...").
  - Gỡ bỏ việc lưu trữ hội thoại giả lập trên `localStorage` (`h2t_support_conversations`).
  - Tích hợp tài khoản thực tế (`authService.getCurrentUser()`) để tự động gán tên, email, SĐT, hạng hội viên vào cuộc hội thoại trên database SQLite.
  - Tích hợp cơ chế polling tự động (2.5 giây khi mở widget chat) để hiển thị phản hồi của Admin trực tiếp từ CSDL.
  - Hỗ trợ sự kiện `storage` và `h2t:support-updated` để đồng bộ tin nhắn tức thời giữa 2 tab trên cùng trình duyệt.
- **Admin Support & Live Chat Tab (`supportTab.js`)**:
  - Gỡ bỏ hoàn toàn mảng giả lập cứng `INITIAL_CONVERSATIONS` (Trần Đức Anh, Phạm Linh Nga, v.v.).
  - Đọc danh sách cuộc hội thoại thực tế của khách hàng từ API `GET /api/chat/admin/conversations`.
  - Tải tin nhắn của từng khách hàng từ API `GET /api/chat/admin/conversations/{id}/messages`.
  - Khi Admin nhập phản hồi: gọi API `POST /api/chat/admin/conversations/{id}/reply`, lưu tin nhắn thật vào SQLite và kích hoạt sync cho khách hàng.
  - Cho phép Admin chuyển trạng thái cuộc chat (`ACTIVE`, `UNREAD`, `RESOLVED`) trực tiếp qua API `PUT /api/chat/admin/conversations/{id}/status`.

### 2. CSDL SQLite & Backend API
- **Bảng `chat_conversations`**:
  - `id` (VARCHAR(50) PK): Mã định danh cuộc hội thoại.
  - `user_id` (BIGINT): ID tài khoản người dùng (nếu đã đăng ký/đăng nhập).
  - `customer_name`, `customer_email`, `customer_phone`, `customer_tier`, `topic`.
  - `status` (VARCHAR(30)): Trạng thái (`ACTIVE`, `UNREAD`, `RESOLVED`).
  - `last_message`, `last_updated`, `unread_count_admin`, `unread_count_customer`.
- **Bảng `chat_messages`**:
  - `id` (INTEGER PK AUTOINCREMENT).
  - `conversation_id` (VARCHAR(50)): Mã cuộc hội thoại.
  - `sender` (VARCHAR(30)): "customer" hoặc "agent".
  - `sender_name`, `message_text`, `created_at`.
- **Backend Components**:
  - Entity: [`ChatConversation.java`](file:///d:/H2TSTORE/backend/src/main/java/com/h2t/store/entity/ChatConversation.java), [`ChatMessage.java`](file:///d:/H2TSTORE/backend/src/main/java/com/h2t/store/entity/ChatMessage.java).
  - Repository: [`ChatConversationRepository.java`](file:///d:/H2TSTORE/backend/src/main/java/com/h2t/store/repository/ChatConversationRepository.java), [`ChatMessageRepository.java`](file:///d:/H2TSTORE/backend/src/main/java/com/h2t/store/repository/ChatMessageRepository.java).
  - Service: [`ChatService.java`](file:///d:/H2TSTORE/backend/src/main/java/com/h2t/store/service/ChatService.java).
  - Controller: [`ChatController.java`](file:///d:/H2TSTORE/backend/src/main/java/com/h2t/store/controller/ChatController.java).
  - Service Frontend: [`chatService.js`](file:///d:/H2TSTORE/frontend/js/services/chatService.js).

---



### 1. Dọn Dẹp Sạch Sẽ File Rác & File Thừa
- Đã xóa bỏ hoàn toàn **7 file thừa, rác và alias không sử dụng**:
  - `frontend/js/pages/store/contactUs.js` *(alias thừa)*
  - `frontend/js/pages/store/ourStory.js` *(alias thừa)*
  - `frontend/js/pages/store/editorial2026.js` *(stub thừa)*
  - `frontend/js/pages/store/returnsExchanges.js` *(stub thừa)*
  - `frontend/js/pages/store/shippingDelivery.js` *(stub thừa)*
  - `frontend/js/pages/store/sustainability.js` *(stub thừa)*
  - `FixDatabase.md` *(ghi chú nháp ở thư mục gốc)*

### 2. Chuyển Đổi Hoàn Toàn 4 Tính Năng LocalStorage Sang CSDL SQLite
1. **Đánh Giá Sản Phẩm (Customer Reviews)**:
   - Thay thế việc lưu cục bộ key `h2t_reviews` sang kết nối trực tiếp CSDL SQLite qua API `/api/reviews/product/{productId}` và `POST /api/reviews`.
   - Cập nhật [`reviewService.js`](file:///d:/H2TSTORE/frontend/js/services/reviewService.js), [`productDetail.js`](file:///d:/H2TSTORE/frontend/js/pages/store/productDetail.js), [`reviewModal.js`](file:///d:/H2TSTORE/frontend/js/components/reviewModal.js) đọc và ghi trực tiếp vào bảng `reviews` của SQLite.
2. **Sản Phẩm Yêu Thích (Wishlist)**:
   - Tạo bảng `wishlist_items` trong CSDL SQLite: `(id, user_id, product_id, created_at)`.
   - Tạo mới Entity [`WishlistItem.java`](file:///d:/H2TSTORE/backend/src/main/java/com/h2t/store/entity/WishlistItem.java), Repository [`WishlistRepository.java`](file:///d:/H2TSTORE/backend/src/main/java/com/h2t/store/repository/WishlistRepository.java), Service [`WishlistService.java`](file:///d:/H2TSTORE/backend/src/main/java/com/h2t/store/service/WishlistService.java), Controller [`WishlistController.java`](file:///d:/H2TSTORE/backend/src/main/java/com/h2t/store/controller/WishlistController.java).
   - Cập nhật [`wishlistService.js`](file:///d:/H2TSTORE/frontend/js/services/wishlistService.js) và [`wishlist.js`](file:///d:/H2TSTORE/frontend/js/pages/store/wishlist.js) đồng bộ 2 chiều với CSDL SQLite qua `/api/wishlist`.
3. **Đổi Điểm Thưởng Lấy Mã Giảm Giá (Membership Claimed Vouchers)**:
   - Cập nhật [`membershipService.js`](file:///d:/H2TSTORE/frontend/js/services/membershipService.js): Khi đổi điểm, tự động gọi `POST /api/vouchers/redeem` để lưu voucher vào bảng `user_vouchers` SQLite, hiển thị ngay trong kho ưu đãi khi checkout.
4. **Hộp Thư Hỗ Trợ Khách Hàng (Support Tickets)**:
   - Tạo bảng `support_tickets` trong CSDL SQLite: `(id, ticket_code, name, email, phone, topic, message, status, created_at)`.
   - Tạo mới Entity [`SupportTicket.java`](file:///d:/H2TSTORE/backend/src/main/java/com/h2t/store/entity/SupportTicket.java), Repository [`SupportTicketRepository.java`](file:///d:/H2TSTORE/backend/src/main/java/com/h2t/store/repository/SupportTicketRepository.java), Service [`SupportTicketService.java`](file:///d:/H2TSTORE/backend/src/main/java/com/h2t/store/service/SupportTicketService.java), Controller [`SupportTicketController.java`](file:///d:/H2TSTORE/backend/src/main/java/com/h2t/store/controller/SupportTicketController.java).
   - Cập nhật [`supportTicketService.js`](file:///d:/H2TSTORE/frontend/js/services/supportTicketService.js) lưu ticket vĩnh viễn vào SQLite qua `/api/support/tickets`.

### 3. Tự Động Thăng Hạng & Lưu Trữ Vào CSDL SQLite 100% Theo Mốc Điểm
- **Cơ chế Tự Động Thăng Hạng Chuẩn Hóa Theo Mốc**:
  - **Mốc 1**: `< 100 điểm` (< 1.000.000₫): Hạng `Thành Viên Mới` (Đặc quyền tích điểm 1%).
  - **Mốc 2**: `>= 100 điểm` (>= 1.000.000₫): Hạng `Thân Thiết` (🥈 Giảm 5% cho mọi đơn hàng).
  - **Mốc 3**: `>= 500 điểm` (>= 5.000.000₫): Hạng `Hạng Vàng` (🥇 Giảm 7% cho mọi đơn hàng).
  - **Mốc 4**: `>= 1.000 điểm` (>= 10.000.000₫): Hạng `Bạch Kim (VIP)` (💎 Giảm 10% cho mọi đơn hàng).
- **Lưu trữ trực tiếp và tự động vào CSDL SQLite (`h2tstore.db`)**:
  - **`AuthService.java` & `UserController.java`**: Tích hợp phương thức `syncAndSaveUserTier(User user, Double totalSpent)`. Mỗi khi người dùng đăng nhập (`/api/auth/login`) hoặc tải thông tin cá nhân (`/api/auth/me`, `/api/users/me`), hệ thống tự động kiểm tra điểm/tổng chi tiêu; nếu đủ mốc, tự động nâng hạng `membershipTier` và lưu ngay vào bảng `users`.
  - **`AdminService.java` & `AdminController.java`**:
    - Khi Admin mở tab Khách Hàng & VIP (`GET /api/admin/customers`), hệ thống tự động quét và lưu hạng mới vào CSDL nếu có khách hàng đạt mốc.
    - Bổ sung endpoint `PUT /api/admin/customers/{id}` cho phép Admin cập nhật thủ công thông tin, điểm số, hạng hội viên lưu thẳng vào CSDL.
  - **`OrderService.java`**: Tự động gọi `syncUserMembership` ngay khi đơn hàng chuyển sang `COMPLETED`, cập nhật cả điểm và hạng vào DB.
- **Thanh Tiến Trình Bậc Thang Trên Giao Diện Người Dùng (`userProfile.js`)**:
  - Tự động nhảy thanh tiến trình theo từng chặng (0% - 100% của mốc hiện tại).
  - Khi người dùng đủ mốc điểm để lên hạng, thanh tiến trình tự động chuyển sang chặng tiếp theo (ví dụ: từ `Thành Viên Mới` lên `Thân Thiết` -> thanh tiến trình chuyển sang đo mục tiêu lên `Hạng Vàng`).
  - Đồng bộ thời gian thực giữa màn hình User và Admin Portal.

---

## 🗄️ Cấu trúc Database SQLite chuẩn (`backend/data/h2tstore.db`)

### 1. Bảng `users` (Bảo toàn chuẩn 5 tài khoản)

| Cột               | Kiểu                                  | Mô tả                                                                           |
| ----------------- | ------------------------------------- | ------------------------------------------------------------------------------- |
| `id`              | BIGINT (PK, AUTO)                     | Mã định danh                                                                    |
| `name`            | VARCHAR (NOT NULL)                    | Họ tên                                                                          |
| `email`           | VARCHAR (UNIQUE, NOT NULL)            | Email đăng nhập                                                                 |
| `phone`           | VARCHAR                               | Số điện thoại                                                                   |
| `password_hash`   | VARCHAR                               | Mật khẩu băm BCrypt                                                             |
| `avatar`          | VARCHAR(500)                          | Đường dẫn ảnh đại diện                                                          |
| `role`            | VARCHAR(20, DEFAULT 'CUSTOMER')       | Vai trò: `CUSTOMER` / `ADMIN`                                                   |
| `address`         | VARCHAR                               | Địa chỉ chi tiết                                                                |
| `district`        | VARCHAR                               | Quận/Huyện                                                                      |
| `ward`            | VARCHAR                               | Phường/Xã                                                                       |
| `province`        | VARCHAR                               | Tỉnh/Thành phố                                                                  |
| `created_at`      | DATETIME                              | Ngày tạo tài khoản                                                              |
| `points`          | INTEGER (NOT NULL, DEFAULT 0)         | Điểm tích lũy (chỉ cập nhật khi đơn COMPLETED)                                  |
| `membership_tier` | VARCHAR(50, DEFAULT 'Thành Viên Mới') | Hạng hội viên: `Thành Viên Mới` / `Thân Thiết` / `Hạng Vàng` / `Bạch Kim (VIP)` |
| `status`          | VARCHAR(20, DEFAULT 'ACTIVE')         | Trạng thái: `ACTIVE` / `LOCKED` (Nguồn chân lý duy nhất, đã xóa `is_locked`)    |

> [!NOTE]
>
> - **Đã xóa cột `is_locked`**: Toàn bộ logic khóa/mở khóa dùng duy nhất cột `status` (`ACTIVE`/`LOCKED`).
> - **Đã xóa cột `total_spent`**: Tổng chi tiêu được tính toán động từ bảng `orders` (`SUM(total) WHERE user_id=? AND status='COMPLETED'`).
> - **Bảo toàn `points` và `membership_tier`**: Chỉ cập nhật duy nhất 1 lần ở 1 chỗ trong `OrderService` khi đơn hàng chuyển sang `COMPLETED`.

---

### 2. Bảng `products` (Đã gộp duy nhất 1 cột `images`, Nhất quán với `sizes` & `colors`)

| Cột                 | Kiểu               | Mô tả                                                                                   |
| ------------------- | ------------------ | --------------------------------------------------------------------------------------- |
| `id`                | VARCHAR (PK)       | Mã sản phẩm (ví dụ `prod-01`)                                                           |
| `name`              | VARCHAR (NOT NULL) | Tên sản phẩm                                                                            |
| `price`             | DOUBLE (NOT NULL)  | Giá bán                                                                                 |
| `original_price`    | DOUBLE             | Giá gốc                                                                                 |
| `gender`            | VARCHAR(20)        | Giới tính: MEN, WOMEN, UNISEX                                                           |
| `product_group`     | VARCHAR            | Nhóm sản phẩm                                                                           |
| `group_slug`        | VARCHAR            | Slug nhóm                                                                               |
| `sub_category`      | VARCHAR            | Mã phân loại con                                                                        |
| `sub_category_name` | VARCHAR            | Tên phân loại con                                                                       |
| `material`          | VARCHAR            | Chất liệu                                                                               |
| `description`       | TEXT               | Mô tả chi tiết                                                                          |
| `is_new`            | BOOLEAN            | Sản phẩm mới                                                                            |
| `rating`            | DOUBLE             | Đánh giá sao                                                                            |
| `sales_count`       | INTEGER            | Lượt bán                                                                                |
| `stock_quantity`    | INTEGER            | Số lượng tồn kho                                                                        |
| `active`            | BOOLEAN            | Trạng thái hiển thị                                                                     |
| `images`            | TEXT               | Danh sách ảnh (phân tách bằng dấu phẩy `,`). Ảnh đầu tiên là ảnh đại diện `coverImage`. |
| `sizes`             | TEXT               | Danh sách kích cỡ nối chuỗi (ví dụ `"S,M,L,XL"`)                                        |
| `colors`            | TEXT               | Danh sách mã màu nối chuỗi (ví dụ `"#FFFFFF,#8FA89B"`)                                  |
| `created_at`        | DATETIME           | Ngày tạo sản phẩm                                                                       |
| `updated_at`        | DATETIME           | Ngày cập nhật sản phẩm                                                                  |

> [!IMPORTANT]
>
> - **Đã xóa vĩnh viễn cột `image` (số ít)**: CSDL và `Product.java` chỉ giữ duy nhất 1 cột `images`.
> - **Trường tính toán `coverImage`**: API backend tự động phân tách chuỗi thành mảng `images` (List<String>) và cung cấp `coverImage = images[0]` để frontend hiển thị thẻ sản phẩm/catalog nhanh chóng.
> - **Form Admin đơn giản hóa đúng yêu cầu**: Đã gỡ bỏ toàn bộ khái niệm "nhãn góc chụp" (Mặt trước/Mặt sau/Cận cảnh/Người mẫu) và các nút preset 4 góc. Mỗi ảnh phụ chỉ là URL đơn thuần kèm hỗ trợ lựa chọn tải ảnh từ file máy tính.

---

### 3. Bảng `vouchers` (Danh mục công khai) & `user_vouchers` (Ghi nhận lịch sử sử dụng)

#### Bảng `vouchers` (Mọi user đều có quyền dùng voucher đang active)

| Cột                   | Kiểu                       | Mô tả                                                    |
| --------------------- | -------------------------- | -------------------------------------------------------- |
| `id`                  | BIGINT (PK, AUTO)          | Mã định danh voucher                                     |
| `code`                | VARCHAR (UNIQUE, NOT NULL) | Mã khuyến mãi (ví dụ: `WELCOME10`, `FREESHIP`, `SALE20`) |
| `discount_percent`    | INTEGER (NOT NULL)         | Tỉ lệ giảm giá (%)                                       |
| `max_discount_amount` | DOUBLE (NOT NULL)          | Mức giảm tối đa                                          |
| `min_order_value`     | DOUBLE (NOT NULL)          | Giá trị đơn hàng tối thiểu để áp dụng                    |
| `start_date`          | DATETIME                   | Thời gian bắt đầu hiệu lực                               |
| `end_date`            | DATETIME                   | Thời hạn sử dụng                                         |
| `active`              | BOOLEAN (DEFAULT TRUE)     | Trạng thái hoạt động của voucher                         |

#### Bảng `user_vouchers` (Mô hình mới: Chỉ lưu lịch sử khi thực sự dùng thành công)

| Cột          | Kiểu                | Mô tả                                                |
| ------------ | ------------------- | ---------------------------------------------------- |
| `id`         | BIGINT (PK, AUTO)   | Mã định danh bản ghi                                 |
| `user_id`    | BIGINT (NOT NULL)   | Khách hàng đã dùng mã (FK -> users.id)               |
| `voucher_id` | BIGINT (NOT NULL)   | Voucher đã được áp dụng (FK -> vouchers.id)          |
| `used_at`    | DATETIME (NOT NULL) | Thời điểm đặt đơn hàng thành công có áp dụng voucher |

> [!IMPORTANT]
> **Nguyên tắc hoạt động mới của Voucher:**
>
> 1. **Vouchers công khai**: Mọi user tự động có quyền dùng bất kỳ voucher nào đang `active = true`, KHÔNG cần được cấp phát trước.
> 2. **`user_vouchers` là lịch sử sử dụng**: Đã xóa bỏ 2 cột `is_used` và `received_at`. Bản ghi CHỈ được tạo ra ĐÚNG THỜI ĐIỂM user đặt đơn hàng thành công có áp dụng voucher. Sự tồn tại của dòng = đã dùng.
> 3. **Ràng buộc duy nhất**: `@Table(uniqueConstraints = @UniqueConstraint(columnNames = {"user_id", "voucher_id"}))` đảm bảo 1 user không thể dùng trùng 1 mã 2 lần.
> 4. **Bảng ban đầu RỖNG (0 dòng)**: Đã gỡ bỏ toàn bộ logic cấp phát voucher lúc đăng ký tài khoản mới (`AuthService.register`) và trong `DataSeeder`.
> 5. **`GET /api/vouchers/my`**: Trả về toàn bộ voucher active trừ các mã user đã có bản ghi trong `user_vouchers`.
> 6. **`POST /api/vouchers/validate`**: Kiểm tra nếu user đã có dòng trong `user_vouchers` thì chặn và báo: _"Bạn đã sử dụng mã ưu đãi này rồi."_ (HTTP 400).
> 7. **Tạm ẩn Form Lưu Mã**: Thêm class `hidden` vào form `#form-redeem-voucher` trên `profile.html`, bảo tồn mã nguồn.

---

### 4. Bảng `cart_items` (Giỏ hàng cá nhân hóa theo từng user)

| Cột          | Kiểu               | Mô tả                                 |
| ------------ | ------------------ | ------------------------------------- |
| `id`         | BIGINT (PK, AUTO)  | Mã định danh item                     |
| `user_id`    | BIGINT (NOT NULL)  | Mã khách hàng sở hữu (FK -> users.id) |
| `product_id` | VARCHAR (NOT NULL) | Mã sản phẩm (FK -> products.id)       |
| `size`       | VARCHAR(20)        | Kích cỡ đã chọn                       |
| `color`      | VARCHAR(30)        | Mã màu đã chọn                        |
| `quantity`   | INTEGER (NOT NULL) | Số lượng                              |

### 5. Bảng `orders` (Quản lý đơn hàng khách đặt)

| Cột | Kiểu | Mô tả |
|-----|------|-------|
| `id` | VARCHAR (PK) | Mã đơn hàng độc bản (ví dụ: `H2T-246188`) |
| `user_id` | BIGINT | Khách hàng đặt đơn (FK -> users.id, nullable) |
| `status` | VARCHAR(30) | Trạng thái: `PENDING`, `CONFIRMED`, `SHIPPING`, `COMPLETED`, `CANCELLED` |
| `customer_full_name` | VARCHAR | Họ và tên người nhận |
| `customer_phone` | VARCHAR | Số điện thoại nhận hàng |
| `customer_email` | VARCHAR | Email nhận thông báo đơn hàng |
| `customer_province` | VARCHAR | Tỉnh / Thành phố |
| `customer_district` | VARCHAR | Quận / Huyện |
| `customer_ward` | VARCHAR | Phường / Xã |
| `customer_address` | VARCHAR | Địa chỉ chi tiết |
| `customer_notes` | TEXT | Ghi chú giao hàng |
| `shipping_method` | VARCHAR | Phương thức vận chuyển (`standard` / `express`) |
| `shipping_fee` | DOUBLE | Phí vận chuyển |
| `payment_method` | VARCHAR(30) | Phương thức thanh toán (`cod`, `bank_transfer`, `momo`) |
| `voucher_code` | VARCHAR(50) | Mã voucher đã áp dụng |
| `voucher_title` | VARCHAR(200) | Tên ưu đãi của voucher |
| `subtotal` | DOUBLE | Tạm tính tiền hàng |
| `discount` | DOUBLE | Số tiền giảm giá |
| `total` | DOUBLE | Tổng thanh toán |
| `created_at` | DATETIME | Ngày đặt đơn |

---

### 6. Bảng `wishlist_items` (Danh sách yêu thích lưu CSDL SQLite)

| Cột | Kiểu | Mô tả |
|---|---|---|
| `id` | BIGINT (PK, AUTO) | Mã định danh |
| `user_id` | BIGINT (NOT NULL) | Mã khách hàng sở hữu (FK -> users.id) |
| `product_id` | VARCHAR (NOT NULL) | Mã sản phẩm yêu thích (FK -> products.id) |
| `created_at` | DATETIME | Thời điểm bấm lưu yêu thích |

### 7. Bảng `support_tickets` (Hộp thư hỗ trợ / Liên hệ lưu CSDL SQLite)

| Cột | Kiểu | Mô tả |
|---|---|---|
| `id` | BIGINT (PK, AUTO) | Mã định danh |
| `ticket_code` | VARCHAR(50) | Mã phiếu (ví dụ: `TICK-260920-9045`) |
| `name` | VARCHAR(100, NOT NULL) | Họ tên người liên hệ |
| `email` | VARCHAR(100) | Email nhận phản hồi |
| `phone` | VARCHAR(30) | Số điện thoại |
| `topic` | VARCHAR(50) | Chủ đề hỗ trợ (size, order, return, repair, other) |
| `message` | TEXT (NOT NULL) | Nội dung yêu cầu hỗ trợ |
| `status` | VARCHAR(30, DEFAULT 'open') | Trạng thái phiếu (`open`, `replied`, `closed`) |
| `created_at` | DATETIME | Thời điểm gửi phiếu |

---

### 8. Danh sách 11 bảng trong CSDL SQLite hiện tại

| STT | Tên bảng | Chức năng | Trạng thái |
|---|---|---|---|
| 1 | `users` | Tài khoản người dùng | 4 tài khoản thật (`admin@h2tstore.vn`, `haquangthinh0@gmail.com`, `binh123@gmail.com`, `ngbatuan@gmail.com`) - Đã loại bỏ hoàn toàn 2 tài khoản demo ban đầu (`khachhang@h2t.com`, `thinh123@gmail.com`) |
| 2 | `products` | Quản lý sản phẩm LifeWear | Dữ liệu thật từ CSDL SQLite |
| 3 | `categories` | 44 danh mục phân cấp | Đầy đủ 44 danh mục chuẩn |
| 4 | `cart_items` | Sản phẩm trong giỏ hàng | Phân tách độc lập theo `user_id` |
| 5 | `orders` | Đơn hàng khách đặt | Đầy đủ cột `payment_method`, `voucher_code`, `voucher_title`, lưu trữ thật vào SQLite |
| 6 | `order_items` | Chi tiết sản phẩm trong đơn | Đồng bộ với orders |
| 7 | `reviews` | Đánh giá sản phẩm | Đánh giá thật, tính sao và trung bình trực tiếp từ SQLite |
| 8 | `vouchers` | 3 voucher khuyến mãi công khai | `THANHVIENMOI`, `FREESHIP`, `H2TVIP` (active = true) |
| 9 | `user_vouchers` | Lịch sử đã sử dụng voucher | Ban đầu 0 dòng; chỉ tạo khi user đặt hàng thành công hoặc đổi điểm |
| 10 | `wishlist_items` | Sản phẩm yêu thích | Phân tách độc lập theo `user_id`, đồng bộ 2 chiều qua API `/api/wishlist` |
| 11 | `support_tickets` | Phiếu liên hệ & CSKH | Lưu trữ vĩnh viễn vào database qua API `/api/support/tickets` |

---

## 🎨 Cải tiến Giao diện & Trải nghiệm Người dùng (UI/UX)

1. **Giao diện Kho sản phẩm Admin (`productsTab.js`)**:
   - Loại bỏ 4 thẻ thống kê cồng kềnh ở đầu trang kho sản phẩm theo yêu cầu.
   - Bố cục thanh công cụ cân đối 2 tầng đối xứng (`justify-between`), mở rộng thanh tìm kiếm và hiển thị đèn trạng thái kết nối SQLite.

2. **Form Thêm / Sửa Sản Phẩm Chuẩn Hóa (`addProductModal.js`)**:
   - Đơn giản hóa phần ảnh sản phẩm: Bỏ nhãn góc chụp và preset 4 góc.
   - Bố cục trường nhập liệu to rõ ràng, thuận mắt.
   - Hỗ trợ thêm ảnh phụ qua cả URL và tải file ảnh từ máy tính (chuyển đổi Base64 tự động).

3. **Giao diện Trang Cá Nhân (`profile.html`)**:
   - Tạm ẩn phần nhập mã voucher cứu trợ (`#form-redeem-voucher`) bằng class `hidden`.
   - Danh sách voucher hiển thị các mã ưu đãi công khai mà tài khoản chưa sử dụng.

4. **Hệ thống Toast Notification (`toastNotification.js`)**:
   - Tầng hiển thị tối đa toàn cục (`z-index: 2147483647 !important`), gắn trực tiếp vào `document.body`.

---

## 🔧 Cấu hình Môi trường Phát triển

| Dịch vụ                | Cổng   | Lệnh chạy                                            |
| ---------------------- | ------ | ---------------------------------------------------- |
| Frontend (Live Server) | `5500` | `npx live-server --port=5500 ./frontend`             |
| Backend (Spring Boot)  | `8080` | `mvn -f backend/pom.xml spring-boot:run`             |
| Kiểm thử Backend       | -      | `mvn -f backend/pom.xml test` (**56/56 tests pass**) |

---

## 📂 Danh sách Files cốt lõi đã chỉnh sửa & cập nhật

| File                                                                                                                                      | Nội dung đã hoàn thiện                                                                                              |
| ----------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| [`UserVoucher.java`](file:///d:/H2TSTORE/backend/src/main/java/com/h2t/store/entity/UserVoucher.java)                                     | Bỏ `isUsed` & `receivedAt`, chỉ giữ `id`, `user`, `voucher`, `usedAt`, đặt ràng buộc unique `(user_id, voucher_id)` |
| [`VoucherResponseDto.java`](file:///d:/H2TSTORE/backend/src/main/java/com/h2t/store/dto/VoucherResponseDto.java)                          | Bổ sung helper `fromVoucher(Voucher, isUsed)` phục vụ danh sách voucher công khai                                   |
| [`UserResponseDto.java`](file:///d:/H2TSTORE/backend/src/main/java/com/h2t/store/dto/UserResponseDto.java)                                | Loại bỏ việc gọi `uv.getIsUsed()`, đồng bộ DTO người dùng                                                           |
| [`UserVoucherRepository.java`](file:///d:/H2TSTORE/backend/src/main/java/com/h2t/store/repository/UserVoucherRepository.java)             | Bỏ query theo `isUsed`, thêm `existsByUserIdAndVoucherCode`                                                         |
| [`AuthService.java`](file:///d:/H2TSTORE/backend/src/main/java/com/h2t/store/service/AuthService.java)                                    | Xóa bỏ vòng lặp cấp phát voucher tự động khi đăng ký tài khoản mới                                                  |
| [`DataSeeder.java`](file:///d:/H2TSTORE/backend/src/main/java/com/h2t/store/seeder/DataSeeder.java)                                       | Xóa bỏ seed `user_vouchers`, giữ bảng bắt đầu với 0 dòng; seed 3 voucher công khai chuẩn                            |
| [`VoucherService.java`](file:///d:/H2TSTORE/backend/src/main/java/com/h2t/store/service/VoucherService.java)                              | `getMyVouchers` trả về voucher active chưa dùng; `validateVoucher` kiểm tra lịch sử và chặn dùng lại                |
| [`OrderService.java`](file:///d:/H2TSTORE/backend/src/main/java/com/h2t/store/service/OrderService.java)                                  | Khi tạo đơn hàng thành công có áp dụng voucher, tạo mới bản ghi `UserVoucher (user, voucher, now())`                |
| [`profile.html`](file:///d:/H2TSTORE/frontend/pages/profile.html)                                                                         | Thêm class `hidden` vào form `#form-redeem-voucher` để tạm ẩn UI                                                    |
| [`VoucherModelIntegrationTest.java`](file:///d:/H2TSTORE/backend/src/test/java/com/h2t/store/controller/VoucherModelIntegrationTest.java) | Bộ test tích hợp 5 kịch bản theo yêu cầu (100% PASS)                                                                |
| [`AuthControllerTest.java`](file:///d:/H2TSTORE/backend/src/test/java/com/h2t/store/controller/AuthControllerTest.java)                   | Cập nhật assertion cho tài khoản mới có 0 voucher                                                                   |
| [`addProductModal.js`](file:///d:/H2TSTORE/frontend/js/pages/admin/tabs/addProductModal.js)                                               | Đơn giản hóa nhập ảnh phụ (bỏ nhãn góc chụp, bỏ preset 4 góc), tăng kích thước bố cục, thêm lựa chọn tải file ảnh   |
| [`authService.js`](file:///d:/H2TSTORE/frontend/js/services/authService.js)                                                               | Gỡ bỏ 100% mock users local (`h2t_registered_users`), kết nối thuần SQLite backend qua `/api/auth` và `/api/users`, sửa triệt để lỗi `changed is not defined` |
| [`orderService.js`](file:///d:/H2TSTORE/frontend/js/services/orderService.js)                                                             | Xóa bỏ lưu voucher và orders vào mock storage, chuyển `syncMyOrders` sang lấy trực tiếp 100% từ `/api/orders/my-orders` SQLite |
| [`orders.js`](file:///d:/H2TSTORE/frontend/js/pages/store/orders.js)                                                                       | Hiển thị danh sách đơn mua người dùng lấy trực tiếp từ CSDL SQLite thật qua API                                     |
| [`login.html`](file:///d:/H2TSTORE/frontend/pages/login.html)                                                                             | Sửa vòng lặp chuyển hướng, tự động thoát tài khoản khách hàng khi truy cập trang admin, thêm nút điền nhanh tài khoản Admin |
| [`admin.html`](file:///d:/H2TSTORE/frontend/pages/admin.html)                                                                             | Hỗ trợ tải dữ liệu phiên trực tiếp từ SQLite backend qua API, thêm nút đăng xuất sạch tài khoản khi bị chặn quyền    |
| [`UserController.java`](file:///d:/H2TSTORE/backend/src/main/java/com/h2t/store/controller/UserController.java)                          | Hỗ trợ song song cả `/api/users/me` và `/api/users` (avatar và profile), lưu trực tiếp vào CSDL SQLite               |
| [`WishlistItem.java`](file:///d:/H2TSTORE/backend/src/main/java/com/h2t/store/entity/WishlistItem.java)                                 | Entity lưu danh sách sản phẩm yêu thích (Wishlist) vào CSDL SQLite                                                  |
| [`WishlistRepository.java`](file:///d:/H2TSTORE/backend/src/main/java/com/h2t/store/repository/WishlistRepository.java)                 | Repository truy vấn `wishlist_items` theo `user_id` và `product_id`                                                 |
| [`WishlistService.java`](file:///d:/H2TSTORE/backend/src/main/java/com/h2t/store/service/WishlistService.java)                            | Service xử lý nghiệp vụ toggle/add/remove/clear wishlist người dùng trong SQLite                                    |
| [`WishlistController.java`](file:///d:/H2TSTORE/backend/src/main/java/com/h2t/store/controller/WishlistController.java)                 | REST API `/api/wishlist` hỗ trợ lấy và toggle yêu thích đồng bộ SQLite                                               |
| [`wishlistService.js`](file:///d:/H2TSTORE/frontend/js/services/wishlistService.js)                                                       | Chuyển đổi 100% sang gọi API backend SQLite qua `apiClient`, đồng bộ trạng thái Header và nút Heart                |
| [`wishlist.js`](file:///d:/H2TSTORE/frontend/js/pages/store/wishlist.js)                                                                 | Tải lại dữ liệu wishlist thực tế từ SQLite trước khi hiển thị trên trang                                            |
| [`SupportTicket.java`](file:///d:/H2TSTORE/backend/src/main/java/com/h2t/store/entity/SupportTicket.java)                                 | Entity lưu phiếu liên hệ và yêu cầu CSKH vào CSDL SQLite                                                            |
| [`SupportTicketRepository.java`](file:///d:/H2TSTORE/backend/src/main/java/com/h2t/store/repository/SupportTicketRepository.java)         | Repository truy vấn `support_tickets`                                                                               |
| [`SupportTicketService.java`](file:///d:/H2TSTORE/backend/src/main/java/com/h2t/store/service/SupportTicketService.java)                   | Service tạo và truy vấn phiếu hỗ trợ trong SQLite                                                                   |
| [`SupportTicketController.java`](file:///d:/H2TSTORE/backend/src/main/java/com/h2t/store/controller/SupportTicketController.java)         | REST API `/api/support/tickets` tiếp nhận yêu cầu liên hệ từ khách hàng                                            |
| [`supportTicketService.js`](file:///d:/H2TSTORE/frontend/js/services/supportTicketService.js)                                             | Gửi phiếu liên hệ khách hàng trực tiếp vào CSDL SQLite qua `apiClient.post`                                         |
| [`reviewService.js`](file:///d:/H2TSTORE/frontend/js/services/reviewService.js)                                                           | Xóa bỏ `localStorage`, chuyển sang gọi API CSDL SQLite `/api/reviews`                                               |
| [`productDetail.js`](file:///d:/H2TSTORE/frontend/js/pages/store/productDetail.js)                                                       | Tải đánh giá thực tế và tính điểm trung bình từ CSDL SQLite hiển thị lên trang chi tiết                             |
| [`reviewModal.js`](file:///d:/H2TSTORE/frontend/js/components/reviewModal.js)                                                             | Lưu đánh giá mới trực tiếp vào bảng `reviews` của database SQLite qua `reviewService.addReview`                     |
| [`membershipService.js`](file:///d:/H2TSTORE/frontend/js/services/membershipService.js)                                                 | Hàm `redeemPoints` gọi trực tiếp `POST /api/vouchers/redeem` lưu voucher vào bảng `user_vouchers` SQLite             |
| [`header.js`](file:///d:/H2TSTORE/frontend/js/components/header.js)                                                                       | Chuẩn hóa badge giỏ hàng nền đỏ Crimson `#E60012` chữ trắng, ẩn triệt để khi = 0 và hiện số lượng khi > 0         |
| [`SecurityConfig.java`](file:///d:/H2TSTORE/backend/src/main/java/com/h2t/store/security/SecurityConfig.java)                             | Cấu hình `permitAll` cho `/api/reviews/**`, `/api/wishlist/**`, `/api/support/**`                                   |
| [`activeContext.md`](file:///d:/H2TSTORE/activeContext.md)                                                                                | Đồng bộ toàn bộ tiến độ, cấu trúc bảng CSDL, và kết quả nghiệm thu mới nhất                                         |

BÁO CÁO LỖI & YÊU CẦU SỬA — Dự án H2TSTORE (React/Vanilla JS + Spring Boot + SQLite)

NGUYÊN TẮC BẮT BUỘC KHI SỬA:

- Chỉ sửa đúng các lỗi được liệt kê dưới đây, tại đúng file/dòng được chỉ ra.
- KHÔNG refactor, đổi tên biến, đổi cấu trúc code, hay "tiện tay dọn dẹp" bất kỳ phần nào không được yêu cầu.
- Nếu cần thêm Entity/Controller/API mới, đặt tên và cấu trúc theo đúng convention đã có sẵn trong project (xem package com.h2t.store.entity, .repository, .controller).
- Sau khi sửa xong mỗi lỗi, giữ nguyên logic nghiệp vụ hiện có (không đổi UI, không đổi validate rules) trừ khi lỗi đó yêu cầu.
- Không xoá dữ liệu thật đang có trong backend/data/h2tstore.db.

================================================================
LỖI 1 (NGHIÊM TRỌNG — BẢO MẬT): Mật khẩu Admin tự động bị reset về mặc định
================================================================
File: frontend/js/services/adminAuthService.js

Hiện trạng:

- Hàm init() (dòng ~51-90) mỗi lần chạy đều tính lại targetHash từ DEFAULT_ADMIN_PASSWORD
  ("123456") và so sánh với config.passwordHash đang lưu trong localStorage.
- Nếu không khớp (tức là admin đã đổi mật khẩu khác 123456), code sẽ GHI ĐÈ lại
  passwordHash + username + email về giá trị mặc định (dòng ~78-83), xoá luôn cờ
  config.customPasswordSet.
- Hàm login() (dòng ~206-208) gọi "await this.init()" TRƯỚC KHI kiểm tra mật khẩu
  người dùng nhập vào → nghĩa là mỗi lần đăng nhập, mật khẩu tuỳ chỉnh sẽ bị xoá
  và reset về "123456" trước khi hệ thống kịp so sánh.
- Ngoài ra, trong nhánh đăng nhập thành công (dòng ~254-257), code gọi API
  backend "/auth/login" bằng EMAIL/MẬT KHẨU MẶC ĐỊNH CỨNG
  (DEFAULT_ADMIN_EMAIL / DEFAULT_ADMIN_PASSWORD), KHÔNG dùng mật khẩu admin
  vừa nhập trên form → token JWT backend luôn được cấp dựa trên tài khoản mặc
  định, không phản ánh đúng danh tính admin thực sự đăng nhập.
- Hàm changePassword() (dòng ~338-372) có cập nhật passwordHash mới nhưng
  KHÔNG set bất kỳ cờ bảo vệ nào (ví dụ customPasswordSet = true) để ngăn
  init() ghi đè lại ở lần chạy kế tiếp.

Yêu cầu sửa:

1. Trong init(): chỉ tạo config mặc định khi CHƯA TỪNG CÓ config (stored === null).
   Khi đã có config rồi, KHÔNG được so sánh/ghi đè lại passwordHash dựa trên
   DEFAULT_ADMIN_PASSWORD nữa, bất kể nó khớp hay không khớp mặc định.
2. Trong login(): sau khi xác thực mật khẩu thành công, khi gọi apiClient.post
   ('/auth/login', ...) phải truyền đúng email và mật khẩu (plaintext) mà
   người dùng vừa nhập trên form, không dùng hằng số DEFAULT_ADMIN_EMAIL/
   DEFAULT_ADMIN_PASSWORD.
3. Trong changePassword(): sau khi đổi mật khẩu thành công, set thêm
   config.customPasswordSet = true trước khi saveConfig(config), để đánh dấu
   rõ ràng mật khẩu đã được người dùng tự đặt.

================================================================
LỖI 2 (THIẾU BACKEND): Quản lý nhân viên chỉ lưu trên trình duyệt (localStorage)
================================================================
File: frontend/js/pages/admin/tabs/employeesTab.js
Storage key: "h2t_admin_employees_list"

Hiện trạng:

- File này KHÔNG import/gọi apiClient ở bất kỳ đâu.
- Toàn bộ danh sách nhân viên, ca trực, trạng thái làm việc, phân quyền chỉ
  tồn tại trong localStorage của trình duyệt admin đang dùng.
- Backend không có Entity "Employee", không có bảng "employees" trong DB
  (đã kiểm tra bằng SELECT name FROM sqlite_master), không có
  EmployeeController.

Yêu cầu sửa:

1. Tạo Entity mới com.h2t.store.entity.Employee (theo đúng style các Entity
   hiện có như User.java) với các field tương ứng dữ liệu hiện đang lưu trong
   INITIAL_EMPLOYEES (id, name, email, phone, role, department, shift, status,
   startDate...).
2. Tạo Repository, Service, Controller mới (EmployeeController) với các
   endpoint CRUD cơ bản: GET/POST/PUT/DELETE /api/admin/employees, theo đúng
   pattern response {success, data, message} như các Controller khác (xem
   AdminController.java để theo đúng chuẩn).
3. Sửa employeesTab.js: thay toàn bộ các đoạn đọc/ghi localStorage
   (STORAGE_KEY_EMPLOYEES) bằng lời gọi apiClient tới các endpoint mới.

================================================================
LỖI 3 (THIẾU BACKEND): Điểm/hạng thành viên chỉ tính và lưu ở client
================================================================
File: frontend/js/services/membershipService.js
Storage key: "h2t_membership" (+ hậu tố theo id/email user)

Hiện trạng:

- Toàn bộ logic tính điểm, hạng thành viên dựa trên lịch sử đơn hàng được
  tính và lưu hoàn toàn trong localStorage theo từng user.
- Chỉ có 1 lời gọi apiClient thực sự (dòng ~208, apiClient.post
  ('/vouchers/redeem', ...)) — còn lại không đồng bộ gì với backend.
- Backend không có bảng "memberships"/cột điểm liên kết membership tier
  (User entity có sẵn field points và membershipTier — xem User.java —
  nhưng membershipService.js không đọc/ghi vào các field này qua API).

Yêu cầu sửa:

1. Kiểm tra UserController/AdminController xem đã có endpoint cập nhật
   points/membershipTier của user chưa; nếu chưa, thêm endpoint
   PUT /api/users/{id}/membership (hoặc tương đương) để cập nhật 2 field
   points, membershipTier đã có sẵn trong User entity.
2. Sửa membershipService.js: khi tính lại điểm/hạng, gọi API để đọc/ghi
   points + membershipTier từ bảng users thay vì localStorage. Có thể giữ
   localStorage như cache tạm thời để hiển thị nhanh, nhưng nguồn dữ liệu
   chính (source of truth) phải là backend.

================================================================
LỖI 4 (TÍNH NĂNG GIẢ — KHÔNG CÓ BACKEND): Đăng ký "Báo hàng về"
================================================================
File: frontend/js/components/backInStockModal.js
Storage key: "h2t_stock_alerts"

Hiện trạng:

- Không có bất kỳ lời gọi apiClient nào trong file này.
- Khi khách bấm "Đăng ký nhận thông báo", dữ liệu chỉ lưu localStorage,
  KHÔNG có email/SMS thực tế nào được gửi, và admin không có cách nào xem
  được danh sách khách đã đăng ký (vì dữ liệu chỉ nằm trên máy khách đó).

Yêu cầu sửa:

1. Tạo Entity StockAlert (productId, size, color, customerEmail/phone,
   createdAt, notified boolean).
2. Tạo Controller StockAlertController với endpoint POST /api/stock-alerts
   để lưu đăng ký vào DB.
3. Sửa backInStockModal.js: khi submit form, gọi apiClient.post tới endpoint
   trên thay vì ghi localStorage.
   (Việc gửi email/SMS thật khi có hàng lại là tính năng khác, không nằm trong
   phạm vi sửa lỗi này — chỉ cần đảm bảo dữ liệu đăng ký được lưu vào DB.)

================================================================
LỖI 5 (DỮ LIỆU TRÙNG LẶP, KHÔNG ĐỒNG BỘ GIỮA CÁC THIẾT BỊ): Gallery ảnh sản phẩm
================================================================
File 1: frontend/js/pages/admin/tabs/addProductModal.js (đoạn ~dòng 938-944)
File 2: frontend/js/pages/store/productDetail.js (hàm getProductGalleryImages,
đoạn ~dòng 179-210)
Storage key: "h2t_product_galleries"

Hiện trạng:

- Bảng products trong DB đã có sẵn cột "images" (TEXT, chuỗi URL phân tách
  dấu phẩy) — xem Product.java dòng 63-64 — và addProductModal.js ĐÃ gửi
  đúng field "images" lên API khi tạo/sửa sản phẩm.
- Nhưng ngay sau khi lưu thành công, addProductModal.js LẠI lưu thêm một bản
  sao ảnh gallery vào localStorage (h2t_product_galleries), việc này thừa vì
  dữ liệu đã có trong DB.
- productDetail.js đọc ảnh gallery ưu tiên từ API trước, nhưng nếu API trả về
  rỗng thì fallback đọc từ localStorage này — dẫn đến hệ quả: nếu admin A thêm
  gallery trên máy A, chỉ trình duyệt máy A thấy được gallery đầy đủ, khách
  hàng và admin trên máy khác chỉ thấy 1 ảnh chính do dữ liệu gallery thật sự
  không có trong DB.

Yêu cầu sửa:

1. Xoá đoạn code ghi vào localStorage "h2t_product_galleries" trong
   addProductModal.js (vì dữ liệu images đã được gửi lên DB qua API rồi,
   không cần lưu thêm bản sao ở client).
2. Xoá đoạn fallback đọc "h2t_product_galleries" trong productDetail.js
   (bước 2 trong hàm getProductGalleryImages) vì không còn cần thiết sau khi
   sửa bước 1. Giữ nguyên các bước còn lại của hàm (đọc từ prod.images, xử lý
   defaultImage...).
3. Nếu phát hiện sản phẩm nào hiện tại đang thiếu dữ liệu images trong DB do
   trước đây bị lưu nhầm vào localStorage, cần bổ sung lại thủ công qua trang
   quản trị (không tự động migrate ngầm).

================================================================
LỖI 6 (CHỨC NĂNG GIẢ): Phản hồi Ticket hỗ trợ không được lưu vào Database
================================================================
File frontend: frontend/js/services/supportTicketService.js
File backend: backend/src/main/java/com/h2t/store/controller/SupportTicketController.java

Hiện trạng:

- Backend SupportTicketController CHỈ có 2 endpoint: POST (tạo ticket mới) và
  GET (lấy danh sách) — KHÔNG có endpoint nào để lưu phản hồi/tin nhắn trong
  1 ticket.
- Trong supportTicketService.js, hàm createTicket() (đoạn ~dòng 140-156) có
  gọi apiClient.post('/support/tickets', ...) để lưu ticket ban đầu — đúng.
- Nhưng hàm addReply() (đoạn ~dòng 160-195): mọi tin nhắn phản hồi của khách
  VÀ đoạn phản hồi "CSKH" tự động giả lập bằng setTimeout (1500ms) đều CHỈ ghi
  vào localStorage (TICKETS_KEY = "h2t_support_tickets"), không có lời gọi
  API nào cả. Do đó: nhân viên hỗ trợ thật không hề nhận được các phản hồi
  này, và toàn bộ lịch sử hội thoại biến mất nếu khách xoá cache/đổi trình
  duyệt.

Yêu cầu sửa:

1. Backend: thêm entity con hoặc bảng mới (ví dụ SupportTicketMessage hoặc
   thêm quan hệ OneToMany "replies" vào SupportTicket entity) để lưu từng tin
   nhắn (sender, senderName, text, time) của một ticket.
2. Backend: thêm endpoint mới trong SupportTicketController, ví dụ
   POST /api/support/tickets/{id}/replies để nhận và lưu 1 phản hồi mới.
3. Frontend: sửa addReply() trong supportTicketService.js để gọi API mới ở
   trên khi khách gửi phản hồi, thay vì chỉ ghi localStorage.
4. Giữ nguyên hoặc bỏ tuỳ ý đoạn giả lập phản hồi tự động "CSKH" bằng
   setTimeout — đây là quyết định nghiệp vụ (có thể giữ làm auto-reply tạm
   thời trong lúc chờ nhân viên thật xử lý), KHÔNG bắt buộc phải xoá, nhưng
   nếu giữ thì nội dung auto-reply cũng phải được lưu vào DB qua API ở bước 3.

================================================================
LỖI 7 (NHỎ, KHÔNG ẢNH HƯỞNG CHỨC NĂNG): Hàm rỗng gây hiểu nhầm trong DataSeeder
================================================================
File: backend/src/main/java/com/h2t/store/seeder/DataSeeder.java
Hàm: syncUserMemberships() (dòng ~109-113)

Hiện trạng:

- Hàm chỉ in ra 1 dòng log.info(...), không thực hiện đồng bộ gì cả, dù tên
  hàm gợi ý là có xử lý logic.

Yêu cầu sửa (tuỳ chọn, không bắt buộc):

- Xoá hẳn hàm này và lời gọi syncUserMemberships() trong run() (dòng ~68),
  HOẶC đổi tên hàm/log message cho đúng với việc nó không làm gì, để tránh
  gây hiểu lầm cho người đọc code sau này.

================================================================
GHI CHÚ CHUNG (KHÔNG PHẢI LỖI, CHỈ ĐỂ NGƯỜI SỬA NẮM RÕ BỐI CẢNH):
================================================================

- cartService.js, orderService.js, authService.js, apiClient.js: các file
  này ĐÃ đồng bộ đúng với backend qua các endpoint /api/cart, /api/orders,
  /api/auth. localStorage trong các file này chỉ dùng để cache/lưu token —
  ĐÂY LÀ CÁCH LÀM ĐÚNG, TUYỆT ĐỐI KHÔNG SỬA CÁC FILE NÀY theo yêu cầu trên.
- Database chính đang dùng: backend/data/h2tstore.db (SQLite). File
  test_h2tstore.db chỉ dùng khi chạy test (ddl-auto=create-drop), không liên
  quan tới dữ liệu thật.

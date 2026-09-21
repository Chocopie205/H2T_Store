# Trạng thái hiện tại của dự án H2TSTORE

## 📌 Cập nhật gần nhất: Hoàn Thành Giai Đoạn 1 - Bảo Mật, Phân Quyền & Chuẩn Hóa API (21/09/2026)

### [Đã hoàn thành]:
- **Giai đoạn 0 (Khảo sát, Baseline & Mốc phục hồi an toàn)**:
  - Khảo sát mã nguồn, lưu giữ nguyên vẹn working tree uncommitted (không tự ý commit).
  - Sao lưu toàn bộ working tree React frontend ra ngoài repo: `..\H2TSTORE_frontend_before_fixlocal` (bỏ `node_modules`).
  - Sao lưu baseline backend source ra ngoài repo: `..\H2TSTORE_backend_src_baseline` (đã xác minh `git diff --no-index` rỗng 100%).
  - Ghi nhận baseline git status của backend: `..\H2TSTORE_backend_baseline_status.txt`.
  - Sao lưu CSDL SQLite: `..\H2TSTORE_db_backup\h2tstore.db.bak_before_fixlocal`.
  - Ghi nhận SHA-256 baseline của `backend/data/h2tstore.db`: `114C086018E7D51C0369E70E64799BACBEEA012DA53BC0F99E2D157070F2F53B`.
  - Tạo tài liệu audit dữ liệu: `frontend/DATA_SOURCE_AUDIT.md`.
- **Giai đoạn 1 (Bảo mật, Phân quyền & Chuẩn hóa API - Mục 2-4 Bổ sung 2)**:
  - **A-01 + A-04 (Vá lỗ hổng leo quyền)**:
    - Xây dựng một hàm duy nhất `isAdminRole(role)` (`String(role || '').toUpperCase() === 'ADMIN'`), hỗ trợ cả role chữ thường trong session lẫn chữ hoa từ backend.
    - Cập nhật `isUserAdmin(user)` chỉ dựa vào `isAdminRole(user.role)`, loại bỏ hoàn toàn các nhánh so khớp email/username (`admin@h2tstore.vn`, `'admin'`).
    - Rà soát và xóa sạch 100% so khớp email/username admin cứng tại: `Header.jsx`, `LoginPage.jsx`, `AdminPage.jsx`, `cartService.js`, `wishlistService.js`, `WishlistPage.jsx`, `ProfilePage.jsx`, `cacheManager.js`, `authService.js`, `AdminLayout.jsx`, `SecurityTab.jsx`.
    - Thêm `getAdminAuthHeaders()` và `handleAdminSessionExpired()`: Xóa bỏ hoàn toàn luồng tự login ngầm bằng mật khẩu admin `123456` viết cứng tại các tab admin (`DashboardTab.jsx`, `OrdersTab.jsx`, `AnalyticsTab.jsx`, `ReviewsModerationTab.jsx`, `CustomersTab.jsx`).
    - Viết unit test chứng minh kịch bản tấn công: Đăng ký email `admin@test.local`, username `admin`, role `customer` -> **không** vào được `/admin`, không có request ngầm.
  - **A-02 (Dọn dẹp mã chết trong `adminAuthService.js`)**:
    - Xóa bỏ logic đăng nhập giả lập cục bộ chết (hash SHA-256, `DEFAULT_ADMIN_PASSWORD`, token giả `adm_jwt_*`/`adm_jwt_sync_*`, khóa `h2t_admin_security_store`).
    - Giữ lại các API thực sự cần thiết (`getCurrentAdmin`, `getConfig`, `getAuditLogs`, `logAudit`, `updateProfile`, `changePassword`, `logout`). `logout` gọi trực tiếp `authService.logout(false)`.
  - **Mục 4 (Gỡ bỏ thông tin mật khẩu lộ công khai trên giao diện)**:
    - `LoginPage.jsx`: Gỡ bỏ khung gợi ý và nút tự điền `admin@h2tstore.vn / 123456`. Thay bằng thông báo nhắc nhở trung tính.
    - `AdminPage.jsx`: Gỡ bỏ dòng thông tin `(admin@h2tstore.vn / 123456)`.
    - `grep -rnw "123456" frontend/src`: Kết quả **0 matches** (đã xóa sạch 100% mật khẩu cứng).
    - `grep -rn "admin@h2tstore.vn" frontend/src`: Kết quả **0 matches** trong mã nguồn chạy.
  - **S-04 (Báo thành công giả & Mật khẩu mặc định tại `CustomersTab.jsx`)**:
    - `handleResetPassword`: Chuyển sang thông báo trung tính *"Chức năng này hiện chưa khả dụng."* (BE-GAP, backend chưa có endpoint đặt lại mật khẩu); bỏ chữ `(123456)` khỏi tooltip nút.
    - Form thêm khách hàng: Bỏ mật khẩu mặc định `123456` và `|| '123456'`. Bắt buộc admin nhập mật khẩu tối thiểu 6 ký tự. Ghi nhận trường "hạng thành viên" không được backend lưu.
  - **U-01, U-02, U-03 (Chuẩn hóa `apiClient` & Upload file)**:
    - Bổ sung `apiClient.uploadFile(endpoint, formData, options)` hỗ trợ `multipart/form-data` tự sinh boundary hợp lệ.
    - Cập nhật `AddProductModal.jsx`: Chuyển từ raw `fetch('http://localhost:8080/api/upload')` sang `apiClient.uploadFile('/upload', formData)`.
    - Cập nhật `CustomersTab.jsx`: Chuyển các lệnh `fetch` sang `apiClient.put` / `apiClient.delete` với headers xác thực chuẩn.
    - Chuẩn hóa base URL theo biến môi trường `VITE_API_BASE_URL` trong `apiEndpoints.js` và tạo `frontend/.env.example`.
  - **Biên dịch & Kiểm tra toàn vẹn**:
    - `npm run build` trong `frontend/` thành công 100% (0 lỗi).
    - `git diff --no-index backend/src ../H2TSTORE_backend_src_baseline`: Khớp 100% (không sửa bất kỳ dòng Java nào).
    - `git status --porcelain -- backend`: Khớp 100% với baseline.
    - Hash SHA-256 của `backend/data/h2tstore.db`: `114C086018E7D51C0369E70E64799BACBEEA012DA53BC0F99E2D157070F2F53B` (nguyên vẹn 100%).

- **Sửa lỗi sự cố hiển thị (ErrorBoundary) & Vòng lặp đăng xuất khi đổi tài khoản (21/09/2026)**:
  - **Sự cố 1 (Lỗi trắng trang "Đã Xảy Ra Sự Cố Hiển Thị" do `toast.js`)**:
    - Nguyên nhân: `showToast` trong `toast.js` chứa lệnh `else if (container.parentElement !== document.body) document.body.appendChild(container);`. Node DOM `<div id="toast-container">` vốn do React render và quản lý trong `StoreLayout.jsx`. Khi gọi `showToast` lúc đăng xuất hoặc đăng nhập, lệnh `appendChild` đã tự ý nhổ phần tử này ra khỏi cây DOM của React gắn sang `body`. Khi React re-render, cây ảo bị lệch với cây thật, gây ngoại lệ DOM `NotFoundError: Failed to execute 'removeChild' on 'Node'` khiến `ErrorBoundary` bị kích hoạt.
    - Xử lý: Gỡ bỏ việc chuyển cha DOM của `container`. Giữ nguyên vị trí container do React quản lý để không bao giờ phá vỡ cây ảo của React.
  - **Sự cố 2 (Không thể đăng nhập vào nick khác sau khi đăng xuất do dính `redirect=admin.html`)**:
    - Nguyên nhân: Khi đăng xuất admin, hệ thống chuyển hướng người dùng về `/login?redirect=admin.html`. Khi người dùng nhập tài khoản khách hàng (role `CUSTOMER`), trang `LoginPage.jsx` phát hiện `redirectParam === 'admin.html'` nên lập tức kích hoạt `authService.logout(false)` trong `useEffect`, dẫn đến tài khoản khách hàng vừa đăng nhập xong bị logout ngay tức khắc.
    - Xử lý: Chuẩn hóa luồng đăng xuất trong `AdminLayout.jsx`, `AdminPage.jsx`, `SecurityTab.jsx`, `adminAuthService.js` chuyển về `/login` sạch (không gắn `?redirect=admin.html`). Cập nhật `LoginPage.jsx`: nếu tài khoản khách hàng đăng nhập khi URL có `redirect=admin.html`, chuyển hướng họ an toàn về `/profile` và hiển thị thông báo thân thiện thay vì tự động cưỡng chế đăng xuất.
  - **Tối ưu & nâng cấp giao diện chọn Size & Trạng thái tồn kho tại `ProductDetailPage.jsx` (21/09/2026)**:
    - Đồng bộ hóa toàn diện hàng nút chọn kích cỡ (`S`, `M`, `L`, `XL`): Thiết kế dạng ô LifeWear đồng kích thước (`min-w-[54px] sm:min-w-[62px] h-11 sm:h-12 rounded-xl`), căn giữa chữ size sắc nét, thanh thoát.
    - Loại bỏ sự lộn xộn từ các chấm xanh (`● Còn 16`, `● Còn 17`) gây chói mắt và lặp từ "Còn" ở từng nút.
    - Chuyển thông tin tồn kho thời gian thực sang huy hiệu đồng bộ (`Còn 16 sản phẩm` / `Chỉ còn X sp` / `Hết hàng`) đặt trang nhã ngay cạnh nhãn `Kích cỡ: S` và trong thẻ trạng thái tồn kho thời gian thực bên dưới.
    - Hiển thị trạng thái hết hàng tinh tế (`line-through` + tag `Hết`) và cảnh báo sắp hết hàng (chấm cam nổi tinh tế).
    - Thay thế toàn bộ emoji icon (`📦`, `⚡`, `🚫`) bằng bộ icon Vector SVG tối giản, sắc nét.

  - **Sửa lỗi nút Trái tim (Yêu thích) chuyển đỏ và giữ nguyên màu đỏ khi chưa đăng nhập (21/09/2026)**:
    - Nguyên nhân: `wishlistService.toggleWishlist` là hàm bất đồng bộ (`async`), trả về một `Promise`. Tại `ProductDetailPage.jsx`, hàm `handleToggleWishlist` gọi `setIsWishlisted(saved)` đồng bộ mà không có `await`. Vì một đối tượng `Promise` trong JavaScript luôn mang giá trị chân lý (`truthy`), React lập tức cập nhật state `isWishlisted = Promise` khiến nút chuyển sang màu đỏ (`#E60012` / `text-crimson`). Sau đó `wishlistService` phát hiện chưa đăng nhập và trả về `false`, nhưng do không được `await`, state không bao giờ được cập nhật lại về `false` và bị kẹt màu đỏ vĩnh viễn.
    - Xử lý: Chuyển `handleToggleWishlist` sang hàm `async / await` chuẩn; bổ sung kiểm tra `authService.getCurrentUser()`, đảm bảo khi chưa đăng nhập thì `isWishlisted` luôn giữ nguyên `false`. Đồng thời trong `wishlistService.js`, phát thông điệp `notifyWishlistUpdated(productId, false)` để toàn bộ nút tim trên toàn hệ thống (`ProductCard.jsx`, thanh dính mobile...) tự động giữ nguyên màu mặc định.

  - **Chuẩn hóa toàn diện hệ thống Category & Product (Single Source of Truth) (22/09/2026)**:
    - **Cơ sở dữ liệu SQLite**:
      - Tái cấu trúc bảng `categories` thành 51 dòng chuẩn (3 roots: MEN, WOMEN, UNISEX; 12 nhóm: 4 Nam, 4 Nữ, 4 Phụ kiện; 36 danh mục lá).
      - Xóa bỏ hậu tố `-nam`/`-nu` khỏi các slug; tách Phụ kiện thành 4 nhóm chuẩn (`tui-balo`, `mu-non`, `that-lung-vi`, `giay-dep-vo`) và bổ sung 4 danh mục phụ kiện còn thiếu (`tui-deo-cheo`, `mu-bucket`, `vi-da-nho-gon`, `tat-khang-khuan`).
      - Bổ sung cột khóa ngoại `category_id` vào bảng `products` tham chiếu trực tiếp `categories(id)`.
      - Viết và chạy script `backend/scripts/migrate_categories_and_products.py`: Di chuyển thành công 29/29 sản phẩm sang `category_id` hợp lệ (0 nulls), đồng bộ chuẩn hóa các cột văn bản (`sub_category`, `sub_category_name`, `product_group`, `group_slug`, `gender`).
    - **Backend Spring Boot**:
      - `Product.java`: Khai báo `@ManyToOne @JoinColumn(name = "category_id") private Category category;` kèm getters/setters `categoryId`.
      - DTOs: Cập nhật `ProductResponseDto`, `CreateProductAdminRequest`, `UpdateProductAdminRequest` chứa trường `categoryId`.
      - `AdminService.java`: Tự động suy diễn và liên kết `category` khi thêm mới/sửa sản phẩm qua `resolveCategory()`, hỗ trợ linh hoạt cả categoryId lẫn slug lịch sử.
      - `ProductService.java` & `ProductController.java`: Hỗ trợ lọc sản phẩm đa năng theo `categoryId`, `subCategory`, `category` (alias), `groupSlug`, `gender`.
      - `DataSeeder.java`: Đồng bộ hóa khởi tạo 51 categories chuẩn và liên kết khóa ngoại khi seed sản phẩm.
    - **Frontend React**:
      - `categoryService.js`: Chuyển sang cơ chế nạp động từ REST API `/api/categories` với TTL cache 5 phút, `clearCache()`, bộ chuyển đổi slug cũ `LEGACY_SLUG_MAP` và các helper đồng bộ chống giật giao diện (`getCategoriesByGenderSync`, `getGroupedCategoriesSync`).
      - `AddProductModal.jsx`: Nạp động danh mục phân cấp theo giới tính từ `categoryService`, gửi `categoryId` lên backend khi lưu.
      - `CatalogPage.jsx`: Tự động nạp cây phân loại động `menuTaxonomy`, hỗ trợ lọc chính xác theo `categoryId`, hỗ trợ chéo `ACCESSORIES`/`UNISEX`.
      - `Header.jsx`: Nạp động danh mục cho Mega Dropdown Desktop (Nam, Nữ, Phụ kiện) và Accordion Mobile, xóa bỏ hoàn toàn dữ liệu tĩnh cứng.
    - **Kiểm thử & Biên dịch**:
      - Backend: Chạy kiểm thử tự động `ProductControllerTest` đạt 11/11 tests pass (100%).
      - Frontend: Biên dịch `npm --prefix frontend run build` thành công 100% (0 lỗi).

### [Trạng thái hiện tại]:
- Đã khắc phục triệt để lỗi phân cấp danh mục không khớp giữa CSDL, Admin và Menu người dùng.
- Toàn bộ 29 sản phẩm hiện tại đã được liên kết khóa ngoại `category_id` chuẩn trong CSDL SQLite.
- Giao diện người dùng (Header, Catalog, AddProductModal) hoàn toàn đồng bộ động với CSDL.
- Đã khắc phục triệt để lỗi sập màn hình ErrorBoundary và lỗi đăng nhập tài khoản khác sau khi đăng xuất.
- Đã khắc phục triệt để lỗi nút tim yêu thích bị kẹt màu đỏ khi chưa đăng nhập.
- Đã build kiểm tra thành công 100% (`npm run build` & `mvn test -Dtest=ProductControllerTest`).

### [Quy chuẩn kỹ thuật mới]:
- Frontend là Single Page Application (Vite 5 + React 18 + React Router v6 + Tailwind CSS v3.4), chạy tại cổng 5500.
- Khởi chạy toàn bộ hệ thống bằng `npm run dev` ở thư mục gốc (Backend Spring Boot cổng 8080 + Frontend Vite cổng 5500).
- Bản sao lưu `LEGACY` lưu tại `d:\H2TSTORE_legacy_frontend\` và nhánh git `backup/legacy-frontend` được lưu giữ nguyên vẹn ngoài repo.
- CSDL backup lưu tại `d:\H2TSTORE_db_backup\h2tstore.db.bak_before_react`.
- Tuyệt đối không có bất kỳ file Java nào trong `backend/` bị thay đổi.
- Dữ liệu 100% từ SQLite thật qua Spring Boot REST API, không sử dụng dữ liệu giả/mock.


---

- **Nguyên nhân**: File `package.json` ở thư mục gốc và các file cấu hình frontend (`frontend/package.json`, `frontend/tailwind.config.js`, `frontend/postcss.config.js`, `frontend/package-lock.json`) chứa các dấu xung đột git merge (`<<<<<<< HEAD`, `=======`, `>>>>>>>`).
- **Xử lý**:
  - Dọn sạch toàn bộ marker xung đột trong `package.json` (giữ kịch bản chuẩn `npm run dev` chạy song song backend & frontend, `dev:backend`, `dev:frontend`, `build:css`, `test:backend`).
  - Dọn sạch xung đột trong `frontend/package.json`, `frontend/tailwind.config.js` (kết hợp đầy đủ bảng màu Washi/Ink/Editorial và H2T), `frontend/postcss.config.js`.
  - Tái tạo sạch `frontend/package-lock.json` bằng `npm i --package-lock-only`.
  - Kiểm tra và xác nhận: `npm run dev` khởi động song song mượt mà (Spring Boot cổng 8080 và Live Server cổng 5500), `npm run build:css` biên dịch thành công 100%.

---

## 📌 Cập nhật trước: Hoàn Thành Sửa Triệt Để 7 Lỗi Theo fixCode.md (21/09/2026)

### 1. Tổng quan các hạng mục đã hoàn thành:
1. **LỖI 1 (Bảo mật - Mật khẩu Admin)**:
   - File: [`frontend/js/services/adminAuthService.js`](file:///d:/H2TSTORE/frontend/js/services/adminAuthService.js)
   - Sửa `init()`: Chỉ khởi tạo config khi chưa từng có (`!stored`). Không so sánh hoặc ghi đè `passwordHash` về mặc định khi admin đã đổi mật khẩu.
   - Sửa `login()`: Truyền đúng email và password (plaintext) do người dùng nhập trên form vào `apiClient.post('/auth/login', ...)` thay vì hằng số cứng.
   - Sửa `changePassword()`: Bổ sung `config.customPasswordSet = true;` trước khi lưu vào `localStorage`.

2. **LỖI 2 (Chuyển Quản Lý Nhân Sự sang CSDL SQLite Backend)**:
   - Backend:
     - Tạo Entity [`Employee.java`](file:///d:/H2TSTORE/backend/src/main/java/com/h2t/store/entity/Employee.java) (id, name, email, phone, role, department, shift, status, startDate, rating, createdAt).
     - Tạo JpaRepository [`EmployeeRepository.java`](file:///d:/H2TSTORE/backend/src/main/java/com/h2t/store/repository/EmployeeRepository.java).
     - Tạo Service [`EmployeeService.java`](file:///d:/H2TSTORE/backend/src/main/java/com/h2t/store/service/EmployeeService.java).
     - Tạo REST Controller [`EmployeeController.java`](file:///d:/H2TSTORE/backend/src/main/java/com/h2t/store/controller/EmployeeController.java) cung cấp CRUD chuẩn `/api/admin/employees`.
     - Cập nhật [`DataSeeder.java`](file:///d:/H2TSTORE/backend/src/main/java/com/h2t/store/seeder/DataSeeder.java): Seed 6 nhân sự ban đầu vào bảng `employees` nếu rỗng.
   - Frontend:
     - Cập nhật [`frontend/js/pages/admin/tabs/employeesTab.js`](file:///d:/H2TSTORE/frontend/js/pages/admin/tabs/employeesTab.js): Thay thế 100% việc đọc/ghi `localStorage` bằng các lời gọi `apiClient` (`GET`, `POST`, `PUT /api/admin/employees`).

3. **LỖI 3 (Đồng bộ totalSpent trong membershipService.js)**:
   - File: [`frontend/js/services/membershipService.js`](file:///d:/H2TSTORE/frontend/js/services/membershipService.js)
   - Trong `getTier()`: Thay đoạn tự tính `totalSpent` (cộng dồn toàn bộ đơn hàng kể cả chưa hoàn tất) bằng `authService.getCurrentUser()?.totalSpent` (được backend tính chính xác từ các đơn `COMPLETED`).
   - Giữ nguyên 100% logic điểm tiêu dùng (`points`, `bonusPoints`, `spentPoints`, `addPoints()`, `redeemPoints()`), phân hạng Kim Cương/Vàng/Bạc/Thành Viên Mới và không can thiệp vào `UserController.java`.

4. **LỖI 4 (Đăng ký "Báo Hàng Về" lưu CSDL SQLite)**:
   - Backend:
     - Tạo Entity [`StockAlert.java`](file:///d:/H2TSTORE/backend/src/main/java/com/h2t/store/entity/StockAlert.java).
     - Tạo Repository [`StockAlertRepository.java`](file:///d:/H2TSTORE/backend/src/main/java/com/h2t/store/repository/StockAlertRepository.java).
     - Tạo Controller [`StockAlertController.java`](file:///d:/H2TSTORE/backend/src/main/java/com/h2t/store/controller/StockAlertController.java) nhận `POST /api/stock-alerts`.
     - Cập nhật [`SecurityConfig.java`](file:///d:/H2TSTORE/backend/src/main/java/com/h2t/store/security/SecurityConfig.java): Permit all cho `/api/stock-alerts/**`.
   - Frontend:
     - Cập nhật [`frontend/js/components/backInStockModal.js`](file:///d:/H2TSTORE/frontend/js/components/backInStockModal.js): Gửi dữ liệu đăng ký qua `apiClient.post('/stock-alerts', ...)` thay vì chỉ lưu vào `localStorage`.

5. **LỖI 5 (Dọn dẹp lưu trùng lặp Gallery ảnh sản phẩm)**:
   - [`frontend/js/pages/admin/tabs/addProductModal.js`](file:///d:/H2TSTORE/frontend/js/pages/admin/tabs/addProductModal.js): Xóa bỏ việc ghi thừa vào `localStorage.setItem('h2t_product_galleries', ...)`.
   - [`frontend/js/pages/store/productDetail.js`](file:///d:/H2TSTORE/frontend/js/pages/store/productDetail.js): Xóa bỏ Bước 2 fallback đọc từ `h2t_product_galleries` trong hàm `getProductGalleryImages()`.

6. **LỖI 6 (Phản hồi Ticket hỗ trợ đồng bộ ID giữa Client & Server)**:
   - Backend:
     - Tạo Entity [`SupportTicketMessage.java`](file:///d:/H2TSTORE/backend/src/main/java/com/h2t/store/entity/SupportTicketMessage.java).
     - Thêm quan hệ OneToMany `replies` vào [`SupportTicket.java`](file:///d:/H2TSTORE/backend/src/main/java/com/h2t/store/entity/SupportTicket.java).
     - Tạo Repository [`SupportTicketMessageRepository.java`](file:///d:/H2TSTORE/backend/src/main/java/com/h2t/store/repository/SupportTicketMessageRepository.java).
     - Bổ sung `addReply()` trong [`SupportTicketService.java`](file:///d:/H2TSTORE/backend/src/main/java/com/h2t/store/service/SupportTicketService.java).
     - Bổ sung endpoint `POST /api/support/tickets/{id}/replies` trong [`SupportTicketController.java`](file:///d:/H2TSTORE/backend/src/main/java/com/h2t/store/controller/SupportTicketController.java).
   - Frontend:
     - Sửa [`frontend/js/services/supportTicketService.js`](file:///d:/H2TSTORE/frontend/js/services/supportTicketService.js): `createTicket()` nhận `backendId = res.data.data.id`; `addReply()` gửi `ticket.backendId` lên endpoint `POST /api/support/tickets/${ticket.backendId}/replies` lưu vào SQLite.

7. **LỖI 7 (Dọn dẹp hàm rỗng trong DataSeeder)**:
   - [`backend/src/main/java/com/h2t/store/seeder/DataSeeder.java`](file:///d:/H2TSTORE/backend/src/main/java/com/h2t/store/seeder/DataSeeder.java): Xóa bỏ phương thức `syncUserMemberships()` và lời gọi trong `run()`.

---

## 📌 Cập nhật trước: Loại Bỏ Vĩnh Viễn 2 Tài Khoản Demo Khỏi CSDL & Ngăn Tự Động Thêm Lại (20/09/2026)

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
| [`categoryService.js`](file:///d:/H2TSTORE/frontend/src/services/categoryService.js)                                                   | Chuẩn hóa danh mục LifeWear, loại bỏ trùng lặp slug nam/nữ, thêm LEGACY_SLUG_MAP tương thích ngược dữ liệu SQLite |
| [`AddProductModal.jsx`](file:///d:/H2TSTORE/frontend/src/pages/admin/tabs/AddProductModal.jsx)                                           | Đồng bộ danh mục thêm/sửa sản phẩm Admin 1:1 với Mega Menu, map slug cũ về canonicalSlug                          |
| [`CatalogPage.jsx`](file:///d:/H2TSTORE/frontend/src/pages/store/CatalogPage.jsx)                                                         | Hỗ trợ lọc sản phẩm theo canonicalSlug tương thích cả sản phẩm dùng slug cũ và mới                                  |
| [`activeContext.md`](file:///d:/H2TSTORE/activeContext.md)                                                                                | Đồng bộ toàn bộ tiến độ, cấu trúc bảng CSDL, và kết quả nghiệm thu mới nhất                                         |


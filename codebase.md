# H2T Store - Tài Liệu Toàn Diện Hệ Thống (Codebase Documentation)

Website thương mại điện tử thời trang nam nữ **H2T LifeWear 2026** được xây dựng theo phong cách tối giản chuẩn mực Nhật Bản (Japanese Minimalist Editorial), tách biệt độc lập giữa **Frontend Tĩnh (Vanilla JS + Tailwind CSS)** và **Backend RESTful API (Spring Boot)**.

---

## 🔐 1. Tài Khoản Quản Trị Hệ Thống (Admin Credentials)

| Mục                              | Chi tiết                                                                                                                                                                                                                                                                                                                                                                                 |
| :------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Cổng quản trị (Admin Portal)** | `/pages/admin.html` (Ví dụ: `http://localhost:8080/pages/admin.html`)                                                                                                                                                                                                                                                                                                                    |
| **Tên đăng nhập (Username)**     | `admin` _(hoặc email: `admin@h2tstore.vn`)_                                                                                                                                                                                                                                                                                                                                              |
| **Mật khẩu (Password)**          | `123456`                                                                                                                                                                                                                                                                                                                                                                                 |
| **Phân quyền**                   | `ADMIN` (Toàn quyền quản trị: Kho hàng, Đơn hàng, Hội viên, Đánh giá, Báo cáo, Cấu hình)                                                                                                                                                                                                                                                                                                 |
| **Điểm truy cập Dashboard**      | 1. Nút **`Dashboard Quản Trị`** trực tiếp trên Header khi đăng nhập tài khoản admin.<br>2. Thẻ **`🛡️ Vào Dashboard Quản Trị`** tại Menu Dropdown tài khoản.<br>3. Liên kết **`🛡️ Quản Trị Hệ Thống`** tại chân trang (Footer).<br>4. Tự động chuyển hướng sang Dashboard khi đăng nhập từ Modal cửa hàng hoặc trang cá nhân.<br>5. Truy cập trực tiếp qua đường dẫn `/pages/admin.html`. |
| **Cơ chế bảo mật**               | Mã hóa Salted SHA-256 (Web Crypto API), Tự động khóa 60s sau 5 lần nhập sai (Brute-Force Shield), Tự động hết hạn phiên sau 30 phút không hoạt động, Nhật ký kiểm toán bảo mật (Audit Logs)                                                                                                                                                                                              |

---

## 🏛️ 2. Kiến Trúc Công Nghệ (Tech Stack)

### Frontend (Client-side)

- **Cốt lõi:** HTML5 Ngữ nghĩa (Semantic HTML) & Vanilla JavaScript (Modern ES Modules `import/export`, không phụ thuộc framework cồng kềnh).
- **Giao diện & Thiết kế:** Tailwind CSS v3 (CLI compiler với `output.css` minified), Google Fonts (_Inter_ cho Sans-serif hiện đại & _Cormorant Garamond_ cho Editorial Serif sang trọng).
- **Trạng thái & Giao tiếp:** Reactive Pub/Sub State Store (`store.js`), LocalStorage / SessionStorage an toàn với TTL, Fetch API Client với chuẩn hóa lỗi và tự động gửi Bearer token.
- **Tương tác:** 100% thao tác chuột mượt mà (Mouse-driven live auto-suggest popup, Mega Dropdown, Off-canvas Cart Drawer, Modal Xem Nhanh, Floating Contact Hub).

### Backend (API Server)

- **Nền tảng:** Spring Boot 3, Java 17, Apache Maven.
- **Bảo mật:** Spring Security 6 với JWT Token & Stateless Session, phân quyền chặt chẽ (`/api/admin/**` yêu cầu role `ADMIN`).
- **Dữ liệu & ORM:** Spring Data JPA, Hibernate, SQLite Database (tập tin local: `backend/data/h2tstore.db`) và MySQL Production.

---

## 📁 3. Cấu Trúc Thư Mục Dự Án

```
H2TSTORE/
├── package.json                      # Cấu hình dự án & script npm run dev (live-server port 8080)
├── activeContext.md                  # Nhật ký bối cảnh & tiến độ kỹ thuật chi tiết
├── codebase.md                       # Tài liệu toàn diện hệ thống H2T LifeWear (File này)
├── .cursorrules                      # Quy tắc & hướng dẫn hỗ trợ phát triển IDE
├── .gitignore                        # Cấu hình bỏ qua tệp tạm, node_modules, target
│
├── backend/                          # REST API Server (Spring Boot 3, Java 17, Maven)
│   ├── pom.xml                       # Khai báo thư viện Maven (SQLite, Hibernate Dialects, JJWT 0.11.5)
│   ├── data/                         # Thư mục lưu trữ CSDL SQLite cục bộ (backend/data/h2tstore.db)
│   ├── src/main/
│   │   ├── java/com/h2t/store/
│   │   │   ├── H2tStoreApplication.java # Spring Boot entrypoint (tự động đảm bảo thư mục data/)
│   │   │   ├── config/               # Cấu hình CORS cho phép origin frontend (CorsConfig.java)
│   │   │   ├── controller/           # REST Controllers (Product, Category, Auth, Admin, Cart, Order)
│   │   │   ├── dto/                  # Data Transfer Objects (ApiResponse, PageResponse, ProductResponseDto, UserResponseDto, CategoryTreeDto, AuthResponse, RegisterRequest, LoginRequest...)
│   │   │   ├── entity/               # 11 JPA Entities (User, Voucher, Product, ProductSize, ProductColor, Category, Order, OrderItem, Cart, CartItem, Review)
│   │   │   ├── repository/           # 11 Spring Data JPA Repositories (User, Product, Category, Order, Cart...)
│   │   │   ├── security/             # SecurityConfig, JwtTokenProvider, JwtAuthenticationFilter (BCrypt, Stateless, RBAC)
│   │   │   ├── seeder/               # DataSeeder: tự động nạp 44 danh mục, 28 sản phẩm mẫu, 2 tài khoản demo vào SQLite
│   │   │   └── service/              # Nghiệp vụ xử lý (ProductService, AuthService, CartService, OrderService)
│   │   └── resources/
│   │       └── application.properties # Cấu hình port 8080, datasource SQLite, JWT secret & expiration-ms
│   └── src/test/
│       └── java/com/h2t/store/controller/ # Automated Tests (ProductControllerTest: 7 tests, AuthControllerTest: 8 tests)
│
└── frontend/                         # Ứng dụng Web tĩnh độc lập (Vanilla JS + Tailwind CSS)
    ├── index.html                    # Trang chủ chính thức H2T LifeWear
    ├── catalog.html                  # Trang danh mục sản phẩm (truy cập trực tiếp tại root)
    ├── package.json                  # Cấu hình build Tailwind CSS & live-server
    ├── package-lock.json             # Khóa phiên bản dependencies
    ├── tailwind.config.js            # Cấu hình quét template & bảng màu thương hiệu H2T
    ├── postcss.config.js             # Cấu hình PostCSS biên dịch Tailwind
    ├── assets/                       # Tài nguyên tĩnh
    │   ├── fonts/                    # Phông chữ hệ thống
    │   ├── icons/                    # Biểu tượng icon vector
    │   ├── images/                   # Hình ảnh sản phẩm, banner, lookbook
    │   │   └── avatar/               # Ảnh đại diện người dùng, khách hàng, admin
    │   └── videos/                   # Video Lookbook & thời trang thực tế
    ├── css/                          # Định kiểu dáng giao diện
    │   ├── input.css                 # File nguồn Tailwind CSS & tùy biến giao diện
    │   └── output.css                # File CSS đã biên dịch (sử dụng trên toàn bộ HTML)
    ├── pages/                        # Tất cả các trang chức năng (.html)
    │   ├── 404.html                  # Trang thông báo lỗi 404 thân thiện
    │   ├── about.html                # Câu chuyện thương hiệu, triết lý LifeWear 2026
    │   ├── admin.html                # Cổng Quản trị viên (Admin Dashboard đa tab có Auth Gate)
    │   ├── careers.html              # Tuyển dụng nhân sự & nộp hồ sơ online
    │   ├── catalog.html              # Danh mục sản phẩm (Lọc danh mục, khoảng giá, size, màu)
    │   ├── checkout.html             # Thanh toán, nhập voucher, thông tin giao hàng COD/QR
    │   ├── contact.html              # Thông tin liên hệ & hệ thống cửa hàng showroom
    │   ├── faq.html                  # Câu hỏi thường gặp, chính sách đổi trả & vận chuyển
    │   ├── login.html                # Đăng nhập / Đăng ký & Member Studio khách hàng
    │   ├── lookbook.html             # Editorial Lookbook Bộ sưu tập 2026
    │   ├── orders.html               # Quản lý lịch sử đơn mua cá nhân của khách hàng
    │   ├── product-detail.html       # Chi tiết sản phẩm (bộ chọn màu/size, tồn kho, review)
    │   ├── profile.html              # Hồ sơ cá nhân, đổi mật khẩu, sổ địa chỉ, hạng VIP
    │   ├── size-guide.html           # Bảng hướng dẫn chọn size chuẩn xác
    │   ├── track-order.html          # Tra cứu vận đơn nhanh không cần đăng nhập
    │   └── wishlist.html             # Danh sách sản phẩm yêu thích của người dùng
    └── js/                           # Toàn bộ mã nguồn JavaScript (Modern ES Modules)
        ├── constants/                # Hằng số cấu hình toàn hệ thống
        │   ├── apiEndpoints.js       # Base URL và endpoint kết nối Backend RESTful API
        │   ├── categories.js         # Danh mục thời trang H2T & cấu trúc phân loại
        │   ├── coupons.js            # Danh sách mã giảm giá & logic kiểm tra điều kiện
        │   ├── orderStatus.js        # Trạng thái đơn hàng (chờ duyệt, đang giao, hoàn tất...)
        │   ├── roles.js              # Phân quyền người dùng (CUSTOMER, VIP, STAFF, ADMIN)
        │   ├── routes.js             # Bản đồ định tuyến URL tự động tương thích thư mục con
        │   ├── storageKeys.js        # Khóa LocalStorage & SessionStorage tập trung
        │   └── translations.js       # Bộ từ điển tiếng Việt chuẩn mực cho giao diện
        ├── core/                     # Kiến trúc tầng lõi
        │   ├── dom.js                # Tiện ích tạo DOM element & event delegation an toàn
        │   ├── router.js             # Thao tác URL query params không làm reload trang
        │   └── store.js              # State Store Pub/Sub phản ứng nhanh (Reactive)
        ├── data/                     # Dữ liệu khởi tạo & demo
        │   └── products.js           # 25+ sản phẩm LifeWear đầy đủ chi tiết, size, màu, ảnh
        ├── layouts/                  # Bố cục giao diện chung
        │   ├── adminLayout.js        # Bố cục Admin (Sidebar điều hướng responsive, Topbar)
        │   └── storeLayout.js        # Bố cục Cửa hàng (Header, Footer, Floating Hub)
        ├── components/               # Các UI Component độc lập tái sử dụng
        │   ├── adminLoginScreen.js   # Màn hình đăng nhập bảo mật Admin riêng biệt
        │   ├── authModal.js          # Modal đăng nhập / đăng ký tài khoản khách hàng
        │   ├── backInStockModal.js   # Modal đăng ký nhận thông báo khi hàng về lại kho
        │   ├── cartDrawer.js         # Giỏ hàng trượt từ cạnh phải (Off-canvas Cart)
        │   ├── categoryGrid.js       # Lưới hiển thị danh mục sản phẩm nổi bật
        │   ├── floatingContact.js    # Cụm nút liên hệ nhanh Zalo, Hotline & Back-to-Top
        │   ├── footer.js             # Chân trang chuẩn 4 cột với chính sách & liên kết
        │   ├── header.js             # Thanh điều hướng sticky, Mega Menu, tìm kiếm chuột
        │   ├── liveChatWidget.js     # Widget Chat tư vấn trực tuyến với CSKH & Chatbot
        │   ├── productCard.js        # Thẻ hiển thị sản phẩm tái sử dụng (giá, tag, hover)
        │   ├── productQuickView.js   # Modal popup xem nhanh sản phẩm không cần rời trang
        │   ├── reviewModal.js        # Modal viết nhận xét & đánh giá sao sản phẩm
        │   ├── searchModal.js        # Modal tìm kiếm sản phẩm độc lập
        │   └── toastNotification.js  # Hệ thống thông báo Toast nổi góc màn hình
        ├── pages/                    # Bộ điều khiển logic cho từng trang
        │   ├── admin/                # Phân hệ Quản trị viên
        │   │   ├── dashboard.js      # Dashboard KPI tổng quan doanh thu, đơn hàng, khách hàng
        │   │   └── tabs/             # Các tab chuyên trách trong Admin Portal
        │   │       ├── addProductModal.js      # Modal thêm mới & chỉnh sửa sản phẩm
        │   │       ├── analyticsTab.js         # Báo cáo biểu đồ cột tăng trưởng doanh thu
        │   │       ├── customersTab.js         # Quản lý khách hàng, lọc theo hạng VIP
        │   │       ├── employeesTab.js         # Quản lý nhân viên, thêm mới & phân quyền
        │   │       ├── ordersTab.js            # Quản lý đơn hàng, cập nhật trạng thái
        │   │       ├── productsTab.js          # Quản lý kho, tồn kho thực tế, số lượng đã bán
        │   │       ├── reviewsModerationTab.js # Kiểm duyệt & ẩn/hiện đánh giá của khách
        │   │       ├── securityTab.js          # Quản lý mật khẩu quản trị, xem Audit Logs
        │   │       └── supportTab.js           # Chăm sóc khách hàng, quản lý & trả lời chat
        │   └── store/                # Phân hệ Cửa hàng khách hàng
        │       ├── about.js          # Logic trang giới thiệu câu chuyện thương hiệu
        │       ├── careers.js        # Logic trang tuyển dụng & gửi CV
        │       ├── catalog.js        # Bộ lọc danh mục, sắp xếp, phân trang sản phẩm
        │       ├── checkout.js       # Xử lý quy trình đặt hàng, áp mã coupon, COD/VietQR
        │       ├── contact.js        # Xử lý form gửi liên hệ & bản đồ showroom
        │       ├── contactUs.js      # Hỗ trợ thêm cho thông tin kênh CSKH
        │       ├── editorial2026.js  # Khám phá phóng sự BST LifeWear 2026
        │       ├── faq.js            # Accordion hỏi đáp thắc mắc khách hàng
        │       ├── home.js           # Logic trang chủ (Hero banner, BST mới, Sản phẩm hot)
        │       ├── lookbook.js       # Xem phối đồ Lookbook phong cách
        │       ├── orders.js         # Danh sách & chi tiết đơn hàng đã mua của khách
        │       ├── ourStory.js       # Nội dung chi tiết hành trình phát triển thương hiệu
        │       ├── productDetail.js  # Chi tiết sản phẩm, chọn size/màu, kiểm tra tồn kho
        │       ├── returnsExchanges.js # Chính sách & quy trình đổi trả hàng
        │       ├── shippingDelivery.js # Quy định & thời gian giao nhận hàng
        │       ├── sizeGuide.js      # Hướng dẫn chọn size theo chiều cao, cân nặng
        │       ├── sustainability.js # Cam kết phát triển bền vững của thương hiệu
        │       ├── trackOrder.js     # Tra cứu mã vận đơn tức thì không cần đăng nhập
        │       ├── userProfile.js    # Cập nhật thông tin cá nhân, avatar, sổ địa chỉ
        │       └── wishlist.js       # Quản lý danh sách sản phẩm yêu thích
        ├── services/                 # Tầng dịch vụ giao tiếp dữ liệu & nghiệp vụ
        │   ├── adminAuthService.js   # Xác thực Admin riêng biệt, Salted SHA-256, Audit Logs
        │   ├── apiClient.js          # Fetch API Client chuẩn hóa, tự động đính kèm Token
        │   ├── authService.js        # Phiên khách hàng, đăng ký/đăng nhập, cập nhật hồ sơ
        │   ├── cartService.js        # Quản lý giỏ hàng, số lượng, lưu trữ reactive
        │   ├── googleAuthService.js  # Đăng nhập nhanh bằng tài khoản Google One-Tap / OAuth
        │   ├── inventoryService.js   # Quản lý tồn kho theo thời gian thực & số lượng đã bán
        │   ├── membershipService.js  # Tính điểm thưởng, nâng hạng thành viên (VIP/Kim Cương)
        │   ├── orderService.js       # Quản lý & tra cứu đơn hàng, cập nhật trạng thái đơn
        │   ├── productService.js     # Tìm kiếm, lọc sản phẩm theo danh mục & khoảng giá
        │   ├── reviewService.js      # Đánh giá sao sản phẩm, bình chọn hữu ích
        │   ├── storageService.js     # Wrapper an toàn cho LocalStorage kèm TTL & error shield
        │   ├── supportTicketService.js # Quản lý tin nhắn Live Chat & ticket hỗ trợ khách hàng
        │   └── wishlistService.js    # Lưu trữ & đồng bộ danh sách sản phẩm yêu thích
        └── utils/                    # Các hàm tiện ích dùng chung
            ├── authHelpers.js        # Giải mã JWT, kiểm tra độ mạnh mật khẩu, check role
            ├── cartHelpers.js        # Tính tổng tiền, phí vận chuyển (Freeship 499k), voucher
            ├── formatters.js         # Định dạng tiền tệ VND, định dạng ngày tháng tiếng Việt
            ├── paths.js              # Chuẩn hóa đường dẫn tương đối đa tầng (/pages/ vs root)
            └── productHelpers.js     # Tiện ích lọc sản phẩm, tìm kiếm từ khóa, tính % giảm giá
```

---

## 🛡️ 4. Chi Tiết Cơ Chế Bảo Mật Tài Khoản Admin

Hệ thống tài khoản quản trị được tách biệt hoàn toàn khỏi luồng đăng nhập của khách hàng thông thường:

1. **Security Auth Gate:**
   - Khi truy cập `/pages/admin.html`, hàm `adminAuthService.isAuthenticated()` được kích hoạt ngay lập tức.
   - Nếu chưa xác thực, giao diện lập tức khóa và chuyển sang màn hình bảo mật `adminLoginScreen.js`.
2. **Mã hóa mật khẩu chuẩn mật mã học:**
   - Thuật toán `SHA-256` kết hợp chuỗi muối bí mật `DEFAULT_SALT`.
   - Tuyệt đối không lưu mật khẩu thô trong bộ nhớ trình duyệt.
3. **Cơ chế chống Brute-Force (Dò mật khẩu):**
   - Giới hạn tối đa 5 lần nhập sai liên tiếp.
   - Nếu nhập sai quá 5 lần, hệ thống tự động khóa đăng nhập 60 giây và kích hoạt đồng hồ đếm ngược.
4. **Hết hạn do không hoạt động (Inactivity Timeout):**
   - Phiên làm việc của Admin sẽ tự động kết thúc sau 30 phút nếu không có thao tác chuột hoặc bàn phím.
5. **Nhật ký kiểm toán bảo mật (Audit Logs):**
   - Mọi lượt đăng nhập thành công (`LOGIN_SUCCESS`), thất bại (`LOGIN_FAILED`), bị chặn (`BLOCKED_ATTEMPT`) hoặc đổi mật khẩu (`PASSWORD_CHANGE_SUCCESS`) đều được lưu lại kèm thời gian chính xác và thông tin thiết bị. Quản trị viên có thể kiểm tra trực tiếp tại tab **"Bảo Mật & Mật Khẩu"**.
6. **Đổi mật khẩu an toàn:**
   - Hỗ trợ đổi mật khẩu trực tiếp trong cổng quản trị với yêu cầu xác thực mật khẩu hiện tại và kiểm tra độ mạnh mật khẩu mới.

---

## 🛍️ 5. Trải Nghiệm Tìm Kiếm Bằng Chuột (Mouse-Driven Search)

Thanh tìm kiếm tại Header được thiết kế theo đúng yêu cầu **100% thao tác bằng chuột**:

- **Nhấp chuột vào ô tìm kiếm:** Tự động mở menu thả xuống hiển thị danh sách từ khóa tìm kiếm hot: `[Áo thun]`, `[Áo sơ mi]`, `[Quần âu]`, `[Áo khoác]`, `[Đầm linen]`, `[Polo Supima]`, `[Quần jean]`. Nhấp chuột vào bất kỳ thẻ nào để tìm ngay.
- **Gợi ý sản phẩm trực quan:** Hiển thị ảnh đại diện, giá tiền và danh mục tương ứng. Nhấp chuột vào sản phẩm để chuyển ngay đến trang chi tiết.
- **Biểu tượng kính lúp:** Nhấp chuột để thực hiện tìm kiếm.
- **Nút xóa nhanh `(X)`:** Nhấp chuột để xóa sạch nội dung trong ô.
- **Tự động làm sạch ô tìm kiếm (Auto-Clear on Navigation):** Khi người dùng tìm kiếm và chuyển sang trang kết quả danh mục hoặc chi tiết sản phẩm, ô tìm kiếm trên Header tự động dọn sạch giá trị vừa nhập, trả lại giao diện Header thanh gọn với placeholder mặc định.
- **Gỡ bỏ hoàn toàn phím tắt `Ctrl K`:** Giữ cho thanh tìm kiếm thanh lịch, đúng tinh thần LifeWear.

---

## 🚀 6. Hướng Dẫn Khởi Chạy Hệ Thống

### 1. Khởi chạy đồng thời cả Frontend & Backend (Chỉ 1 dòng lệnh):

Từ thư mục gốc `d:/H2TSTORE`:

```bash
npm run dev
```

> **Cơ chế hoạt động:** Lệnh này tự động sử dụng thư viện `concurrently` để chạy song song:
> 1. **`[BACKEND]`**: Máy chủ Spring Boot REST API tại cổng `http://localhost:8080` (tự động kết nối CSDL SQLite `backend/data/h2tstore.db`).
> 2. **`[FRONTEND]`**: Máy chủ giao diện web Live Server tại cổng `http://localhost:3000` (tự động mở trình duyệt).

- **Địa chỉ truy cập trên trình duyệt:**
  - Trang chủ cửa hàng: [http://localhost:3000](http://localhost:3000)
  - Trang chi tiết sản phẩm: [http://localhost:3000/pages/product-detail.html?id=prod-01](http://localhost:3000/pages/product-detail.html?id=prod-01)
  - Trang thanh toán (Checkout): [http://localhost:3000/pages/checkout.html](http://localhost:3000/pages/checkout.html)
  - Trang đơn mua cá nhân: [http://localhost:3000/pages/orders.html](http://localhost:3000/pages/orders.html)
  - Trang hồ sơ cá nhân: [http://localhost:3000/pages/profile.html](http://localhost:3000/pages/profile.html)
  - Cổng quản trị Admin: [http://localhost:3000/pages/admin.html](http://localhost:3000/pages/admin.html)
  - RESTful API Backend: [http://localhost:8080/api/products](http://localhost:8080/api/products)

### 2. Các lệnh chuyên biệt bổ sung:

```bash
# Chỉ chạy Backend Spring Boot (port 8080):
npm run dev:backend

# Chỉ chạy Frontend Live Server (port 3000):
npm run dev:frontend

# Chạy toàn bộ 15 kiểm thử tự động Backend:
npm run test:backend

# Biên dịch lại CSS Tailwind khi tùy biến giao diện:
npm run build:css
```

---

## ☕ 7. Hệ Thống Backend RESTful API & CSDL SQLite

Hệ thống Backend Spring Boot 3 được thiết kế theo mô hình chuẩn RESTful API, cung cấp dữ liệu thực tế cho Storefront và Admin Portal:

### 1. Cơ sở dữ liệu SQLite cục bộ (`backend/data/h2tstore.db`):
- **Cấu hình**: Sử dụng `sqlite-jdbc` (v3.45.3.0) kết hợp `hibernate-community-dialects` (v6.5.2.Final) cung cấp `SQLiteDialect`.
- **Đường dẫn CSDL**: `jdbc:sqlite:data/h2tstore.db` (được bảo vệ an toàn trong `.gitignore`).
- **Tự động hóa**: `H2tStoreApplication.java` tự động khởi tạo thư mục `data/` nếu chưa tồn tại.
- **11 Bảng JPA Entities**: `categories` (44 dòng), `products` (28 dòng), `product_sizes` (94 dòng), `product_colors` (87 dòng), `users` (2 dòng), `vouchers` (2 dòng), `carts`, `cart_items`, `orders`, `order_items`, `reviews`.

### 2. Tự động nạp dữ liệu mẫu (DataSeeder - Idempotent):
- **Cây danh mục (44 categories)**: Đồng bộ 100% từ `categories.js` (3 Root: MEN, WOMEN, ACCESSORIES -> các Group con -> các Items danh mục).
- **28 Sản phẩm mẫu (Products + Sizes + Colors)**: Chuyển đổi toàn bộ mảng `PRODUCTS` từ `products.js` (từ `prod-01` đến `prod-28`), lưu đầy đủ các trường: giá, giá gốc, hình ảnh, chất liệu, rating, số lượng bán, cùng bảng kích cỡ (sizes) và mã màu (colors).
- **2 Tài khoản demo khởi tạo sẵn**:
  - `khachhang@h2t.com` / `password123` (Role `CUSTOMER`, mật khẩu băm BCrypt, kèm voucher `THANHVIENMOI` -20%).
  - `admin@h2tstore.vn` / `123456` (Role `ADMIN`, mật khẩu băm BCrypt, kèm voucher `THANHVIENMOI` -20%).
- **Tính Idempotent**: Tự động kiểm tra `count()` và email trước khi chèn, không gây trùng lặp hay xung đột dữ liệu khi khởi động lại.

### 3. Danh sách RESTful Endpoints đã kích hoạt:

| Phương thức | Endpoint | Mô tả & Tham số hỗ trợ | Phân quyền |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Đăng ký tài khoản mới (`name`, `email`, `phone`, `password`). Tự động băm BCrypt, gán quyền `CUSTOMER`, tặng voucher `THANHVIENMOI` và trả về JWT Token. | Public |
| `POST` | `/api/auth/login` | Đăng nhập (`email`, `password`), xác thực mật khẩu băm và cấp JWT Token + User profile. | Public |
| `GET` | `/api/auth/me` | Lấy hồ sơ tài khoản hiện tại từ header `Authorization: Bearer <token>`. | Authenticated |
| `POST` | `/api/auth/google` | Trả về `HTTP 501 Not Implemented` (tính năng đăng nhập Google đang hoàn thiện). | Public |
| `POST` | `/api/auth/refresh` | Trả về `HTTP 501 Not Implemented` (tính năng làm mới token chưa kích hoạt). | Public |
| `GET` | `/api/products` | Danh sách sản phẩm phân trang. Tham số: `gender`, `groupSlug`, `subCategory`, `search` (không dấu), `sort` (`price_asc`, `price_desc`, `newest`, `bestseller`), `page`, `size`. | Public |
| `GET` | `/api/products/{id}` | Chi tiết 1 sản phẩm kèm danh sách sizes và mã colors hex. | Public |
| `GET` | `/api/products/slug/{slug}` | Trả về `HTTP 404` có thông điệp hướng dẫn rõ ràng do frontend đang định danh sản phẩm bằng ID (`prod-xx`). | Public |
| `GET` | `/api/products/featured` | 8 sản phẩm nổi bật (`isNew = true`). | Public |
| `GET` | `/api/products/best-sellers` | 8 sản phẩm bán chạy nhất (sắp theo `salesCount` giảm dần). | Public |
| `GET` | `/api/products/new-arrivals` | Danh sách sản phẩm mới về. | Public |
| `GET` | `/api/products/search?q=` | Tìm kiếm linh hoạt tiếng Việt có/không dấu theo tên, mô tả, danh mục, chất liệu. | Public |
| `GET` | `/api/categories` | Trả về toàn bộ cây danh mục đầy đủ chuẩn format `CATEGORIES` của frontend. | Public |
| `GET` | `/api/categories/{id}` | Chi tiết 1 danh mục theo ID. | Public |

### 4. Chuẩn hóa Phản hồi (API Response Envelope):
Tất cả response đều được bọc trong `ApiResponse<T>`:
```json
{
  "success": true,
  "message": "Thành công",
  "data": { ... }
}
```

### 5. Cơ chế Bảo mật & Phân quyền (SecurityConfig & JWT):
- **Cấu hình JWT**: Sử dụng `app.jwt.secret` và thời gian sống `app.jwt.expiration-ms` (24 giờ) trong `application.properties`.
- **Bộ lọc `JwtAuthenticationFilter`**: Tự động chặn và kiểm tra `Bearer <token>` trên mỗi request, cấp quyền `ROLE_CUSTOMER` hoặc `ROLE_ADMIN` vào `SecurityContextHolder`.
- **Cấu hình phân quyền**:
  - `permitAll()`: `/api/auth/**`, `/api/products/**`, `/api/categories/**`, `/h2-console/**`.
  - `authenticated()`: `/api/cart/**`, `/api/orders/my-orders`, `/api/auth/me`.
  - `hasRole("ADMIN")`: `/api/admin/**`.
  - Session vô trạng thái (`SessionCreationPolicy.STATELESS`), tắt CSRF, chuẩn hóa lỗi 401 về định dạng JSON của `ApiResponse`.

### 6. Kiểm thử tự động (Automated Tests):
- Toàn bộ 15 test tích hợp trong `backend/src/test/java/com/h2t/store/controller/`:
  - `ProductControllerTest` (7 tests): Phân trang, chi tiết kèm sizes/colors, tìm kiếm không dấu, 404 cho slug, sản phẩm hot/bán chạy, cây danh mục.
  - `AuthControllerTest` (8 tests): Đăng nhập thành công/thất bại, đăng ký cấp voucher, trùng email, lấy thông tin `/api/auth/me`, 501 cho google/refresh.
- Kết quả chạy `mvn test`: **15/15 passed 100%**.

---

## 📦 8. Hệ Thống Quản Lý Kho & Số Lượng Bán (Inventory & Sales Tracking)

1. **Dịch vụ Kho hàng (`frontend/js/services/inventoryService.js`)**:
   - Lưu trữ bản đồ tồn kho và số lượng bán tập trung (`h2t_product_inventory` trong LocalStorage).
   - Hàm `getInventory(id)`: trả về `{ stock, salesCount, status }`.
   - Hàm `setStock(id, newStock)` & `adjustStock(id, delta)`: cập nhật số lượng tồn kho tức thì.
   - Hàm `recordOrderSale(items)`: tự động trừ số lượng tồn kho và tăng số lượng đã bán khi khách tạo đơn hàng mới tại cửa hàng.
   - Phát sự kiện `h2t:stock-updated` cho các thành phần giao diện.

2. **Bảng Quản Lý Sản Phẩm Admin (`frontend/js/pages/admin/tabs/productsTab.js`)**:
   - **4 Thẻ KPI trên cùng**: Tổng tồn kho, Tổng đã bán, Số lượng mã sắp hết hàng (≤10), Số lượng mã hết hàng (0).
   - **Bộ lọc nhanh**: Tất cả, Còn hàng, Sắp hết hàng, Hết hàng.
   - **Cột "Đã bán"**: Thống kê số lượng bán ra của từng sản phẩm kèm huy hiệu `🔥 Bán chạy` cho sản phẩm có lượt bán cao.
   - **Cột "Tồn kho & Điều chỉnh nhanh"**: Cho phép gõ trực tiếp số lượng tồn kho vào ô input hoặc bấm nút `[-]`, `[+]`, `[+10]` để cập nhật ngay tại chỗ.
   - **Cột "Thao tác" (Sửa & Xóa)**: Hiển thị 2 nút trực quan `[✏️ Sửa]` và `[🗑️ Xóa]` cho mọi sản phẩm. Nút Sửa mở modal chỉnh sửa toàn diện, nút Xóa có hộp thoại xác nhận và xóa vĩnh viễn khỏi toàn hệ thống.
   - **Hiển thị "HẾT HÀNG" đồng bộ**:
     - _Admin_: Khi tồn kho về 0, hiển thị huy hiệu `🚫 HẾT HÀNG` màu đỏ nổi bật.
     - _Thẻ sản phẩm khách hàng (`productCard.js`)_: Tự động phủ lớp mờ xám và gắn huy hiệu `HẾT HÀNG` trên ảnh sản phẩm.
     - _Trang chi tiết sản phẩm (`productDetail.js`)_: Hiển thị banner cảnh báo hết hàng, vô hiệu hóa (disabled) nút "Thêm vào giỏ" và "Mua ngay", chuyển sang chế độ "🔔 Báo tôi khi có hàng".
   - **Modal Thêm / Sửa Sản Phẩm (`addProductModal.js`)**: Bổ sung đầy đủ 2 trường nhập liệu "Số lượng tồn kho (Chiếc)" và "Số lượng đã bán (Chiếc)".

---

## 🛡️ 9. Kiến Trúc Phân Tách Giao Diện Người Dùng & Admin (Architecture Separation)

1. **Giao Diện Người Dùng / Khách Hàng (Customer Storefront)**:
   - **Nguyên tắc**: Giữ nguyên vẹn 100% thẩm mỹ tối giản chuẩn LifeWear của cửa hàng thời trang.
   - **Header (`header.js`)**: Giỏ hàng và bộ đếm sản phẩm luôn hiển thị trọn vẹn; không chèn nút Dashboard hay nhãn Admin gây xao nhãng trải nghiệm mua sắm.
   - **Modal Đăng Nhập (`authModal.js`)**: Dành riêng cho khách hàng mua sắm, tích hợp đăng nhập/đăng ký và nút "Trải nghiệm nhanh (Khách hàng)".
   - **Trang Thành Viên (`login.html`)**: Hiển thị Member Studio cá nhân (Avatar, Hạng thành viên, Điểm thưởng, Voucher, Tra cứu đơn hàng, Hộp thư CSKH).

2. **Cổng Quản Trị Hệ Thống (Admin Portal - `frontend/pages/admin.html`)**:
   - **Tách biệt độc lập hoàn toàn**: Hoạt động tại địa chỉ riêng `/pages/admin.html`.
   - **Màn hình đăng nhập bảo mật riêng (`adminLoginScreen.js`)**: Sử dụng tài khoản quản trị viên (`admin` / `123456`).
   - **Bảng điều khiển chuyên sâu (9 Chuyên mục)**:
     - `dashboard`: Báo cáo KPI, tổng quan doanh thu, đơn hàng, khách hàng.
     - `products`: Quản lý kho hàng, cập nhật số lượng tồn kho và đã bán theo thời gian thực.
     - `orders`: Theo dõi và đổi trạng thái đơn mua.
     - `customers`: Quản lý danh sách thành viên và hội viên VIP.
     - `employees`: Quản lý nhân viên, thêm mới tài khoản nội bộ và phân quyền.
     - `support`: Chăm sóc khách hàng, quản lý hội thoại Live Chat & trả lời tin nhắn.
     - `reviews`: Kiểm duyệt và xuất bản cảm nhận khách hàng.
     - `analytics`: Báo cáo biểu đồ doanh thu và phân tích bán lẻ.
     - `security`: Quản lý mật khẩu quản trị và mã hóa bảo mật.
   - **Lối tắt trở về**: Sidebar và Topbar của Admin có sẵn nút `&larr; Cửa Hàng` để nhanh chóng xem giao diện khách hàng.

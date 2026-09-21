# H2T Store - Tài Liệu Toàn Diện Hệ Thống (Codebase Documentation)

Website thương mại điện tử thời trang nam nữ **H2T LifeWear 2026** được xây dựng theo phong cách tối giản chuẩn mực Nhật Bản (Japanese Minimalist Editorial), tách biệt độc lập giữa **Frontend Single Page Application (React 18 + Vite 5 + Tailwind CSS v3.4)** và **Backend RESTful API (Spring Boot 3 + Java 17 + SQLite)**.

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

- **Cốt lõi:** React 18 (JSX), Vite 5, React Router v6 (SPA với điều hướng mượt mà và tương thích ngược 100% URL legacy).
- **Giao diện & Thiết kế:** Tailwind CSS v3.4 (biên dịch nhanh qua Vite), Google Fonts (_Inter_ cho Sans-serif hiện đại & _Cormorant Garamond_ cho Editorial Serif sang trọng).
- **Trạng thái & Giao tiếp:** React Hooks (`useAuth`, `useCart`, `useProducts`, `useWishlist`, `usePageMeta`), LocalStorage/SessionStorage đồng bộ sự kiện `h2t:*`, Fetch API Client (`apiClient.js`) tự động đính kèm JWT Bearer token và bóc tách dữ liệu chuẩn REST.
- **Tương tác:** 100% thao tác chuột mượt mà (Mouse-driven live auto-suggest popup, Mega Dropdown, Off-canvas Cart Drawer, Modal Xem Nhanh, Floating Contact Hub, Live Chat 2 chiều).

### Backend (API Server)

- **Nền tảng:** Spring Boot 3, Java 17, Apache Maven.
- **Bảo mật:** Spring Security 6 với JWT Token & Stateless Session, phân quyền chặt chẽ (`/api/admin/**` yêu cầu role `ADMIN`).
- **Dữ liệu & ORM:** Spring Data JPA, Hibernate, SQLite Database (tập tin local: `backend/data/h2tstore.db`) và MySQL Production.

---

### 🐟 2.1. Mô Hình Xương Cá Toàn Diện Hệ Thống (Codebase Fishbone Architecture Diagram)

Mô hình xương cá (Ishikawa Diagram) biểu diễn trực quan cấu trúc phân rã toàn diện của codebase **H2T LifeWear 2026**. Trục xương sống trung tâm (Central Spine) liên kết chặt chẽ 6 nhánh xương chính (Major Ribs) hướng tới mục tiêu hoàn thiện hệ thống thương mại điện tử:

```mermaid
flowchart LR
    %% Định nghĩa các lớp màu sắc chuẩn mực H2T LifeWear
    classDef spine fill:#1A1A1A,stroke:#E60012,stroke-width:3px,color:#FFFFFF,font-weight:bold;
    classDef mainBone fill:#2E2E2E,stroke:#9E8A78,stroke-width:2px,color:#FFFFFF,font-weight:bold;
    classDef subBone fill:#FFFFFF,stroke:#CCCCCC,stroke-width:1.5px,color:#1A1A1A,font-size:12px;
    classDef head fill:#E60012,stroke:#1A1A1A,stroke-width:3px,color:#FFFFFF,font-weight:bold,font-size:14px;

    %% Các nhánh xương phía trên (Top Ribs)
    subgraph TOP_SECTION [" "]
        direction TB
        F_FRONTEND["🖥️ FRONTEND (React 18 SPA)"]
        F1["React 18 + Vite 5 + Tailwind v3.4"] --> F_FRONTEND
        F2["16 Storefront Pages + 9 Admin Tabs"] --> F_FRONTEND
        F3["Custom Hooks (useAuth, useCart, usePageMeta...)"] --> F_FRONTEND
        F4["Fetch Client (apiClient) + JWT Bearer Token"] --> F_FRONTEND

        B_BACKEND["⚙️ BACKEND (Spring Boot 3)"]
        B1["Java 17 + Maven + Spring Boot 3"] --> B_BACKEND
        B2["15 REST Controllers + 11 Core Services"] --> B_BACKEND
        B3["31 DTOs + ApiResponse Envelope"] --> B_BACKEND
        B4["15 Automated Tests (JUnit / MockMvc)"] --> B_BACKEND

        D_DATABASE["🗄️ DATABASE (SQLite + JPA)"]
        D1["SQLite Local File (backend/data/h2tstore.db)"] --> D_DATABASE
        D2["Hibernate 6.5 + SQLiteDialect"] --> D_DATABASE
        D3["16 JPA Entities & 16 Repositories"] --> D_DATABASE
        D4["DataSeeder (44 Categories, 28 Products, 6 Staff)"] --> D_DATABASE
    end

    %% Các nhánh xương phía dưới (Bottom Ribs)
    subgraph BOTTOM_SECTION [" "]
        direction TB
        S_SECURITY["🔐 SECURITY & AUTH"]
        S1["Spring Security 6 Stateless + CORS Filter"] --> S_SECURITY
        S2["JWT Token Provider (24h validity)"] --> S_SECURITY
        S3["BCrypt (Customer) & Salted SHA-256 (Admin)"] --> S_SECURITY
        S4["Brute-Force Shield (60s lock) & Audit Logs"] --> S_SECURITY

        C_STOREFRONT["🛍️ BUSINESS STOREFRONT"]
        C1["Cây danh mục 3 tầng & Lọc đa tiêu chí"] --> C_STOREFRONT
        C2["Tìm kiếm chuột (Auto-Suggest & Hot keywords)"] --> C_STOREFRONT
        C3["Off-canvas Cart & Thanh toán COD/VietQR"] --> C_STOREFRONT
        C4["Member Studio (Hạng VIP, Ví Voucher, Tích điểm)"] --> C_STOREFRONT

        A_ADMIN["📊 ADMIN OPERATIONS"]
        A1["Dashboard KPI Doanh thu, Đơn hàng, Hội viên"] --> A_ADMIN
        A2["Quản lý tồn kho & Cảnh báo hết hàng tức thì"] --> A_ADMIN
        A3["Quản lý nhân sự SQLite CRUD & CSKH Tickets"] --> A_ADMIN
        A4["Kiểm duyệt đánh giá sao & Live Chat tư vấn"] --> A_ADMIN
    end

    %% Trục xương sống chính (Central Spine)
    SPINE_ROOT((("TRỤC XƯƠNG SỐNG<br/>KIẾN TRÚC CODEBASE")))

    F_FRONTEND ===> SPINE_ROOT
    B_BACKEND ===> SPINE_ROOT
    D_DATABASE ===> SPINE_ROOT
    S_SECURITY ===> SPINE_ROOT
    C_STOREFRONT ===> SPINE_ROOT
    A_ADMIN ===> SPINE_ROOT

    %% Đầu cá (Head of Fish)
    SPINE_ROOT ===> HEAD["🏆 H2T STORE LIFEWEAR 2026<br/>Website Thương Mại Điện Tử Hoàn Chỉnh"]

    %% Áp dụng kiểu dáng
    class SPINE_ROOT spine;
    class HEAD head;
    class F_FRONTEND,B_BACKEND,D_DATABASE,S_SECURITY,C_STOREFRONT,A_ADMIN mainBone;
    class F1,F2,F3,F4,B1,B2,B3,B4,D1,D2,D3,D4,S1,S2,S3,S4,C1,C2,C3,C4,A1,A2,A3,A4 subBone;
```

#### 📌 Bảng Đối Chiếu 6 Nhánh Xương Cá (Ishikawa Matrix Breakdown)

| Nhánh Xương (Category) | Thành Phần Cốt Lõi (Core Bones) | Chi Tiết Kỹ Thuật (Sub-Bones / Codebase Mapping) |
| :--- | :--- | :--- |
| **1. 🖥️ Frontend SPA** | **Giao diện & Trạng thái** | • **React 18 + Vite 5**: SPA, Hot Module Replacement cực nhanh.<br>• **Tailwind CSS v3.4**: Bảng màu Washi, Ink, Sand, Crimson.<br>• **16 Trang Storefront**: `HomePage`, `CatalogPage`, `ProductDetailPage`, `CheckoutPage`, `OrdersPage`, `WishlistPage`, `TrackOrderPage`, `SizeGuidePage`, `FaqPage`, `AboutPage`, `ContactPage`, `LookbookPage`, `CareersPage`, `LoginPage`, `ProfilePage`, `NotFoundPage`.<br>• **9 Tab Admin**: `DashboardTab`, `ProductsTab`, `OrdersTab`, `CustomersTab`, `EmployeesTab`, `SupportTab`, `ReviewsModerationTab`, `AnalyticsTab`, `SecurityTab`.<br>• **Custom Hooks**: `useAuth`, `useCart`, `useWishlist`, `useProducts`, `usePageMeta`. |
| **2. ⚙️ Backend RESTful API** | **Xử lý nghiệp vụ & API** | • **Spring Boot 3 + Java 17**: Nền tảng microservices-ready, Apache Maven.<br>• **15 REST Controllers**: Điều phối mọi luồng request từ auth, cart, order đến admin.<br>• **11 Core Services**: Xử lý logic tính toán, xác thực, trừ kho, tích điểm.<br>• **31 DTOs**: Chuẩn hóa truyền nhận và bọc phản hồi qua `ApiResponse<T>`.<br>• **15 Automated Tests**: Kiểm thử tự động `ProductControllerTest`, `AuthControllerTest` (100% Passed). |
| **3. 🗄️ Database & Persistence** | **Cơ sở dữ liệu & Thực thể** | • **CSDL SQLite**: Tệp lưu trữ cục bộ `backend/data/h2tstore.db`.<br>• **Spring Data JPA & Hibernate 6.5**: Tự động sinh bảng và truy vấn tối ưu.<br>• **16 JPA Entities**: `User`, `Employee`, `Product`, `Category`, `Order`, `OrderItem`, `CartItem`, `Voucher`, `UserVoucher`, `Review`, `StockAlert`, `SupportTicket`, `SupportTicketMessage`, `ChatConversation`, `ChatMessage`, `WishlistItem`.<br>• **DataSeeder**: Khởi tạo idempotent 44 danh mục, 28 sản phẩm, 6 nhân viên, 3 voucher. |
| **4. 🔐 Security & Access Control** | **Bảo mật & Phân quyền** | • **Spring Security 6**: Phiên làm việc không lưu trạng thái (Stateless Session).<br>• **JWT Bearer Token**: Thời hạn 24h, ký bảo mật qua Secret Key.<br>• **Mã hóa đa lớp**: BCrypt cho người dùng/khách hàng, Salted SHA-256 cho tài khoản Admin.<br>• **Lá chắn Brute-Force**: Tự động khóa đăng nhập 60s sau 5 lần sai liên tiếp.<br>• **Kiểm toán an ninh (Audit Logs)**: Ghi vết đầy đủ mọi hành động đăng nhập, đổi mật khẩu. |
| **5. 🛍️ Business Storefront** | **Trải nghiệm khách hàng** | • **Danh mục & Bộ lọc**: Cây phân cấp Men/Women/Phụ kiện, lọc size, màu, giá.<br>• **Tìm kiếm chuột 100%**: Gợi ý từ khóa hot, danh sách xem nhanh, tự làm sạch khi chuyển trang.<br>• **Giỏ hàng & Đặt hàng**: Giỏ trượt Off-canvas, áp voucher giảm giá, chọn COD / VietQR.<br>• **Member Studio**: Hệ thống hội viên VIP (Kim Cương, Vàng, Bạc), tích điểm & đổi quà.<br>• **Chăm sóc khách hàng**: Widget Live Chat 2 chiều, Phiếu Ticket hỗ trợ, Báo có hàng lại. |
| **6. 📊 Admin Operations** | **Quản trị & Vận hành** | • **KPI Dashboard**: Doanh thu thực tế, biểu đồ tăng trưởng, đơn hàng chờ duyệt.<br>• **Quản lý kho hàng (Inventory)**: Cập nhật tồn kho tức thì, huy hiệu "HẾT HÀNG" đồng bộ.<br>• **Quản lý nhân sự**: Bổ sung/sửa/xóa hồ sơ nhân viên trực tiếp vào SQLite.<br>• **Kiểm duyệt đánh giá**: Xuất bản hoặc ẩn cảm nhận của khách hàng.<br>• **Ticket CSKH & Chat**: Tiếp nhận và phản hồi khách hàng theo thời gian thực. |

---

## 📁 3. Cấu Trúc Thư Mục Dự Án

```
H2TSTORE/
├── package.json                      # Cấu hình dự án & script khởi chạy hệ thống
├── activeContext.md                  # Nhật ký bối cảnh & tiến độ kỹ thuật chi tiết
├── codebase.md                       # Tài liệu toàn diện hệ thống H2T LifeWear (File này)
├── fixCode.md                        # Kế hoạch & danh mục sửa lỗi hệ thống
├── .cursorrules                      # Quy tắc & hướng dẫn hỗ trợ phát triển IDE
├── .gitignore                        # Cấu hình bỏ qua tệp tạm, node_modules, target
│
├── backend/                          # REST API Server (Spring Boot 3, Java 17, Maven)
│   ├── pom.xml                       # Khai báo thư viện Maven (SQLite, Hibernate Dialects, JJWT 0.11.5)
│   ├── data/                         # Thư mục lưu trữ CSDL SQLite cục bộ (backend/data/h2tstore.db)
│   ├── uploads/                      # Thư mục lưu trữ hình ảnh tải lên máy chủ
│   ├── src/main/
│   │   ├── java/com/h2t/store/
│   │   │   ├── H2tStoreApplication.java # Spring Boot entrypoint (tự động đảm bảo thư mục data/)
│   │   │   ├── config/               # Cấu hình hệ thống
│   │   │   │   ├── CorsConfig.java   # Cấu hình CORS cho phép origin frontend giao tiếp
│   │   │   │   └── WebMvcConfig.java # Cấu hình ResourceHandler phục vụ file upload tĩnh
│   │   │   ├── controller/           # 15 REST Controllers xử lý API
│   │   │   │   ├── AdminController.java         # Quản trị thống kê KPI, khách hàng, đơn hàng, duyệt kho
│   │   │   │   ├── AuthController.java          # Xác thực, đăng ký, đăng nhập, JWT profile
│   │   │   │   ├── CartController.java          # Quản lý giỏ hàng người dùng (thêm, sửa, xoá món)
│   │   │   │   ├── CategoryController.java      # Cung cấp cây danh mục phân cấp đa tầng
│   │   │   │   ├── ChatController.java          # Quản lý hội thoại & tin nhắn Live Chat
│   │   │   │   ├── EmployeeController.java      # Quản lý hồ sơ, thêm/sửa/xoá nhân sự cửa hàng
│   │   │   │   ├── OrderController.java         # Tạo đơn hàng, lịch sử đơn mua, tra cứu vận đơn
│   │   │   │   ├── ProductController.java       # Danh sách sản phẩm, phân trang, lọc, tìm kiếm
│   │   │   │   ├── ReviewController.java        # Đánh giá sản phẩm, kiểm duyệt nhận xét
│   │   │   │   ├── StockAlertController.java    # Đăng ký và quản lý thông báo khi có hàng lại
│   │   │   │   ├── SupportTicketController.java # Ticket CSKH, gửi yêu cầu hỗ trợ và trao đổi reply
│   │   │   │   ├── UploadController.java        # Xử lý upload file hình ảnh multipart
│   │   │   │   ├── UserController.java          # Cập nhật hồ sơ, avatar, đổi mật khẩu người dùng
│   │   │   │   ├── VoucherController.java       # Ví voucher cá nhân, kiểm tra và đổi mã giảm giá
│   │   │   │   └── WishlistController.java      # Quản lý danh sách sản phẩm yêu thích (Wishlist)
│   │   │   ├── dto/                  # 31 Data Transfer Objects truyền nhận dữ liệu
│   │   │   │   ├── ApiResponse.java             # Chuẩn hóa vỏ bọc phản hồi API (success, message, data)
│   │   │   │   ├── PageResponse.java            # Vỏ bọc phân trang chuẩn REST
│   │   │   │   ├── AuthRequest.java / AuthResponse.java
│   │   │   │   ├── RegisterRequest.java / LoginRequest.java
│   │   │   │   ├── ProductResponseDto.java / CategoryTreeDto.java
│   │   │   │   ├── OrderResponseDto.java / CreateOrderRequest.java
│   │   │   │   ├── CartResponseDto.java / CartItemResponseDto.java
│   │   │   │   ├── AdminStatsDto.java / AdminCustomerDto.java
│   │   │   │   ├── VoucherResponseDto.java / ReviewResponseDto.java
│   │   │   │   └── ...                          # Các DTOs cập nhật trạng thái, avatar, voucher
│   │   │   ├── entity/               # 16 JPA Entities + 1 Enum ánh xạ CSDL SQLite
│   │   │   │   ├── User.java                    # Tài khoản người dùng (khách hàng, admin)
│   │   │   │   ├── Employee.java                # Hồ sơ nhân viên (mã NV, ca làm, vị trí, đánh giá)
│   │   │   │   ├── Product.java                 # Thông tin sản phẩm, mô tả, màu sắc, kích cỡ
│   │   │   │   ├── Category.java                # Danh mục sản phẩm đa tầng (Men, Women, Phụ kiện)
│   │   │   │   ├── Order.java                   # Đơn hàng đặt mua, tổng tiền, địa chỉ giao nhận
│   │   │   │   ├── OrderItem.java               # Chi tiết từng sản phẩm trong đơn hàng
│   │   │   │   ├── OrderStatus.java             # Enum trạng thái đơn (PENDING, PROCESSING, SHIPPING, COMPLETED, CANCELLED)
│   │   │   │   ├── CartItem.java                # Mục sản phẩm trong giỏ hàng
│   │   │   │   ├── Voucher.java                 # Mã ưu đãi, % giảm giá hoặc số tiền cố định
│   │   │   │   ├── UserVoucher.java             # Quan hệ sở hữu & trạng thái sử dụng voucher của User
│   │   │   │   ├── Review.java                  # Đánh giá sao & nhận xét sản phẩm của khách hàng
│   │   │   │   ├── StockAlert.java              # Đăng ký nhận thông báo hàng về theo Email/SĐT
│   │   │   │   ├── SupportTicket.java           # Phiếu yêu cầu hỗ trợ khách hàng
│   │   │   │   ├── SupportTicketMessage.java    # Lịch sử tin nhắn trao đổi qua lại trong ticket
│   │   │   │   ├── ChatConversation.java        # Phiên hội thoại Live Chat tư vấn trực tuyến
│   │   │   │   ├── ChatMessage.java             # Tin nhắn chi tiết trong phiên Live Chat
│   │   │   │   └── WishlistItem.java            # Sản phẩm trong danh sách yêu thích của người dùng
│   │   │   ├── repository/           # 16 Spring Data JPA Repositories
│   │   │   │   ├── UserRepository.java / EmployeeRepository.java
│   │   │   │   ├── ProductRepository.java / CategoryRepository.java
│   │   │   │   ├── OrderRepository.java / OrderItemRepository.java
│   │   │   │   ├── CartItemRepository.java / VoucherRepository.java / UserVoucherRepository.java
│   │   │   │   ├── ReviewRepository.java / StockAlertRepository.java
│   │   │   │   ├── SupportTicketRepository.java / SupportTicketMessageRepository.java
│   │   │   │   ├── ChatConversationRepository.java / ChatMessageRepository.java
│   │   │   │   └── WishlistRepository.java
│   │   │   ├── security/             # Bảo mật & xác thực người dùng
│   │   │   │   ├── SecurityConfig.java          # Phân quyền URL, Stateless session, CORS, CSRF
│   │   │   │   ├── JwtTokenProvider.java        # Tạo, phân tích cú pháp và kiểm tra JWT token
│   │   │   │   └── JwtAuthenticationFilter.java # Bộ lọc chặn Bearer Token trên mỗi HTTP request
│   │   │   ├── seeder/               # Khởi tạo dữ liệu mẫu
│   │   │   │   └── DataSeeder.java              # Tự động nạp 44 danh mục, 28 sản phẩm, 6 nhân sự, tài khoản & voucher
│   │   │   └── service/              # 11 Dịch vụ nghiệp vụ lõi (Core Business Services)
│   │   │       ├── AdminService.java            # Thống kê KPI, quản lý khách hàng & đơn hàng admin
│   │   │       ├── AuthService.java             # Xử lý đăng ký, đăng nhập băm BCrypt, JWT
│   │   │       ├── CartService.java             # Nghiệp vụ thêm, sửa, xóa giỏ hàng
│   │   │       ├── ChatService.java             # Quản lý phiên chat trực tuyến và bot phản hồi
│   │   │       ├── EmployeeService.java         # Quản lý nghiệp vụ hồ sơ nhân sự
│   │   │       ├── OrderService.java            # Tạo đơn, tra cứu vận đơn, đồng bộ chi tiêu
│   │   │       ├── ProductService.java          # Lọc sản phẩm, tìm kiếm không dấu, chi tiết
│   │   │       ├── ReviewService.java           # Đánh giá sao, kiểm duyệt nhận xét
│   │   │       ├── SupportTicketService.java    # Tiếp nhận ticket & xử lý chuỗi phản hồi reply
│   │   │       ├── VoucherService.java          # Áp dụng, kiểm tra hợp lệ và đổi điểm voucher
│   │   │       └── WishlistService.java         # Quản lý đồng bộ danh sách sản phẩm yêu thích
│   │   └── resources/
│   │       └── application.properties           # Cấu hình port 8080, SQLite datasource, JWT token
│   └── src/test/
│       └── java/com/h2t/store/controller/       # Automated Tests (ProductControllerTest, AuthControllerTest)
│
└── frontend/                         # Ứng dụng Single Page Application (Vite 5 + React 18 + Tailwind CSS v3.4)
    ├── index.html                    # Vỏ HTML React (<div id="root">), nạp Google Fonts & favicon
    ├── package.json                  # Cấu hình dự án React, scripts build/dev với Vite
    ├── package-lock.json             # Khóa phiên bản dependencies frontend
    ├── vite.config.js                # Cấu hình Vite dev server (port 5500)
    ├── tailwind.config.js            # Bảng màu thương hiệu H2T, font, border-radius 0px
    ├── postcss.config.js             # Cấu hình PostCSS biên dịch Tailwind
    ├── MIGRATION_MAP.md              # Bảng đối chiếu di chuyển toàn diện từ legacy sang React
    ├── public/                       # Tài nguyên tĩnh phục vụ trực tiếp
    │   ├── favicon.svg               # Favicon thương hiệu H2T
    │   └── assets/                   # Fonts, icons, images, videos giữ nguyên từ bản cũ
    └── src/                          # Toàn bộ mã nguồn React SPA
        ├── main.jsx                  # Entry point React 18 createRoot
        ├── App.jsx                   # Bộ định tuyến BrowserRouter, Routes, ScrollToTop & Redirects legacy
        ├── styles/
        │   └── index.css             # File nguồn CSS Tailwind & các class tùy biến H2T
        ├── constants/                # Hằng số cấu hình hệ thống
        │   ├── apiEndpoints.js       # Base URL và endpoint kết nối Backend RESTful API
        │   ├── categories.js         # Cấu trúc phân loại danh mục
        │   ├── coupons.js            # Danh sách mã giảm giá & điều kiện
        │   ├── orderStatus.js        # Trạng thái đơn hàng
        │   ├── roles.js              # Phân quyền người dùng (CUSTOMER, ADMIN)
        │   ├── routes.js             # Bản đồ định tuyến
        │   ├── storageKeys.js        # Khóa LocalStorage & SessionStorage
        │   └── translations.js       # Bộ từ điển tiếng Việt chuẩn mực
        ├── services/                 # 14 Dịch vụ giao tiếp dữ liệu & nghiệp vụ Frontend
        │   ├── adminAuthService.js   # Xác thực Admin riêng biệt, Salted SHA-256, Audit Logs
        │   ├── apiClient.js          # Fetch API Client chuẩn hóa, Bearer Token
        │   ├── authService.js        # Quản lý phiên đăng ký/đăng nhập, cập nhật hồ sơ
        │   ├── cartService.js        # Quản lý giỏ hàng, phân tách theo user ID
        │   ├── chatService.js        # Giao tiếp hội thoại trực tuyến với ChatController
        │   ├── googleAuthService.js  # Tích hợp xác thực Google
        │   ├── inventoryService.js   # Dịch vụ kiểm tra và cảnh báo tồn kho
        │   ├── membershipService.js  # Tính điểm thưởng và xếp hạng hội viên
        │   ├── orderService.js       # Đặt hàng, theo dõi đơn và lịch sử mua hàng
        │   ├── productService.js     # Lấy danh sách sản phẩm, lọc, tìm kiếm
        │   ├── reviewService.js      # Gửi và lấy đánh giá sản phẩm
        │   ├── storageService.js     # Tiện ích lưu trữ an toàn
        │   ├── supportTicketService.js # Quản lý phiếu hỗ trợ khách hàng
        │   └── wishlistService.js    # Quản lý sản phẩm yêu thích
        ├── utils/                    # Các tiện ích định dạng, kiểm tra và tính toán
        │   ├── authHelpers.js        # Hỗ trợ phân quyền và kiểm tra vai trò người dùng
        │   ├── cacheManager.js       # Quản lý và làm mới bộ nhớ đệm
        │   ├── cartHelpers.js        # Tính toán tiền giỏ hàng, áp mã giảm giá
        │   ├── formatters.js         # Định dạng tiền tệ VND, ngày tháng
        │   ├── paths.js              # Xử lý đường dẫn tài nguyên tĩnh và avatar
        │   ├── productHelpers.js     # Tính toán giá ưu đãi, phần trăm giảm giá
        │   └── toast.js              # Tiện ích hiển thị thông báo Toast
        ├── hooks/                    # React Hooks kết nối trạng thái & sự kiện
        │   ├── useAuth.js            # Hook theo dõi phiên người dùng
        │   ├── useCart.js            # Hook theo dõi giỏ hàng
        │   ├── usePageMeta.js        # Hook cập nhật title, meta, htmlClass, bodyClass
        │   ├── useProducts.js        # Hook lấy danh sách sản phẩm
        │   └── useWishlist.js        # Hook theo dõi danh sách yêu thích
        ├── layouts/                  # Bố cục giao diện dùng chung
        │   ├── StoreLayout.jsx       # Bố cục Cửa hàng (Header, Outlet, Footer, Modals)
        │   └── AdminLayout.jsx       # Bố cục Admin (Sidebar điều hướng responsive, Topbar)
        ├── components/               # Các UI Component độc lập tái sử dụng
        │   ├── Header.jsx            # Thanh điều hướng sticky, Mega Menu, tìm kiếm chuột
        │   ├── Footer.jsx            # Chân trang chuẩn 4 cột với chính sách & liên kết
        │   ├── AuthModal.jsx         # Modal đăng nhập / đăng ký / quên mật khẩu
        │   ├── CartDrawer.jsx        # Giỏ hàng trượt từ cạnh phải (Off-canvas Cart)
        │   ├── ProductCard.jsx       # Thẻ sản phẩm LifeWear (giá, tag, hover, wishlist)
        │   ├── ProductQuickView.jsx  # Modal popup xem nhanh sản phẩm
        │   ├── ReviewModal.jsx       # Modal viết nhận xét & đánh giá sao
        │   ├── BackInStockModal.jsx  # Modal đăng ký nhận thông báo có hàng lại
        │   ├── LiveChatWidget.jsx    # Widget Chat tư vấn trực tuyến
        │   ├── FloatingContact.jsx   # Cụm nút liên hệ CSKH, Hotline & Back-to-Top
        │   ├── SearchModal.jsx       # Modal tìm kiếm sản phẩm nhanh (Ctrl+K)
        │   ├── CategoryGrid.jsx      # Lưới hiển thị danh mục sản phẩm trang chủ
        │   ├── PolicyModal.jsx       # Modal hiển thị điều khoản và chính sách
        │   └── Toast.jsx             # Vỏ bọc Toast notification container
        └── pages/                    # Các trang màn hình giao diện
            ├── admin/                # Phân hệ Quản trị viên
            │   ├── AdminPage.jsx     # Cổng quản trị phân quyền đa tab
            │   └── tabs/             # 9 Tab nghiệp vụ quản trị
            │       ├── DashboardTab.jsx        # Bảng điều khiển KPI tổng quan
            │       ├── ProductsTab.jsx         # Quản lý kho hàng & danh mục
            │       ├── AddProductModal.jsx     # Modal thêm mới và chỉnh sửa sản phẩm
            │       ├── OrdersTab.jsx           # Quản lý đơn hàng & trạng thái vận chuyển
            │       ├── CustomersTab.jsx        # Quản lý danh sách hội viên & hạng thẻ
            │       ├── EmployeesTab.jsx        # Quản lý đội ngũ nhân viên
            │       ├── SupportTab.jsx          # Trung tâm chăm sóc khách hàng & ticket
            │       ├── ReviewsModerationTab.jsx # Kiểm duyệt đánh giá sản phẩm
            │       ├── AnalyticsTab.jsx        # Phân tích doanh thu & biểu đồ kinh doanh
            │       └── SecurityTab.jsx         # Cấu hình tài khoản & nhật ký bảo mật
            └── store/                # 16 Trang giao diện Cửa hàng
                ├── HomePage.jsx          # Trang chủ LifeWear 2026
                ├── CatalogPage.jsx       # Danh mục sản phẩm & bộ lọc đa tiêu chí
                ├── ProductDetailPage.jsx # Chi tiết sản phẩm, bảng size, tồn kho, review
                ├── CheckoutPage.jsx      # Quy trình thanh toán, voucher, COD/VietQR
                ├── OrdersPage.jsx        # Lịch sử đơn hàng cá nhân
                ├── WishlistPage.jsx      # Danh sách sản phẩm yêu thích
                ├── TrackOrderPage.jsx    # Tra cứu vận đơn nhanh
                ├── SizeGuidePage.jsx     # Hướng dẫn chọn kích cỡ chuẩn xác
                ├── FaqPage.jsx           # Hỏi đáp thắc mắc khách hàng
                ├── AboutPage.jsx         # Câu chuyện thương hiệu H2T LifeWear
                ├── ContactPage.jsx       # Liên hệ & showroom
                ├── LookbookPage.jsx      # Bộ sưu tập phong cách Lookbook 2026
                ├── CareersPage.jsx       # Tuyển dụng nhân sự & nộp hồ sơ
                ├── LoginPage.jsx         # Đăng nhập / đăng ký & chuyển hướng
                ├── ProfilePage.jsx       # Hồ sơ cá nhân, đổi mật khẩu, hạng VIP
                └── NotFoundPage.jsx      # Trang 404 thân thiện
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
> 2. **`[FRONTEND]`**: Máy chủ giao diện Vite 5 React SPA tại cổng `http://localhost:5500` (tự động reload HMR).

- **Địa chỉ truy cập trên trình duyệt:**
  - Trang chủ cửa hàng: [http://localhost:5500](http://localhost:5500)
  - Trang danh mục sản phẩm: [http://localhost:5500/catalog](http://localhost:5500/catalog)
  - Trang chi tiết sản phẩm: [http://localhost:5500/catalog?id=prod-01](http://localhost:5500/catalog?id=prod-01)
  - Trang thanh toán (Checkout): [http://localhost:5500/checkout](http://localhost:5500/checkout)
  - Trang đơn mua cá nhân: [http://localhost:5500/orders](http://localhost:5500/orders)
  - Trang hồ sơ cá nhân: [http://localhost:5500/profile](http://localhost:5500/profile)
  - Cổng quản trị Admin: [http://localhost:5500/admin](http://localhost:5500/admin) (tương thích cả `/pages/admin.html`)
  - RESTful API Backend: [http://localhost:8080/api/products](http://localhost:8080/api/products)

### 2. Các lệnh chuyên biệt bổ sung:

```bash
# Chỉ chạy Backend Spring Boot (port 8080):
npm run dev:backend

# Chỉ chạy Frontend Vite React SPA (port 5500):
npm run dev:frontend

# Đóng gói sản phẩm Frontend cho Production:
npm run build:frontend

# Chạy toàn bộ 15 kiểm thử tự động Backend:
npm run test:backend
```

---

## ☕ 7. Hệ Thống Backend RESTful API & CSDL SQLite

Hệ thống Backend Spring Boot 3 được thiết kế theo mô hình chuẩn RESTful API, cung cấp dữ liệu thực tế cho Storefront và Admin Portal:

### 1. Cơ sở dữ liệu SQLite cục bộ (`backend/data/h2tstore.db`):
- **Cấu hình**: Sử dụng `sqlite-jdbc` (v3.45.3.0) kết hợp `hibernate-community-dialects` (v6.5.2.Final) cung cấp `SQLiteDialect`.
- **Đường dẫn CSDL**: `jdbc:sqlite:data/h2tstore.db` (được bảo vệ an toàn trong `.gitignore`).
- **Tự động hóa**: `H2tStoreApplication.java` tự động khởi tạo thư mục `data/` nếu chưa tồn tại.
- **16 Bảng JPA Entities**:
  - `categories` (44 danh mục phân cấp đa tầng).
  - `products` (28 sản phẩm LifeWear chuẩn mực).
  - `users` (tài khoản khách hàng & quản trị viên).
  - `employees` (6 hồ sơ nhân sự với chức vụ, ca làm, đánh giá).
  - `orders` & `order_items` (đơn hàng & chi tiết món trong đơn).
  - `carts` & `cart_items` (giỏ hàng trực tuyến cá nhân).
  - `vouchers` & `user_vouchers` (kho mã giảm giá & ví voucher người dùng).
  - `reviews` (đánh giá sao & nhận xét sản phẩm).
  - `stock_alerts` (yêu cầu nhận thông báo khi hàng về lại kho).
  - `support_tickets` & `support_ticket_messages` (ticket CSKH & chuỗi phản hồi qua lại).
  - `chat_conversations` & `chat_messages` (phiên hội thoại và tin nhắn Live Chat).
  - `wishlist_items` (danh sách sản phẩm yêu thích).

### 2. Tự động nạp dữ liệu mẫu (DataSeeder - Idempotent):
- **Cây danh mục (44 categories)**: Đồng bộ 100% từ `categories.js` (3 Root: MEN, WOMEN, ACCESSORIES -> các Group con -> các Items danh mục).
- **28 Sản phẩm mẫu (Products + Sizes + Colors)**: Chuyển đổi toàn bộ mảng `PRODUCTS` từ `products.js` (từ `prod-01` đến `prod-28`), lưu đầy đủ các trường: giá, giá gốc, hình ảnh, chất liệu, rating, số lượng bán, chuỗi kích cỡ (sizes) và mã màu hex (colors).
- **6 Nhân sự ban đầu (`seedEmployees()`)**:
  - `NV-001` - Nguyễn Văn An (Quản Lý Cửa Hàng - Store Manager, Ca Sáng, 5.0 ⭐).
  - `NV-002` - Trần Thị Mai (Trưởng Ca Bán Hàng - Supervisor, Ca Chiều, 4.9 ⭐).
  - `NV-003` - Lê Hoàng Nam (Chuyên Viên CSKH - Customer Support, Ca Hành Chính, 4.8 ⭐).
  - `NV-004` - Đỗ Thu Trang (Tư Vấn Phong Cách - Fashion Stylist, Ca Sáng, 4.9 ⭐).
  - `NV-005` - Phạm Quốc Bảo (Kiểm Soát Kho Hàng - Inventory Lead, Ca Hành Chính, 4.7 ⭐).
  - `NV-006` - Vũ Thị Lan (Thu Ngân & Kế Toán Quầy - Cashier, Ca Chiều, 4.8 ⭐).
- **Tài khoản người dùng mẫu khởi tạo sẵn (`seedUsers()`)**:
  - `admin@h2tstore.vn` / `123456` (Role `ADMIN`, mật khẩu băm BCrypt, kèm voucher `THANHVIENMOI` -20%).
  - `binh123@gmail.com` / `password123` (Role `CUSTOMER`, mật khẩu băm BCrypt).
  - `ngbatuan@gmail.com` / `password123` (Role `CUSTOMER`, mật khẩu băm BCrypt).
  - Hệ thống cũng đồng bộ hoàn toàn với tài khoản người dùng đăng ký thực tế qua giao diện (ví dụ `haquangthinh0@gmail.com`).
- **3 Voucher mẫu chuẩn (`seedVouchers()` & `seedUserVouchers()`)**:
  - `THANHVIENMOI`: Giảm 20% cho đơn hàng đầu tiên tại H2T Store.
  - `FREESHIP`: Giảm 30.000đ phí giao hàng tiêu chuẩn cho đơn từ 299k.
  - `H2TVIP`: Giảm 10% cho toàn bộ sản phẩm LifeWear cao cấp cho đơn từ 399k.
  - Tự động gán vào bảng `user_vouchers` cho toàn bộ tài khoản người dùng.
- **Đơn hàng & Đánh giá mẫu**:
  - 2 Đơn hàng mẫu: `H2T-882194` (COMPLETED) và `H2T-774012` (SHIPPING).
  - 3 Đánh giá mẫu cho `prod-01`, `prod-02` với nhận xét chi tiết và ảnh avatar chuẩn.
- **Tính Idempotent**: Tự động kiểm tra `count()` và email trước khi chèn, không gây trùng lặp hay xung đột dữ liệu khi khởi động lại.

### 3. Danh sách RESTful Endpoints đã kích hoạt:

| Phân hệ | Phương thức | Endpoint | Mô tả & Tham số hỗ trợ | Phân quyền |
| :--- | :--- | :--- | :--- | :--- |
| **Xác thực** | `POST` | `/api/auth/register` | Đăng ký tài khoản mới (`name`, `email`, `phone`, `password`). Tự động băm BCrypt, gán quyền `CUSTOMER`, tặng voucher `THANHVIENMOI` và trả về JWT Token. | Public |
| | `POST` | `/api/auth/login` | Đăng nhập (`email`, `password`), xác thực mật khẩu băm và cấp JWT Token + User profile. | Public |
| | `GET` | `/api/auth/me` | Lấy hồ sơ tài khoản hiện tại từ header `Authorization: Bearer <token>`. | Authenticated |
| | `POST` | `/api/auth/google` | Đăng nhập Google One-Tap / OAuth (đang hoàn thiện). | Public |
| | `POST` | `/api/auth/refresh` | Làm mới JWT token (đang hoàn thiện). | Public |
| **Người dùng** | `PUT` | `/api/users/profile` | Cập nhật thông tin cá nhân (`name`, `phone`, `address`, `province`, `district`, `ward`). | Authenticated |
| | `PUT` | `/api/users/avatar` | Cập nhật đường dẫn ảnh đại diện cá nhân (`avatarUrl`). | Authenticated |
| | `PUT` | `/api/users/change-password` | Đổi mật khẩu cá nhân (`oldPassword`, `newPassword`). | Authenticated |
| **Sản phẩm** | `GET` | `/api/products` | Danh sách sản phẩm phân trang. Tham số: `gender`, `groupSlug`, `subCategory`, `search` (không dấu), `sort` (`price_asc`, `price_desc`, `newest`, `bestseller`), `page`, `size`. | Public |
| | `GET` | `/api/products/{id}` | Chi tiết 1 sản phẩm kèm danh sách sizes và mã colors hex. | Public |
| | `GET` | `/api/products/slug/{slug}` | Trả về thông điệp hướng dẫn rõ ràng khi tra cứu theo slug. | Public |
| | `GET` | `/api/products/featured` | 8 sản phẩm nổi bật (`isNew = true`). | Public |
| | `GET` | `/api/products/best-sellers` | 8 sản phẩm bán chạy nhất (sắp theo `salesCount` giảm dần). | Public |
| | `GET` | `/api/products/new-arrivals` | Danh sách sản phẩm mới về. | Public |
| | `GET` | `/api/products/search?q=` | Tìm kiếm linh hoạt tiếng Việt có/không dấu theo tên, mô tả, danh mục, chất liệu. | Public |
| **Danh mục** | `GET` | `/api/categories` | Trả về toàn bộ cây danh mục đầy đủ chuẩn format `CATEGORIES` của frontend. | Public |
| | `GET` | `/api/categories/{id}` | Chi tiết 1 danh mục theo ID. | Public |
| **Giỏ hàng** | `GET` | `/api/cart` | Lấy giỏ hàng của người dùng đăng nhập kèm danh sách sản phẩm. | Authenticated |
| | `POST` | `/api/cart/items` | Thêm sản phẩm vào giỏ (`productId`, `quantity`, `size`, `color`). | Authenticated |
| | `PUT` | `/api/cart/items/{itemId}` | Cập nhật số lượng món trong giỏ hàng (`quantity`). | Authenticated |
| | `DELETE` | `/api/cart/items/{itemId}` | Xóa 1 món khỏi giỏ hàng. | Authenticated |
| | `DELETE` | `/api/cart/clear` | Dọn sạch toàn bộ sản phẩm trong giỏ hàng. | Authenticated |
| **Đơn hàng** | `POST` | `/api/orders` | Tạo đơn hàng mới (`items`, `customerName`, `customerPhone`, `address`, `paymentMethod`, `couponCode`). | Public / Auth |
| | `GET` | `/api/orders/my-orders` | Lấy danh sách đơn hàng đã mua của người dùng đang đăng nhập. | Authenticated |
| | `GET` | `/api/orders/{orderNumber}` | Lấy chi tiết đơn hàng theo mã đơn (ví dụ: `H2T-882194`). | Public / Auth |
| | `GET` | `/api/orders/track` | Tra cứu trạng thái vận đơn công khai qua `code` & `phone`. | Public |
| | `PATCH` | `/api/orders/{orderNumber}/received` | Khách hàng xác nhận đã nhận hàng thành công (chuyển trạng thái `COMPLETED`). | Public / Auth |
| **Báo hàng về** | `POST` | `/api/stock-alerts` | Đăng ký nhận thông báo khi sản phẩm hết hàng về lại kho (`productId`, `productName`, `customerEmail`, `customerPhone`, `size`, `color`). | Public |
| | `GET` | `/api/stock-alerts/admin` | Quản trị viên xem danh sách khách hàng đăng ký chờ hàng. | Role `ADMIN` |
| **Wishlist** | `GET` | `/api/wishlist` | Lấy danh sách ID các sản phẩm yêu thích của người dùng hiện tại. | Authenticated |
| | `POST` | `/api/wishlist/toggle` | Bật / tắt yêu thích sản phẩm (`productId`). | Authenticated |
| | `DELETE` | `/api/wishlist/{productId}` | Xóa sản phẩm khỏi danh sách yêu thích. | Authenticated |
| **CSKH & Chat** | `POST` | `/api/support/tickets` | Gửi phiếu yêu cầu hỗ trợ mới (`subject`, `message`, `category`, `customerEmail`, `customerPhone`). | Public / Auth |
| | `GET` | `/api/support/tickets/my-tickets` | Danh sách ticket hỗ trợ của tài khoản hiện tại. | Authenticated |
| | `POST` | `/api/support/tickets/{id}/replies` | Gửi tin nhắn phản hồi / trao đổi tiếp theo trong ticket (`message`, `senderName`, `isAdminReply`). | Public / Auth |
| | `GET` | `/api/admin/support/tickets` | Quản trị viên xem toàn bộ danh sách ticket hỗ trợ. | Role `ADMIN` |
| | `PATCH` | `/api/admin/support/tickets/{id}/status` | Quản trị viên cập nhật trạng thái ticket (`status`). | Role `ADMIN` |
| | `GET` | `/api/chat/conversations` | Lấy danh sách các cuộc trò chuyện Live Chat. | Public / Auth |
| | `POST` | `/api/chat/conversations` | Khởi tạo phiên trò chuyện Live Chat mới. | Public / Auth |
| | `GET` | `/api/chat/conversations/{id}/messages` | Lấy lịch sử tin nhắn của phiên chat. | Public / Auth |
| | `POST` | `/api/chat/conversations/{id}/messages` | Gửi tin nhắn mới vào phiên trò chuyện Live Chat. | Public / Auth |
| **Voucher** | `GET` | `/api/vouchers/my-vouchers` | Lấy danh sách ví voucher cá nhân của người dùng đăng nhập. | Authenticated |
| | `POST` | `/api/vouchers/validate` | Kiểm tra tính hợp lệ của mã giảm giá với giá trị đơn hàng hiện tại. | Authenticated |
| | `POST` | `/api/vouchers/redeem` | Đổi điểm thưởng tích lũy lấy mã giảm giá mới. | Authenticated |
| **Đánh giá** | `GET` | `/api/reviews/product/{productId}` | Danh sách các nhận xét & đánh giá đã duyệt của 1 sản phẩm. | Public |
| | `POST` | `/api/reviews` | Gửi nhận xét & đánh giá sao mới (`productId`, `rating`, `comment`, `authorName`). | Public / Auth |
| **Quản trị Admin** | `GET` | `/api/admin/stats` | Thống kê KPI tổng quan: Doanh thu, Đơn hàng, Khách hàng, Tồn kho. | Role `ADMIN` |
| | `GET` | `/api/admin/customers` | Danh sách khách hàng kèm tổng chi tiêu, số đơn, hạng thành viên. | Role `ADMIN` |
| | `PATCH` | `/api/admin/customers/{id}/status` | Khóa hoặc kích hoạt lại tài khoản người dùng. | Role `ADMIN` |
| | `PATCH` | `/api/admin/customers/{id}/tier` | Điều chỉnh hạng thành viên thủ công cho người dùng. | Role `ADMIN` |
| | `GET` | `/api/admin/employees` | Danh sách nhân sự cửa hàng (lấy trực tiếp từ CSDL SQLite). | Role `ADMIN` |
| | `POST` | `/api/admin/employees` | Thêm mới hồ sơ nhân sự (`employeeCode`, `name`, `email`, `phone`, `position`, `department`, `shift`). | Role `ADMIN` |
| | `PUT` | `/api/admin/employees/{id}` | Cập nhật thông tin chi tiết hoặc trạng thái nhân sự. | Role `ADMIN` |
| | `DELETE` | `/api/admin/employees/{id}` | Xóa hồ sơ nhân sự khỏi CSDL. | Role `ADMIN` |
| | `GET` | `/api/admin/orders` | Danh sách toàn bộ đơn hàng trong hệ thống (lọc trạng thái, tìm kiếm). | Role `ADMIN` |
| | `PATCH` | `/api/admin/orders/{id}/status` | Cập nhật trạng thái đơn hàng (`PENDING` -> `PROCESSING` -> `SHIPPING` -> `COMPLETED` / `CANCELLED`). | Role `ADMIN` |
| | `POST` | `/api/admin/products` | Thêm mới sản phẩm vào cơ sở dữ liệu. | Role `ADMIN` |
| | `PUT` | `/api/admin/products/{id}` | Chỉnh sửa toàn diện thông tin sản phẩm, giá, mô tả, phân loại. | Role `ADMIN` |
| | `PATCH` | `/api/admin/products/{id}/stock` | Điều chỉnh nhanh số lượng tồn kho của sản phẩm tại bảng kho. | Role `ADMIN` |
| | `DELETE` | `/api/admin/products/{id}` | Xóa sản phẩm khỏi hệ thống. | Role `ADMIN` |
| | `GET` | `/api/admin/reviews` | Danh sách toàn bộ đánh giá cần kiểm duyệt. | Role `ADMIN` |
| | `PATCH` | `/api/admin/reviews/{id}/approve` | Phê duyệt hoặc ẩn nhận xét của khách hàng. | Role `ADMIN` |
| | `DELETE` | `/api/admin/reviews/{id}` | Xóa đánh giá vi phạm quy chuẩn. | Role `ADMIN` |
| | `POST` | `/api/upload/image` | Tải lên hình ảnh sản phẩm/avatar (multipart/form-data). | Public / Admin |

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
  - `permitAll()`: `/api/auth/**`, `/api/products/**`, `/api/categories/**`, `/api/orders/track/**`, `/api/orders`, `/api/orders/*`, `/api/orders/*/received`, `/api/reviews/**`, `/api/wishlist/**`, `/api/support/**`, `/api/chat/**`, `/api/stock-alerts/**`, `/api/upload/**`, `/uploads/**`, `/h2-console/**`, `/error`.
  - `authenticated()`: `/api/cart/**`, `/api/orders/my-orders`, `/api/orders/receive-all`, `/api/auth/me`, `/api/users/**`, `/api/vouchers/**`.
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

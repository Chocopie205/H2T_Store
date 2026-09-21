# BẢNG ĐỐI CHIẾU DI CHUYỂN TOÀN DIỆN (MIGRATION MAP) — H2TSTORE

## 1. Ánh Xạ File Cũ (Vanilla JS / HTML) Sang File Mới (React JSX / Vite)

### 1.1 Cấu Hình & Shell
| File Cũ (LEGACY) | File Mới (React SPA) | Ghi Chú Chuyển Đổi |
|---|---|---|
| `frontend/index.html` (vỏ HTML) | `frontend/index.html` | Giữ `<div id="root">`, Google Fonts (Inter + Cormorant Garamond), meta, favicon. |
| `frontend/package.json` | `frontend/package.json` | Vite 5 + React 18 + React Router 6 + Tailwind 3.4.4 + Autoprefixer. |
| `frontend/tailwind.config.js` | `frontend/tailwind.config.js` | Copy 100% theme, font, color, border-radius 0px, keyframes; `content: ["./index.html", "./src/**/*.{js,jsx}"]`. |
| `frontend/postcss.config.js` | `frontend/postcss.config.js` | Tailwind + Autoprefixer. |
| `frontend/css/input.css` | `frontend/src/styles/index.css` | Copy 100% CSS tùy biến (mega menu, brand badge, wishlist pop, scrollbar, toast). |
| `frontend/assets/**` | `frontend/public/assets/**` | Copy nguyên trạng fonts, icons, images, videos (không nén lại). |
| — | `frontend/vite.config.js` | Cấu hình server port 5500. |
| — | `frontend/src/main.jsx` | Entry point React 18 `createRoot`. |
| — | `frontend/src/App.jsx` | Khai báo BrowserRouter, Routes, ScrollToTop, Redirects tương thích ngược. |

### 1.2 Layouts & Components Dùng Chung
| File Cũ (LEGACY) | File Mới (React SPA) | Ghi Chú Chuyển Đổi |
|---|---|---|
| `js/components/header.js` | `src/components/Header.jsx` | Mega menu NAM/NỮ, search popup gợi ý tức thì, badge `#cart-counter`, `#wishlist-counter`, menu tài khoản, mobile menu + `.mobile-nav-tab` dưới cùng, đổi màu theo cuộn. |
| `js/components/footer.js` | `src/components/Footer.jsx` + `PolicyModal.jsx` | 4 cột liên kết, form newsletter, gọi `floatingContact.init()` tương đương việc nhúng FloatingContact vào trang có Footer. |
| `js/components/cartDrawer.js` | `src/components/CartDrawer.jsx` | Slide-over drawer, thanh tiến trình freeship 499k, nút +/-/xóa, voucher THANHVIENMOI -20%, khóa cuộn body. |
| `js/components/authModal.js` | `src/components/AuthModal.jsx` | 3 mode (login/register/forgot), icon mắt SVG, gọi `window.socialLogin()` toast khi bấm Google/Apple. |
| `js/components/productCard.js` | `src/components/ProductCard.jsx` | Khung 3:4, nhãn giảm giá/hết hàng, chấm màu, tim wishlist với animation `heartPop`. |
| `js/components/productQuickView.js` | `src/components/ProductQuickView.jsx` | Modal xem nhanh, gallery ảnh, chọn size/color, số lượng, thêm giỏ hàng. |
| `js/components/reviewModal.js` | `src/components/ReviewModal.jsx` | Modal chấm sao, chọn độ vừa vặn, nhập nhận xét, gửi `POST /api/reviews`. |
| `js/components/backInStockModal.js` | `src/components/BackInStockModal.jsx` | Modal đăng ký nhận tin có hàng lại gửi `POST /api/stock-alerts`. |
| `js/components/liveChatWidget.js` | `src/components/LiveChatWidget.jsx` | Widget chat khách hàng, polling 2.5s khi mở, kết nối `/api/chat/*`. |
| `js/components/floatingContact.js` | `src/components/FloatingContact.jsx` | Menu liên hệ góc phải dưới + nút Back-to-Top khi cuộn > 300px. |
| `js/components/searchModal.js` | `src/components/SearchModal.jsx` | Modal Ctrl+K, tìm kiếm tức thì. |
| `js/components/categoryGrid.js` | `src/components/CategoryGrid.jsx` | Grid danh mục thời trang trên trang chủ. |
| `js/components/toastNotification.js` | `src/components/Toast.jsx` & `src/utils/toast.js` | Container `#toast-container` cố định z-index cao nhất. |
| `js/layouts/adminLayout.js` | `src/layouts/AdminLayout.jsx` | Sidebar quản trị, topbar tìm kiếm, quản lý mobile backdrop. |
| `js/components/adminLoginScreen.js` | `src/pages/admin/AdminLoginScreen.jsx` | Màn hình đăng nhập quản trị riêng biệt. |
| `js/layouts/storeLayout.js` | `src/layouts/StoreLayout.jsx` | *Lưu ý*: `storeLayout.js` cũ là code chết, không port nút Back-to-Top riêng của nó. StoreLayout mới đóng vai trò layout bọc chung Header, Outlet, Footer. |

### 1.3 Trang Cửa Hàng (Storefront Pages)
| File Cũ (LEGACY) | File Mới (React SPA) | Ghi Chú Chuyển Đổi |
|---|---|---|
| `frontend/index.html` (nội dung) + `js/pages/store/home.js` | `src/pages/store/HomePage.jsx` | Video hero play/pause, 4 tab sản phẩm tiêu biểu (đúng 5 sp/tab), community reviews + modal xem tất cả, triết lý vật liệu 2 cột, 4 cam kết. |
| `pages/catalog.html` + `js/pages/store/catalog.js` | `src/pages/store/CatalogPage.jsx` | Lọc client-side: gender, category/cat/group, price, size, material, q; sort nội bộ (`newest`, `best_selling`, `price_asc`, `price_desc`). Không thêm phân trang/skeleton/lọc màu. |
| `pages/product-detail.html` + `js/pages/store/productDetail.js` | `src/pages/store/ProductDetailPage.jsx` | Gallery ảnh, chọn size/màu, kiểm tra tồn kho, thêm giỏ/mua ngay, danh sách review từ SQLite, gợi ý sản phẩm. |
| `pages/checkout.html` + `js/pages/store/checkout.js` | `src/pages/store/CheckoutPage.jsx` | 3 bước checkout, sổ địa chỉ, COD/VietQR/MoMo, áp dụng voucher, tạo đơn gửi `POST /api/orders`. |
| `pages/orders.html` + `js/pages/store/orders.js` | `src/pages/store/OrdersPage.jsx` | 4 tab lọc: `all`, `pending`, `shipping`, `completed` (không có tab hủy/nút hủy). Hành động: "Đã nhận hàng", "Mua Lại Đơn Này". |
| `pages/wishlist.html` + `js/pages/store/wishlist.js` | `src/pages/store/WishlistPage.jsx` | Đồng bộ `/api/wishlist`, `productService.ensureLoaded()`, card sản phẩm yêu thích. |
| `pages/track-order.html` + `js/pages/store/trackOrder.js` | `src/pages/store/TrackOrderPage.jsx` | Tra cứu mã đơn hàng, timeline 4 bước (Đã Đặt Hàng -> Đóng Gói -> Đang Giao -> Giao Thành Công). Dữ liệu mẫu bưu tá port đúng nguyên bản. |
| `pages/size-guide.html` + `js/pages/store/sizeGuide.js` | `src/pages/store/SizeGuidePage.jsx` | Bộ tính size chiều cao/cân nặng, bảng số đo các loại trang phục. |
| `pages/faq.html` + `js/pages/store/faq.js` | `src/pages/store/FaqPage.jsx` | Accordion câu hỏi thường gặp, tìm kiếm FAQ. |
| `pages/about.html` + `js/pages/store/about.js` | `src/pages/store/AboutPage.jsx` | Video hero full-bleed (`isSolidWhite: false`), câu chuyện thương hiệu, triết lý LifeWear, showroom. |
| `pages/contact.html` + `js/pages/store/contact.js` | `src/pages/store/ContactPage.jsx` | Form liên hệ tạo ticket hỗ trợ gửi SQLite, danh sách showroom. |
| `pages/careers.html` + `js/pages/store/careers.js` | `src/pages/store/CareersPage.jsx` | Giá trị văn hóa, 4 vị trí tuyển dụng mẫu, modal nộp hồ sơ. |
| `pages/login.html` | `src/pages/store/LoginPage.jsx` | 2 cột Editorial Đăng nhập / Đăng ký, tham số `redirect` giữ nguyên dạng tên file (ví dụ `profile.html`, `admin.html`). |
| `pages/profile.html` + `js/pages/store/userProfile.js` | `src/pages/store/ProfilePage.jsx` | Auth guard, hồ sơ cá nhân, đổi avatar gửi `PUT /api/users/me/avatar`, thẻ hội viên (Thành Viên Mới -> Bạc -> Vàng -> Kim Cương), ví voucher, ticket reply. |
| `pages/lookbook.html` + `js/pages/store/lookbook.js` | `src/pages/store/LookbookPage.jsx` | Lookbook theo mùa, xem chi tiết và mua trọn set đồ. |
| `pages/404.html` | `src/pages/store/NotFoundPage.jsx` | Banner 404, 4 sản phẩm bán chạy viết sẵn trong bản cũ port nguyên văn. |

### 1.4 Cổng Quản Trị (Admin Portal)
| File Cũ (LEGACY) | File Mới (React SPA) | Ghi Chú Chuyển Đổi |
|---|---|---|
| `pages/admin.html` + `dashboard.js` | `src/pages/admin/AdminPage.jsx` + `DashboardTab.jsx` | KPI stats, biểu đồ doanh thu SVG thuần, Đơn Hàng Gần Đây, Sản Phẩm Bán Chạy. |
| `pages/admin/tabs/productsTab.js` | `src/pages/admin/tabs/ProductsTab.jsx` | Bảng sản phẩm, tìm kiếm, lọc danh mục, xóa/khôi phục. |
| `pages/admin/tabs/addProductModal.js` | `src/pages/admin/tabs/AddProductModal.jsx` | Modal thêm/sửa sản phẩm, upload ảnh, quản lý biến thể. |
| `pages/admin/tabs/ordersTab.js` | `src/pages/admin/tabs/OrdersTab.jsx` | Quản lý đơn hàng, đổi trạng thái 5 enum: PENDING, CONFIRMED, SHIPPING, COMPLETED, CANCELLED. |
| `pages/admin/tabs/customersTab.js` | `src/pages/admin/tabs/CustomersTab.jsx` | Quản lý hội viên, hạng VIP, điểm thưởng, chỉnh sửa. |
| `pages/admin/tabs/employeesTab.js` | `src/pages/admin/tabs/EmployeesTab.jsx` | CRUD nhân sự kết nối API `/api/admin/employees`. |
| `pages/admin/tabs/supportTab.js` | `src/pages/admin/tabs/SupportTab.jsx` | Live chat admin với khách hàng, phản hồi tức thì, đổi trạng thái. |
| `pages/admin/tabs/reviewsModerationTab.js` | `src/pages/admin/tabs/ReviewsModerationTab.jsx` | Duyệt / Từ chối đánh giá khách hàng từ `/api/admin/reviews`. |
| `pages/admin/tabs/analyticsTab.js` | `src/pages/admin/tabs/AnalyticsTab.jsx` | Báo cáo chi tiết, phân tích bán lẻ, vẽ biểu đồ SVG thuần. |
| `pages/admin/tabs/securityTab.js` | `src/pages/admin/tabs/SecurityTab.jsx` | Đổi mật khẩu admin có salt SHA-256 (`customPasswordSet`), Audit Logs. |

### 1.5 Dịch Vụ, Tiện Ích & Hằng Số
| File Cũ (LEGACY) | File Mới (React SPA) | Ghi Chú Chuyển Đổi |
|---|---|---|
| `js/services/*` (14 files) | `src/services/*` (14 files) | Giữ 100% logic nghiệp vụ thuần, chỉ chỉnh sửa import path. |
| `js/constants/*` (8 files) | `src/constants/*` (8 files) | Port nguyên vẹn. |
| `js/utils/*` (6 files) | `src/utils/*` (6 files) | Port nguyên vẹn formatters, cacheManager, authHelpers, v.v. |

---

## 2. Danh Sách ID, Class Tùy Biến Quan Trọng Phải Bảo Toàn
- **Header**: `#site-header`, `#site-header.dropdown-open`, `#header-brand-text`, `#header-action-icons`, `#header-nav`, `.nav-item`, `.nav-dropdown-item`, `.mega-dropdown`, `.is-open`, `.brand-badge`, `#cart-counter`, `#wishlist-counter`, `#header-admin-badge`, `.mobile-nav-tab`, `#mobile-nav-wishlist-badge`.
- **Card & Nút tương tác**: `.product-card`, `.wishlist-btn`, `.wishlist-btn.is-active`, `.brand-badge`, `.filter-tab`, `.filter-tab.active`.
- **Containers & Modals**: `#toast-container`, `#cart-drawer-root`, `#cart-drawer-backdrop`, `#cart-drawer-panel`, `#auth-modal-root`, `#h2t-quick-view-modal`, `#h2t-review-modal`, `#h2t-stock-alert-modal`, `#h2t-floating-hub-root`, `#h2t-livechat-modal-root`.
- **Admin**: `#admin-layout-root`, `#admin-sidebar`, `#admin-sidebar-backdrop`, `.admin-nav-item`, `#admin-current-tab-title`, `#admin-tab-content-root`.
- **Hiệu ứng & CSS utilities**: `.fade-in`, `@keyframes heartPop`, `.custom-scrollbar`, input autofill custom styling.

---

## 3. Danh Sách Sự Kiện Tùy Biến (`h2t:*`) & Khóa Bộ Nhớ Storage
### 3.1 Custom Events
- `h2t:auth-changed`: Phát khi đăng nhập, đăng xuất, đồng bộ phiên.
- `h2t:cart-updated`: Phát khi thêm, sửa số lượng, xóa sản phẩm, dọn giỏ.
- `h2t:products-changed`: Phát khi danh sách sản phẩm nạp từ API, xóa hoặc khôi phục.
- `h2t:wishlist-updated`: Phát khi thêm/xóa sản phẩm yêu thích.
- `h2t:order-created`: Phát khi tạo đơn hàng mới.
- `h2t:order-updated`: Phát khi cập nhật trạng thái đơn hàng.
- `h2t:membership-updated`: Phát khi điểm thưởng hoặc hạng hội viên thay đổi.
- `h2t:stock-updated`: Phát khi tồn kho biến động.
- `h2t:support-updated`: Phát khi có tin nhắn chat mới hoặc đổi trạng thái ticket.
- `h2t_ticket_updated`: Phát khi gửi reply ticket hỗ trợ.
- `h2t:search`: Phát từ header để trigger tìm kiếm catalog.
- `h2t:clear-search`: Phát khi xóa từ khóa tìm kiếm.
- `h2t:open-cart-drawer`: Phát khi cần mở ngăn kéo giỏ hàng từ trang khác (ví dụ checkout).

### 3.2 Khóa Storage (LocalStorage / SessionStorage)
- `h2t_auth_user`, `h2t_auth_token`, `h2t_current_user`, `h2t_admin_token`, `h2t_remember_me`.
- `h2t_cart_items`, `h2t_wishlist`, `h2t_orders`, `h2t_applied_coupon`, `h2t_saved_shipping_address`.
- `h2t_reviews`, `h2t_recent_searches`, `h2t_recently_viewed_products`.
- `h2t_membership_tier`, `h2t_loyalty_points`.
- `h2t_support_tickets`, `h2t_customer_active_conv_id`.
- `h2t_admin_config`, `h2t_admin_custom_products`, `h2t_deleted_product_ids`, `h2t_admin_store_settings`, `h2t_product_inventory`.

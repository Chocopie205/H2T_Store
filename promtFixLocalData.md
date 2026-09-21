PROMPT: Loại bỏ dữ liệu local / fake trong frontend React — chuyển toàn bộ sang dữ liệu thật từ SQLite (qua REST API)

Dán toàn bộ file này cho AI agent (Cursor / Claude Code / Antigravity…) ở thư mục gốc dự án H2TSTORE/. Nội dung mục 3 là kết quả kiểm tra đã thực hiện trên source hiện tại (kèm file + số dòng gần đúng). Agent phải tự kiểm chứng lại từng mục trước khi sửa.

0. VAI TRÒ VÀ MỤC TIÊU

Bạn là Senior Frontend Engineer. Frontend frontend/ (Vite + React 18 + react-router-dom 6 + Tailwind 3.4) vừa được chuyển từ HTML/CSS/JS sang React. Việc còn lại: mọi dữ liệu nghiệp vụ hiển thị và thao tác trong ứng dụng phải đến từ backend Spring Boot (cổng 8080) → SQLite backend/data/h2tstore.db, không được đến từ localStorage, mảng viết cứng, số liệu "fallback" hay hành vi giả lập (fake success).

Tuân thủ .cursorrules: đầu phiên đọc activeContext.md + codebase.md; cuối mỗi giai đoạn cập nhật activeContext.md ([Đã hoàn thành] / [Đang làm dở] / [Quy chuẩn kỹ thuật mới]).

1. QUY TẮC BẤT BIẾN
   Không sửa Java / backend (backend/\*_, kể cả _.db, application.properties, SecurityConfig, DataSeeder). Những gì cần backend mới → xem mục 4 (chỉ báo cáo, không tự làm).
   Không đổi giao diện: bố cục, class Tailwind, màu, font, chữ, hiệu ứng giữ nguyên. Ngoại lệ duy nhất: chỗ đang hiển thị nội dung bịa được thay bằng dữ liệu thật hoặc trạng thái rỗng/lỗi — dùng lại đúng khối/markup/empty-state đã có sẵn (ví dụ reviews-empty-state ở trang chủ), không thiết kế thêm thành phần mới. Mọi chỗ thay đổi hiển thị phải liệt kê ở báo cáo cuối (mục 7).
   Không tạo dữ liệu giả mới, không thêm giá trị mặc định "đẹp" để che lỗi. Khi API lỗi/không có dữ liệu → hiển thị trạng thái lỗi/rỗng, không bịa số, không báo thành công giả.
   Không xóa/ghi đè DB thật. Trước khi test có thao tác ghi: mkdir -p ../H2TSTORE*db_backup && cp backend/data/h2tstore.db ../H2TSTORE_db_backup/h2tstore.db.bak*$(date +%s) (đặt ngoài repo, không đặt trong backend/). Test xong khôi phục DB từ bản sao lưu. Không chạy reset-db.
   Không đoán/brute-force mật khẩu. Mật khẩu admin dev xem codebase.md mục 1 (đã kiểm chứng khớp DB). Không có mật khẩu đã xác nhận cho 3 tài khoản khách hiện có (123456 sai) → muốn test luồng khách hãy tự đăng ký tài khoản test mới.
   Không thêm thư viện mới (chỉ React, react-router-dom, Tailwind như hiện tại).
2. ĐỊNH NGHĨA: CÁI GÌ ĐƯỢC PHÉP LƯU LOCAL

Được giữ (không phải dữ liệu nghiệp vụ): JWT (h2t_auth_token) và bản sao phiên người dùng để render nhanh (h2t_auth_user, luôn được làm mới từ /auth/me); h2t_remember_me; lịch sử tìm kiếm gần đây; thông báo đã tắt; id cuộc chat khách đang mở (h2t_customer_active_conv_id) và mốc ping; voucher đang áp dụng ở giỏ (bắt buộc được server xác thực lại khi POST /orders); cache trong bộ nhớ (biến module) cho sản phẩm.

Không được làm nguồn sự thật: tồn kho, số lượng bán, điểm thưởng/hạng, đơn hàng, ticket hỗ trợ, đánh giá, danh sách nhân viên/khách, số liệu thống kê, tài khoản/mật khẩu admin. Nếu cần cache thì cache trong bộ nhớ và luôn ưu tiên dữ liệu API.

3. KẾT QUẢ KIỂM TRA HIỆN TRẠNG
   3.1 Đã chạy bằng API thật (KHÔNG cần sửa logic nguồn dữ liệu)

Sản phẩm (danh sách/chi tiết/tìm kiếm/nổi bật/bán chạy), đăng nhập/đăng ký//auth/me/cập nhật hồ sơ/avatar, giỏ hàng theo user (/cart*), wishlist (/wishlist*), đánh giá theo sản phẩm (/reviews/product/{id}, POST /reviews), tạo đơn / đơn của tôi / đã nhận / tra cứu theo mã (/orders*), voucher (/vouchers/my|validate|redeem), chat khách + admin (/chat/*), báo hàng về (POST /stock-alerts), admin: stats, orders (+status), customers, reviews (approve), employees (CRUD), products (CRUD), upload.

3.2 Việc cần sửa (mã: F = dữ liệu giả hiển thị, L = local-first, S = báo thành công giả/nuốt lỗi, U = URL cứng, A = bảo mật/xác thực). Ưu tiên P0 → P2.

A — Bảo mật & xác thực

Mã Ưu Vị trí Vấn đề Cách sửa
A-01 P0 pages/admin/tabs/DashboardTab.jsx (~L28), OrdersTab.jsx (~L57), AnalyticsTab.jsx (~L15), ReviewsModerationTab.jsx (~L13), CustomersTab.jsx (~L12–20); services/adminAuthService.js (DEFAULT*ADMIN_PASSWORD) Mật khẩu admin admin@h2tstore.vn / 123456 viết cứng; khi thiếu token các tab tự đăng nhập lại âm thầm bằng tài khoản admin thật (mở /admin với localStorage giả là có quyền admin thật). Xóa toàn bộ credential cứng. Tạo một hàm dùng chung getAdminAuthHeaders(): chỉ lấy JWT hợp lệ có role ADMIN đã lưu khi đăng nhập admin; nếu không có/401/403 → xóa phiên và chuyển về màn hình đăng nhập admin. Tuyệt đối không tự POST /auth/login trong tab.
A-02 P0 services/adminAuthService.js (login, init, saveConfig) Đăng nhập admin xác thực cục bộ bằng hash SHA-256+salt lưu localStorage['h2t_admin_security_store'] (mặc định 123456); token phiên giả adm_jwt*… nếu backend không đồng bộ; JWT thật chỉ lấy "best effort". Xác thực bằng POST /api/auth/login; chấp nhận khi user.role === 'ADMIN'; lưu JWT thật. Giữ nguyên UI màn hình đăng nhập, đếm số lần sai/khóa 60s và hết phiên 30 phút (đây là UX phía client), nhưng không dùng hash cục bộ làm cổng xác thực và không sinh token giả.
A-03 P1 pages/admin/tabs/SecurityTab.jsx + adminAuthService.updateProfile/changePassword/getAuditLogs Đổi mật khẩu admin, hồ sơ admin, nhật ký kiểm toán chỉ ở localStorage — đổi "mật khẩu" không đổi DB. BE-GAP (mục 4). Giữ UI; không giả vờ đã đổi mật khẩu thật: hiển thị thông báo rõ ràng khi không thể thực hiện; ghi vào báo cáo.

F — Dữ liệu giả đang hiển thị

Mã Ưu Vị trí Vấn đề Cách sửa
F-01 P0 pages/store/ProductDetailPage.jsx (~L290–320) defaultReviews: 3 đánh giá bịa (Hoàng Minh Quân, Trần Thuỳ Linh, Nguyễn Tiến Đạt) luôn nối vào đánh giá thật của mọi sản phẩm. Chỉ hiển thị dbReviews; rỗng → dùng trạng thái "chưa có đánh giá" hiện có/đơn giản nhất không đổi layout. Kiểm tra điểm trung bình & số lượng không tính review giả.
F-02 P0 pages/store/HomePage.jsx (INITIAL_REVIEWS ~L10+, syncUserReviews ~L188) 12 đánh giá viết cứng (ảnh Unsplash, link prod-xx), và "đánh giá người dùng" đọc localStorage['h2t_reviews'] — khóa không còn ai ghi (reviewService đã chuyển API) ⇒ đánh giá thật trong DB không bao giờ lên trang chủ. Có link sai: review "Đầm Suông Linen" trỏ prod-04, nhưng DB prod-04 là "Áo Khoác Blouson Cản Gió Lót Lông Cừu" (đầm linen là prod-05). Xóa INITIAL_REVIEWS và đọc localStorage. Lấy đánh giá thật: gọi GET /reviews/product/{id} cho các sản phẩm đã nạp (song song, có giới hạn, cache trong bộ nhớ), lọc 5 sao, sắp xếp mới nhất, map ra đúng cấu trúc thẻ hiện tại (tên sản phẩm/ảnh/link lấy từ productService theo productId). Không có review thật → dùng reviews-empty-state đã có. (Hiện DB chỉ có 3 review ⇒ trang chủ sẽ ít thẻ — đây là hiển thị đúng dữ liệu thật.) Đề xuất endpoint tổng hợp → BE-GAP.
F-03 P0 pages/admin/tabs/AnalyticsTab.jsx (getTimeSeries ~L62–100, categoryData ~L235, recentActivities, các `		82, 
F-04	P1	pages/admin/tabs/EmployeesTab.jsx (~L5, L98, L102)	INITIAL_EMPLOYEES hiển thị khi API rỗng/lỗi ⇒ nhân viên giả, thao tác PUT trên id không tồn tại. (DB hiện có 6 nhân viên thật.)	Bỏ mảng mẫu; rỗng/lỗi → trạng thái rỗng/lỗi.
F-05	P1	pages/store/TrackOrderPage.jsx (~L107–135)	Hãng "GHN", bưu tá "Nguyễn Văn Hùng / 0912 345 678", trackingCode: GHN-… suy ra từ mã đơn, sản phẩm giả `price: …
F-06 P1 pages/store/LookbookPage.jsx (LOOKS) Tên/giá/ảnh/màu của từng món viết cứng và lệch DB: prod-03 code là "Áo Thun Cổ Tròn Supima Cotton 100%" 392.000₫ nhưng DB là "Áo Khoác Kéo Khóa Dáng Ngắn Họa Tiết Kẻ" 980.000₫; prod-09 code là "Quần Tây Xếp Ly Ống Suông Tapered" 784.000₫ nhưng DB là "Quần Âu Xếp Ly Ống Rộng Tôn Dáng" 580.000₫; màu truyền dạng tên ("Trắng Sữa") trong khi DB dùng mã hex. Mua cả set thêm giỏ theo giá cứng. LOOKS chỉ giữ phần biên tập (tiêu đề, mô tả, ảnh cover, danh sách productId). Tên/giá/ảnh/size/màu lấy từ productService theo id; addItem dùng dữ liệu thật (màu hex hợp lệ của sản phẩm). Nếu bộ phối không còn hợp nội dung sau khi dùng dữ liệu thật → giữ nguyên bố cục, ghi vào mục "Cần quyết định", đừng tự đổi nội dung biên tập.
F-07 P1 pages/store/NotFoundPage.jsx (~L54–90) 4 thẻ sản phẩm (prod-01/03/05/09) tên/giá/ảnh cứng; prod-03 hiển thị 392.000₫ (DB: 980.000₫). Lấy 4 sản phẩm bán chạy thật (/products/best-sellers?limit=4), render bằng đúng markup hiện tại.
F-08 P2 pages/store/CheckoutPage.jsx (~L796–815) QR VietQR dùng STK/chi nhánh giả (0912345678, h2tstore@bank, "Vietcombank Sở Giao Dịch") qua api.qrserver.com. BE-GAP (không có API cấu hình cửa hàng). Gom về một file cấu hình src/config/paymentInfo.js có chú thích PLACEHOLDER, ghi vào báo cáo để bạn điền thông tin thật. Không đổi UI.
F-09 P2 components/SearchModal.jsx, Header.jsx Từ khóa hot ("Oxford", "Linen"…) cứng. Nội dung gợi ý UI — giữ nguyên, chỉ ghi nhận.

L — Local-first (nguồn sự thật đang ở localStorage)

Mã Ưu Vị trí Vấn đề Cách sửa
L-01 P0 services/inventoryService.js; dùng ở ProductCard.jsx, ProductDetailPage.jsx, admin/tabs/ProductsTab.jsx, AddProductModal.jsx Tồn kho/số bán lưu localStorage['h2t_product_inventory']. Lần đầu chỉ nạp mặc định từ API (stockQuantity, salesCount), sau đó local thắng mãi mãi ⇒ DB đổi (admin sửa, seed) nhưng cửa hàng vẫn hiện số cũ; thiếu dữ liệu thì mặc định 50. Nút +/− và ô nhập tồn kho ở admin chỉ ghi localStorage, không lưu DB. Bỏ lưu localStorage. getInventory(product) suy ra từ product.stockQuantity/product.salesCount của API (không mặc định 50 — thiếu thì 0). Admin +/−/nhập trực tiếp → PUT /admin/products/{id} với stockQuantity (xác minh UpdateProductAdminRequest chỉ cập nhật trường không null), rồi làm mới cache sản phẩm. Bỏ inventoryService.setStock sau khi lưu ở AddProductModal. Giữ sự kiện h2t:stock-updated. Lưu ý BE-GAP-04: backend không trừ kho khi đặt đơn.
L-02 P0 services/membershipService.js; components/ReviewModal.jsx (addPoints(50)) Điểm thưởng tính cục bộ (floor(tổng đơn/10.000) từ đơn trong localStorage — tính cả đơn chờ/hủy) + bonusPoints/spentPoints lưu localStorage['h2t_membership_<id>']; bỏ qua users.points và users.membership_tier trong DB. redeemPoints nuốt lỗi API rồi vẫn trừ điểm cục bộ và báo thành công. Ngưỡng/tên hạng ở UI (Thành Viên Mới → Bạc 1tr → Vàng 3tr → Kim Cương 5tr) khác backend (AuthService: Thành Viên Mới → Thân Thiết (≥100đ hoặc ≥1tr) → Hạng Vàng (≥500đ hoặc ≥5tr) → Bạch Kim (VIP) (≥1000đ hoặc ≥10tr)). Lấy points, membershipTier, totalSpent từ /auth/me (server là nguồn). Bỏ bonusPoints/spentPoints/claimedVouchers cục bộ và addPoints(50). redeemPoints: chỉ báo thành công khi POST /vouchers/redeem thành công; lỗi → trả lỗi, không trừ điểm. Không tự đổi tên/ngưỡng hạng trên UI: ghi vào "Cần quyết định" (UI hiện dùng Bạc/Vàng/Kim Cương, backend dùng Thân Thiết/Hạng Vàng/Bạch Kim). BE-GAP-05: server không trừ điểm khi đổi voucher.
L-03 P1 services/supportTicketService.js; pages/store/ContactPage.jsx Ticket lưu localStorage['h2t_support_tickets'] trước, gọi API kiểu fire-and-forget (lỗi → backendId = null, người dùng vẫn thấy "gửi thành công"). Không có màn hình nào đọc lại từ GET /support/tickets. createTicket = await POST /support/tickets; chỉ báo thành công khi HTTP 201, lỗi → báo lỗi. Bỏ danh sách localStorage. Nếu cần đọc: GET /support/tickets (theo email JWT). Admin chưa có API list ticket → BE-GAP-07.
L-04 P1 services/orderService.js (h2t_orders, getAllOrders, getOrdersForUser), OrdersPage.jsx (h2t_recent_order_ids, ~L79–82), TrackOrderPage.jsx, AnalyticsTab.jsx, membershipService Bản sao đơn hàng ở localStorage được đọc như nguồn dữ liệu (sau khi sync); API lỗi ⇒ hiển thị đơn cũ/của tài khoản khác trên cùng trình duyệt. createOrder tự sinh mã H2T-XXXXXX bằng Math.random, dùng giá trị bịa khi thiếu dữ liệu ('prod-01', size 'M', màu
#000000, tên 'Khách hàng H2T'). Đơn hàng: chỉ đọc từ API (/orders/my-orders, /orders/track/{code}, admin /admin/orders), cache trong bộ nhớ, xóa h2t_orders khi đăng xuất/đổi tài khoản. createOrder: dữ liệu bắt buộc thiếu → ném lỗi validate, không điền giá trị bịa; id/tổng tiền hiển thị chỉ lấy từ phản hồi server. h2t_recent_order_ids: xem mục đích; nếu chỉ để hiển thị đơn khách vãng lai thì giữ tối thiểu, ghi rõ trong báo cáo.
L-05 P2 MENU_TAXONOMY (Header/Catalog), CATEGORIES_DATA (AddProductModal.jsx), constants/categories.js Cây danh mục viết cứng ở nhiều nơi, trong khi DB có 44 dòng categories và GET /api/categories không hề được gọi. Đối chiếu cây trong DB với bản cứng. Giống hệt (nhãn, thứ tự, slug) → dùng API làm nguồn duy nhất. Khác → giữ nguyên UI, liệt kê chênh lệch ở "Cần quyết định".
L-06 P2 services/productService.js Ghi sessionStorage['h2t_real_products_cache'] (chỉ ghi, đầu file lại xóa); tải cố định size=100 ⇒ sản phẩm thứ 101 trở đi sẽ mất. Bỏ ghi sessionStorage; phân trang/tải hết nếu totalPages > 1.

S — Báo thành công giả / nuốt lỗi

Mã Ưu Vị trí Vấn đề Cách sửa
S-01 P1 components/BackInStockModal.jsx (~L48–70) Lỗi API chỉ console.warn, vẫn toast "Đã ghi nhận!"; productId mặc định prod-01. Lỗi → toast lỗi, không đóng modal; productId bắt buộc.
S-02 P2 pages/store/CareersPage.jsx (handleSubmit) Chỉ hiện toast "Cảm ơn bạn đã nộp hồ sơ" — không lưu ở đâu. Danh sách JOBS cứng. BE-GAP-03. Giữ UI; thêm chú thích TODO(BE-GAP-03) và ghi vào báo cáo. Không giả vờ lưu.
S-03 P1 pages/store/ProfilePage.jsx (~L218) Gọi authService.changePassword(...) — hàm không tồn tại (cũng không tồn tại ở bản HTML cũ) ⇒ TypeError. Backend không có endpoint đổi mật khẩu. BE-GAP-01. Sửa tối thiểu: bắt lỗi và hiển thị toast "Chức năng đổi mật khẩu chưa được hỗ trợ" thay vì crash; ghi vào báo cáo.

U — URL cứng / gọi API không thống nhất

Mã Ưu Vị trí Cách sửa
U-01 P1 AddProductModal.jsx:160 fetch('http://localhost:8080/api/upload') Dùng base URL chung của apiClient (hỗ trợ FormData, không đặt Content-Type thủ công).
U-02 P1 CustomersTab.jsx (nhiều chỗ fetch(${baseUrl}/…), fallback 'http://localhost:8080/api')	Chuyển sang apiClient cùng cơ chế Authorization/timeout.
U-03	P2	constants/apiEndpoints.js (BASE_URL = 'http://localhost:8080'), apiClient.js	Một nguồn duy nhất: VITE_API_BASE_URL → fallback http://${hostname}:8080/api. Loại bỏ hằng số trùng lặp. Thêm frontend/.env.example.

Mã chết cần ghi nhận (không bắt buộc xóa): services/googleAuthService.js (client ID giả …mockgoogleclientid…, không được import ở đâu); constants/coupons.js, constants/translations.js, constants/categories.js, constants/routes.js (không có import); nút Google/Apple trong AuthModal chỉ hiện toast. Liệt kê chứng cứ grep trong báo cáo.

4. CÁC MỤC BỊ CHẶN BỞI BACKEND (BE-GAP) — KHÔNG SỬA JAVA, CHỈ BÁO CÁO
   Mã Thiếu gì ở backend Ảnh hưởng
   BE-GAP-01 Không có endpoint đổi mật khẩu khách hàng S-03
   BE-GAP-02 Không có endpoint đổi mật khẩu/hồ sơ admin, không có audit log A-03
   BE-GAP-03 Không có endpoint/bảng nhận hồ sơ ứng tuyển S-02
   BE-GAP-04 OrderService không trừ stockQuantity và không tăng salesCount khi đặt/hoàn tất đơn L-01: tồn kho không giảm sau khi bán
   BE-GAP-05 /vouchers/redeem chỉ thêm voucher vào ví (không trừ điểm, không kiểm tra điểm); không có API cộng điểm khi review; tên/ngưỡng hạng khác UI L-02
   BE-GAP-06 Tra cứu đơn theo SĐT; thông tin vận chuyển (hãng, bưu tá, mã vận đơn) không có trường F-05
   BE-GAP-07 Không có API "đánh giá công khai gần đây" (trang chủ) và không có API admin liệt kê ticket hỗ trợ F-02, L-03
   BE-GAP-08 Không có API cấu hình cửa hàng (STK ngân hàng, h2t_admin_store_settings) F-08
   BE-GAP-09 (bảo mật, ngoài phạm vi) SecurityConfig đang permitAll cho /api/chat/** (kể cả /chat/admin/**), /api/wishlist/**, /api/orders/\*, /api/support/**, /api/upload/\*\* — ai cũng gọi được endpoint chat admin chỉ cảnh báo

Với mỗi mục: đừng bịa giải pháp thay thế phía frontend; giữ hành vi an toàn (báo lỗi rõ ràng/“Chưa cập nhật”), ghi TODO có mã, đưa vào báo cáo để tôi quyết định có mở khóa sửa Java hay không.

5. QUY TRÌNH THỰC HIỆN

Giai đoạn 0 — Kiểm chứng & lập bản đồ (chưa sửa code)

Đọc .cursorrules, activeContext.md, codebase.md, frontend/MIGRATION*MAP.md.
Chạy backend (mvn -f backend/pom.xml spring-boot:run) + npm run dev; sao lưu DB theo quy tắc 1.4.
Tự chạy các lệnh quét để xác nhận lại và bổ sung mục 3 (không tin mù quáng):
grep -rn "localStorage\|sessionStorage" frontend/src
grep -rnE "password: *['\"]" frontend/src
grep -rnE "\|\| *[0-9]{3,}" frontend/src
grep -rnE "localhost:8080|fetch\(" frontend/src
grep -rnE "unsplash|Math.random|mock|fake|INITIAL*|default[A-Z]\w\*Reviews" frontend/src
mảng đối tượng viết cứng trong pages/, components/. Lập bảng MẢNG/KHÓA → nguồn thật cần dùng và ghi vào frontend/DATA_SOURCE_AUDIT.md (kèm mục nào phát hiện thêm ngoài danh sách này).
Với từng trang, mở bằng trình duyệt, so dữ liệu hiển thị với dữ liệu trong SQLite (sqlite3/Python đọc trực tiếp DB ở chế độ chỉ đọc) và với phản hồi API.

Giai đoạn 1 — Bảo mật/xác thực (A-01…A-03, U-01…U-03) Giai đoạn 2 — Local-first (L-01…L-06) Giai đoạn 3 — Dữ liệu giả hiển thị (F-01…F-09) và S-01…S-03 Giai đoạn 4 — Dọn dẹp & nghiệm thu: xóa khóa localStorage cũ không còn dùng (thêm vào danh sách dọn của cacheManager để trình duyệt hiện có tự sạch: h2t*product_inventory, h2t_membership*\*, h2t_support_tickets, h2t_orders, h2t_reviews, h2t_admin_security_store, h2t_admin_audit_logs…), cập nhật activeContext.md và phần frontend của codebase.md.

Sau mỗi giai đoạn: npm run build sạch lỗi/warning mới; console trình duyệt không lỗi; ghi tiến độ vào activeContext.md.

6. NGHIỆM THU (tất cả phải đạt)
   git status: không có thay đổi trong backend/; DB thật không bị sửa (so sánh với bản sao lưu, hoặc đã khôi phục sau test).
   grep không còn: mật khẩu/credential cứng; INITIAL_EMPLOYEES, INITIAL_REVIEWS, defaultReviews; getTimeSeries với số cứng; toán tử || <số lớn> làm fallback dữ liệu nghiệp vụ; Math.random để tạo dữ liệu nghiệp vụ; localhost:8080 ngoài cấu hình base URL duy nhất.
   Không còn localStorage làm nguồn sự thật cho: tồn kho, điểm/hạng, đơn hàng, ticket, đánh giá, thống kê (chỉ còn các khóa whitelist ở mục 2).
   Kiểm thử ngược: đổi dữ liệu trực tiếp trong DB (bản sao) hoặc qua admin → tải lại cửa hàng ⇒ UI phản ánh ngay (tồn kho, giá, đánh giá, nhân viên, thống kê). Xóa sạch localStorage của trình duyệt ⇒ ứng dụng vẫn hiển thị đúng dữ liệu sau khi đăng nhập lại.
   Tắt backend ⇒ mọi trang hiển thị trạng thái lỗi/rỗng, không xuất hiện số liệu/nhân viên/đánh giá bịa, không có toast "thành công" giả.
   Luồng đầu-cuối với backend thật (tài khoản test tự đăng ký): đăng ký → đăng nhập → thêm giỏ → áp voucher → đặt hàng → đơn hiện ở "Đơn mua" & admin → admin đổi trạng thái → khách xác nhận đã nhận → viết đánh giá → admin duyệt → đánh giá xuất hiện ở trang sản phẩm; gửi ticket ở Liên hệ ⇒ có dòng mới trong support_tickets; admin chỉnh tồn kho ⇒ products.stock_quantity đổi trong DB.
   So sánh ảnh chụp trước/sau (1440×900, 768×1024, 390×844) chỉ khác ở các điểm đã liệt kê trong báo cáo (F-01/02/03/04/05/06/07).
7. BÁO CÁO CUỐI
   Bảng từng mã (A/F/L/S/U): trạng thái Đã sửa / Chặn bởi BE-GAP / Cần quyết định, file đã đổi, cách kiểm chứng.
   Danh sách thay đổi hiển thị (nơi nội dung bịa được thay bằng dữ liệu thật/trạng thái rỗng) kèm ảnh trước/sau.
   Cần quyết định: (a) tên/ngưỡng hạng hội viên UI vs backend; (b) nội dung Lookbook/Home không còn khớp sản phẩm thật; (c) cây danh mục cứng vs DB (nếu khác); (d) có mở khóa sửa Java cho BE-GAP-01…09 không.
   Những vấn đề mới phát hiện ngoài danh sách.
   Bản cập nhật activeContext.md.

Thứ tự ưu tiên khi phân vân: (1) không sửa backend & không phá DB, (2) không bịa dữ liệu, (3) giữ nguyên giao diện, (4) mới đến sự gọn của code.

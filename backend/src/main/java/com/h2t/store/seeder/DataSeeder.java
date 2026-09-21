package com.h2t.store.seeder;

import com.h2t.store.entity.*;
import com.h2t.store.repository.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import javax.sql.DataSource;
import java.sql.Connection;
import java.sql.ResultSet;
import java.sql.Statement;
import java.time.LocalDateTime;
import java.util.*;

@Component
public class DataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final OrderRepository orderRepository;
    private final ReviewRepository reviewRepository;
    private final PasswordEncoder passwordEncoder;
    private final VoucherRepository voucherRepository;
    private final UserVoucherRepository userVoucherRepository;
    private final EmployeeRepository employeeRepository;
    private final DataSource dataSource;

    public DataSeeder(CategoryRepository categoryRepository,
                      ProductRepository productRepository,
                      UserRepository userRepository,
                      OrderRepository orderRepository,
                      ReviewRepository reviewRepository,
                      PasswordEncoder passwordEncoder,
                      VoucherRepository voucherRepository,
                      UserVoucherRepository userVoucherRepository,
                      EmployeeRepository employeeRepository,
                      DataSource dataSource) {
        this.categoryRepository = categoryRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
        this.orderRepository = orderRepository;
        this.reviewRepository = reviewRepository;
        this.passwordEncoder = passwordEncoder;
        this.voucherRepository = voucherRepository;
        this.userVoucherRepository = userVoucherRepository;
        this.employeeRepository = employeeRepository;
        this.dataSource = dataSource;
    }

    @org.springframework.beans.factory.annotation.Value("${app.seed.products:false}")
    private boolean seedProductsEnabled;

    @Override
    public void run(String... args) throws Exception {
        fixUserVouchersTableSchema();
        fixCategoriesAndProductsSchema();
        seedCategories();
        if (seedProductsEnabled) {
            seedProducts();
            seedReviews();
        }
        seedUsers();
        seedEmployees();
        seedVouchers();
        seedUserVouchers();
        log.info("==> DataSeeder hoàn tất kiểm tra và khởi động hệ thống.");
    }

    private void fixUserVouchersTableSchema() {
        try (Connection conn = dataSource.getConnection();
             Statement stmt = conn.createStatement()) {
            ResultSet rs = stmt.executeQuery("PRAGMA table_info(user_vouchers)");
            boolean usedAtNotNull = false;
            while (rs.next()) {
                String colName = rs.getString("name");
                int notNull = rs.getInt("notnull");
                if ("used_at".equalsIgnoreCase(colName) && notNull == 1) {
                    usedAtNotNull = true;
                    break;
                }
            }
            rs.close();

            if (usedAtNotNull) {
                log.info("Phát hiện cột used_at trong user_vouchers có ràng buộc NOT NULL. Đang chuyển đổi sang nullable...");
                stmt.execute("PRAGMA foreign_keys=off;");
                stmt.execute("CREATE TABLE IF NOT EXISTS user_vouchers_new (" +
                        "id INTEGER PRIMARY KEY AUTOINCREMENT, " +
                        "user_id INTEGER NOT NULL, " +
                        "voucher_id INTEGER NOT NULL, " +
                        "used_at TIMESTAMP, " +
                        "CONSTRAINT uk_user_voucher UNIQUE (user_id, voucher_id)" +
                        ");");
                stmt.execute("INSERT OR IGNORE INTO user_vouchers_new (id, user_id, voucher_id, used_at) " +
                        "SELECT id, user_id, voucher_id, used_at FROM user_vouchers;");
                stmt.execute("DROP TABLE user_vouchers;");
                stmt.execute("ALTER TABLE user_vouchers_new RENAME TO user_vouchers;");
                stmt.execute("PRAGMA foreign_keys=on;");
                log.info("Chuyển đổi bảng user_vouchers sang nullable thành công! Toàn bộ dữ liệu cũ được bảo toàn.");
            }
        } catch (Exception e) {
            log.error("Lỗi khi kiểm tra/sửa schema user_vouchers: {}", e.getMessage());
        }
    }

    private void fixCategoriesAndProductsSchema() {
        try (Connection conn = dataSource.getConnection();
             Statement stmt = conn.createStatement()) {
            stmt.execute("CREATE TABLE IF NOT EXISTS categories (" +
                    "id VARCHAR(255) PRIMARY KEY, " +
                    "name VARCHAR(255) NOT NULL, " +
                    "slug VARCHAR(255) NOT NULL, " +
                    "gender VARCHAR(255), " +
                    "parent_id VARCHAR(255) REFERENCES categories(id));");

            ResultSet rs = stmt.executeQuery("PRAGMA table_info(products)");
            boolean hasCategoryId = false;
            boolean productsTableExists = false;
            while (rs.next()) {
                productsTableExists = true;
                if ("category_id".equalsIgnoreCase(rs.getString("name"))) {
                    hasCategoryId = true;
                    break;
                }
            }
            rs.close();

            if (productsTableExists && !hasCategoryId) {
                log.info("Bổ sung cột category_id vào bảng products...");
                stmt.execute("ALTER TABLE products ADD COLUMN category_id TEXT REFERENCES categories(id);");
                log.info("Đã bổ sung cột category_id vào bảng products thành công.");
            }
        } catch (Exception e) {
            log.warn("Lưu ý khi kiểm tra schema categories/products: {}", e.getMessage());
        }
    }

    private void seedEmployees() {
        if (employeeRepository.count() > 0) {
            log.info("Employees đã tồn tại ({} nhân sự), bỏ qua seed.", employeeRepository.count());
            return;
        }

        List<Employee> initialEmployees = List.of(
                new Employee("NV-001", "Nguyễn Văn An", "an.nguyen@h2tstore.vn", "0912 888 111",
                        "Quản Lý Cửa Hàng (Store Manager)", "Quản Lý", "Ca Sáng (08:00 - 16:00)", "ACTIVE", "15/03/2024", "5.0 ⭐"),
                new Employee("NV-002", "Trần Thị Mai", "mai.tran@h2tstore.vn", "0988 222 333",
                        "Trưởng Ca Bán Hàng (Supervisor)", "Bán Hàng", "Ca Chiều (14:30 - 22:30)", "ACTIVE", "10/08/2024", "4.9 ⭐"),
                new Employee("NV-003", "Lê Hoàng Nam", "nam.le@h2tstore.vn", "0977 444 555",
                        "Chuyên Viên CSKH (Customer Support)", "Chăm Sóc Khách Hàng", "Ca Hành Chính (08:30 - 17:30)", "ACTIVE", "01/11/2024", "4.8 ⭐"),
                new Employee("NV-004", "Đỗ Thu Trang", "trang.do@h2tstore.vn", "0933 666 777",
                        "Tư Vấn Phong Cách (Fashion Stylist)", "Bán Hàng", "Ca Sáng (08:00 - 16:00)", "ACTIVE", "05/01/2025", "4.9 ⭐"),
                new Employee("NV-005", "Phạm Quốc Bảo", "bao.pham@h2tstore.vn", "0905 999 888",
                        "Kiểm Soát Kho Hàng (Inventory Lead)", "Kho & Tiếp Vận", "Ca Hành Chính (08:30 - 17:30)", "OFF", "20/06/2024", "4.7 ⭐"),
                new Employee("NV-006", "Vũ Thị Lan", "lan.vu@h2tstore.vn", "0944 555 666",
                        "Thu Ngân & Kế Toán Quầy (Cashier)", "Thu Ngân", "Ca Chiều (14:30 - 22:30)", "ACTIVE", "12/09/2025", "4.8 ⭐")
        );

        employeeRepository.saveAll(initialEmployees);
        log.info("Đã seed thành công {} nhân sự ban đầu vào CSDL SQLite.", initialEmployees.size());
    }

    private void seedCategories() {
        if (categoryRepository.count() == 51) {
            log.info("Categories đã đủ 51 danh mục chuẩn LifeWear, bỏ qua seed danh mục.");
            return;
        }

        log.info("Đang nạp cây danh mục chuẩn (51 Categories)...");
        // 1. ROOTS
        Category root_men = saveCategory("men", "Thời Trang Nam", "nam", "MEN", null);
        Category root_women = saveCategory("women", "Thời Trang Nữ", "nu", "WOMEN", null);
        Category root_accessories = saveCategory("accessories", "Phụ Kiện Tối Giản", "phu-kien", "UNISEX", null);

        // 2. GROUPS & ITEMS - MEN (4 groups, 14 items)
        Category grp_m_1 = saveCategory("group-m-ao-nam", "Áo Nam", "ao-nam", "MEN", root_men);
        saveCategory("m-tshirts", "Áo Thun & Polo", "ao-thun", "MEN", grp_m_1);
        saveCategory("m-shirts", "Áo Sơ Mi", "ao-so-mi", "MEN", grp_m_1);
        saveCategory("m-sweatshirts", "Áo Nỉ & Hoodie", "ao-ni-hoodie", "MEN", grp_m_1);
        saveCategory("m-knitwear", "Áo Len & Cardigan", "ao-len-cardigan", "MEN", grp_m_1);

        Category grp_m_2 = saveCategory("group-m-quan-nam", "Quần Nam", "quan-nam", "MEN", root_men);
        saveCategory("m-jeans", "Quần Jean & Denim", "quan-jean", "MEN", grp_m_2);
        saveCategory("m-chinos", "Quần Kaki & Quần Âu", "quan-kaki-chino", "MEN", grp_m_2);
        saveCategory("m-shorts", "Quần Short", "quan-short", "MEN", grp_m_2);
        saveCategory("m-joggers", "Quần Jogger & Thể Thao", "quan-jogger", "MEN", grp_m_2);

        Category grp_m_3 = saveCategory("group-m-ao-khoac-nam", "Áo Khoác Nam", "ao-khoac-nam", "MEN", root_men);
        saveCategory("m-windbreakers", "Áo Khoác Gió & Phao", "ao-khoac-gio", "MEN", grp_m_3);
        saveCategory("m-blazers", "Áo Blazer & Vest", "blazer-vest", "MEN", grp_m_3);
        saveCategory("m-bomber", "Áo Bomber & Khoác Bò", "ao-bomber-denim", "MEN", grp_m_3);

        Category grp_m_4 = saveCategory("group-m-mac-nha-the-thao", "Mặc Nhà & Thể Thao", "mac-nha-the-thao", "MEN", root_men);
        saveCategory("m-loungewear", "Đồ Mặc Nhà & Pyjama", "do-mac-nha-pyjama", "MEN", grp_m_4);
        saveCategory("m-sportswear", "Đồ Thể Thao Nam", "do-the-thao", "MEN", grp_m_4);
        saveCategory("m-underwear", "Đồ Lót & Tất Vớ", "quan-boxer", "MEN", grp_m_4);

        // 3. GROUPS & ITEMS - WOMEN (4 groups, 14 items)
        Category grp_w_1 = saveCategory("group-w-ao-dam-nu", "Áo & Đầm Nữ", "ao-dam-nu", "WOMEN", root_women);
        saveCategory("w-dresses", "Đầm Liền & Chân Váy", "dam-lien", "WOMEN", grp_w_1);
        saveCategory("w-shirts", "Áo Sơ Mi & Áo Kiểu", "ao-so-mi-nu", "WOMEN", grp_w_1);
        saveCategory("w-tshirts", "Áo Thun & Croptop", "ao-thun-nu", "WOMEN", grp_w_1);
        saveCategory("w-knitwear", "Áo Len & Dệt Kim", "ao-len-det-kim", "WOMEN", grp_w_1);

        Category grp_w_2 = saveCategory("group-w-quan-nu", "Quần Nữ", "quan-nu", "WOMEN", root_women);
        saveCategory("w-jeans", "Quần Jean Nữ", "quan-jean-nu", "WOMEN", grp_w_2);
        saveCategory("w-trousers", "Quần Tây & Ống Rộng", "quan-tay-ong-suong", "WOMEN", grp_w_2);
        saveCategory("w-chinos", "Quần Kaki & Baggy", "quan-kaki-baggy", "WOMEN", grp_w_2);
        saveCategory("w-shorts", "Quần Short Nữ", "quan-short-nu", "WOMEN", grp_w_2);

        Category grp_w_3 = saveCategory("group-w-ao-khoac-nu", "Áo Khoác Nữ", "ao-khoac-nu", "WOMEN", root_women);
        saveCategory("w-blazers", "Áo Blazer & Vest Nữ", "blazer-nu", "WOMEN", grp_w_3);
        saveCategory("w-cardigans", "Áo Khoác Cardigan", "cardigan-nu", "WOMEN", grp_w_3);
        saveCategory("w-downjackets", "Áo Khoác Gió & Phao", "ao-khoac-phao-nu", "WOMEN", grp_w_3);

        Category grp_w_4 = saveCategory("group-w-mac-nha-noi-y", "Mặc Nhà & Nội Y", "mac-nha-noi-y", "WOMEN", root_women);
        saveCategory("w-loungewear", "Đồ Mặc Nhà & Pyjama", "pyjama-nu", "WOMEN", grp_w_4);
        saveCategory("w-activewear", "Đồ Tập Gym & Yoga", "do-tap-gym-yoga", "WOMEN", grp_w_4);
        saveCategory("w-bralettes", "Đồ Lót & Bralette", "ao-lot-bralette", "WOMEN", grp_w_4);

        // 4. GROUPS & ITEMS - ACCESSORIES (4 groups, 8 items)
        Category grp_a_1 = saveCategory("group-a-tui-balo", "Túi & Balo", "tui-balo", "UNISEX", root_accessories);
        saveCategory("acc-bags", "Túi Tote & Canvas", "tui-tote-canvas", "UNISEX", grp_a_1);
        saveCategory("acc-crossbody", "Túi Đeo Chéo Mini", "tui-deo-cheo", "UNISEX", grp_a_1);

        Category grp_a_2 = saveCategory("group-a-mu-non", "Mũ & Nón", "mu-non", "UNISEX", root_accessories);
        saveCategory("acc-hats", "Mũ Lưỡi Trai Cotton", "mu-luoi-trai", "UNISEX", grp_a_2);
        saveCategory("acc-bucket", "Mũ Bucket Chống Nắng", "mu-bucket", "UNISEX", grp_a_2);

        Category grp_a_3 = saveCategory("group-a-that-lung-vi", "Thắt Lưng & Ví", "that-lung-vi", "UNISEX", root_accessories);
        saveCategory("acc-belts", "Thắt Lưng Da Thật", "that-lung-da", "UNISEX", grp_a_3);
        saveCategory("acc-wallet", "Ví Da Gập Tối Giản", "vi-da-nho-gon", "UNISEX", grp_a_3);

        Category grp_a_4 = saveCategory("group-a-giay-dep-vo", "Giày & Tất Vớ", "giay-dep-vo", "UNISEX", root_accessories);
        saveCategory("acc-shoes", "Giày Sneaker Canvas", "giay-sneaker", "UNISEX", grp_a_4);
        saveCategory("acc-socks", "Tất Vớ Khử Mùi Ag+", "tat-khang-khuan", "UNISEX", grp_a_4);

        log.info("Đã nạp thành công {} danh mục.", categoryRepository.count());
    }

    private Category saveCategory(String id, String name, String slug, String gender, Category parent) {
        Category cat = categoryRepository.findById(id).orElseGet(Category::new);
        cat.setId(id);
        cat.setName(name);
        cat.setSlug(slug);
        cat.setGender(gender);
        cat.setParent(parent);
        return categoryRepository.save(cat);
    }

    private void seedProducts() {
        if (productRepository.count() > 0) {
            log.info("Products đã tồn tại ({} sản phẩm), bỏ qua seed sản phẩm.", productRepository.count());
            return;
        }

        log.info("Đang nạp 28 sản phẩm mẫu (Products)...");
        List<Product> products = new ArrayList<>();

        products.add(createProduct(
            "prod-01",
            "Áo Khoác Blouson Cản Gió Cổ Đứng",
            980000.0,
            1275000.0,
            "WOMEN",
            "Áo Khoác Nữ",
            "ao-khoac-nu",
            "ao-khoac-phao-nu",
            "Áo Khoác Gió & Phao",
            "https://images.unsplash.com/photo-1544441893-675973e31985?q=80&w=800&auto=format&fit=crop",
            "Wind-Proof Cotton Blend",
            true,
            4.9,
            1420,
            List.of("S", "M", "L", "XL"),
            List.of("#FFFFFF", "#8FA89B", "#222222", "#5A4638")
        ));

        products.add(createProduct(
            "prod-02",
            "Áo Parka Hai Mặt Chống Thấm",
            784000.0,
            null,
            "WOMEN",
            "Áo Khoác Nữ",
            "ao-khoac-nu",
            "ao-khoac-phao-nu",
            "Áo Khoác Gió & Phao",
            "https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?q=80&w=800&auto=format&fit=crop",
            "Reversible Nylon",
            true,
            4.8,
            980,
            List.of("XS", "S", "M", "L"),
            List.of("#A8D5BA", "#1A1A1A", "#F3C4C8", "#D6D6D6", "#FFFFFF")
        ));

        products.add(createProduct(
            "prod-03",
            "Áo Khoác Kéo Khóa Dáng Ngắn Họa Tiết Kẻ",
            980000.0,
            null,
            "WOMEN",
            "Áo Khoác Nữ",
            "ao-khoac-nu",
            "blazer-nu",
            "Áo Blazer & Vest Nữ",
            "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?q=80&w=800&auto=format&fit=crop",
            "Checked Twill",
            false,
            4.7,
            650,
            List.of("S", "M", "L"),
            List.of("#BFA588", "#2C2C2C")
        ));

        products.add(createProduct(
            "prod-04",
            "Áo Khoác Blouson Cản Gió Lót Lông Cừu",
            1275000.0,
            null,
            "WOMEN",
            "Áo Khoác Nữ",
            "ao-khoac-nu",
            "cardigan-nu",
            "Áo Khoác Cardigan",
            "https://images.unsplash.com/photo-1548883354-7622d03aca27?q=80&w=800&auto=format&fit=crop",
            "Fleece Lined",
            false,
            4.9,
            1100,
            List.of("S", "M", "L", "XL"),
            List.of("#C2B280", "#2E4A3E", "#242C3D")
        ));

        products.add(createProduct(
            "prod-05",
            "Đầm Suông Linen Tự Nhiên Dáng Dài",
            650000.0,
            790000.0,
            "WOMEN",
            "Áo & Đầm Nữ",
            "ao-dam-nu",
            "dam-lien",
            "Đầm Liền & Chân Váy",
            "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?q=80&w=800&auto=format&fit=crop",
            "100% Linen",
            true,
            4.9,
            1680,
            List.of("S", "M", "L"),
            List.of("#EDEBE8", "#DCD6CD", "#1A1A1A")
        ));

        products.add(createProduct(
            "prod-06",
            "Áo Sơ Mi Linen Cổ Tàu Phom Thoáng Nữ",
            499000.0,
            599000.0,
            "WOMEN",
            "Áo & Đầm Nữ",
            "ao-dam-nu",
            "ao-so-mi-nu",
            "Áo Sơ Mi & Áo Kiểu",
            "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?q=80&w=800&auto=format&fit=crop",
            "100% Natural Linen",
            true,
            4.9,
            1540,
            List.of("XS", "S", "M", "L"),
            List.of("#F7F7F5", "#9E8A78", "#1A1A1A")
        ));

        products.add(createProduct(
            "prod-07",
            "Áo Len Dệt Kim Cổ Thuyền Mềm Nhẹ",
            520000.0,
            620000.0,
            "WOMEN",
            "Áo & Đầm Nữ",
            "ao-dam-nu",
            "ao-len-det-kim",
            "Áo Len & Dệt Kim",
            "https://images.unsplash.com/photo-1576566588028-4147f3842f27?q=80&w=800&auto=format&fit=crop",
            "Fine Gauge Knit",
            false,
            4.7,
            870,
            List.of("S", "M", "L"),
            List.of("#EFEFEA", "#B8A696", "#3D3D3D")
        ));

        products.add(createProduct(
            "prod-08",
            "Áo Dệt Kim Tay Ngắn Cổ Tim Thanh Thoát",
            450000.0,
            520000.0,
            "WOMEN",
            "Áo & Đầm Nữ",
            "ao-dam-nu",
            "ao-thun-nu",
            "Áo Thun & Croptop",
            "https://images.unsplash.com/photo-1434389677669-e08b4cac3105?q=80&w=800&auto=format&fit=crop",
            "Rayon Knit Blend",
            true,
            4.8,
            620,
            List.of("XS", "S", "M", "L"),
            List.of("#F7F7F5", "#767676", "#C4B7A6")
        ));

        products.add(createProduct(
            "prod-09",
            "Quần Âu Xếp Ly Ống Rộng Tôn Dáng",
            580000.0,
            null,
            "WOMEN",
            "Quần Nữ",
            "quan-nu",
            "quan-tay-ong-suong",
            "Quần Tây & Ống Rộng",
            "https://images.unsplash.com/photo-1509551388413-e18d0ac5d495?q=80&w=800&auto=format&fit=crop",
            "Pleated Poly-Rayon",
            false,
            4.8,
            1420,
            List.of("XS", "S", "M", "L"),
            List.of("#2E2E2E", "#9E8A78", "#DCD6CD")
        ));

        products.add(createProduct(
            "prod-10",
            "Quần Kaki Baggy Co Giãn Dáng Suông",
            520000.0,
            null,
            "WOMEN",
            "Quần Nữ",
            "quan-nu",
            "quan-kaki-baggy",
            "Quần Kaki & Baggy",
            "https://images.unsplash.com/photo-1584370848010-d7fe6bc767ec?q=80&w=800&auto=format&fit=crop",
            "Cotton Chino",
            true,
            4.7,
            890,
            List.of("S", "M", "L"),
            List.of("#9E8A78", "#1A1A1A", "#EDEBE8")
        ));

        products.add(createProduct(
            "prod-11",
            "Áo Khoác Blazer Nam Dáng Suông Tự Nhiên",
            1150000.0,
            1450000.0,
            "MEN",
            "Áo Khoác Nam",
            "ao-khoac-nam",
            "blazer-vest",
            "Áo Blazer & Vest",
            "https://images.unsplash.com/photo-1507679799987-c73779587ccf?q=80&w=800&auto=format&fit=crop",
            "Wool Blend",
            true,
            4.9,
            890,
            List.of("M", "L", "XL", "XXL"),
            List.of("#1A1A1A", "#39424E", "#8C827A")
        ));

        products.add(createProduct(
            "prod-12",
            "Áo Parka Nam Siêu Nhẹ Cản Gió Kháng Nước",
            890000.0,
            null,
            "MEN",
            "Áo Khoác Nam",
            "ao-khoac-nam",
            "ao-khoac-gio",
            "Áo Khoác Gió & Phao",
            "https://images.unsplash.com/photo-1516257984-b1b4d707412e?q=80&w=800&auto=format&fit=crop",
            "Lightweight Weather-proof",
            false,
            4.8,
            1250,
            List.of("S", "M", "L", "XL", "XXL"),
            List.of("#2B3A42", "#1A1A1A", "#9E8A78")
        ));

        products.add(createProduct(
            "prod-13",
            "Áo Bomber Kéo Khóa Tối Giản Cổ Bo",
            950000.0,
            null,
            "MEN",
            "Áo Khoác Nam",
            "ao-khoac-nam",
            "ao-bomber-denim",
            "Áo Bomber & Khoác Bò",
            "https://images.unsplash.com/photo-1551028719-00167b16eac5?q=80&w=800&auto=format&fit=crop",
            "Polyester Twill",
            false,
            4.8,
            780,
            List.of("M", "L", "XL"),
            List.of("#1A1A1A", "#4A5568")
        ));

        products.add(createProduct(
            "prod-14",
            "Áo Sơ Mi Oxford Cotton Dài Tay Nam",
            490000.0,
            590000.0,
            "MEN",
            "Áo Nam",
            "ao-nam",
            "ao-so-mi",
            "Áo Sơ Mi",
            "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?q=80&w=800&auto=format&fit=crop",
            "100% Cotton Oxford",
            true,
            4.9,
            2300,
            List.of("S", "M", "L", "XL", "XXL"),
            List.of("#FFFFFF", "#8EA9DB", "#1A1A1A")
        ));

        products.add(createProduct(
            "prod-15",
            "Áo Polo Supima Cotton Co Giãn Tối Giản",
            390000.0,
            null,
            "MEN",
            "Áo Nam",
            "ao-nam",
            "ao-thun",
            "Áo Thun & Polo",
            "https://images.unsplash.com/photo-1581655353564-df123a1eb820?q=80&w=800&auto=format&fit=crop",
            "Supima Cotton",
            false,
            4.8,
            1750,
            List.of("S", "M", "L", "XL"),
            List.of("#EDEBE8", "#1A1A1A", "#2D4059")
        ));

        products.add(createProduct(
            "prod-16",
            "Áo Phông Supima Cotton Cổ Tròn Dày Dặn",
            290000.0,
            null,
            "MEN",
            "Áo Nam",
            "ao-nam",
            "ao-thun",
            "Áo Thun & Polo",
            "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?q=80&w=800&auto=format&fit=crop",
            "Heavy Supima Cotton",
            false,
            4.9,
            3100,
            List.of("S", "M", "L", "XL", "XXL"),
            List.of("#FFFFFF", "#EAEAEA", "#1A1A1A", "#4A5568")
        ));

        products.add(createProduct(
            "prod-17",
            "Áo Nỉ Chui Đầu Cổ Tròn Dáng Rộng",
            490000.0,
            null,
            "MEN",
            "Áo Nam",
            "ao-nam",
            "ao-ni-hoodie",
            "Áo Nỉ & Hoodie",
            "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?q=80&w=800&auto=format&fit=crop",
            "Cotton French Terry",
            false,
            4.8,
            940,
            List.of("M", "L", "XL"),
            List.of("#B8A696", "#1A1A1A", "#DCD6CD")
        ));

        products.add(createProduct(
            "prod-18",
            "Quần Âu Smart-Fit Co Giãn Dáng Suông Ôm",
            590000.0,
            null,
            "MEN",
            "Quần Nam",
            "quan-nam",
            "quan-kaki-chino",
            "Quần Kaki & Quần Âu",
            "https://images.unsplash.com/photo-1506630448388-4e683c67ddb0?q=80&w=800&auto=format&fit=crop",
            "2-Way Stretch Twill",
            true,
            4.9,
            2400,
            List.of("73cm (S)", "76cm (M)", "79cm (L)", "82cm (XL)", "85cm (XXL)"),
            List.of("#1A1A1A", "#2D3748", "#8C827A")
        ));

        products.add(createProduct(
            "prod-19",
            "Quần Chino Ống Đứng Dễ Chịu Thoáng Mát",
            550000.0,
            null,
            "MEN",
            "Quần Nam",
            "quan-nam",
            "quan-kaki-chino",
            "Quần Kaki & Quần Âu",
            "https://images.unsplash.com/photo-1617137984095-74e4e5e3613f?q=80&w=800&auto=format&fit=crop",
            "Stretch Chino",
            false,
            4.8,
            1890,
            List.of("S", "M", "L", "XL"),
            List.of("#C4B7A6", "#1A1A1A", "#EFEFEA")
        ));

        products.add(createProduct(
            "prod-20",
            "Quần Short Cotton Kaki Tối Giản Nam",
            390000.0,
            null,
            "MEN",
            "Quần Nam",
            "quan-nam",
            "quan-short",
            "Quần Short",
            "https://images.unsplash.com/photo-1591195853828-11db59a44f6b?q=80&w=800&auto=format&fit=crop",
            "100% Cotton Chino",
            false,
            4.7,
            1120,
            List.of("S", "M", "L", "XL"),
            List.of("#9E8A78", "#1A1A1A", "#2D4059")
        ));

        products.add(createProduct(
            "prod-21",
            "Túi Tote Canvas H2T Đa Năng Eco-Cotton",
            290000.0,
            null,
            "ACCESSORIES",
            "Túi & Balo",
            "tui-balo",
            "tui-tote-canvas",
            "Túi Tote & Canvas",
            "https://images.unsplash.com/photo-1544816155-12df9643f363?q=80&w=800&auto=format&fit=crop",
            "100% Eco Cotton Canvas 16oz",
            true,
            4.9,
            860,
            List.of("Free Size"),
            List.of("#EBE7DE", "#1A1A1A", "#4A5B4F")
        ));

        products.add(createProduct(
            "prod-22",
            "Túi Đeo Chéo Mini Chống Nước Ripstop",
            350000.0,
            420000.0,
            "ACCESSORIES",
            "Túi & Balo",
            "tui-balo",
            "tui-deo-cheo",
            "Túi Đeo Chéo Mini",
            "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?q=80&w=800&auto=format&fit=crop",
            "Ripstop Nylon Water-Repellent",
            true,
            4.8,
            640,
            List.of("Free Size"),
            List.of("#1A1A1A", "#9E8A78", "#2D3748")
        ));

        products.add(createProduct(
            "prod-23",
            "Mũ Lưỡi Trai Cotton Twill Khử Mùi",
            190000.0,
            null,
            "ACCESSORIES",
            "Mũ & Nón",
            "mu-non",
            "mu-luoi-trai",
            "Mũ Lưỡi Trai Cotton",
            "https://images.unsplash.com/photo-1588850561407-ed78c282e89b?q=80&w=800&auto=format&fit=crop",
            "100% Premium Twill Cotton",
            false,
            4.9,
            1250,
            List.of("Free Size"),
            List.of("#222222", "#D3C5B4", "#1F2937", "#767676")
        ));

        products.add(createProduct(
            "prod-24",
            "Mũ Bucket Vành Tròn Chống Tia UV UPF50+",
            250000.0,
            320000.0,
            "ACCESSORIES",
            "Mũ & Nón",
            "mu-non",
            "mu-bucket",
            "Mũ Bucket Chống Nắng",
            "https://images.unsplash.com/photo-1576871337622-98d48d1cf531?q=80&w=800&auto=format&fit=crop",
            "Cotton UV-Cut Breathable",
            true,
            4.7,
            420,
            List.of("M", "L"),
            List.of("#EFEFEA", "#1A1A1A", "#8FA89B")
        ));

        products.add(createProduct(
            "prod-25",
            "Thắt Lưng Da Bò Ý Khóa Kim Loại Tối Giản",
            450000.0,
            550000.0,
            "ACCESSORIES",
            "Thắt Lưng & Ví",
            "that-lung-vi",
            "that-lung-da",
            "Thắt Lưng Da Thật",
            "https://images.unsplash.com/photo-1624222247344-550fb60583dc?q=80&w=800&auto=format&fit=crop",
            "100% Italian Full-Grain Leather",
            false,
            5,
            930,
            List.of("95cm", "105cm", "115cm"),
            List.of("#1A1A1A", "#5C4033", "#8B5A2B")
        ));

        products.add(createProduct(
            "prod-26",
            "Ví Đứng Da Thuần Chay Siêu Gọn",
            320000.0,
            null,
            "ACCESSORIES",
            "Thắt Lưng & Ví",
            "that-lung-vi",
            "vi-da-nho-gon",
            "Ví Da Gập Tối Giản",
            "https://images.unsplash.com/photo-1627123424574-724758594e93?q=80&w=800&auto=format&fit=crop",
            "Vegan Microfiber Leather",
            true,
            4.8,
            510,
            List.of("Free Size"),
            List.of("#1A1A1A", "#3A3A3A", "#9E8A78")
        ));

        products.add(createProduct(
            "prod-27",
            "Giày Sneaker Canvas Cổ Thấp Đế Cao Su",
            690000.0,
            850000.0,
            "ACCESSORIES",
            "Giày & Tất Vớ",
            "giay-dep-vo",
            "giay-sneaker",
            "Giày Sneaker Canvas",
            "https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?q=80&w=800&auto=format&fit=crop",
            "Organic Canvas & Vulcanized Rubber",
            true,
            4.9,
            1100,
            List.of("38", "39", "40", "41", "42", "43"),
            List.of("#FFFFFF", "#1A1A1A", "#EAEAEA")
        ));

        products.add(createProduct(
            "prod-28",
            "Bộ 3 Đôi Tất Cổ Ngắn Khử Mùi Bạc Ag+",
            120000.0,
            null,
            "ACCESSORIES",
            "Giày & Tất Vớ",
            "giay-dep-vo",
            "tat-khang-khuan",
            "Tất Vớ Khử Mùi Ag+",
            "https://images.unsplash.com/photo-1586350977771-b3b0abd50c82?q=80&w=800&auto=format&fit=crop",
            "Combed Cotton 80% with Silver Ion",
            false,
            4.9,
            2300,
            List.of("Free Size"),
            List.of("#FFFFFF", "#808080", "#1A1A1A")
        ));


        productRepository.saveAll(products);
        log.info("Đã nạp thành công {} sản phẩm cùng sizes và colors vào SQLite.", productRepository.count());
    }

    private Product createProduct(String id, String name, Double price, Double originalPrice,
                                  String gender, String group, String groupSlug,
                                  String subCategory, String subCategoryName, String image,
                                  String material, boolean isNew, double rating, int salesCount,
                                  List<String> sizes, List<String> colors) {
        Product p = new Product();
        p.setId(id);
        p.setName(name);
        p.setPrice(price);
        p.setOriginalPrice(originalPrice);
        p.setGender(gender);
        p.setGroup(group);
        p.setGroupSlug(groupSlug);
        p.setSubCategory(subCategory);
        p.setSubCategoryName(subCategoryName);
        categoryRepository.findBySlug(subCategory)
                .or(() -> categoryRepository.findById(subCategory))
                .ifPresent(p::setCategory);
        p.setImages(image);
        p.setMaterial(material);
        p.setIsNew(isNew);
        p.setRating(rating);
        p.setSalesCount(salesCount);
        p.setStockQuantity(50);
        p.setActive(true);
        p.setDescription(name + " - Thiết kế tối giản, tinh tế theo phong cách LifeWear, chất liệu " + material + " cao cấp.");

        p.setSizes(String.join(",", sizes));
        p.setColors(String.join(",", colors));

        int daysAgo = 10 + (Math.abs(id.hashCode()) % 80);
        LocalDateTime createdDate = LocalDateTime.now().minusDays(daysAgo);
        p.setCreatedAt(createdDate);
        p.setUpdatedAt(createdDate);

        return p;
    }

    private void seedUsers() {
        log.info("Kiểm tra và nạp tài khoản người dùng demo...");

        // 1. Admin Demo User: Quản Trị Viên H2T
        if (!userRepository.existsByEmail("admin@h2tstore.vn")) {
            User admin = new User();
            admin.setName("Quản Trị Viên H2T");
            admin.setEmail("admin@h2tstore.vn");
            admin.setPhone("0901234567");
            admin.setPasswordHash(passwordEncoder.encode("123456"));
            admin.setAvatar("assets/images/avatar/490625d2acedc485378f9556a2970832.jpg");
            admin.setRole("ADMIN");
            admin.setAddress("H2T Store Headquarter");
            admin.setDistrict("Cầu Giấy");
            admin.setWard("Dịch Vọng Hậu");
            admin.setProvince("Hà Nội");
            admin.setPoints(0);
            admin.setMembershipTier("Thành Viên Mới");
            admin.setStatus("ACTIVE");
            admin.setCreatedAt(LocalDateTime.of(2025, 12, 1, 0, 0));
            userRepository.save(admin);
            log.info("Đã tạo tài khoản demo Admin: admin@h2tstore.vn");
        }

        // 2. User Nguyễn Văn Bình
        if (!userRepository.existsByEmail("binh123@gmail.com")) {
            User binh = new User();
            binh.setName("Nguyễn Văn Bình");
            binh.setEmail("binh123@gmail.com");
            binh.setPhone("0922334455");
            binh.setPasswordHash(passwordEncoder.encode("password123"));
            binh.setRole("CUSTOMER");
            binh.setPoints(0);
            binh.setMembershipTier("Thành Viên Mới");
            binh.setStatus("ACTIVE");
            binh.setCreatedAt(LocalDateTime.of(2026, 2, 15, 0, 0));
            userRepository.save(binh);
            log.info("Đã tạo tài khoản Customer: binh123@gmail.com");
        }

        // 3. User Nguyễn Bá Tuân
        if (!userRepository.existsByEmail("ngbatuan@gmail.com")) {
            User tuan = new User();
            tuan.setName("Nguyễn Bá Tuân");
            tuan.setEmail("ngbatuan@gmail.com");
            tuan.setPhone("0933445566");
            tuan.setPasswordHash(passwordEncoder.encode("password123"));
            tuan.setRole("CUSTOMER");
            tuan.setPoints(0);
            tuan.setMembershipTier("Thành Viên Mới");
            tuan.setStatus("ACTIVE");
            tuan.setCreatedAt(LocalDateTime.of(2026, 3, 1, 0, 0));
            userRepository.save(tuan);
            log.info("Đã tạo tài khoản Customer: ngbatuan@gmail.com");
        }
    }

    private void seedVouchers() {
        if (voucherRepository.count() > 0) {
            log.info("Vouchers đã tồn tại ({} voucher), bỏ qua seed vouchers.", voucherRepository.count());
            return;
        }

        log.info("Đang nạp 3 voucher mẫu chuẩn...");
        List<Voucher> vouchers = new ArrayList<>();

        vouchers.add(new Voucher(
                "THANHVIENMOI",
                "Ưu Đãi Chào Mừng Thành Viên Mới",
                "Giảm 20% cho đơn hàng đầu tiên tại H2T Store",
                20,
                null,
                0.0,
                "2026-12-31",
                true
        ));

        vouchers.add(new Voucher(
                "FREESHIP",
                "Miễn Phí Vận Chuyển Toàn Quốc",
                "Giảm 30.000đ phí giao hàng tiêu chuẩn cho đơn từ 299k",
                null,
                30000.0,
                299000.0,
                "2026-12-31",
                true
        ));

        vouchers.add(new Voucher(
                "H2TVIP",
                "Đặc Quyền Tri Ân Khách Hàng Thân Thiết",
                "Giảm 10% cho toàn bộ sản phẩm LifeWear cao cấp",
                10,
                null,
                399000.0,
                "2026-12-31",
                true
        ));

        voucherRepository.saveAll(vouchers);
        log.info("Đã nạp thành công 3 voucher mẫu vào bảng vouchers.");
    }

    private void seedUserVouchers() {
        log.info("Đang kiểm tra và đồng bộ voucher mặc định cho toàn bộ tài khoản người dùng...");
        List<User> users = userRepository.findAll();
        List<Voucher> activeVouchers = voucherRepository.findByActiveTrue();

        int newAssigned = 0;
        for (User u : users) {
            for (Voucher v : activeVouchers) {
                boolean exists = userVoucherRepository.existsByUserIdAndVoucherId(u.getId(), v.getId());
                if (!exists) {
                    UserVoucher uv = new UserVoucher(u, v, null); // Chưa sử dụng (usedAt = null)
                    userVoucherRepository.save(uv);
                    newAssigned++;
                }
            }
        }
        log.info("Đã đồng bộ thành công {} voucher mặc định mới vào bảng user_vouchers cho tất cả tài khoản.", newAssigned);
    }

    private void seedOrders() {
        if (orderRepository.count() > 0) {
            log.info("Orders đã tồn tại ({} đơn hàng), bỏ qua seed đơn hàng.", orderRepository.count());
            return;
        }

        User customer = userRepository.findByRole("CUSTOMER").stream().findFirst().orElse(null);
        Long customerId = customer != null ? customer.getId() : null;

        String customerName = customer != null ? customer.getName() : "Khách Hàng";
        String customerPhone = customer != null && customer.getPhone() != null ? customer.getPhone() : "0922 334 455";
        String customerEmail = customer != null ? customer.getEmail() : "khachhang@gmail.com";

        log.info("Đang nạp 2 đơn hàng mẫu (H2T-882194, H2T-774012)...");

        // Đơn 1: H2T-882194 (Đã giao thành công)
        Order o1 = new Order(
                "H2T-882194",
                customerId,
                OrderStatus.COMPLETED,
                customerName,
                customerPhone,
                customerEmail,
                "Hà Nội",
                "Quận Hoàn Kiếm",
                "Phường Tràng Tiền",
                "Số 48 Tràng Tiền",
                "Giao giờ hành chính",
                "standard",
                0.0,
                1479000.0,
                295800.0,
                1183200.0
        );
        o1.setCreatedAt(LocalDateTime.now().minusHours(48));
        o1.setUpdatedAt(LocalDateTime.now().minusHours(12));
        o1.setCompletedAt(LocalDateTime.now().minusHours(12));

        OrderItem item1 = new OrderItem(
                o1, "prod-01", "Áo Khoác Blouson Cản Gió Cổ Đứng",
                980000.0, 1, "L", "#2B3A42",
                "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?q=80&w=600&auto=format&fit=crop"
        );
        OrderItem item2 = new OrderItem(
                o1, "prod-06", "Áo Sơ Mi Linen Cổ Tàu Phom Thoáng Nữ",
                499000.0, 1, "M", "#EFEBD9",
                "https://images.unsplash.com/photo-1598033129183-c4f50c736f10?q=80&w=600&auto=format&fit=crop"
        );
        o1.addItem(item1);
        o1.addItem(item2);
        orderRepository.save(o1);

        // Đơn 2: H2T-774012 (Đang vận chuyển)
        Order o2 = new Order(
                "H2T-774012",
                customerId,
                OrderStatus.SHIPPING,
                customerName,
                customerPhone,
                customerEmail,
                "Hà Nội",
                "Quận Hoàn Kiếm",
                "Phường Tràng Tiền",
                "Số 48 Tràng Tiền",
                "Gọi trước 15 phút khi đến giao",
                "standard",
                0.0,
                784000.0,
                0.0,
                784000.0
        );
        o2.setCreatedAt(LocalDateTime.now().minusHours(18));
        o2.setUpdatedAt(LocalDateTime.now().minusHours(6));

        OrderItem item3 = new OrderItem(
                o2, "prod-02", "Áo Parka Hai Mặt Chống Thấm",
                784000.0, 1, "M", "#343A40",
                "https://images.unsplash.com/photo-1544441893-675973e31985?q=80&w=600&auto=format&fit=crop"
        );
        o2.addItem(item3);
        orderRepository.save(o2);

        log.info("Đã seed thành công 2 đơn hàng mẫu!");
    }

    private void seedReviews() {
        if (reviewRepository.count() > 0) {
            log.info("Reviews đã tồn tại ({} đánh giá), bỏ qua seed đánh giá.", reviewRepository.count());
            return;
        }

        User customer = userRepository.findByRole("CUSTOMER").stream().findFirst().orElse(null);
        Long customerId = customer != null ? customer.getId() : null;
        String customerName = customer != null ? customer.getName() : "Khách Hàng Thân Thiết";

        log.info("Đang nạp dữ liệu đánh giá mẫu...");

        Review r1 = new Review(
                "prod-01",
                customerId,
                customerName,
                "assets/images/avatar/35cd0ce6fa57dc66713a53cba8cf36f4.jpg",
                5,
                "Chất vải cản gió tốt, đường may tỉ mỉ, mặc rất ấm và nhẹ! Đóng gói đẹp, giao hàng nhanh.",
                "Áo Khoác Nữ"
        );
        r1.setApproved(true);
        reviewRepository.save(r1);

        Review r2 = new Review(
                "prod-01",
                null,
                "Nguyễn Thu Trang",
                "assets/images/avatar/490625d2acedc485378f9556a2970832.jpg",
                5,
                "Form áo rộng vừa vặn, màu sắc tinh tế đúng chất LifeWear. Rất ưng ý!",
                "Áo Khoác Nữ"
        );
        r2.setApproved(true);
        reviewRepository.save(r2);

        Review r3 = new Review(
                "prod-02",
                null,
                "Lê Tuấn Anh",
                "assets/images/avatar/35cd0ce6fa57dc66713a53cba8cf36f4.jpg",
                5,
                "Parka 2 mặt mặc rất tiện, đi mưa phùn không thấm nước. Đáng giá tiền!",
                "Áo Khoác Nữ"
        );
        r3.setApproved(true);
        reviewRepository.save(r3);

        log.info("Đã seed thành công 3 đánh giá mẫu!");
    }
}

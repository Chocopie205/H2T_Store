package com.h2t.store.service;

import com.h2t.store.dto.*;
import com.h2t.store.entity.*;
import com.h2t.store.repository.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;
import java.util.stream.Stream;

@Service
public class AdminService {

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final OrderService orderService;
    private final UserVoucherRepository userVoucherRepository;
    private final CartItemRepository cartItemRepository;
    private final CategoryRepository categoryRepository;
    private final AuditLogRepository auditLogRepository;
    private final PasswordEncoder passwordEncoder;

    public AdminService(OrderRepository orderRepository,
                        ProductRepository productRepository,
                        UserRepository userRepository,
                        OrderService orderService,
                        UserVoucherRepository userVoucherRepository,
                        CartItemRepository cartItemRepository,
                        CategoryRepository categoryRepository,
                        AuditLogRepository auditLogRepository,
                        PasswordEncoder passwordEncoder) {
        this.orderRepository = orderRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
        this.orderService = orderService;
        this.userVoucherRepository = userVoucherRepository;
        this.cartItemRepository = cartItemRepository;
        this.categoryRepository = categoryRepository;
        this.auditLogRepository = auditLogRepository;
        this.passwordEncoder = passwordEncoder;
    }

    /**
     * Thống kê tổng quan hệ thống cho Admin Dashboard
     */
    @Transactional(readOnly = true)
    public AdminStatsDto getAdminStats() {
        List<Order> allOrders = orderRepository.findAll();
        List<Product> allProducts = productRepository.findAll();
        List<User> customers = userRepository.findAll();

        // 1. "Tổng Doanh Thu": SUM(total) CHỈ của các đơn có status = COMPLETED
        double totalRevenue = allOrders.stream()
                .filter(o -> o.getStatus() == OrderStatus.COMPLETED)
                .mapToDouble(o -> o.getTotal() != null ? o.getTotal() : 0.0)
                .sum();

        // 2. Thống kê đơn theo trạng thái
        Map<String, Long> statusCounts = new LinkedHashMap<>();
        for (OrderStatus st : OrderStatus.values()) {
            statusCounts.put(st.name(), 0L);
        }
        for (Order o : allOrders) {
            if (o.getStatus() != null) {
                String name = o.getStatus().name();
                statusCounts.put(name, statusCounts.getOrDefault(name, 0L) + 1L);
            }
        }

        // 3. Top 5 sản phẩm bán chạy nhất (theo salesCount)
        List<ProductResponseDto> topSelling = allProducts.stream()
                .sorted(Comparator.comparingInt((Product p) -> p.getSalesCount() != null ? p.getSalesCount() : 0).reversed())
                .limit(5)
                .map(ProductResponseDto::fromEntity)
                .collect(Collectors.toList());

        // 4. "Sản Phẩm Trong Kho": COUNT sản phẩm có active=true trong bảng products
        long totalProducts = allProducts.stream()
                .filter(p -> Boolean.TRUE.equals(p.getActive()))
                .count();

        // 5. "Đơn Hàng Gần Đây": lấy đúng 5-10 đơn mới nhất theo created_at giảm dần,
        // KHÔNG giới hạn theo bất kỳ điều kiện nào khác (không lọc theo user, không lọc theo trạng thái)
        List<Order> recentOrderEntities = orderRepository.findAllByOrderByCreatedAtDesc().stream()
                .limit(10)
                .collect(Collectors.toList());
        List<OrderResponseDto> recentOrders = recentOrderEntities.stream()
                .map(orderService::toOrderResponseDto)
                .collect(Collectors.toList());

        // 6. Số lượng khách hàng (chỉ tính role CUSTOMER, bỏ qua tài khoản ADMIN)
        long customerCount = customers.stream()
                .filter(u -> u.getRole() == null || !u.getRole().equalsIgnoreCase("ADMIN"))
                .count();

        return new AdminStatsDto(
                totalRevenue,
                (long) allOrders.size(),
                statusCounts,
                customerCount,
                totalProducts,
                topSelling,
                recentOrders
        );
    }

    /**
     * Danh sách toàn bộ sản phẩm (kể cả active=false) có phân trang và tìm kiếm
     */
    @Transactional(readOnly = true)
    public PageResponse<ProductResponseDto> getAdminProducts(String search, Integer page, Integer size) {
        List<Product> all = productRepository.findAll();

        // Tìm kiếm không phân biệt dấu tiếng Việt
        if (search != null && !search.isBlank()) {
            String normQuery = ProductService.removeVietnameseTones(search);
            all = all.stream().filter(p -> {
                String normName = ProductService.removeVietnameseTones(p.getName());
                String normGroup = ProductService.removeVietnameseTones(p.getGroup());
                String normSub = ProductService.removeVietnameseTones(p.getSubCategoryName());
                String normMat = ProductService.removeVietnameseTones(p.getMaterial());
                String id = (p.getId() != null ? p.getId().toLowerCase() : "");
                return normName.contains(normQuery) || normGroup.contains(normQuery)
                        || normSub.contains(normQuery) || normMat.contains(normQuery)
                        || id.contains(normQuery);
            }).collect(Collectors.toList());
        }

        int totalElements = all.size();
        int pageIndex = (page != null && page >= 0) ? page : 0;
        int pageSize = (size != null && size > 0) ? size : 10;

        int fromIndex = Math.min(pageIndex * pageSize, totalElements);
        int toIndex = Math.min(fromIndex + pageSize, totalElements);

        List<ProductResponseDto> content = all.subList(fromIndex, toIndex).stream()
                .map(ProductResponseDto::fromEntity)
                .collect(Collectors.toList());

        return new PageResponse<>(content, pageIndex, pageSize, (long) totalElements);
    }

    /**
     * Tra cứu Category dựa trên categoryId hoặc subCategory (kèm fallback alias)
     */
    private Category resolveCategory(String categoryId, String subCategory) {
        if (categoryId != null && !categoryId.isBlank()) {
            Optional<Category> byId = categoryRepository.findById(categoryId.trim());
            if (byId.isPresent()) return byId.get();
            Optional<Category> bySlug = categoryRepository.findBySlug(categoryId.trim());
            if (bySlug.isPresent()) return bySlug.get();
        }
        if (subCategory != null && !subCategory.isBlank()) {
            String sub = subCategory.trim().toLowerCase();
            Optional<Category> byId = categoryRepository.findById(sub);
            if (byId.isPresent()) return byId.get();
            Optional<Category> bySlug = categoryRepository.findBySlug(sub);
            if (bySlug.isPresent()) return bySlug.get();
            String stripped = sub.replace("-nam", "").replace("-nu", "");
            Optional<Category> byStripped = categoryRepository.findBySlug(stripped);
            if (byStripped.isPresent()) return byStripped.get();
        }
        return null;
    }

    /**
     * Thêm sản phẩm mới
     */
    @Transactional
    public ProductResponseDto createProduct(CreateProductAdminRequest req) {
        String productId = req.getId();
        if (productId == null || productId.isBlank()) {
            productId = "prod-" + System.currentTimeMillis();
        } else {
            productId = productId.trim();
            if (productRepository.existsById(productId)) {
                throw new IllegalArgumentException("Mã sản phẩm đã tồn tại: " + productId);
            }
        }

        Product product = new Product();
        product.setId(productId);
        product.setName(req.getName());
        product.setPrice(req.getPrice());
        product.setOriginalPrice(req.getOriginalPrice());

        Category cat = resolveCategory(req.getCategoryId(), req.getSubCategory());
        if (cat != null) {
            product.setCategory(cat);
            product.setSubCategory(cat.getSlug());
            product.setSubCategoryName(cat.getName());
            if (cat.getParent() != null) {
                product.setGroup(cat.getParent().getName());
                product.setGroupSlug(cat.getParent().getSlug());
                if (cat.getParent().getParent() != null && cat.getParent().getParent().getGender() != null) {
                    product.setGender(cat.getParent().getParent().getGender());
                } else if (cat.getGender() != null) {
                    product.setGender(cat.getGender());
                }
            } else if (cat.getGender() != null) {
                product.setGender(cat.getGender());
            }
        } else {
            product.setGender(req.getGender() != null ? req.getGender().toUpperCase() : "UNISEX");
            product.setGroup(req.getGroup());
            product.setGroupSlug(req.getGroupSlug());
            product.setSubCategory(req.getSubCategory());
            product.setSubCategoryName(req.getSubCategoryName());
        }

        // Cho phép ghi đè gender rõ ràng nếu client truyền ACCESSORIES hoặc UNISEX
        if (req.getGender() != null && ("ACCESSORIES".equalsIgnoreCase(req.getGender()) || "UNISEX".equalsIgnoreCase(req.getGender()))) {
            product.setGender("ACCESSORIES");
        }

        product.setMaterial(req.getMaterial());
        product.setDescription(req.getDescription());
        product.setIsNew(req.getIsNew() != null ? req.getIsNew() : false);
        product.setStockQuantity(req.getStockQuantity() != null ? req.getStockQuantity() : 100);
        product.setRating(5.0);
        product.setSalesCount(0);
        product.setActive(true);

        if (req.getSizes() != null) {
            product.setSizesList(req.getSizes());
        }
        if (req.getSizeStock() != null) {
            product.setSizeStock(req.getSizeStock());
        }
        if (req.getColors() != null) {
            product.setColorsList(req.getColors());
        }
        if (req.getImages() != null && !req.getImages().isEmpty()) {
            product.setImagesList(req.getImages());
        } else if (req.getImage() != null && !req.getImage().isBlank()) {
            product.setImages(req.getImage());
        }
        product.setCreatedAt(LocalDateTime.now());
        product.setUpdatedAt(LocalDateTime.now());

        Product saved = productRepository.save(product);
        return ProductResponseDto.fromEntity(saved);
    }

    /**
     * Cập nhật thông tin sản phẩm
     */
    @Transactional
    public ProductResponseDto updateProduct(String id, UpdateProductAdminRequest req) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy sản phẩm với mã: " + id));

        if (req.getCategoryId() != null || req.getSubCategory() != null) {
            Category cat = resolveCategory(req.getCategoryId(), req.getSubCategory());
            if (cat != null) {
                product.setCategory(cat);
                product.setSubCategory(cat.getSlug());
                product.setSubCategoryName(cat.getName());
                if (cat.getParent() != null) {
                    product.setGroup(cat.getParent().getName());
                    product.setGroupSlug(cat.getParent().getSlug());
                    if (cat.getParent().getParent() != null && cat.getParent().getParent().getGender() != null) {
                        product.setGender(cat.getParent().getParent().getGender());
                    } else if (cat.getGender() != null) {
                        product.setGender(cat.getGender());
                    }
                } else if (cat.getGender() != null) {
                    product.setGender(cat.getGender());
                }
            }
        }

        if (req.getName() != null) product.setName(req.getName());
        if (req.getPrice() != null) product.setPrice(req.getPrice());
        if (req.getOriginalPrice() != null) product.setOriginalPrice(req.getOriginalPrice());

        if (product.getCategory() == null) {
            if (req.getGender() != null) product.setGender(req.getGender());
            if (req.getGroup() != null) product.setGroup(req.getGroup());
            if (req.getGroupSlug() != null) product.setGroupSlug(req.getGroupSlug());
            if (req.getSubCategory() != null) product.setSubCategory(req.getSubCategory());
            if (req.getSubCategoryName() != null) product.setSubCategoryName(req.getSubCategoryName());
        }

        if (req.getGender() != null && ("ACCESSORIES".equalsIgnoreCase(req.getGender()) || "UNISEX".equalsIgnoreCase(req.getGender()))) {
            product.setGender("ACCESSORIES");
        }

        if (req.getMaterial() != null) product.setMaterial(req.getMaterial());
        if (req.getDescription() != null) product.setDescription(req.getDescription());
        if (req.getIsNew() != null) product.setIsNew(req.getIsNew());
        if (req.getStockQuantity() != null) product.setStockQuantity(req.getStockQuantity());
        if (req.getActive() != null) product.setActive(req.getActive());

        // Cập nhật sizes nếu gửi lên
        if (req.getSizes() != null) {
            product.setSizesList(req.getSizes());
        }

        // Cập nhật sizeStock nếu gửi lên
        if (req.getSizeStock() != null) {
            product.setSizeStock(req.getSizeStock());
        }

        // Cập nhật colors nếu gửi lên
        if (req.getColors() != null) {
            product.setColorsList(req.getColors());
        }

        // Cập nhật images nếu gửi lên
        if (req.getImages() != null) {
            product.setImagesList(req.getImages());
        } else if (req.getImage() != null) {
            product.setImages(req.getImage());
        }

        product.setUpdatedAt(LocalDateTime.now());
        Product saved = productRepository.save(product);
        return ProductResponseDto.fromEntity(saved);
    }

    /**
     * Xóa sản phẩm khỏi CSDL
     */
    @Transactional
    public void softDeleteProduct(String id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy sản phẩm với mã: " + id));
        productRepository.delete(product);
    }

    /**
     * Lấy danh sách khách hàng trong hệ thống (chỉ lấy role CUSTOMER, bỏ qua ADMIN)
     */
    @Transactional
    public List<AdminCustomerDto> getAdminCustomers() {
        List<User> customers = userRepository.findAll(org.springframework.data.domain.Sort.by(org.springframework.data.domain.Sort.Direction.ASC, "id"))
                .stream()
                .filter(u -> u.getRole() == null || !u.getRole().equalsIgnoreCase("ADMIN"))
                .collect(Collectors.toList());
        List<Order> allOrders = orderRepository.findAll();
        List<AdminCustomerDto> result = new ArrayList<>();

        for (User u : customers) {
            List<Order> orders = allOrders.stream()
                    .filter(o -> (o.getUserId() != null && o.getUserId().equals(u.getId()))
                            || (o.getCustomerEmail() != null && u.getEmail() != null && o.getCustomerEmail().equalsIgnoreCase(u.getEmail())))
                    .collect(Collectors.toList());
            int totalOrders = orders.size();
            double totalSpent = orders.stream()
                    .filter(o -> o.getStatus() == OrderStatus.COMPLETED)
                    .mapToDouble(o -> o.getTotal() != null ? o.getTotal() : 0.0)
                    .sum();

            String fullAddress = Stream.of(u.getAddress(), u.getWard(), u.getDistrict(), u.getProvince())
                    .filter(s -> s != null && !s.isBlank())
                    .collect(Collectors.joining(", "));

            int calculatedPoints = (int) Math.floor(totalSpent / 10000);
            int currentPoints = (u.getPoints() != null && u.getPoints() > 0) ? u.getPoints() : 0;
            int finalPoints = Math.max(calculatedPoints, currentPoints);
            String tier = AdminCustomerDto.calculateTier(totalSpent, finalPoints);

            // Tự động thăng hạng và lưu vào CSDL SQLite khi đạt mốc điểm hoặc chi tiêu
            boolean needsSave = false;
            if (!tier.equals(u.getMembershipTier())) {
                u.setMembershipTier(tier);
                needsSave = true;
            }
            if (u.getPoints() == null || u.getPoints() != finalPoints) {
                u.setPoints(finalPoints);
                needsSave = true;
            }
            if (needsSave) {
                userRepository.save(u);
            }

            String status = (u.getStatus() != null && !u.getStatus().isBlank()) ? u.getStatus() : "ACTIVE";
            boolean isLocked = "LOCKED".equalsIgnoreCase(status);

            AdminCustomerDto dto = new AdminCustomerDto(
                    u.getId(),
                    u.getName(),
                    u.getEmail(),
                    u.getPhone(),
                    u.getAvatar(),
                    u.getAddress(),
                    u.getProvince(),
                    u.getDistrict(),
                    u.getWard(),
                    fullAddress,
                    u.getCreatedAt(),
                    totalOrders,
                    totalSpent,
                    u.getRole(),
                    finalPoints,
                    tier,
                    status,
                    isLocked
            );
            result.add(dto);
        }

        return result;
    }

    /**
     * Cập nhật thông tin chi tiết khách hàng từ Admin (lưu trực tiếp vào CSDL SQLite)
     */
    @Transactional
    public AdminCustomerDto updateCustomerInfo(Long id, java.util.Map<String, Object> payload) {
        User u = userRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy người dùng với mã ID: " + id));

        if (payload != null) {
            if (payload.containsKey("name") && payload.get("name") != null) {
                u.setName(payload.get("name").toString().trim());
            }
            if (payload.containsKey("phone") && payload.get("phone") != null) {
                u.setPhone(payload.get("phone").toString().trim());
            }
            if (payload.containsKey("address") && payload.get("address") != null) {
                u.setAddress(payload.get("address").toString().trim());
            }
            if (payload.containsKey("points") && payload.get("points") != null) {
                try {
                    int pts = Integer.parseInt(payload.get("points").toString());
                    u.setPoints(Math.max(0, pts));
                } catch (NumberFormatException ignored) {}
            }
            if (payload.containsKey("tier") && payload.get("tier") != null) {
                u.setMembershipTier(payload.get("tier").toString().trim());
            }
            if (payload.containsKey("status") && payload.get("status") != null) {
                String st = payload.get("status").toString().trim();
                u.setStatus("LOCKED".equalsIgnoreCase(st) ? "LOCKED" : "ACTIVE");
            }
        }

        userRepository.save(u);
        return getAdminCustomers().stream()
                .filter(c -> c.getId().equals(id))
                .findFirst()
                .orElse(null);
    }

    /**
     * Khóa hoặc mở khóa tài khoản khách hàng
     */
    @Transactional
    public AdminCustomerDto toggleCustomerLock(Long id) {
        User u = userRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy người dùng với mã ID: " + id));

        boolean currentlyLocked = "LOCKED".equalsIgnoreCase(u.getStatus());
        u.setStatus(currentlyLocked ? "ACTIVE" : "LOCKED");
        userRepository.save(u);

        return getAdminCustomers().stream()
                .filter(c -> c.getId().equals(id))
                .findFirst()
                .orElse(null);
    }

    /**
     * Cập nhật trạng thái người dùng (ACTIVE / LOCKED)
     */
    @Transactional
    public AdminCustomerDto updateCustomerStatus(Long id, String status) {
        User u = userRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy người dùng với mã ID: " + id));
        u.setStatus("LOCKED".equalsIgnoreCase(status) ? "LOCKED" : "ACTIVE");
        userRepository.save(u);

        return getAdminCustomers().stream()
                .filter(c -> c.getId().equals(id))
                .findFirst()
                .orElse(null);
    }

    /**
     * Xóa người dùng theo ID (kèm cascade xóa các voucher liên quan)
     */
    @Transactional
    public void deleteCustomer(Long id) {
        User u = userRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy người dùng với mã ID: " + id));
        if ("ADMIN".equalsIgnoreCase(u.getRole())) {
            throw new IllegalArgumentException("Không thể xóa tài khoản Quản trị viên!");
        }
        // Xóa giỏ hàng và voucher của user trước khi xóa tài khoản
        cartItemRepository.deleteByUserId(id);
        userVoucherRepository.deleteByUserId(id);
        userRepository.delete(u);
    }

    /**
     * Báo cáo phân tích doanh thu thời gian thực từ CSDL SQLite
     * Hỗ trợ theo chu kỳ (DAILY, WEEKLY, MONTHLY, YEARLY) hoặc khoảng ngày tùy chọn (startDate -> endDate)
     */
    @Transactional(readOnly = true)
    public RevenueAnalyticsDto getRevenueAnalytics(String period, String startDateStr, String endDateStr) {
        List<Order> allOrders = orderRepository.findAll();
        Map<String, Product> productMap = productRepository.findAll().stream()
                .collect(Collectors.toMap(Product::getId, p -> p, (a, b) -> a));

        RevenueAnalyticsDto dto = new RevenueAnalyticsDto();
        String safePeriod = (period != null && !period.isBlank()) ? period.toUpperCase().trim() : "MONTHLY";
        dto.setPeriod(safePeriod);

        java.time.LocalDate customStart = null;
        java.time.LocalDate customEnd = null;
        boolean isCustom = false;

        if (startDateStr != null && !startDateStr.isBlank() && endDateStr != null && !endDateStr.isBlank()) {
            try {
                customStart = java.time.LocalDate.parse(startDateStr.trim());
                customEnd = java.time.LocalDate.parse(endDateStr.trim());
                if (!customStart.isAfter(customEnd)) {
                    isCustom = true;
                    dto.setPeriod("CUSTOM");
                    dto.setStartDate(customStart.toString());
                    dto.setEndDate(customEnd.toString());
                }
            } catch (Exception ignored) {}
        }

        // 1. Lọc đơn hàng theo khung thời gian
        List<Order> filteredOrders;
        if (isCustom) {
            java.time.LocalDate finalStart = customStart;
            java.time.LocalDate finalEnd = customEnd;
            filteredOrders = allOrders.stream().filter(o -> {
                if (o.getCreatedAt() == null) return false;
                java.time.LocalDate d = o.getCreatedAt().toLocalDate();
                return !d.isBefore(finalStart) && !d.isAfter(finalEnd);
            }).collect(Collectors.toList());
        } else {
            filteredOrders = allOrders;
        }

        // 2. Tính toán các chuỗi dữ liệu (Labels, Series 1 - Doanh thu, Series 2 - Số đơn)
        List<String> labels = new ArrayList<>();
        List<Double> revenueSeries = new ArrayList<>();
        List<Long> orderSeries = new ArrayList<>();
        List<Double> completedRevenueSeries = new ArrayList<>();

        java.time.LocalDate now = java.time.LocalDate.now();

        if (isCustom) {
            long daysBetween = java.time.temporal.ChronoUnit.DAYS.between(customStart, customEnd) + 1;
            if (daysBetween <= 14) {
                // Nhóm theo từng ngày
                for (int i = 0; i < daysBetween; i++) {
                    java.time.LocalDate d = customStart.plusDays(i);
                    String label = String.format("%02d/%02d", d.getDayOfMonth(), d.getMonthValue());
                    labels.add(label);

                    List<Order> bucket = filteredOrders.stream()
                            .filter(o -> o.getCreatedAt() != null && o.getCreatedAt().toLocalDate().isEqual(d))
                            .collect(Collectors.toList());

                    double rev = bucket.stream().mapToDouble(o -> o.getTotal() != null ? o.getTotal() : 0.0).sum();
                    double compRev = bucket.stream()
                            .filter(o -> o.getStatus() == OrderStatus.COMPLETED)
                            .mapToDouble(o -> o.getTotal() != null ? o.getTotal() : 0.0).sum();

                    revenueSeries.add(Math.round((rev / 1_000_000.0) * 100.0) / 100.0);
                    completedRevenueSeries.add(Math.round((compRev / 1_000_000.0) * 100.0) / 100.0);
                    orderSeries.add((long) bucket.size());
                }
            } else {
                // Nhóm thành 6 khoảng đều nhau
                long step = Math.max(1, daysBetween / 6);
                for (int i = 0; i < 6; i++) {
                    java.time.LocalDate bStart = customStart.plusDays(i * step);
                    java.time.LocalDate bEnd = (i == 5) ? customEnd : customStart.plusDays((i + 1) * step - 1);
                    String label = String.format("%02d/%02d-%02d/%02d", bStart.getDayOfMonth(), bStart.getMonthValue(), bEnd.getDayOfMonth(), bEnd.getMonthValue());
                    labels.add(label);

                    List<Order> bucket = filteredOrders.stream()
                            .filter(o -> {
                                if (o.getCreatedAt() == null) return false;
                                java.time.LocalDate d = o.getCreatedAt().toLocalDate();
                                return !d.isBefore(bStart) && !d.isAfter(bEnd);
                            })
                            .collect(Collectors.toList());

                    double rev = bucket.stream().mapToDouble(o -> o.getTotal() != null ? o.getTotal() : 0.0).sum();
                    double compRev = bucket.stream()
                            .filter(o -> o.getStatus() == OrderStatus.COMPLETED)
                            .mapToDouble(o -> o.getTotal() != null ? o.getTotal() : 0.0).sum();

                    revenueSeries.add(Math.round((rev / 1_000_000.0) * 100.0) / 100.0);
                    completedRevenueSeries.add(Math.round((compRev / 1_000_000.0) * 100.0) / 100.0);
                    orderSeries.add((long) bucket.size());
                }
            }
        } else if ("DAILY".equalsIgnoreCase(safePeriod)) {
            // 7 ngày gần nhất (kết thúc hôm nay)
            for (int i = 6; i >= 0; i--) {
                java.time.LocalDate d = now.minusDays(i);
                String dayOfWeekName = switch (d.getDayOfWeek()) {
                    case MONDAY -> "T2";
                    case TUESDAY -> "T3";
                    case WEDNESDAY -> "T4";
                    case THURSDAY -> "T5";
                    case FRIDAY -> "T6";
                    case SATURDAY -> "T7";
                    case SUNDAY -> "CN";
                };
                labels.add(dayOfWeekName + " (" + d.getDayOfMonth() + "/" + d.getMonthValue() + ")");

                List<Order> bucket = allOrders.stream()
                        .filter(o -> o.getCreatedAt() != null && o.getCreatedAt().toLocalDate().isEqual(d))
                        .collect(Collectors.toList());

                double rev = bucket.stream().mapToDouble(o -> o.getTotal() != null ? o.getTotal() : 0.0).sum();
                double compRev = bucket.stream()
                        .filter(o -> o.getStatus() == OrderStatus.COMPLETED)
                        .mapToDouble(o -> o.getTotal() != null ? o.getTotal() : 0.0).sum();

                revenueSeries.add(Math.round((rev / 1_000_000.0) * 100.0) / 100.0);
                completedRevenueSeries.add(Math.round((compRev / 1_000_000.0) * 100.0) / 100.0);
                orderSeries.add((long) bucket.size());
            }
        } else if ("WEEKLY".equalsIgnoreCase(safePeriod)) {
            // 4 tuần trong tháng hiện tại
            for (int w = 1; w <= 4; w++) {
                labels.add("Tuần " + w);
                final int weekIndex = w;
                List<Order> bucket = allOrders.stream().filter(o -> {
                    if (o.getCreatedAt() == null) return false;
                    java.time.LocalDate d = o.getCreatedAt().toLocalDate();
                    if (d.getYear() != now.getYear() || d.getMonthValue() != now.getMonthValue()) return false;
                    int orderWeek = Math.min(4, ((d.getDayOfMonth() - 1) / 7) + 1);
                    return orderWeek == weekIndex;
                }).collect(Collectors.toList());

                double rev = bucket.stream().mapToDouble(o -> o.getTotal() != null ? o.getTotal() : 0.0).sum();
                double compRev = bucket.stream()
                        .filter(o -> o.getStatus() == OrderStatus.COMPLETED)
                        .mapToDouble(o -> o.getTotal() != null ? o.getTotal() : 0.0).sum();

                revenueSeries.add(Math.round((rev / 1_000_000.0) * 100.0) / 100.0);
                completedRevenueSeries.add(Math.round((compRev / 1_000_000.0) * 100.0) / 100.0);
                orderSeries.add((long) bucket.size());
            }
        } else if ("YEARLY".equalsIgnoreCase(safePeriod)) {
            // 4 năm gần nhất
            int curYear = now.getYear();
            for (int y = curYear - 3; y <= curYear; y++) {
                final int targetYear = y;
                labels.add(String.valueOf(targetYear));

                List<Order> bucket = allOrders.stream().filter(o -> {
                    if (o.getCreatedAt() == null) return false;
                    return o.getCreatedAt().getYear() == targetYear;
                }).collect(Collectors.toList());

                double rev = bucket.stream().mapToDouble(o -> o.getTotal() != null ? o.getTotal() : 0.0).sum();
                double compRev = bucket.stream()
                        .filter(o -> o.getStatus() == OrderStatus.COMPLETED)
                        .mapToDouble(o -> o.getTotal() != null ? o.getTotal() : 0.0).sum();

                revenueSeries.add(Math.round((rev / 1_000_000.0) * 100.0) / 100.0);
                completedRevenueSeries.add(Math.round((compRev / 1_000_000.0) * 100.0) / 100.0);
                orderSeries.add((long) bucket.size());
            }
        } else {
            // MONTHLY (mặc định 6 tháng gần nhất)
            for (int i = 5; i >= 0; i--) {
                java.time.YearMonth ym = java.time.YearMonth.from(now.minusMonths(i));
                labels.add("T" + ym.getMonthValue() + "/" + (ym.getYear() % 100));

                List<Order> bucket = allOrders.stream().filter(o -> {
                    if (o.getCreatedAt() == null) return false;
                    return o.getCreatedAt().getYear() == ym.getYear() && o.getCreatedAt().getMonthValue() == ym.getMonthValue();
                }).collect(Collectors.toList());

                double rev = bucket.stream().mapToDouble(o -> o.getTotal() != null ? o.getTotal() : 0.0).sum();
                double compRev = bucket.stream()
                        .filter(o -> o.getStatus() == OrderStatus.COMPLETED)
                        .mapToDouble(o -> o.getTotal() != null ? o.getTotal() : 0.0).sum();

                revenueSeries.add(Math.round((rev / 1_000_000.0) * 100.0) / 100.0);
                completedRevenueSeries.add(Math.round((compRev / 1_000_000.0) * 100.0) / 100.0);
                orderSeries.add((long) bucket.size());
            }
        }

        dto.setLabels(labels);
        dto.setRevenueSeries(revenueSeries);
        dto.setOrderSeries(orderSeries);
        dto.setCompletedRevenueSeries(completedRevenueSeries);

        // 3. Chỉ số tổng hợp của khung thời gian
        double totalRev = filteredOrders.stream()
                .filter(o -> o.getStatus() == OrderStatus.COMPLETED)
                .mapToDouble(o -> o.getTotal() != null ? o.getTotal() : 0.0)
                .sum();
        long totalOrdersCount = filteredOrders.size();
        long completedCount = filteredOrders.stream().filter(o -> o.getStatus() == OrderStatus.COMPLETED).count();

        double totalDiscount = filteredOrders.stream()
                .mapToDouble(o -> o.getDiscount() != null ? o.getDiscount() : 0.0)
                .sum();

        dto.setCurrentEarning(totalRev);
        dto.setCurrentSales((long) filteredOrders.size());
        dto.setVoucherDiscount(totalDiscount);
        dto.setNetRevenue(Math.max(0.0, totalRev - totalDiscount));
        dto.setAvgOrderValue(totalOrdersCount > 0 ? Math.round(totalRev / totalOrdersCount) : 0.0);
        dto.setSuccessRate(totalOrdersCount > 0 ? Math.round((completedCount * 1000.0) / totalOrdersCount) / 10.0 : 100.0);
        dto.setPrevSummary("Dữ liệu chuẩn thời gian thực (" + completedCount + " đơn hoàn tất)");

        // 4. Cơ cấu bán hàng theo danh mục từ order_items
        Map<String, Long> categoryQuantityMap = new LinkedHashMap<>();
        Map<String, Double> categoryRevenueMap = new LinkedHashMap<>();

        for (Order o : filteredOrders) {
            if (o.getItems() != null) {
                for (OrderItem it : o.getItems()) {
                    Product p = (it.getProductId() != null) ? productMap.get(it.getProductId()) : null;
                    String catName = normalizeProductCategory(p, it.getProductName());

                    long qty = it.getQuantity() != null ? it.getQuantity() : 1L;
                    double itemTotal = it.getPrice() != null ? it.getPrice() * qty : 0.0;

                    categoryQuantityMap.put(catName, categoryQuantityMap.getOrDefault(catName, 0L) + qty);
                    categoryRevenueMap.put(catName, categoryRevenueMap.getOrDefault(catName, 0.0) + itemTotal);
                }
            }
        }

        long totalSoldQty = categoryQuantityMap.values().stream().mapToLong(Long::longValue).sum();
        List<RevenueAnalyticsDto.CategoryShareDto> breakdown = new ArrayList<>();
        String[] colors = new String[]{"#EC4899", "#8B5CF6", "#06B6D4", "#F59E0B", "#10B981", "#3B82F6"};

        if (totalSoldQty > 0) {
            for (Map.Entry<String, Long> entry : categoryQuantityMap.entrySet()) {
                double pct = Math.round((entry.getValue() * 1000.0) / totalSoldQty) / 10.0;
                breakdown.add(new RevenueAnalyticsDto.CategoryShareDto(
                        entry.getKey(),
                        pct,
                        categoryRevenueMap.getOrDefault(entry.getKey(), 0.0),
                        entry.getValue(),
                        colors[0]
                ));
            }
            breakdown.sort((a, b) -> Double.compare(b.getPercent(), a.getPercent()));
            for (int i = 0; i < breakdown.size(); i++) {
                breakdown.get(i).setColor(colors[i % colors.length]);
            }
        } else {
            // Mặc định phân bổ danh mục chuẩn theo ngành hàng sản phẩm nếu chưa có đơn
            breakdown.add(new RevenueAnalyticsDto.CategoryShareDto("Áo Khoác Gió & Phao", 0.0, 0.0, 0L, "#EC4899"));
            breakdown.add(new RevenueAnalyticsDto.CategoryShareDto("Áo Blazer & Vest", 0.0, 0.0, 0L, "#8B5CF6"));
            breakdown.add(new RevenueAnalyticsDto.CategoryShareDto("Áo Thun & Polo", 0.0, 0.0, 0L, "#06B6D4"));
        }

        dto.setCategoryBreakdown(breakdown);
        return dto;
    }

    private String normalizeProductCategory(Product p, String fallbackName) {
        String pName = fallbackName != null ? fallbackName : (p != null && p.getName() != null ? p.getName() : "");
        String subName = (p != null && p.getSubCategoryName() != null) ? p.getSubCategoryName().trim() : "";
        String subSlug = (p != null && p.getSubCategory() != null) ? p.getSubCategory().trim().toLowerCase() : "";

        if (!subName.isEmpty()) {
            String cleaned = subName.replaceAll("(?i)\\s+(Nam|Nữ|Unisex)$", "").trim();
            if (cleaned.equalsIgnoreCase("áo thun & croptop")) return "Áo Thun & Polo";
            if (cleaned.equalsIgnoreCase("áo sơ mi & áo kiểu")) return "Áo Sơ Mi";
            if (cleaned.equalsIgnoreCase("quần kaki & baggy") || cleaned.equalsIgnoreCase("quần tây & ống rộng")) return "Quần Kaki & Quần Âu";
            if (cleaned.equalsIgnoreCase("áo khoác cardigan")) return "Áo Len & Cardigan";
            if (!cleaned.isEmpty()) return cleaned;
        }

        if (subSlug.contains("blazer") || subSlug.contains("vest")) return "Áo Blazer & Vest";
        if (subSlug.contains("khoac") || subSlug.contains("jacket") || subSlug.contains("phao")) return "Áo Khoác Gió & Phao";
        if (subSlug.contains("thun") || subSlug.contains("polo") || subSlug.contains("tshirt")) return "Áo Thun & Polo";
        if (subSlug.contains("so-mi") || subSlug.contains("shirt")) return "Áo Sơ Mi";
        if (subSlug.contains("jean") || subSlug.contains("denim")) return "Quần Jean & Denim";
        if (subSlug.contains("kaki") || subSlug.contains("chino") || subSlug.contains("tay")) return "Quần Kaki & Quần Âu";
        if (subSlug.contains("short")) return "Quần Short";
        if (subSlug.contains("dam") || subSlug.contains("dress") || subSlug.contains("vay")) return "Đầm Liền & Chân Váy";
        if (subSlug.contains("hoodie") || subSlug.contains("sweat")) return "Áo Nỉ & Hoodie";
        if (subSlug.contains("len") || subSlug.contains("knit")) return "Áo Len & Cardigan";

        String n = pName.toLowerCase();
        if (n.contains("blazer") || n.contains("vest")) return "Áo Blazer & Vest";
        if (n.contains("khoác") || n.contains("jacket") || n.contains("parka") || n.contains("phao") || n.contains("bomber")) return "Áo Khoác Gió & Phao";
        if (n.contains("polo") || n.contains("thun") || n.contains("t-shirt") || n.contains("bồ đào nha") || n.contains("croptop")) return "Áo Thun & Polo";
        if (n.contains("sơ mi") || n.contains("shirt")) return "Áo Sơ Mi";
        if (n.contains("jean") || n.contains("denim") || n.contains("bò")) return "Quần Jean & Denim";
        if (n.contains("kaki") || n.contains("âu") || n.contains("tây") || n.contains("chino")) return "Quần Kaki & Quần Âu";
        if (n.contains("short") || n.contains("soóc") || n.contains("lửng")) return "Quần Short";
        if (n.contains("đầm") || n.contains("váy") || n.contains("dress") || n.contains("skirt")) return "Đầm Liền & Chân Váy";
        if (n.contains("hoodie") || n.contains("nỉ")) return "Áo Nỉ & Hoodie";
        if (n.contains("len") || n.contains("cardigan")) return "Áo Len & Cardigan";
        if (n.contains("túi") || n.contains("balo") || n.contains("mũ") || n.contains("nón") || n.contains("thắt lưng") || n.contains("ví") || n.contains("tất") || n.contains("giày")) return "Phụ Kiện";

        return "Trang Phục Khác";
    }

    @Transactional
    public AuditLog logAudit(String adminEmail, String action, String details, String ipAddress, String userAgent) {
        AuditLog log = new AuditLog(adminEmail, action, details, ipAddress, userAgent);
        return auditLogRepository.save(log);
    }

    @Transactional(readOnly = true)
    public List<AuditLog> getAuditLogs() {
        return auditLogRepository.findTop100ByOrderByCreatedAtDesc();
    }

    @Transactional
    public void changeAdminPassword(String adminEmail, String currentPassword, String newPassword) {
        if (adminEmail == null || adminEmail.isBlank()) {
            throw new IllegalArgumentException("Không xác định được danh tính quản trị viên");
        }
        User admin = userRepository.findByEmail(adminEmail)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy tài khoản quản trị viên"));

        if (!passwordEncoder.matches(currentPassword, admin.getPasswordHash())) {
            throw new IllegalArgumentException("Mật khẩu hiện tại không chính xác");
        }

        if (newPassword == null || newPassword.trim().length() < 6) {
            throw new IllegalArgumentException("Mật khẩu mới phải có tối thiểu 6 ký tự");
        }

        admin.setPasswordHash(passwordEncoder.encode(newPassword.trim()));
        userRepository.save(admin);

        logAudit(adminEmail, "PASSWORD_CHANGE", "Đổi mật khẩu quản trị viên thành công", null, null);
    }
}
package com.h2t.store.service;

import com.h2t.store.dto.*;
import com.h2t.store.entity.*;
import com.h2t.store.repository.*;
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

    public AdminService(OrderRepository orderRepository,
                        ProductRepository productRepository,
                        UserRepository userRepository,
                        OrderService orderService,
                        UserVoucherRepository userVoucherRepository,
                        CartItemRepository cartItemRepository,
                        CategoryRepository categoryRepository) {
        this.orderRepository = orderRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
        this.orderService = orderService;
        this.userVoucherRepository = userVoucherRepository;
        this.cartItemRepository = cartItemRepository;
        this.categoryRepository = categoryRepository;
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
}
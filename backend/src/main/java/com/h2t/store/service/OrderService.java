package com.h2t.store.service;

import com.h2t.store.dto.CreateOrderItemRequest;
import com.h2t.store.dto.CreateOrderRequest;
import com.h2t.store.dto.OrderResponseDto;
import com.h2t.store.entity.*;
import com.h2t.store.repository.*;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.stream.Collectors;
import java.util.stream.Stream;

@Service
public class OrderService {

    private static final ObjectMapper OBJECT_MAPPER = new ObjectMapper();

    public static final double FREE_SHIPPING_THRESHOLD = 499000.0;
    public static final double STANDARD_SHIPPING_FEE = 30000.0;
    public static final double EXPRESS_SHIPPING_FEE = 45000.0;

    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final CartItemRepository cartItemRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final VoucherRepository voucherRepository;
    private final UserVoucherRepository userVoucherRepository;
    private final SecureRandom random = new SecureRandom();

    public OrderService(OrderRepository orderRepository,
                        OrderItemRepository orderItemRepository,
                        CartItemRepository cartItemRepository,
                        ProductRepository productRepository,
                        UserRepository userRepository,
                        VoucherRepository voucherRepository,
                        UserVoucherRepository userVoucherRepository) {
        this.orderRepository = orderRepository;
        this.orderItemRepository = orderItemRepository;
        this.cartItemRepository = cartItemRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
        this.voucherRepository = voucherRepository;
        this.userVoucherRepository = userVoucherRepository;
    }

    /**
     * Sinh mã đơn hàng độc bản dạng "H2T-" + 6 chữ số ngẫu nhiên
     */
    public String generateOrderCode() {
        for (int i = 0; i < 100; i++) {
            int digits = 100000 + random.nextInt(900000);
            String code = "H2T-" + digits;
            if (!orderRepository.existsById(code)) {
                return code;
            }
        }
        return "H2T-" + (System.currentTimeMillis() % 1000000);
    }

    /**
     * Tạo đơn hàng mới từ giỏ hàng hiện tại hoặc danh sách items gửi trực tiếp
     */
    @Transactional
    public OrderResponseDto createOrder(String userEmail, CreateOrderRequest request) {
        User user = null;
        Long userId = null;
        if (userEmail != null && !userEmail.isBlank()) {
            user = userRepository.findByEmail(userEmail).orElse(null);
            if (user != null) {
                userId = user.getId();
            }
        }

        // 1. Xác định danh sách sản phẩm đặt mua
        List<OrderItem> orderItems = new ArrayList<>();
        boolean fromCart = false;

        if (request.getItems() != null && !request.getItems().isEmpty()) {
            // Mua ngay hoặc khách vãng lai chỉ định rõ items
            for (CreateOrderItemRequest itemReq : request.getItems()) {
                Product product = productRepository.findById(itemReq.getProductId())
                        .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy sản phẩm với mã: " + itemReq.getProductId()));

                OrderItem orderItem = new OrderItem(
                        null,
                        product.getId(),
                        product.getName(),
                        product.getPrice(),
                        itemReq.getQuantity(),
                        itemReq.getSize(),
                        itemReq.getColor(),
                        product.getCoverImage()
                );
                orderItems.add(orderItem);
            }
        } else {
            // Lấy từ giỏ hàng hiện tại của user
            if (userId == null) {
                throw new IllegalArgumentException("Vui lòng cung cấp danh sách sản phẩm hoặc đăng nhập để tạo đơn hàng");
            }

            List<CartItem> cartItems = cartItemRepository.findByUserId(userId);
            if (cartItems == null || cartItems.isEmpty()) {
                throw new IllegalArgumentException("Không có sản phẩm nào trong giỏ hàng để tạo đơn hàng");
            }

            for (CartItem ci : cartItems) {
                Product product = productRepository.findById(ci.getProductId())
                        .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy sản phẩm với mã: " + ci.getProductId()));

                OrderItem orderItem = new OrderItem(
                        null,
                        product.getId(),
                        product.getName(),
                        product.getPrice(),
                        ci.getQuantity(),
                        ci.getSize(),
                        ci.getColor(),
                        product.getCoverImage()
                );
                orderItems.add(orderItem);
            }
            fromCart = true;
        }

        if (orderItems.isEmpty()) {
            throw new IllegalArgumentException("Không có sản phẩm nào để tạo đơn hàng");
        }

        // 1.5. Trừ kho tồn và phân bổ size trực tiếp trong CSDL SQLite
        for (OrderItem item : orderItems) {
            Product product = productRepository.findById(item.getProductId())
                    .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy sản phẩm với mã: " + item.getProductId()));
            int qtyToDeduct = item.getQuantity() != null ? item.getQuantity() : 1;
            int currentStock = product.getStockQuantity() != null ? product.getStockQuantity() : 0;
            if (currentStock < qtyToDeduct) {
                throw new IllegalArgumentException("Sản phẩm '" + product.getName() + "' không đủ số lượng tồn kho (còn " + currentStock + ", yêu cầu " + qtyToDeduct + ")");
            }

            String sizeStockJson = product.getSizeStock();
            if (sizeStockJson != null && !sizeStockJson.isBlank()) {
                try {
                    Map<String, Object> sizeMap = OBJECT_MAPPER.readValue(sizeStockJson, new TypeReference<Map<String, Object>>() {});
                    String reqSize = item.getSize() != null ? item.getSize().trim() : null;
                    if (reqSize != null && sizeMap.containsKey(reqSize)) {
                        int currentSizeQty = ((Number) sizeMap.get(reqSize)).intValue();
                        sizeMap.put(reqSize, Math.max(0, currentSizeQty - qtyToDeduct));
                    } else if (!sizeMap.isEmpty()) {
                        String maxKey = null;
                        int maxVal = -1;
                        for (Map.Entry<String, Object> entry : sizeMap.entrySet()) {
                            int val = ((Number) entry.getValue()).intValue();
                            if (val > maxVal) {
                                maxVal = val;
                                maxKey = entry.getKey();
                            }
                        }
                        if (maxKey != null) {
                            sizeMap.put(maxKey, Math.max(0, maxVal - qtyToDeduct));
                        }
                    }
                    int newTotalStock = sizeMap.values().stream().mapToInt(v -> Math.max(0, ((Number) v).intValue())).sum();
                    product.setSizeStock(OBJECT_MAPPER.writeValueAsString(sizeMap));
                    product.setStockQuantity(newTotalStock);
                } catch (Exception e) {
                    product.setStockQuantity(Math.max(0, currentStock - qtyToDeduct));
                }
            } else {
                product.setStockQuantity(Math.max(0, currentStock - qtyToDeduct));
            }
            productRepository.save(product);
        }

        // 2. Tính toán tài chính
        double subtotal = 0.0;
        for (OrderItem item : orderItems) {
            subtotal += item.getPrice() * item.getQuantity();
        }

        // Phí giao hàng
        String shippingMethod = request.getShippingMethod() != null ? request.getShippingMethod().trim().toLowerCase() : "standard";
        double shippingFee = 0.0;
        if ("express".equalsIgnoreCase(shippingMethod)) {
            shippingFee = EXPRESS_SHIPPING_FEE;
        } else {
            shippingMethod = "standard";
            shippingFee = (subtotal >= FREE_SHIPPING_THRESHOLD) ? 0.0 : STANDARD_SHIPPING_FEE;
        }

        // Giảm giá (Voucher)
        double discount = 0.0;
        String voucherCode = null;
        String voucherTitle = null;
        Voucher appliedVoucher = null;

        if (request.getVoucherCode() != null && !request.getVoucherCode().isBlank()) {
            String code = request.getVoucherCode().trim().toUpperCase();
            Voucher voucher = voucherRepository.findByCode(code).orElse(null);

            if (voucher != null && Boolean.TRUE.equals(voucher.getActive())) {
                boolean alreadyUsed = false;
                if (userId != null) {
                    alreadyUsed = userVoucherRepository.isVoucherCodeUsedByUser(userId, voucher.getCode());
                }

                if (!alreadyUsed) {
                    Double minOrder = voucher.getMinOrderValue();
                    if (minOrder == null || subtotal >= minOrder) {
                        if ("FREESHIP".equalsIgnoreCase(voucher.getCode())) {
                            discount = Math.min(30000.0, shippingFee > 0 ? shippingFee : 30000.0);
                        } else if (voucher.getDiscountPercent() != null && voucher.getDiscountPercent() > 0) {
                            discount = subtotal * (voucher.getDiscountPercent() / 100.0);
                        } else if (voucher.getDiscountAmount() != null && voucher.getDiscountAmount() > 0) {
                            discount = voucher.getDiscountAmount();
                        }
                        discount = Math.min(discount, subtotal + shippingFee);
                        voucherCode = voucher.getCode();
                        voucherTitle = voucher.getTitle();
                        appliedVoucher = voucher;
                    }
                }
            }
        }

        double total = Math.max(0.0, subtotal - discount + shippingFee);

        // 3. Tạo đơn hàng mới
        String orderId = generateOrderCode();
        String customerEmail = request.getEmail();
        if ((customerEmail == null || customerEmail.isBlank()) && user != null) {
            customerEmail = user.getEmail();
        }

        Order order = new Order(
                orderId,
                userId,
                OrderStatus.PENDING,
                request.getFullName(),
                request.getPhone(),
                customerEmail,
                request.getProvince(),
                request.getDistrict(),
                request.getWard(),
                request.getAddress(),
                request.getNotes(),
                shippingMethod,
                shippingFee,
                subtotal,
                discount,
                total
        );

        order.setPaymentMethod(request.getPaymentMethod() != null ? request.getPaymentMethod() : "cod");
        order.setVoucherCode(voucherCode);
        order.setVoucherTitle(voucherTitle);

        for (OrderItem item : orderItems) {
            order.addItem(item);
        }

        Order savedOrder = orderRepository.save(order);

        // 4. Nếu đơn hàng áp voucher thành công và người dùng đã đăng nhập,
        // Cập nhật trạng thái đã dùng (used_at) trong CSDL SQLite
        if (appliedVoucher != null && user != null) {
            Optional<UserVoucher> uvOpt = userVoucherRepository.findByUserIdAndVoucherCode(user.getId(), appliedVoucher.getCode());
            if (uvOpt.isPresent()) {
                UserVoucher uv = uvOpt.get();
                uv.setUsedAt(LocalDateTime.now());
                userVoucherRepository.save(uv);
            } else {
                UserVoucher uv = new UserVoucher(user, appliedVoucher, LocalDateTime.now());
                userVoucherRepository.save(uv);
            }
        }

        // 5. Nếu tạo từ giỏ hàng hoặc user có giỏ hàng, xóa sạch giỏ hàng
        if (fromCart && userId != null) {
            cartItemRepository.deleteByUserId(userId);
        }

        return toOrderResponseDto(savedOrder, voucherCode, voucherTitle);
    }

    /**
     * Lấy danh sách đơn hàng của người dùng hiện tại, sắp xếp mới nhất trước
     */
    @Transactional(readOnly = true)
    public List<OrderResponseDto> getMyOrders(String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy người dùng với email: " + userEmail));

        List<Order> orders = orderRepository.findByUserIdOrderByCreatedAtDesc(user.getId());
        return orders.stream().map(this::toOrderResponseDto).collect(Collectors.toList());
    }

    /**
     * Chi tiết 1 đơn hàng theo ID
     */
    @Transactional(readOnly = true)
    public OrderResponseDto getOrderById(String orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy đơn hàng với mã: " + orderId));

        return toOrderResponseDto(order);
    }

    /**
     * Tra cứu đơn hàng công khai bằng mã đơn (cho trang track-order.html)
     */
    @Transactional(readOnly = true)
    public OrderResponseDto trackOrder(String orderCode) {
        if (orderCode == null || orderCode.isBlank()) {
            throw new IllegalArgumentException("Vui lòng cung cấp mã đơn hàng để tra cứu");
        }

        String cleanCode = orderCode.trim().toUpperCase();
        if (!cleanCode.startsWith("H2T-") && cleanCode.matches("\\d+")) {
            cleanCode = "H2T-" + cleanCode;
        }

        final String lookupCode = cleanCode;
        Order order = orderRepository.findById(lookupCode)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy đơn hàng với mã: " + orderCode));

        return toOrderResponseDto(order);
    }

    /**
     * Cập nhật trạng thái đơn hàng (Dành cho Admin)
     */
    @Transactional
    public OrderResponseDto updateOrderStatus(String orderId, OrderStatus newStatus) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy đơn hàng với mã: " + orderId));

        order.setStatus(newStatus);
        order.setUpdatedAt(LocalDateTime.now());

        if (newStatus == OrderStatus.COMPLETED) {
            order.setCompletedAt(LocalDateTime.now());
            incrementProductSalesCount(order);
        }

        Order updated = orderRepository.save(order);

        try {
            syncUserMembership(updated.getUserId(), updated.getCustomerEmail());
        } catch (Exception e) {
            // Không chặn luồng nếu tính điểm lỗi
        }

        return toOrderResponseDto(updated);
    }

    /**
     * Khách hàng xác nhận đã nhận hàng (hoặc đổi sang COMPLETED)
     */
    @Transactional
    public OrderResponseDto confirmOrderReceived(String userEmail, String orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy đơn hàng với mã: " + orderId));

        if (userEmail != null && !userEmail.isBlank()) {
            User user = userRepository.findByEmail(userEmail).orElse(null);
            boolean isOwner = false;
            if (user != null && order.getUserId() != null && order.getUserId().equals(user.getId())) {
                isOwner = true;
            }
            if (order.getCustomerEmail() != null && order.getCustomerEmail().equalsIgnoreCase(userEmail)) {
                isOwner = true;
            }
            if (!isOwner && (user == null || !"ADMIN".equalsIgnoreCase(user.getRole()))) {
                throw new IllegalArgumentException("Bạn không có quyền cập nhật đơn hàng này");
            }
        }

        order.setStatus(OrderStatus.COMPLETED);
        order.setUpdatedAt(LocalDateTime.now());
        order.setCompletedAt(LocalDateTime.now());
        incrementProductSalesCount(order);

        Order updated = orderRepository.save(order);

        try {
            syncUserMembership(updated.getUserId(), updated.getCustomerEmail());
        } catch (Exception e) {
            // Không chặn luồng nếu tính điểm lỗi
        }

        return toOrderResponseDto(updated);
    }

    /**
     * Khách hàng hoàn tất toàn bộ đơn hàng của mình
     */
    @Transactional
    public List<OrderResponseDto> confirmAllMyOrdersReceived(String userEmail) {
        if (userEmail == null || userEmail.isBlank()) {
            throw new IllegalArgumentException("Vui lòng đăng nhập để thực hiện thao tác này");
        }
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy người dùng với email: " + userEmail));

        List<Order> orders = orderRepository.findByUserIdOrderByCreatedAtDesc(user.getId());
        LocalDateTime now = LocalDateTime.now();
        List<Order> toSave = new ArrayList<>();
        for (Order o : orders) {
            if (o.getStatus() != OrderStatus.COMPLETED && o.getStatus() != OrderStatus.CANCELLED) {
                o.setStatus(OrderStatus.COMPLETED);
                o.setUpdatedAt(now);
                o.setCompletedAt(now);
                incrementProductSalesCount(o);
                toSave.add(o);
            }
        }
        if (!toSave.isEmpty()) {
            orderRepository.saveAll(toSave);
            try {
                syncUserMembership(user.getId(), user.getEmail());
            } catch (Exception e) {
                // Không chặn luồng
            }
        }

        return orderRepository.findByUserIdOrderByCreatedAtDesc(user.getId())
                .stream().map(this::toOrderResponseDto).collect(Collectors.toList());
    }

    /**
     * Lấy toàn bộ danh sách đơn hàng, có hỗ trợ lọc theo status (Dành cho Admin)
     */
    @Transactional(readOnly = true)
    public List<OrderResponseDto> getAllOrders(OrderStatus status) {
        List<Order> orders;
        if (status != null) {
            orders = orderRepository.findByStatus(status);
        } else {
            orders = orderRepository.findAllByOrderByCreatedAtDesc();
        }
        return orders.stream()
                .map(this::toOrderResponseDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<OrderResponseDto> getAllOrders() {
        return getAllOrders(null);
    }

    /**
     * Map Entity sang Response DTO
     */
    public OrderResponseDto toOrderResponseDto(Order order) {
        return toOrderResponseDto(order, null, null);
    }

    public OrderResponseDto toOrderResponseDto(Order order, String voucherCode, String voucherTitle) {
        if (order == null) return null;

        // 1. Status Label tiếng Việt
        String statusLabel = switch (order.getStatus()) {
            case PENDING -> "Chờ xác nhận";
            case CONFIRMED -> "Đã xác nhận";
            case SHIPPING -> "Đang vận chuyển";
            case COMPLETED -> "Đã giao thành công";
            case CANCELLED -> "Đã hủy";
        };

        // 2. Customer full address
        String fullAddress = Stream.of(
                order.getCustomerAddress(),
                order.getCustomerWard(),
                order.getCustomerDistrict(),
                order.getCustomerProvince()
        ).filter(s -> s != null && !s.isBlank()).collect(Collectors.joining(", "));

        OrderResponseDto.CustomerInfo customer = new OrderResponseDto.CustomerInfo(
                order.getCustomerFullName(),
                order.getCustomerPhone(),
                order.getCustomerEmail(),
                order.getCustomerProvince(),
                order.getCustomerDistrict(),
                order.getCustomerWard(),
                order.getCustomerAddress(),
                fullAddress,
                order.getCustomerNotes()
        );

        // 3. Items
        List<OrderResponseDto.OrderItemInfo> itemInfos = new ArrayList<>();
        if (order.getItems() != null) {
            for (OrderItem oi : order.getItems()) {
                double itemTotal = (oi.getPrice() != null ? oi.getPrice() : 0.0) * (oi.getQuantity() != null ? oi.getQuantity() : 1);
                itemInfos.add(new OrderResponseDto.OrderItemInfo(
                        oi.getId(),
                        oi.getProductId(),
                        oi.getProductName(),
                        oi.getPrice(),
                        oi.getQuantity(),
                        oi.getSize(),
                        oi.getColor(),
                        oi.getImage(),
                        itemTotal
                ));
            }
        }

        // 4. Shipping Info
        String shippingMethod = order.getShippingMethod() != null ? order.getShippingMethod() : "standard";
        String shippingLabel = "express".equalsIgnoreCase(shippingMethod) ? "Giao Hỏa Tốc 2H" : "Giao Tiêu Chuẩn Toàn Quốc";
        String estimatedDays = "express".equalsIgnoreCase(shippingMethod) ? "Trong ngày" : "2 - 4 ngày";
        OrderResponseDto.ShippingInfo shipping = new OrderResponseDto.ShippingInfo(
                shippingMethod,
                shippingLabel,
                order.getShippingFee(),
                estimatedDays
        );

        // 5. Payment Info
        boolean isPaid = (order.getStatus() == OrderStatus.COMPLETED);
        String payMethod = order.getPaymentMethod() != null ? order.getPaymentMethod() : "cod";
        String paymentLabel = switch (payMethod.toLowerCase()) {
            case "bank_transfer" -> "Chuyển khoản QR Ngân hàng (VietQR)";
            case "momo" -> "Ví Điện Tử MoMo";
            default -> "Thanh toán tiền mặt khi nhận hàng (COD)";
        };
        OrderResponseDto.PaymentInfo payment = new OrderResponseDto.PaymentInfo(
                payMethod,
                paymentLabel,
                isPaid
        );

        // 6. Summary Info
        String finalVoucherCode = voucherCode != null ? voucherCode : order.getVoucherCode();
        String finalVoucherTitle = voucherTitle != null ? voucherTitle : order.getVoucherTitle();

        OrderResponseDto.OrderSummary summary = new OrderResponseDto.OrderSummary(
                order.getSubtotal(),
                order.getDiscount(),
                order.getShippingFee(),
                order.getTotal(),
                finalVoucherCode,
                finalVoucherTitle
        );

        return new OrderResponseDto(
                order.getId(),
                order.getUserId(),
                order.getCreatedAt(),
                order.getUpdatedAt(),
                order.getCompletedAt(),
                order.getStatus(),
                statusLabel,
                customer,
                itemInfos,
                shipping,
                payment,
                summary
        );
    }

    /**
     * Tự động tính toán lại tổng chi tiêu, điểm tích lũy và cập nhật hạng hội viên cho người dùng
     */
    @Transactional
    public void syncUserMembership(Long userId, String email) {
        User user = null;
        if (userId != null) {
            user = userRepository.findById(userId).orElse(null);
        }
        if (user == null && email != null && !email.isBlank()) {
            user = userRepository.findByEmail(email.trim().toLowerCase()).orElse(null);
        }
        if (user == null) return;

        final Long uid = user.getId();
        final String uEmail = user.getEmail();

        List<Order> userOrders = orderRepository.findAll().stream()
                .filter(o -> (o.getUserId() != null && o.getUserId().equals(uid))
                        || (o.getCustomerEmail() != null && uEmail != null && o.getCustomerEmail().equalsIgnoreCase(uEmail)))
                .collect(Collectors.toList());

        // Tổng chi tiêu: tính từ các đơn hàng có trạng thái COMPLETED
        double totalSpent = userOrders.stream()
                .filter(o -> o.getStatus() == OrderStatus.COMPLETED)
                .mapToDouble(o -> o.getTotal() != null ? o.getTotal() : 0.0)
                .sum();

        // 10.000đ = 1 điểm tích lũy
        int points = (int) Math.floor(totalSpent / 10000);
        if (user.getPoints() != null && user.getPoints() > points) {
            points = user.getPoints();
        }

        // Phân hạng hội viên tự động (Tự động lên hạng khi đủ điểm hoặc chi tiêu)
        String tier = "Thành Viên Mới";
        if (points >= 1000 || totalSpent >= 10000000) {
            tier = "Bạch Kim (VIP)";
        } else if (points >= 500 || totalSpent >= 5000000) {
            tier = "Hạng Vàng";
        } else if (points >= 100 || totalSpent >= 1000000) {
            tier = "Thân Thiết";
        }

        user.setPoints(points);
        user.setMembershipTier(tier);
        userRepository.save(user);
    }

    /**
     * Xóa 1 đơn hàng theo mã đơn
     */
    @Transactional
    public void deleteOrder(String orderId) {
        if (orderRepository.existsById(orderId)) {
            orderItemRepository.deleteAll(orderItemRepository.findByOrder_Id(orderId));
            orderRepository.deleteById(orderId);
        }
    }

    /**
     * Xóa sạch toàn bộ đơn hàng ảo/test trong CSDL SQLite
     */
    @Transactional
    public void clearAllOrders() {
        orderItemRepository.deleteAll();
        orderRepository.deleteAll();
    }

    /**
     * Đồng bộ điểm tích lũy và hạng hội viên cho toàn bộ người dùng trong CSDL
     */
    @Transactional
    public void syncAllUserMemberships() {
        List<User> users = userRepository.findAll();
        for (User u : users) {
            syncUserMembership(u.getId(), u.getEmail());
        }
    }

    private void incrementProductSalesCount(Order order) {
        if (order == null || order.getItems() == null) return;
        for (OrderItem item : order.getItems()) {
            if (item.getProductId() != null) {
                productRepository.findById(item.getProductId()).ifPresent(prod -> {
                    int currentSales = prod.getSalesCount() != null ? prod.getSalesCount() : 0;
                    int qty = item.getQuantity() != null ? item.getQuantity() : 1;
                    prod.setSalesCount(currentSales + qty);
                    productRepository.save(prod);
                });
            }
        }
    }
}
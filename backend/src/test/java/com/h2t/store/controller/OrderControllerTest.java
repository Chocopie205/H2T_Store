package com.h2t.store.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.h2t.store.dto.*;
import com.h2t.store.entity.OrderStatus;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.util.List;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.springframework.transaction.annotation.Transactional;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
public class OrderControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private com.h2t.store.repository.OrderRepository orderRepository;

    @Autowired
    private com.h2t.store.repository.UserRepository userRepository;

    private String customerToken;
    private String adminToken;

    @BeforeEach
    void setUp() throws Exception {
        // 1. Lấy token Customer (khachhang@h2t.com)
        LoginRequest customerReq = new LoginRequest("khachhang@h2t.com", "password123");
        MvcResult res1 = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(customerReq)))
                .andExpect(status().isOk())
                .andReturn();
        JsonNode root1 = objectMapper.readTree(res1.getResponse().getContentAsString());
        customerToken = root1.path("data").path("accessToken").asText();

        // 2. Lấy token Admin (admin@h2tstore.vn)
        LoginRequest adminReq = new LoginRequest("admin@h2tstore.vn", "123456");
        MvcResult res2 = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(adminReq)))
                .andExpect(status().isOk())
                .andReturn();
        JsonNode root2 = objectMapper.readTree(res2.getResponse().getContentAsString());
        adminToken = root2.path("data").path("accessToken").asText();

        // 3. Khởi tạo đơn mẫu phục vụ test trong transaction riêng
        if (!orderRepository.existsById("H2T-882194")) {
            com.h2t.store.entity.User customer = userRepository.findByEmail("khachhang@h2t.com").orElse(null);
            com.h2t.store.entity.Order o = new com.h2t.store.entity.Order(
                    "H2T-882194",
                    customer != null ? customer.getId() : null,
                    com.h2t.store.entity.OrderStatus.COMPLETED,
                    "Hoàng Minh Quân",
                    "0988 123 456",
                    "khachhang@h2t.com",
                    "Hà Nội",
                    "Quận Hoàn Kiếm",
                    "Phường Tràng Tiền",
                    "Số 48 Tràng Tiền",
                    "Giao giờ hành chính",
                    "standard",
                    0.0,
                    30000.0,
                    1183200.0,
                    1213200.0
            );
            o.setCompletedAt(java.time.LocalDateTime.now().minusDays(2));
            com.h2t.store.entity.OrderItem oi1 = new com.h2t.store.entity.OrderItem(o, "prod-01", "Áo Khoác Blouson Cản Gió Cổ Đứng", 980000.0, 1, "M", "#FFFFFF", "");
            com.h2t.store.entity.OrderItem oi2 = new com.h2t.store.entity.OrderItem(o, "prod-02", "Áo Parka Hai Mặt Chống Thấm", 203200.0, 1, "L", "#1A1A1A", "");
            o.addItem(oi1);
            o.addItem(oi2);
            orderRepository.save(o);
        }

        // 3. Đảm bảo giỏ hàng customer rỗng ban đầu
        mockMvc.perform(post("/api/cart/clear")
                .header("Authorization", "Bearer " + customerToken));
    }

    @Test
    @DisplayName("POST /api/orders - Khách vãng lai đặt hàng trực tiếp gửi items, sinh mã H2T-XXXXXX")
    void testCreateOrderGuestDirectItems() throws Exception {
        CreateOrderRequest req = new CreateOrderRequest(
                "Trần Văn Khách",
                "0911223344",
                "guest@example.com",
                "TP Hồ Chí Minh",
                "Quận 1",
                "Phường Bến Nghé",
                "12 Lê Lợi",
                "Giao giờ hành chính",
                "standard",
                "cod",
                null,
                List.of(new CreateOrderItemRequest("prod-01", 1, "L", "#2B3A42"))
        );

        mockMvc.perform(post("/api/orders")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.data.id", matchesPattern("^H2T-\\d{6}$")))
                .andExpect(jsonPath("$.data.status", is("PENDING")))
                .andExpect(jsonPath("$.data.statusLabel", is("Chờ xác nhận")))
                .andExpect(jsonPath("$.data.customer.fullName", is("Trần Văn Khách")))
                .andExpect(jsonPath("$.data.items", hasSize(1)))
                .andExpect(jsonPath("$.data.summary.subtotal", greaterThan(0.0)));
    }

    @Test
    @DisplayName("POST /api/orders - Đặt hàng từ giỏ hàng hiện tại của user và tự động làm sạch giỏ")
    void testCreateOrderFromCart() throws Exception {
        // Thêm 1 sản phẩm vào giỏ
        AddToCartRequest addReq = new AddToCartRequest("prod-02", "M", "#343A40", 2);
        mockMvc.perform(post("/api/cart/items")
                        .header("Authorization", "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(addReq)))
                .andExpect(status().isOk());

        // Đặt hàng từ giỏ (items = null)
        CreateOrderRequest orderReq = new CreateOrderRequest(
                "Hoàng Minh Quân",
                "0988123456",
                "khachhang@h2t.com",
                "Hà Nội",
                "Hoàn Kiếm",
                "Tràng Tiền",
                "48 Tràng Tiền",
                "Đơn từ giỏ hàng",
                "standard",
                "cod",
                null,
                null
        );

        MvcResult orderRes = mockMvc.perform(post("/api/orders")
                        .header("Authorization", "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(orderReq)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.data.id", matchesPattern("^H2T-\\d{6}$")))
                .andExpect(jsonPath("$.data.items", hasSize(1)))
                .andExpect(jsonPath("$.data.items[0].quantity", is(2)))
                .andReturn();

        // Kiểm tra giỏ hàng đã được xóa sạch
        mockMvc.perform(get("/api/cart")
                        .header("Authorization", "Bearer " + customerToken)
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.items", hasSize(0)))
                .andExpect(jsonPath("$.data.totalQuantity", is(0)));
    }

    @Test
    @DisplayName("POST /api/orders - Lỗi validation khi thiếu họ tên hoặc SĐT người nhận")
    void testCreateOrderValidationFailure() throws Exception {
        CreateOrderRequest req = new CreateOrderRequest(
                "", // Trống họ tên
                "", // Trống SĐT
                "invalid@example.com",
                "Hà Nội", "Đống Đa", "Láng Hạ", "1 Thái Hà", "",
                "standard", "cod", null,
                List.of(new CreateOrderItemRequest("prod-01", 1, "M", "Đen"))
        );

        mockMvc.perform(post("/api/orders")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isBadRequest());
    }

    @Test
    @DisplayName("GET /api/orders/my-orders - Lấy danh sách đơn của user hiện tại (JWT)")
    void testGetMyOrdersSuccess() throws Exception {
        mockMvc.perform(get("/api/orders/my-orders")
                        .header("Authorization", "Bearer " + customerToken)
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.data", hasSize(greaterThanOrEqualTo(1))));
    }

    @Test
    @DisplayName("GET /api/orders/my-orders - Chưa đăng nhập trả về HTTP 401")
    void testGetMyOrdersUnauthorized() throws Exception {
        mockMvc.perform(get("/api/orders/my-orders")
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @DisplayName("GET /api/orders/track/{orderCode} - Tra cứu đơn hàng công khai không cần JWT")
    void testTrackOrderPublic() throws Exception {
        // Đơn mẫu H2T-882194 từ DataSeeder
        mockMvc.perform(get("/api/orders/track/H2T-882194")
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.data.id", is("H2T-882194")))
                .andExpect(jsonPath("$.data.status", is("COMPLETED")))
                .andExpect(jsonPath("$.data.statusLabel", is("Đã giao thành công")))
                .andExpect(jsonPath("$.data.completedAt", notNullValue()));

        // Tra cứu không kèm tiền tố "H2T-" cũng tự động hỗ trợ
        mockMvc.perform(get("/api/orders/track/882194")
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.id", is("H2T-882194")));
    }

    @Test
    @DisplayName("GET /api/orders/{id} - Lấy chi tiết đơn hàng")
    void testGetOrderById() throws Exception {
        mockMvc.perform(get("/api/orders/H2T-882194")
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.data.id", is("H2T-882194")))
                .andExpect(jsonPath("$.data.items", hasSize(2)));
    }

    @Test
    @DisplayName("PUT /api/admin/orders/{orderId}/status - Admin cập nhật trạng thái sang COMPLETED có completedAt")
    void testAdminUpdateOrderStatus() throws Exception {
        // Tạo một đơn hàng mới để test
        CreateOrderRequest req = new CreateOrderRequest(
                "Khách Thử Nghiệm", "0909999888", "test@test.com", "Hà Nội",
                "Ba Đình", "Kim Mã", "10 Kim Mã", "", "standard", "cod", null,
                List.of(new CreateOrderItemRequest("prod-03", 1, "L", "#2C2C2C"))
        );
        MvcResult created = mockMvc.perform(post("/api/orders")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isCreated())
                .andReturn();
        String orderId = objectMapper.readTree(created.getResponse().getContentAsString())
                .path("data").path("id").asText();

        // Admin cập nhật status -> COMPLETED
        UpdateOrderStatusRequest updateReq = new UpdateOrderStatusRequest(OrderStatus.COMPLETED);
        mockMvc.perform(put("/api/admin/orders/" + orderId + "/status")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(updateReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.data.status", is("COMPLETED")))
                .andExpect(jsonPath("$.data.statusLabel", is("Đã giao thành công")))
                .andExpect(jsonPath("$.data.completedAt", notNullValue()));
    }

    @Test
    @DisplayName("PUT /api/admin/orders/{orderId}/status - Customer gọi endpoint admin bị chặn 403 Forbidden")
    void testCustomerForbiddenOnAdminEndpoint() throws Exception {
        UpdateOrderStatusRequest updateReq = new UpdateOrderStatusRequest(OrderStatus.COMPLETED);
        mockMvc.perform(put("/api/admin/orders/H2T-774012/status")
                        .header("Authorization", "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(updateReq)))
                .andExpect(status().isForbidden());
    }
}
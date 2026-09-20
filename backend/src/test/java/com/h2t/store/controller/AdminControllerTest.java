package com.h2t.store.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.h2t.store.dto.CreateProductAdminRequest;
import com.h2t.store.dto.LoginRequest;
import com.h2t.store.dto.UpdateProductAdminRequest;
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
public class AdminControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private com.h2t.store.repository.OrderRepository orderRepository;

    @Autowired
    private com.h2t.store.repository.UserRepository userRepository;

    private String adminToken;
    private String customerToken;

    @BeforeEach
    void setUp() throws Exception {
        // Token Admin (admin@h2tstore.vn / 123456)
        LoginRequest adminReq = new LoginRequest("admin@h2tstore.vn", "123456");
        MvcResult res1 = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(adminReq)))
                .andExpect(status().isOk())
                .andReturn();
        adminToken = objectMapper.readTree(res1.getResponse().getContentAsString())
                .path("data").path("accessToken").asText();

        // Token Customer (khachhang@h2t.com / password123)
        LoginRequest customerReq = new LoginRequest("khachhang@h2t.com", "password123");
        MvcResult res2 = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(customerReq)))
                .andExpect(status().isOk())
                .andReturn();
        customerToken = objectMapper.readTree(res2.getResponse().getContentAsString())
                .path("data").path("accessToken").asText();

        // Khởi tạo đơn test có trạng thái COMPLETED để test KPI và thống kê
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
            o.addItem(oi1);
            orderRepository.save(o);
        }
    }

    @Test
    @DisplayName("GET /api/admin/stats - Admin lấy dữ liệu thống kê KPI thành công")
    void testGetStatsAdminSuccess() throws Exception {
        mockMvc.perform(get("/api/admin/stats")
                        .header("Authorization", "Bearer " + adminToken)
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.data.totalRevenue", notNullValue()))
                .andExpect(jsonPath("$.data.totalOrders", greaterThanOrEqualTo(1)))
                .andExpect(jsonPath("$.data.ordersByStatus", notNullValue()))
                .andExpect(jsonPath("$.data.totalCustomers", greaterThanOrEqualTo(1)))
                .andExpect(jsonPath("$.data.totalProducts", greaterThanOrEqualTo(1)))
                .andExpect(jsonPath("$.data.topSellingProducts", hasSize(lessThanOrEqualTo(5))));
    }

    @Test
    @DisplayName("GET /api/admin/stats - Customer gọi bị chặn HTTP 403 kèm thông báo rõ ràng")
    void testGetStatsCustomerForbidden() throws Exception {
        mockMvc.perform(get("/api/admin/stats")
                        .header("Authorization", "Bearer " + customerToken)
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.success", is(false)))
                .andExpect(jsonPath("$.message", containsString("Yêu cầu quyền ADMIN")));
    }

    @Test
    @DisplayName("GET /api/admin/stats - Chưa đăng nhập trả về HTTP 401")
    void testGetStatsUnauthorized() throws Exception {
        mockMvc.perform(get("/api/admin/stats")
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.success", is(false)));
    }

    @Test
    @DisplayName("GET /api/admin/products - Lấy danh sách sản phẩm quản trị có phân trang")
    void testGetAdminProducts() throws Exception {
        mockMvc.perform(get("/api/admin/products")
                        .header("Authorization", "Bearer " + adminToken)
                        .param("page", "0")
                        .param("size", "5")
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.data.content", hasSize(5)))
                .andExpect(jsonPath("$.data.totalElements", greaterThanOrEqualTo(20)));
    }

    @Test
    @DisplayName("GET /api/admin/products - Tìm kiếm tiếng Việt không dấu trong quản trị")
    void testSearchAdminProducts() throws Exception {
        mockMvc.perform(get("/api/admin/products")
                        .header("Authorization", "Bearer " + adminToken)
                        .param("search", "blouson")
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.data.content", hasSize(greaterThanOrEqualTo(1))));
    }

    @Test
    @DisplayName("POST / PUT / DELETE /api/admin/products - Vòng đời CRUD sản phẩm")
    void testProductCrudLifecycle() throws Exception {
        String testId = "prod-test-" + System.currentTimeMillis();

        // 1. Tạo sản phẩm mới
        CreateProductAdminRequest createReq = new CreateProductAdminRequest(
                testId,
                "Áo Polo Supima Cotton Premium",
                450000.0,
                550000.0,
                "MEN",
                "Áo Nam",
                "ao-nam",
                "ao-thun-nam",
                "Áo Thun & Polo",
                "https://example.com/polo.jpg",
                "100% Supima Cotton",
                "Mô tả sản phẩm kiểm thử",
                true,
                50,
                List.of("M", "L", "XL"),
                List.of("#FFFFFF", "#1A1A1A")
        );

        mockMvc.perform(post("/api/admin/products")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(createReq)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.data.id", is(testId)))
                .andExpect(jsonPath("$.data.name", is("Áo Polo Supima Cotton Premium")))
                .andExpect(jsonPath("$.data.sizes", hasItem("M")))
                .andExpect(jsonPath("$.data.colors", hasItem("#FFFFFF")));

        // 2. Cập nhật sản phẩm
        UpdateProductAdminRequest updateReq = new UpdateProductAdminRequest();
        updateReq.setName("Áo Polo Supima Cotton Premium (Đã sửa)");
        updateReq.setPrice(420000.0);
        updateReq.setStockQuantity(80);

        mockMvc.perform(put("/api/admin/products/" + testId)
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(updateReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.data.name", is("Áo Polo Supima Cotton Premium (Đã sửa)")))
                .andExpect(jsonPath("$.data.price", is(420000.0)));

        // 3. Xóa mềm (active = false)
        mockMvc.perform(delete("/api/admin/products/" + testId)
                        .header("Authorization", "Bearer " + adminToken)
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success", is(true)));
    }

    @Test
    @DisplayName("GET /api/admin/orders - Admin lấy danh sách đơn hàng và lọc theo status")
    void testGetAdminOrdersWithFilter() throws Exception {
        // Lấy toàn bộ đơn
        mockMvc.perform(get("/api/admin/orders")
                        .header("Authorization", "Bearer " + adminToken)
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.data", hasSize(greaterThanOrEqualTo(1))));

        // Lọc theo status COMPLETED
        mockMvc.perform(get("/api/admin/orders")
                        .header("Authorization", "Bearer " + adminToken)
                        .param("status", "COMPLETED")
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.data", hasSize(greaterThanOrEqualTo(1))))
                .andExpect(jsonPath("$.data[0].status", is("COMPLETED")));
    }

    @Test
    @DisplayName("GET /api/admin/customers - Lấy danh sách khách hàng kèm tổng đơn và chi tiêu")
    void testGetAdminCustomers() throws Exception {
        mockMvc.perform(get("/api/admin/customers")
                        .header("Authorization", "Bearer " + adminToken)
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.data", hasSize(greaterThanOrEqualTo(1))))
                .andExpect(jsonPath("$.data[0].email", is("khachhang@h2t.com")))
                .andExpect(jsonPath("$.data[0].totalOrders", greaterThanOrEqualTo(1)))
                .andExpect(jsonPath("$.data[0].totalSpent", greaterThan(0.0)));
    }
}
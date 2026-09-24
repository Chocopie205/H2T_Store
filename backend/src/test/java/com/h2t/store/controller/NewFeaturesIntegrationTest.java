package com.h2t.store.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.h2t.store.dto.CreateOrderItemRequest;
import com.h2t.store.dto.CreateOrderRequest;
import com.h2t.store.dto.LoginRequest;
import com.h2t.store.entity.Order;
import com.h2t.store.entity.OrderStatus;
import com.h2t.store.entity.Product;
import com.h2t.store.entity.Review;
import com.h2t.store.repository.OrderRepository;
import com.h2t.store.repository.ProductRepository;
import com.h2t.store.repository.ReviewRepository;
import com.h2t.store.service.OrderService;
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
import java.util.Map;

import static org.hamcrest.Matchers.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
public class NewFeaturesIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private OrderService orderService;

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private ReviewRepository reviewRepository;

    private String adminToken;
    private String userToken;

    @BeforeEach
    void setUp() throws Exception {
        // Login admin
        LoginRequest adminReq = new LoginRequest("admin@h2tstore.vn", "123456");
        MvcResult res1 = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(adminReq)))
                .andExpect(status().isOk())
                .andReturn();
        adminToken = objectMapper.readTree(res1.getResponse().getContentAsString())
                .path("data").path("accessToken").asText();

        // Login binh123@gmail.com
        LoginRequest userReq = new LoginRequest("binh123@gmail.com", "password123");
        MvcResult res2 = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(userReq)))
                .andExpect(status().isOk())
                .andReturn();
        userToken = objectMapper.readTree(res2.getResponse().getContentAsString())
                .path("data").path("accessToken").asText();
    }

    @Test
    @DisplayName("Item 1: Trừ kho thực tế khi tạo đơn và tăng salesCount khi hoàn thành đơn")
    void testStockDeductionAndSalesCount() {
        Product p = productRepository.findById("prod-01").orElseThrow();
        int initialStock = p.getStockQuantity();
        int initialSales = p.getSalesCount() != null ? p.getSalesCount() : 0;

        CreateOrderRequest req = new CreateOrderRequest();
        req.setFullName("Nguyễn Văn Bình");
        req.setPhone("0922334455");
        req.setEmail("binh123@gmail.com");
        req.setProvince("Hà Nội");
        req.setDistrict("Cầu Giấy");
        req.setWard("Dịch Vọng");
        req.setAddress("123 Cầu Giấy");
        req.setShippingMethod("standard");
        req.setPaymentMethod("cod");

        CreateOrderItemRequest item = new CreateOrderItemRequest();
        item.setProductId("prod-01");
        item.setQuantity(2);
        item.setSize("L");
        item.setColor("Đen");
        req.setItems(List.of(item));

        var orderDto = orderService.createOrder("binh123@gmail.com", req);
        assertNotNull(orderDto.getId());

        // Kiểm tra kho đã bị trừ trong DB
        Product pAfter = productRepository.findById("prod-01").orElseThrow();
        assertEquals(initialStock - 2, pAfter.getStockQuantity());

        // Hoàn thành đơn hàng
        orderService.updateOrderStatus(orderDto.getId(), OrderStatus.COMPLETED);

        // Kiểm tra salesCount đã tăng 2
        Product pCompleted = productRepository.findById("prod-01").orElseThrow();
        assertEquals(initialSales + 2, pCompleted.getSalesCount());
    }

    @Test
    @DisplayName("Item 4: Lọc support tickets theo email")
    void testSupportTicketsFilterByEmail() throws Exception {
        mockMvc.perform(get("/api/support/tickets?email=binh123@gmail.com"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success", is(true)));
    }

    @Test
    @DisplayName("Item 5: Membership API - Lấy điểm, cộng điểm, đổi điểm")
    void testMembershipApis() throws Exception {
        // GET /api/membership
        mockMvc.perform(get("/api/membership")
                        .header("Authorization", "Bearer " + userToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.data.points", notNullValue()));

        // POST /api/membership/add-points
        mockMvc.perform(post("/api/membership/add-points")
                        .header("Authorization", "Bearer " + userToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"amount\": 150}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.data.points", is(150)));

        // POST /api/membership/redeem-points
        mockMvc.perform(post("/api/membership/redeem-points")
                        .header("Authorization", "Bearer " + userToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"points\": 50}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.data.points", is(100)));
    }

    @Test
    @DisplayName("Item 6: Admin audit log APIs")
    void testAdminAuditLogs() throws Exception {
        // Ghi nhận audit log
        mockMvc.perform(post("/api/admin/audit-logs")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"action\":\"TEST_ACTION\",\"details\":\"Chi tiết test\",\"userAgent\":\"JUnit\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success", is(true)));

        // Lấy audit logs
        mockMvc.perform(get("/api/admin/audit-logs")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.data", not(empty())));
    }

    @Test
    @DisplayName("Item 7: Vote helpful review API")
    void testVoteHelpfulReview() throws Exception {
        Review r = reviewRepository.findAll().stream().findFirst().orElse(null);
        if (r != null) {
            int oldVotes = r.getHelpfulCount() != null ? r.getHelpfulCount() : 0;
            mockMvc.perform(post("/api/reviews/" + r.getId() + "/helpful"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.success", is(true)))
                    .andExpect(jsonPath("$.data", is(oldVotes + 1)));
        }
    }
}

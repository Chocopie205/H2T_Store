package com.h2t.store.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.h2t.store.dto.ApproveReviewRequest;
import com.h2t.store.dto.CreateReviewRequest;
import com.h2t.store.dto.LoginRequest;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
public class ReviewControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    private String customerToken;
    private String adminToken;

    @BeforeEach
    void setUp() throws Exception {
        // Token customer
        LoginRequest customerReq = new LoginRequest("khachhang@h2t.com", "password123");
        MvcResult res1 = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(customerReq)))
                .andExpect(status().isOk())
                .andReturn();
        customerToken = objectMapper.readTree(res1.getResponse().getContentAsString())
                .path("data").path("accessToken").asText();

        // Token admin
        LoginRequest adminReq = new LoginRequest("admin@h2tstore.vn", "123456");
        MvcResult res2 = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(adminReq)))
                .andExpect(status().isOk())
                .andReturn();
        adminToken = objectMapper.readTree(res2.getResponse().getContentAsString())
                .path("data").path("accessToken").asText();
    }

    @Test
    @DisplayName("GET /api/reviews/product/{productId} - Lấy danh sách review đã duyệt và thống kê phân bố sao")
    void testGetProductReviewsSummary() throws Exception {
        mockMvc.perform(get("/api/reviews/product/prod-01")
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.data.productId", is("prod-01")))
                .andExpect(jsonPath("$.data.totalReviews", greaterThanOrEqualTo(1)))
                .andExpect(jsonPath("$.data.averageRating", greaterThanOrEqualTo(1.0)))
                .andExpect(jsonPath("$.data.starCounts.5", notNullValue()))
                .andExpect(jsonPath("$.data.starPercentages.5", notNullValue()))
                .andExpect(jsonPath("$.data.reviews", hasSize(greaterThanOrEqualTo(1))));
    }

    @Test
    @DisplayName("GET /api/reviews/product/{productId} - Sản phẩm chưa có review trả về summary mặc định")
    void testGetProductReviewsEmpty() throws Exception {
        mockMvc.perform(get("/api/reviews/product/prod-15")
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.data.productId", is("prod-15")))
                .andExpect(jsonPath("$.data.totalReviews", is(0)));
    }

    @Test
    @DisplayName("GET /api/reviews/product/{productId} - Mã sản phẩm không tồn tại trả về 404")
    void testGetProductReviewsNotFound() throws Exception {
        mockMvc.perform(get("/api/reviews/product/prod-not-exist")
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.success", is(false)));
    }

    @Test
    @DisplayName("POST /api/reviews - Khách vãng lai gửi đánh giá mới kèm tên khách")
    void testCreateReviewGuest() throws Exception {
        CreateReviewRequest req = new CreateReviewRequest(
                "prod-03",
                5,
                "Áo blazer dáng đứng rất sang, vải mịn không nhăn!",
                "Áo Blazer Nữ",
                "Phạm Minh Thư"
        );

        mockMvc.perform(post("/api/reviews")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.data.productId", is("prod-03")))
                .andExpect(jsonPath("$.data.stars", is(5)))
                .andExpect(jsonPath("$.data.customerName", is("Phạm Minh Thư")))
                .andExpect(jsonPath("$.data.approved", is(true)));
    }

    @Test
    @DisplayName("POST /api/reviews - User đăng nhập có JWT gửi review tự động nhận tên và avatar của user")
    void testCreateReviewWithJwt() throws Exception {
        CreateReviewRequest req = new CreateReviewRequest(
                "prod-04",
                5,
                "Áo khoác lót lông cừu siêu ấm, thiết kế tối giản đẹp mắt!",
                "Áo Khoác Nữ",
                null // Không truyền tên, tự động đọc từ JWT
        );

        mockMvc.perform(post("/api/reviews")
                        .header("Authorization", "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.data.productId", is("prod-04")))
                .andExpect(jsonPath("$.data.customerName", is("Hoàng Minh Quân")))
                .andExpect(jsonPath("$.data.avatar", notNullValue()));
    }

    @Test
    @DisplayName("POST /api/reviews - Validation lỗi khi số sao ngoài khoảng 1-5 hoặc trống productId")
    void testCreateReviewValidationFailure() throws Exception {
        CreateReviewRequest req = new CreateReviewRequest(
                "", // Trống productId
                6,  // Quá 5 sao
                "Nội dung",
                null,
                null
        );

        mockMvc.perform(post("/api/reviews")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isBadRequest());
    }

    @Test
    @DisplayName("GET /api/admin/reviews - Admin xem toàn bộ danh sách review")
    void testAdminGetAllReviews() throws Exception {
        mockMvc.perform(get("/api/admin/reviews")
                        .header("Authorization", "Bearer " + adminToken)
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.data", hasSize(greaterThanOrEqualTo(1))));
    }

    @Test
    @DisplayName("GET /api/admin/reviews - Customer gọi bị chặn 403 Forbidden")
    void testCustomerForbiddenOnAdminReviews() throws Exception {
        mockMvc.perform(get("/api/admin/reviews")
                        .header("Authorization", "Bearer " + customerToken)
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("PATCH /api/admin/reviews/{id}/approve - Admin duyệt hoặc ẩn 1 review")
    void testAdminApproveReview() throws Exception {
        // 1. Tạo 1 review mới
        CreateReviewRequest req = new CreateReviewRequest(
                "prod-05", 4, "Váy đẹp, vải mát", "Đầm Liền", "Khách Test"
        );
        MvcResult createRes = mockMvc.perform(post("/api/reviews")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isCreated())
                .andReturn();
        long reviewId = objectMapper.readTree(createRes.getResponse().getContentAsString())
                .path("data").path("id").asLong();

        // 2. Admin ẩn review này (approved = false)
        ApproveReviewRequest hideReq = new ApproveReviewRequest(false);
        mockMvc.perform(patch("/api/admin/reviews/" + reviewId + "/approve")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(hideReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.data.approved", is(false)));

        // 3. Admin duyệt lại review này (approved = true)
        ApproveReviewRequest showReq = new ApproveReviewRequest(true);
        mockMvc.perform(patch("/api/admin/reviews/" + reviewId + "/approve")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(showReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.approved", is(true)));
    }

    @Test
    @DisplayName("PATCH /api/admin/reviews/{id}/approve - Customer gọi bị chặn 403 Forbidden")
    void testCustomerForbiddenOnApproveReview() throws Exception {
        ApproveReviewRequest req = new ApproveReviewRequest(false);
        mockMvc.perform(patch("/api/admin/reviews/1/approve")
                        .header("Authorization", "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isForbidden());
    }
}
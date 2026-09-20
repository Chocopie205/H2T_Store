package com.h2t.store.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.h2t.store.dto.AddToCartRequest;
import com.h2t.store.dto.LoginRequest;
import com.h2t.store.dto.UpdateCartItemRequest;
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
public class CartControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    private String userToken;

    @BeforeEach
    void setUp() throws Exception {
        // Lấy token cho user khachhang@h2t.com
        LoginRequest loginReq = new LoginRequest("khachhang@h2t.com", "password123");
        MvcResult loginResult = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(loginReq)))
                .andExpect(status().isOk())
                .andReturn();

        JsonNode root = objectMapper.readTree(loginResult.getResponse().getContentAsString());
        userToken = root.path("data").path("accessToken").asText();

        // Xóa sạch giỏ hàng trước mỗi test để đảm bảo trạng thái độc lập
        mockMvc.perform(post("/api/cart/clear")
                        .header("Authorization", "Bearer " + userToken)
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk());
    }

    @Test
    @DisplayName("GET /api/cart - Chưa xác thực trả về 401 Unauthorized")
    void testGetCartUnauthorized() throws Exception {
        mockMvc.perform(get("/api/cart")
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @DisplayName("POST /api/cart/items - Chưa xác thực trả về 401 Unauthorized")
    void testAddItemUnauthorized() throws Exception {
        AddToCartRequest req = new AddToCartRequest("prod-01", "L", "#1A1A1A", 1);
        mockMvc.perform(post("/api/cart/items")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @DisplayName("GET /api/cart - Giỏ hàng rỗng ban đầu")
    void testGetEmptyCart() throws Exception {
        mockMvc.perform(get("/api/cart")
                        .header("Authorization", "Bearer " + userToken)
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.data.items", hasSize(0)))
                .andExpect(jsonPath("$.data.totalQuantity", is(0)))
                .andExpect(jsonPath("$.data.subtotal", is(0.0)))
                .andExpect(jsonPath("$.data.shippingFee", is(0.0)));
    }

    @Test
    @DisplayName("POST /api/cart/items - Thêm sản phẩm và tính phí ship 30.000₫ khi subtotal < 499.000₫")
    void testAddItemStandardShipping() throws Exception {
        // prod-08 giá 450.000đ (< 499.000đ) -> Phí ship là 30.000đ
        AddToCartRequest req = new AddToCartRequest("prod-08", "M", "#F7F7F5", 1);

        mockMvc.perform(post("/api/cart/items")
                        .header("Authorization", "Bearer " + userToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.data.items", hasSize(1)))
                .andExpect(jsonPath("$.data.items[0].productId", is("prod-08")))
                .andExpect(jsonPath("$.data.items[0].size", is("M")))
                .andExpect(jsonPath("$.data.items[0].color", is("#F7F7F5")))
                .andExpect(jsonPath("$.data.items[0].quantity", is(1)))
                .andExpect(jsonPath("$.data.subtotal", is(450000.0)))
                .andExpect(jsonPath("$.data.totalQuantity", is(1)))
                .andExpect(jsonPath("$.data.shippingFee", is(30000.0)))
                .andExpect(jsonPath("$.data.remainingForFreeShip", is(49000.0)))
                .andExpect(jsonPath("$.data.total", is(480000.0)));
    }

    @Test
    @DisplayName("POST /api/cart/items - Thêm sản phẩm cùng variant sẽ cộng dồn quantity")
    void testAddItemAccumulateQuantity() throws Exception {
        AddToCartRequest req1 = new AddToCartRequest("prod-01", "L", "#1A1A1A", 2);
        mockMvc.perform(post("/api/cart/items")
                        .header("Authorization", "Bearer " + userToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req1)))
                .andExpect(status().isOk());

        // Thêm lại cùng productId + size + color với quantity = 3
        AddToCartRequest req2 = new AddToCartRequest("prod-01", "L", "#1A1A1A", 3);
        mockMvc.perform(post("/api/cart/items")
                        .header("Authorization", "Bearer " + userToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req2)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.items", hasSize(1)))
                .andExpect(jsonPath("$.data.items[0].quantity", is(5)))
                .andExpect(jsonPath("$.data.totalQuantity", is(5)));
    }

    @Test
    @DisplayName("POST /api/cart/items - Đơn hàng >= 499.000₫ được miễn phí ship")
    void testFreeShippingThreshold() throws Exception {
        // prod-01 số lượng 2 chiếc chắc chắn > 499.000đ
        AddToCartRequest req = new AddToCartRequest("prod-01", "XL", "Navy", 2);

        mockMvc.perform(post("/api/cart/items")
                        .header("Authorization", "Bearer " + userToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.subtotal", greaterThanOrEqualTo(499000.0)))
                .andExpect(jsonPath("$.data.shippingFee", is(0.0)))
                .andExpect(jsonPath("$.data.remainingForFreeShip", is(0.0)));
    }

    @Test
    @DisplayName("PUT /api/cart/items/{itemId} - Cập nhật số lượng của item")
    void testUpdateItemQuantity() throws Exception {
        AddToCartRequest addReq = new AddToCartRequest("prod-02", "M", "Trắng", 1);
        MvcResult addResult = mockMvc.perform(post("/api/cart/items")
                        .header("Authorization", "Bearer " + userToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(addReq)))
                .andExpect(status().isOk())
                .andReturn();

        JsonNode root = objectMapper.readTree(addResult.getResponse().getContentAsString());
        long itemId = root.path("data").path("items").get(0).path("id").asLong();

        // Cập nhật quantity lên 4
        UpdateCartItemRequest updateReq = new UpdateCartItemRequest(4);
        mockMvc.perform(put("/api/cart/items/" + itemId)
                        .header("Authorization", "Bearer " + userToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(updateReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.items[0].quantity", is(4)))
                .andExpect(jsonPath("$.data.totalQuantity", is(4)));
    }

    @Test
    @DisplayName("DELETE /api/cart/items/{itemId} - Xóa 1 item khỏi giỏ hàng")
    void testRemoveItem() throws Exception {
        AddToCartRequest addReq = new AddToCartRequest("prod-03", "S", "Đen", 2);
        MvcResult addResult = mockMvc.perform(post("/api/cart/items")
                        .header("Authorization", "Bearer " + userToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(addReq)))
                .andExpect(status().isOk())
                .andReturn();

        JsonNode root = objectMapper.readTree(addResult.getResponse().getContentAsString());
        long itemId = root.path("data").path("items").get(0).path("id").asLong();

        // Xóa item
        mockMvc.perform(delete("/api/cart/items/" + itemId)
                        .header("Authorization", "Bearer " + userToken)
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.items", hasSize(0)))
                .andExpect(jsonPath("$.data.totalQuantity", is(0)));
    }

    @Test
    @DisplayName("POST /api/cart/clear - Xóa sạch giỏ hàng")
    void testClearCart() throws Exception {
        AddToCartRequest req1 = new AddToCartRequest("prod-01", "M", "Xanh", 1);
        AddToCartRequest req2 = new AddToCartRequest("prod-02", "L", "Đỏ", 1);

        mockMvc.perform(post("/api/cart/items")
                        .header("Authorization", "Bearer " + userToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req1)))
                .andExpect(status().isOk());

        mockMvc.perform(post("/api/cart/items")
                        .header("Authorization", "Bearer " + userToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req2)))
                .andExpect(status().isOk());

        // Clear
        mockMvc.perform(post("/api/cart/clear")
                        .header("Authorization", "Bearer " + userToken)
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.items", hasSize(0)))
                .andExpect(jsonPath("$.data.totalQuantity", is(0)))
                .andExpect(jsonPath("$.data.subtotal", is(0.0)));
    }
}
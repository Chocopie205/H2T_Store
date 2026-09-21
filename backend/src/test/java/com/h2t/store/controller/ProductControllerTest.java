package com.h2t.store.controller;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
public class ProductControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Test
    @DisplayName("GET /api/products - Lấy danh sách sản phẩm phân trang")
    void testGetProducts() throws Exception {
        mockMvc.perform(get("/api/products")
                        .param("page", "0")
                        .param("size", "10")
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.data.content", hasSize(greaterThanOrEqualTo(1))))
                .andExpect(jsonPath("$.data.content[0].coverImage", notNullValue()))
                .andExpect(jsonPath("$.data.content[0].images", notNullValue()))
                .andExpect(jsonPath("$.data.totalElements", greaterThanOrEqualTo(20)));
    }

    @Test
    @DisplayName("GET /api/products/{id} - Lấy chi tiết sản phẩm prod-01 kèm sizes và colors")
    void testGetProductById() throws Exception {
        mockMvc.perform(get("/api/products/prod-01")
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.data.id", is("prod-01")))
                .andExpect(jsonPath("$.data.name", containsString("Blouson")))
                .andExpect(jsonPath("$.data.coverImage", notNullValue()))
                .andExpect(jsonPath("$.data.images", hasSize(greaterThanOrEqualTo(1))))
                .andExpect(jsonPath("$.data.sizes", hasItem("S")))
                .andExpect(jsonPath("$.data.colors", hasItem("#FFFFFF")));
    }

    @Test
    @DisplayName("GET /api/products/slug/{slug} - Trả về 404 do frontend dùng id")
    void testGetProductBySlugNotFound() throws Exception {
        mockMvc.perform(get("/api/products/slug/ao-khoac-blouson")
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.success", is(false)))
                .andExpect(jsonPath("$.message", containsString("không hỗ trợ slug")));
    }

    @Test
    @DisplayName("GET /api/products/featured - Lấy danh sách sản phẩm nổi bật")
    void testGetFeaturedProducts() throws Exception {
        mockMvc.perform(get("/api/products/featured")
                        .param("limit", "8")
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.data", hasSize(greaterThanOrEqualTo(1))))
                .andExpect(jsonPath("$.data[0].isNew", is(true)));
    }

    @Test
    @DisplayName("GET /api/products/best-sellers - Lấy danh sách bán chạy")
    void testGetBestSellers() throws Exception {
        mockMvc.perform(get("/api/products/best-sellers")
                        .param("limit", "5")
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.data", hasSize(greaterThanOrEqualTo(1))));
    }

    @Test
    @DisplayName("GET /api/products/search - Tìm kiếm tiếng Việt không dấu (ao khoac)")
    void testSearchProducts() throws Exception {
        mockMvc.perform(get("/api/products/search")
                        .param("q", "ao khoac")
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.data", hasSize(greaterThanOrEqualTo(1))));
    }

    @Test
    @DisplayName("GET /api/categories - Lấy toàn bộ cây danh mục chuẩn frontend (51 categories)")
    void testGetCategoryTree() throws Exception {
        mockMvc.perform(get("/api/categories")
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.data", hasSize(3)))
                // Root 1: Men (4 groups)
                .andExpect(jsonPath("$.data[0].id", is("men")))
                .andExpect(jsonPath("$.data[0].groups", hasSize(4)))
                // Root 2: Women (4 groups)
                .andExpect(jsonPath("$.data[1].id", is("women")))
                .andExpect(jsonPath("$.data[1].groups", hasSize(4)))
                // Root 3: Accessories (4 groups)
                .andExpect(jsonPath("$.data[2].id", is("accessories")))
                .andExpect(jsonPath("$.data[2].groups", hasSize(4)))
                // Verify new accessory items exist
                .andExpect(jsonPath("$.data[2].groups[*].items[*].slug", hasItems(
                        "tui-deo-cheo", "mu-bucket", "vi-da-nho-gon", "tat-khang-khuan"
                )));
    }

    @Test
    @DisplayName("GET /api/products - Kiểm tra categoryId đã liên kết trong danh sách sản phẩm")
    void testProductsHaveCategoryId() throws Exception {
        mockMvc.perform(get("/api/products")
                        .param("page", "0")
                        .param("size", "20")
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.data.content[0].categoryId", notNullValue()));
    }

    @Test
    @DisplayName("GET /api/products - Lọc sản phẩm theo categoryId và category slug")
    void testFilterProductsByCategory() throws Exception {
        // Lọc theo category slug: ao-khoac-gio
        mockMvc.perform(get("/api/products")
                        .param("category", "ao-khoac-gio")
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.data.content", hasSize(greaterThanOrEqualTo(1))))
                .andExpect(jsonPath("$.data.content[0].categoryId", is("m-windbreakers")));
    }

    @Test
    @DisplayName("CORS - Request từ http://localhost:5500 trả về CORS header hợp lệ")
    void testCorsAllowedOrigin5500() throws Exception {
        mockMvc.perform(get("/api/products")
                        .header("Origin", "http://localhost:5500")
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Origin", "http://localhost:5500"))
                .andExpect(header().string("Access-Control-Allow-Credentials", "true"));
    }

    @Test
    @DisplayName("CORS - Preflight OPTIONS từ http://127.0.0.1:5500 trả về 200 OK và headers")
    void testCorsPreflightRequest() throws Exception {
        mockMvc.perform(options("/api/products")
                        .header("Origin", "http://127.0.0.1:5500")
                        .header("Access-Control-Request-Method", "POST")
                        .header("Access-Control-Request-Headers", "Authorization, Content-Type"))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Origin", "http://127.0.0.1:5500"))
                .andExpect(header().string("Access-Control-Allow-Credentials", "true"));
    }
}

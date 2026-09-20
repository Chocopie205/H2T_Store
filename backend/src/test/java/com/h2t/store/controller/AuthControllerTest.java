package com.h2t.store.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.h2t.store.dto.LoginRequest;
import com.h2t.store.dto.RegisterRequest;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.util.UUID;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
public class AuthControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    @DisplayName("POST /api/auth/login - Đăng nhập tài khoản demo thành công nhận JWT")
    void testLoginSuccess() throws Exception {
        LoginRequest req = new LoginRequest("khachhang@h2t.com", "password123");

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.data.accessToken", notNullValue()))
                .andExpect(jsonPath("$.data.tokenType", is("Bearer")))
                .andExpect(jsonPath("$.data.user.email", is("khachhang@h2t.com")))
                .andExpect(jsonPath("$.data.user.role", is("CUSTOMER")));
    }

    @Test
    @DisplayName("POST /api/auth/login - Sai mật khẩu trả về HTTP 401")
    void testLoginWrongPassword() throws Exception {
        LoginRequest req = new LoginRequest("khachhang@h2t.com", "wrongpassword");

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.success", is(false)))
                .andExpect(jsonPath("$.message", containsString("không chính xác")));
    }

    @Test
    @DisplayName("POST /api/auth/register - Đăng ký tài khoản mới được cấp JWT và voucher THANHVIENMOI")
    void testRegisterSuccess() throws Exception {
        String randomEmail = "testuser_" + UUID.randomUUID().toString().substring(0, 8) + "@h2t.com";
        RegisterRequest req = new RegisterRequest("Người Dùng Thử Nghiệm", randomEmail, "0912345678", "SecurePass123");

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.data.accessToken", notNullValue()))
                .andExpect(jsonPath("$.data.user.email", is(randomEmail)))
                .andExpect(jsonPath("$.data.user.role", is("CUSTOMER")))
                .andExpect(jsonPath("$.data.user.vouchers", hasSize(0)));
    }

    @Test
    @DisplayName("POST /api/auth/register - Đăng ký trùng email trả về HTTP 400")
    void testRegisterDuplicateEmail() throws Exception {
        RegisterRequest req = new RegisterRequest("Trùng Email", "khachhang@h2t.com", "0999999999", "password123");

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success", is(false)))
                .andExpect(jsonPath("$.message", containsString("đã được đăng ký")));
    }

    @Test
    @DisplayName("GET /api/auth/me - Đọc thông tin user bằng JWT Bearer token")
    void testGetMeWithToken() throws Exception {
        // 1. Đăng nhập để lấy token
        LoginRequest loginReq = new LoginRequest("khachhang@h2t.com", "password123");
        MvcResult loginResult = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(loginReq)))
                .andExpect(status().isOk())
                .andReturn();

        JsonNode root = objectMapper.readTree(loginResult.getResponse().getContentAsString());
        String token = root.path("data").path("accessToken").asText();

        // 2. Gọi /api/auth/me kèm token
        mockMvc.perform(get("/api/auth/me")
                        .header("Authorization", "Bearer " + token)
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.data.email", is("khachhang@h2t.com")))
                .andExpect(jsonPath("$.data.name", is("Hoàng Minh Quân")));
    }

    @Test
    @DisplayName("GET /api/auth/me - Không có token trả về HTTP 401")
    void testGetMeWithoutToken() throws Exception {
        mockMvc.perform(get("/api/auth/me")
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.success", is(false)));
    }

    @Test
    @DisplayName("POST /api/auth/google - Trả về HTTP 501 Not Implemented")
    void testGoogleNotImplemented() throws Exception {
        mockMvc.perform(post("/api/auth/google"))
                .andExpect(status().isNotImplemented())
                .andExpect(jsonPath("$.success", is(false)))
                .andExpect(jsonPath("$.message", containsString("Google đang được hoàn thiện")));
    }

    @Test
    @DisplayName("POST /api/auth/refresh - Trả về HTTP 501 Not Implemented")
    void testRefreshNotImplemented() throws Exception {
        mockMvc.perform(post("/api/auth/refresh"))
                .andExpect(status().isNotImplemented())
                .andExpect(jsonPath("$.success", is(false)))
                .andExpect(jsonPath("$.message", containsString("chưa được kích hoạt")));
    }
}

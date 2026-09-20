package com.h2t.store.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.h2t.store.dto.*;
import com.h2t.store.repository.ProductRepository;
import com.h2t.store.repository.UserRepository;
import com.h2t.store.repository.UserVoucherRepository;
import com.h2t.store.repository.VoucherRepository;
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

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
public class VoucherModelIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UserVoucherRepository userVoucherRepository;

    @Autowired
    private VoucherRepository voucherRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ProductRepository productRepository;

    @BeforeEach
    void setUp() {
        // Đảm bảo user_vouchers bắt đầu với trạng thái rỗng để kiểm thử chuẩn xác
        userVoucherRepository.deleteAll();
    }

    @Test
    @DisplayName("Kịch bản 1: Bảng user_vouchers bắt đầu hoàn toàn rỗng (count = 0)")
    void testScenario1_UserVouchersCountIsZeroInitially() {
        long count = userVoucherRepository.count();
        assertThat(count).isEqualTo(0L);
    }

    @Test
    @DisplayName("Kịch bản 2: Đăng ký user mới -> GET /api/vouchers/my trả đủ 3 voucher, user_vouchers vẫn = 0")
    void testScenario2_RegisterUserSeesAllActiveVouchersWithoutAllocation() throws Exception {
        String uniqueEmail = "testuser" + System.currentTimeMillis() + "@gmail.com";
        RegisterRequest registerRequest = new RegisterRequest("Nguyễn Test", uniqueEmail, "0912345678", "123456");

        MvcResult registerResult = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(registerRequest)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.accessToken").isNotEmpty())
                .andReturn();

        String token = objectMapper.readTree(registerResult.getResponse().getContentAsString())
                .path("data").path("accessToken").asText();

        // Kiểm tra user_vouchers vẫn là 0 bản ghi cho user này
        var user = userRepository.findByEmail(uniqueEmail).orElseThrow();
        assertThat(userVoucherRepository.findByUserId(user.getId())).isEmpty();

        // Gọi GET /api/vouchers/my -> Phải nhận đủ 3 voucher công khai (THANHVIENMOI, FREESHIP, H2TVIP)
        mockMvc.perform(get("/api/vouchers/my")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data", hasSize(3)))
                .andExpect(jsonPath("$.data[*].code", containsInAnyOrder("THANHVIENMOI", "FREESHIP", "H2TVIP")))
                .andExpect(jsonPath("$.data[*].isUsed", everyItem(is(false))));
    }

    @Test
    @DisplayName("Kịch bản 3, 4, 5: Đặt hàng dùng THANHVIENMOI -> ghi nhận 1 dòng, biến mất khỏi list, chặn dùng lại, user khác không bị ảnh hưởng")
    void testScenario3_4_5_OrderWithVoucherUsageAndIsolation() throws Exception {
        // User A
        String emailA = "usera_" + System.currentTimeMillis() + "@gmail.com";
        RegisterRequest regA = new RegisterRequest("User A", emailA, "0900000001", "123456");
        MvcResult resA = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(regA)))
                .andExpect(status().isCreated()).andReturn();
        String tokenA = objectMapper.readTree(resA.getResponse().getContentAsString())
                .path("data").path("accessToken").asText();
        var userA = userRepository.findByEmail(emailA).orElseThrow();

        // User B
        String emailB = "userb_" + System.currentTimeMillis() + "@gmail.com";
        RegisterRequest regB = new RegisterRequest("User B", emailB, "0900000002", "123456");
        MvcResult resB = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(regB)))
                .andExpect(status().isCreated()).andReturn();
        String tokenB = objectMapper.readTree(resB.getResponse().getContentAsString())
                .path("data").path("accessToken").asText();
        var userB = userRepository.findByEmail(emailB).orElseThrow();

        // Chuẩn bị item để đặt hàng
        var product = productRepository.findAll().get(0);
        CreateOrderItemRequest item = new CreateOrderItemRequest(product.getId(), 2, "L", "Đen");
        CreateOrderRequest orderReq = new CreateOrderRequest(
                "User A", "0900000001", emailA, "Hà Nội", "Cầu Giấy", "Dịch Vọng",
                "123 Xuân Thủy", "Giao hàng giờ hành chính", "standard", "cod",
                "THANHVIENMOI", List.of(item)
        );

        // User A đặt hàng áp mã THANHVIENMOI
        mockMvc.perform(post("/api/orders")
                        .header("Authorization", "Bearer " + tokenA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(orderReq)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.summary.voucherCode").value("THANHVIENMOI"))
                .andExpect(jsonPath("$.data.summary.discount", greaterThan(0.0)));

        // Kịch bản 3: Kiểm tra user_vouchers có đúng 1 dòng mới (userA, THANHVIENMOI)
        var usedByA = userVoucherRepository.findByUserId(userA.getId());
        assertThat(usedByA).hasSize(1);
        assertThat(usedByA.get(0).getVoucher().getCode()).isEqualTo("THANHVIENMOI");
        assertThat(usedByA.get(0).getUsedAt()).isNotNull();

        // Gọi lại GET /api/vouchers/my cho User A: THANHVIENMOI biến mất, còn đúng 2 voucher
        mockMvc.perform(get("/api/vouchers/my")
                        .header("Authorization", "Bearer " + tokenA))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data", hasSize(2)))
                .andExpect(jsonPath("$.data[*].code", not(hasItem("THANHVIENMOI"))))
                .andExpect(jsonPath("$.data[*].code", containsInAnyOrder("FREESHIP", "H2TVIP")));

        // Kịch bản 4: Thử validate THANHVIENMOI lần 2 cho User A -> bị chặn với lỗi "Bạn đã sử dụng mã ưu đãi này rồi."
        ValidateVoucherRequest valReq = new ValidateVoucherRequest("THANHVIENMOI", 500000.0);
        mockMvc.perform(post("/api/vouchers/validate")
                        .header("Authorization", "Bearer " + tokenA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(valReq)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message", containsString("Bạn đã sử dụng mã ưu đãi này rồi")));

        // Kịch bản 5: Đăng nhập User B (chưa từng dùng THANHVIENMOI) -> vẫn thấy đủ 3 voucher nguyên vẹn
        mockMvc.perform(get("/api/vouchers/my")
                        .header("Authorization", "Bearer " + tokenB))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data", hasSize(3)))
                .andExpect(jsonPath("$.data[*].code", containsInAnyOrder("THANHVIENMOI", "FREESHIP", "H2TVIP")));
    }
}

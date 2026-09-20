package com.h2t.store.controller;

import com.h2t.store.dto.ApiResponse;
import com.h2t.store.dto.ValidateVoucherRequest;
import com.h2t.store.dto.ValidateVoucherResponse;
import com.h2t.store.dto.VoucherResponseDto;
import com.h2t.store.service.VoucherService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/vouchers")
@CrossOrigin(origins = "*")
public class VoucherController {

    private final VoucherService voucherService;

    public VoucherController(VoucherService voucherService) {
        this.voucherService = voucherService;
    }

    /**
     * GET /api/vouchers/my
     * Lấy danh sách voucher trong ví của user hiện tại (JWT).
     * Mặc định chỉ trả về voucher chưa sử dụng (isUsed = false).
     * Thêm query param ?includeUsed=true để lấy cả voucher đã sử dụng.
     */
    @GetMapping("/my")
    public ResponseEntity<ApiResponse<List<VoucherResponseDto>>> getMyVouchers(
            Authentication authentication,
            @RequestParam(defaultValue = "false") boolean includeUsed
    ) {
        if (authentication == null || authentication.getName() == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error("Vui lòng đăng nhập để xem danh sách voucher"));
        }

        try {
            List<VoucherResponseDto> vouchers = voucherService.getMyVouchers(authentication.getName(), includeUsed);
            return ResponseEntity.ok(ApiResponse.success("Lấy danh sách voucher thành công", vouchers));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    /**
     * POST /api/vouchers/validate
     * Kiểm tra tính hợp lệ của voucher khi áp dụng vào đơn hàng.
     * Body: { code, orderTotal }
     */
    @PostMapping("/validate")
    public ResponseEntity<ApiResponse<ValidateVoucherResponse>> validateVoucher(
            Authentication authentication,
            @Valid @RequestBody ValidateVoucherRequest request
    ) {
        if (authentication == null || authentication.getName() == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error("Vui lòng đăng nhập để sử dụng mã ưu đãi"));
        }

        try {
            ValidateVoucherResponse response = voucherService.validateVoucher(
                    authentication.getName(),
                    request.getCode(),
                    request.getOrderTotal()
            );
            return ResponseEntity.ok(ApiResponse.success(response.getMessage(), response));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    /**
     * POST /api/vouchers/redeem
     * Tự thêm/lưu 1 voucher vào ví của user hiện tại (JWT).
     * Body: { code }
     */
    @PostMapping("/redeem")
    public ResponseEntity<ApiResponse<VoucherResponseDto>> redeemVoucher(
            Authentication authentication,
            @Valid @RequestBody com.h2t.store.dto.RedeemVoucherRequest request
    ) {
        if (authentication == null || authentication.getName() == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error("Vui lòng đăng nhập để lưu mã ưu đãi"));
        }

        try {
            VoucherResponseDto response = voucherService.redeemVoucher(
                    authentication.getName(),
                    request.getCode()
            );
            return ResponseEntity.ok(ApiResponse.success("Lưu mã ưu đãi vào ví thành công!", response));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }
}

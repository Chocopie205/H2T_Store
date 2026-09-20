package com.h2t.store.controller;

import com.h2t.store.dto.*;
import com.h2t.store.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    /**
     * POST /api/auth/register
     * Nhận name, email, phone, password.
     * Băm mật khẩu bằng BCrypt, tạo user role CUSTOMER, tự động tặng voucher
     * "THANHVIENMOI" giảm 20%, trả về JWT + thông tin user (ẩn password).
     */
    @PostMapping("/register")
    public ResponseEntity<ApiResponse<AuthResponse>> register(@Valid @RequestBody RegisterRequest request) {
        try {
            AuthResponse response = authService.register(request);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("Đăng ký tài khoản thành công", response));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(e.getMessage() != null ? e.getMessage() : "Đăng ký không thành công"));
        }
    }

    @ExceptionHandler(org.springframework.web.bind.MethodArgumentNotValidException.class)
    public ResponseEntity<ApiResponse<Object>> handleValidationExceptions(org.springframework.web.bind.MethodArgumentNotValidException ex) {
        String errorMessage = ex.getBindingResult().getAllErrors().stream()
                .map(org.springframework.context.support.DefaultMessageSourceResolvable::getDefaultMessage)
                .findFirst()
                .orElse("Dữ liệu gửi lên không hợp lệ");
        return ResponseEntity.badRequest().body(ApiResponse.error(errorMessage));
    }

    /**
     * POST /api/auth/login
     * Nhận email + password, trả JWT + user nếu thông tin chính xác.
     */
    @PostMapping("/login")
    public ResponseEntity<ApiResponse<AuthResponse>> login(@Valid @RequestBody LoginRequest request) {
        try {
            AuthResponse response = authService.login(request);
            return ResponseEntity.ok(ApiResponse.success("Đăng nhập thành công", response));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    /**
     * GET /api/auth/me
     * Đọc JWT từ header Authorization, trả về thông tin user hiện tại.
     */
    @GetMapping("/me")
    public ResponseEntity<ApiResponse<UserResponseDto>> getCurrentUser(Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getName())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error("Phiên đăng nhập không hợp lệ hoặc đã hết hạn. Vui lòng đăng nhập lại."));
        }

        try {
            UserResponseDto userDto = authService.getCurrentUser(authentication.getName());
            return ResponseEntity.ok(ApiResponse.success("Lấy thông tin tài khoản thành công", userDto));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    /**
     * POST /api/auth/google
     * Tạm thời chưa kích hoạt - Trả về HTTP 501 Not Implemented
     */
    @PostMapping("/google")
    public ResponseEntity<ApiResponse<Object>> loginGoogle() {
        return ResponseEntity.status(HttpStatus.NOT_IMPLEMENTED)
                .body(ApiResponse.error("Tính năng đăng nhập bằng Google đang được hoàn thiện. Vui lòng đăng nhập bằng Email và Mật khẩu."));
    }

    /**
     * POST /api/auth/refresh
     * Tạm thời chưa kích hoạt - Trả về HTTP 501 Not Implemented
     */
    @PostMapping("/refresh")
    public ResponseEntity<ApiResponse<Object>> refreshToken() {
        return ResponseEntity.status(HttpStatus.NOT_IMPLEMENTED)
                .body(ApiResponse.error("Tính năng làm mới token (Refresh Token) chưa được kích hoạt. Vui lòng đăng nhập lại khi token hết hạn."));
    }
}

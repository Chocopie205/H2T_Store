package com.h2t.store.controller;

import com.h2t.store.dto.*;
import com.h2t.store.entity.AuditLog;
import com.h2t.store.entity.OrderStatus;
import com.h2t.store.service.AdminService;
import com.h2t.store.service.OrderService;
import com.h2t.store.service.ReviewService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "*")
public class AdminController {

    private final AdminService adminService;
    private final OrderService orderService;
    private final ReviewService reviewService;

    public AdminController(AdminService adminService,
                           OrderService orderService,
                           ReviewService reviewService) {
        this.adminService = adminService;
        this.orderService = orderService;
        this.reviewService = reviewService;
    }

    /**
     * GET /api/admin/stats
     * Thống kê KPI tổng quan: tổng doanh thu, tổng đơn hàng theo trạng thái,
     * tổng khách hàng, tổng sản phẩm, top 5 sản phẩm bán chạy.
     */
    @GetMapping("/stats")
    public ResponseEntity<ApiResponse<AdminStatsDto>> getStats() {
        AdminStatsDto stats = adminService.getAdminStats();
        return ResponseEntity.ok(ApiResponse.success("Lấy dữ liệu thống kê quản trị thành công", stats));
    }

    /**
     * GET /api/admin/analytics/revenue
     * Báo cáo phân tích doanh thu thời gian thực theo chu kỳ hoặc khoảng ngày tùy chọn
     */
    @GetMapping("/analytics/revenue")
    public ResponseEntity<ApiResponse<RevenueAnalyticsDto>> getRevenueAnalytics(
            @RequestParam(defaultValue = "MONTHLY") String period,
            @RequestParam(required = false) String startDate,
            @RequestParam(required = false) String endDate
    ) {
        RevenueAnalyticsDto analytics = adminService.getRevenueAnalytics(period, startDate, endDate);
        return ResponseEntity.ok(ApiResponse.success("Lấy báo cáo phân tích doanh thu thành công", analytics));
    }

    /**
     * GET /api/admin/products
     * Danh sách toàn bộ sản phẩm (kể cả active=false) có phân trang và tìm kiếm.
     */
    @GetMapping("/products")
    public ResponseEntity<ApiResponse<PageResponse<ProductResponseDto>>> getProducts(
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") Integer page,
            @RequestParam(defaultValue = "10") Integer size
    ) {
        PageResponse<ProductResponseDto> result = adminService.getAdminProducts(search, page, size);
        return ResponseEntity.ok(ApiResponse.success("Lấy danh sách sản phẩm quản trị thành công", result));
    }

    /**
     * POST /api/admin/products
     * Thêm mới sản phẩm vào hệ thống.
     */
    @PostMapping("/products")
    public ResponseEntity<ApiResponse<ProductResponseDto>> createProduct(
            @Valid @RequestBody CreateProductAdminRequest request
    ) {
        try {
            ProductResponseDto created = adminService.createProduct(request);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("Thêm sản phẩm mới thành công", created));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    /**
     * PUT /api/admin/products/{id}
     * Cập nhật thông tin sản phẩm.
     */
    @PutMapping("/products/{id}")
    public ResponseEntity<ApiResponse<ProductResponseDto>> updateProduct(
            @PathVariable String id,
            @Valid @RequestBody UpdateProductAdminRequest request
    ) {
        try {
            ProductResponseDto updated = adminService.updateProduct(id, request);
            return ResponseEntity.ok(ApiResponse.success("Cập nhật sản phẩm thành công", updated));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    /**
     * DELETE /api/admin/products/{id}
     * Xóa mềm sản phẩm bằng active=false.
     */
    @DeleteMapping("/products/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteProduct(@PathVariable String id) {
        try {
            adminService.softDeleteProduct(id);
            return ResponseEntity.ok(ApiResponse.success("Đã xóa sản phẩm thành công", null));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    /**
     * GET /api/admin/orders
     * Danh sách toàn bộ đơn hàng, có hỗ trợ lọc theo status.
     */
    @GetMapping("/orders")
    public ResponseEntity<ApiResponse<List<OrderResponseDto>>> getAllOrders(
            @RequestParam(required = false) OrderStatus status
    ) {
        List<OrderResponseDto> orders = orderService.getAllOrders(status);
        return ResponseEntity.ok(ApiResponse.success("Lấy danh sách đơn hàng thành công", orders));
    }

    /**
     * PUT /api/admin/orders/{orderId}/status
     * Cập nhật trạng thái đơn hàng (PENDING, CONFIRMED, SHIPPING, COMPLETED, CANCELLED).
     * Khi chuyển sang COMPLETED thì set completedAt = now.
     */
    @PutMapping("/orders/{orderId}/status")
    public ResponseEntity<ApiResponse<OrderResponseDto>> updateOrderStatus(
            @PathVariable String orderId,
            @Valid @RequestBody UpdateOrderStatusRequest request
    ) {
        try {
            OrderResponseDto updated = orderService.updateOrderStatus(orderId, request.getStatus());
            return ResponseEntity.ok(ApiResponse.success("Cập nhật trạng thái đơn hàng thành công", updated));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    /**
     * DELETE /api/admin/orders/{orderId}
     * Xóa 1 đơn hàng khỏi hệ thống
     */
    @DeleteMapping("/orders/{orderId}")
    public ResponseEntity<ApiResponse<Void>> deleteOrder(@PathVariable String orderId) {
        orderService.deleteOrder(orderId);
        return ResponseEntity.ok(ApiResponse.success("Xóa đơn hàng thành công", null));
    }

    /**
     * DELETE /api/admin/orders
     * Xóa toàn bộ đơn hàng ảo / test khỏi hệ thống
     */
    @DeleteMapping("/orders")
    public ResponseEntity<ApiResponse<Void>> clearAllOrders() {
        orderService.clearAllOrders();
        return ResponseEntity.ok(ApiResponse.success("Đã xóa sạch toàn bộ đơn hàng ảo khỏi hệ thống", null));
    }

    /**
     * GET /api/admin/customers
     * Danh sách user role CUSTOMER, kèm tổng số đơn hàng và tổng chi tiêu của từng người.
     */
    @GetMapping("/customers")
    public ResponseEntity<ApiResponse<List<AdminCustomerDto>>> getCustomers() {
        List<AdminCustomerDto> customers = adminService.getAdminCustomers();
        return ResponseEntity.ok(ApiResponse.success("Lấy danh sách khách hàng thành công", customers));
    }

    /**
     * PUT /api/admin/customers/{id}/toggle-lock
     * Khóa hoặc mở khóa tài khoản khách hàng.
     */
    @PutMapping("/customers/{id}/toggle-lock")
    public ResponseEntity<ApiResponse<AdminCustomerDto>> toggleCustomerLock(@PathVariable Long id) {
        try {
            AdminCustomerDto updated = adminService.toggleCustomerLock(id);
            String action = Boolean.TRUE.equals(updated.getIsLocked()) ? "Khóa" : "Mở khóa";
            return ResponseEntity.ok(ApiResponse.success(action + " tài khoản thành công", updated));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    /**
     * PUT /api/admin/customers/{id}
     * Cập nhật thông tin chi tiết khách hàng (tên, SĐT, địa chỉ, điểm, hạng hội viên, trạng thái).
     */
    @PutMapping("/customers/{id}")
    public ResponseEntity<ApiResponse<AdminCustomerDto>> updateCustomerInfo(
            @PathVariable Long id,
            @RequestBody java.util.Map<String, Object> body
    ) {
        try {
            AdminCustomerDto updated = adminService.updateCustomerInfo(id, body);
            return ResponseEntity.ok(ApiResponse.success("Cập nhật thông tin khách hàng thành công", updated));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    /**
     * PUT /api/admin/customers/{id}/status
     * Cập nhật trạng thái khách hàng (ACTIVE / LOCKED).
     */
    @PutMapping("/customers/{id}/status")
    public ResponseEntity<ApiResponse<AdminCustomerDto>> updateCustomerStatus(
            @PathVariable Long id,
            @RequestBody java.util.Map<String, String> body
    ) {
        try {
            String status = body != null ? body.get("status") : "ACTIVE";
            AdminCustomerDto updated = adminService.updateCustomerStatus(id, status);
            return ResponseEntity.ok(ApiResponse.success("Cập nhật trạng thái người dùng thành công", updated));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    /**
     * DELETE /api/admin/customers/{id}
     * Xóa tài khoản người dùng theo id.
     */
    @DeleteMapping("/customers/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteCustomer(@PathVariable Long id) {
        try {
            adminService.deleteCustomer(id);
            return ResponseEntity.ok(ApiResponse.success("Đã xóa người dùng thành công", null));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    /**
     * GET /api/admin/reviews
     * Danh sách toàn bộ review kèm trạng thái duyệt.
     */
    @GetMapping("/reviews")
    public ResponseEntity<ApiResponse<List<ReviewResponseDto>>> getAllReviews() {
        List<ReviewResponseDto> reviews = reviewService.getAllReviews();
        return ResponseEntity.ok(ApiResponse.success("Lấy danh sách đánh giá thành công", reviews));
    }

    /**
     * PATCH /api/admin/reviews/{id}/approve
     * Duyệt / ẩn 1 review.
     */
    @PatchMapping("/reviews/{id}/approve")
    public ResponseEntity<ApiResponse<ReviewResponseDto>> approveReview(
            @PathVariable Long id,
            @RequestBody(required = false) ApproveReviewRequest request
    ) {
        Boolean approved = (request != null) ? request.getApproved() : null;
        try {
            ReviewResponseDto updated = reviewService.setReviewApproval(id, approved);
            return ResponseEntity.ok(ApiResponse.success("Cập nhật trạng thái duyệt đánh giá thành công", updated));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    /**
     * GET /api/admin/audit-logs
     * Danh sách nhật ký kiểm toán quản trị viên từ CSDL SQLite
     */
    @GetMapping("/audit-logs")
    public ResponseEntity<ApiResponse<List<AuditLog>>> getAuditLogs() {
        List<AuditLog> logs = adminService.getAuditLogs();
        return ResponseEntity.ok(ApiResponse.success("Lấy danh sách nhật ký kiểm toán thành công", logs));
    }

    /**
     * POST /api/admin/audit-logs
     * Ghi nhận 1 sự kiện kiểm toán mới vào CSDL SQLite
     */
    @PostMapping("/audit-logs")
    public ResponseEntity<ApiResponse<AuditLog>> logAudit(
            Authentication authentication,
            @RequestBody Map<String, String> body) {
        String adminEmail = authentication != null ? authentication.getName() : "admin@h2t.vn";
        String action = body != null ? body.getOrDefault("action", "ADMIN_ACTION") : "ADMIN_ACTION";
        String details = body != null ? body.get("details") : null;
        String userAgent = body != null ? body.get("userAgent") : null;
        AuditLog saved = adminService.logAudit(adminEmail, action, details, null, userAgent);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success("Ghi log kiểm toán thành công", saved));
    }

    /**
     * PUT /api/admin/change-password
     * Đổi mật khẩu tài khoản quản trị viên (yêu cầu mật khẩu cũ, băm BCrypt)
     */
    @PutMapping("/change-password")
    public ResponseEntity<ApiResponse<Void>> changePassword(
            Authentication authentication,
            @RequestBody Map<String, String> body) {
        String adminEmail = authentication != null ? authentication.getName() : null;
        String currentPassword = body != null ? body.get("currentPassword") : null;
        String newPassword = body != null ? body.get("newPassword") : null;

        try {
            adminService.changeAdminPassword(adminEmail, currentPassword, newPassword);
            return ResponseEntity.ok(ApiResponse.success("Đổi mật khẩu thành công", null));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }
}
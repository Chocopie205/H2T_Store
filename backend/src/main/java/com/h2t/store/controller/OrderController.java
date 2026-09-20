package com.h2t.store.controller;

import com.h2t.store.dto.ApiResponse;
import com.h2t.store.dto.CreateOrderRequest;
import com.h2t.store.dto.OrderResponseDto;
import com.h2t.store.service.OrderService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
@CrossOrigin(origins = "*")
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    /**
     * POST /api/orders
     * Tạo đơn hàng mới từ giỏ hàng hiện tại của user (hoặc từ danh sách item gửi trực tiếp nếu là khách vãng lai),
     * nhận thêm thông tin giao hàng (fullName, phone, email, province, district, ward, address, notes)
     * và phương thức vận chuyển. Sinh mã đơn dạng "H2T-" + 6 chữ số ngẫu nhiên (kiểm tra trùng).
     * Sau khi tạo đơn thành công, xóa sạch giỏ hàng.
     */
    @PostMapping
    public ResponseEntity<ApiResponse<OrderResponseDto>> createOrder(
            Authentication authentication,
            @Valid @RequestBody CreateOrderRequest request
    ) {
        String userEmail = (authentication != null && authentication.getName() != null)
                ? authentication.getName()
                : null;

        try {
            OrderResponseDto order = orderService.createOrder(userEmail, request);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("Đặt hàng thành công", order));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    /**
     * GET /api/orders/my-orders
     * Danh sách đơn hàng của user hiện tại (JWT), sắp xếp mới nhất trước.
     */
    @GetMapping("/my-orders")
    public ResponseEntity<ApiResponse<List<OrderResponseDto>>> getMyOrders(Authentication authentication) {
        if (authentication == null || authentication.getName() == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error("Vui lòng đăng nhập để xem lịch sử đơn hàng"));
        }

        try {
            List<OrderResponseDto> orders = orderService.getMyOrders(authentication.getName());
            return ResponseEntity.ok(ApiResponse.success("Lấy danh sách đơn hàng thành công", orders));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    /**
     * GET /api/orders/{id}
     * Chi tiết 1 đơn hàng theo ID.
     */
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<OrderResponseDto>> getOrderById(@PathVariable String id) {
        try {
            OrderResponseDto order = orderService.getOrderById(id);
            return ResponseEntity.ok(ApiResponse.success("Lấy thông tin đơn hàng thành công", order));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    /**
     * GET /api/orders/track/{orderCode}
     * Tra cứu đơn hàng công khai bằng mã đơn, không cần đăng nhập (dùng cho trang track-order.html).
     */
    @GetMapping("/track/{orderCode}")
    public ResponseEntity<ApiResponse<OrderResponseDto>> trackOrder(@PathVariable String orderCode) {
        try {
            OrderResponseDto order = orderService.trackOrder(orderCode);
            return ResponseEntity.ok(ApiResponse.success("Tra cứu đơn hàng thành công", order));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    /**
     * PUT /api/orders/{id}/received
     * Khách hàng ấn "Đã nhận hàng" -> Cập nhật trạng thái COMPLETED trực tiếp vào SQLite CSDL.
     */
    @PutMapping("/{id}/received")
    public ResponseEntity<ApiResponse<OrderResponseDto>> confirmOrderReceived(
            Authentication authentication,
            @PathVariable String id
    ) {
        String userEmail = (authentication != null && authentication.getName() != null)
                ? authentication.getName()
                : null;

        try {
            OrderResponseDto updated = orderService.confirmOrderReceived(userEmail, id);
            return ResponseEntity.ok(ApiResponse.success("Xác nhận đã nhận hàng thành công", updated));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    /**
     * PUT /api/orders/receive-all
     * Khách hàng ấn "Hoàn Tất Đơn Hàng" -> Cập nhật toàn bộ đơn hàng đang giao sang COMPLETED trong SQLite CSDL.
     */
    @PutMapping("/receive-all")
    public ResponseEntity<ApiResponse<List<OrderResponseDto>>> confirmAllMyOrdersReceived(
            Authentication authentication
    ) {
        if (authentication == null || authentication.getName() == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error("Vui lòng đăng nhập để thực hiện thao tác này"));
        }

        try {
            List<OrderResponseDto> updatedList = orderService.confirmAllMyOrdersReceived(authentication.getName());
            return ResponseEntity.ok(ApiResponse.success("Đã hoàn tất tất cả đơn hàng", updatedList));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }
}
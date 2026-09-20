package com.h2t.store.controller;

import com.h2t.store.dto.AddToCartRequest;
import com.h2t.store.dto.ApiResponse;
import com.h2t.store.dto.CartResponseDto;
import com.h2t.store.dto.UpdateCartItemRequest;
import com.h2t.store.service.CartService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/cart")
@CrossOrigin(origins = "*")
public class CartController {

    private final CartService cartService;

    public CartController(CartService cartService) {
        this.cartService = cartService;
    }

    /**
     * GET /api/cart
     * Lấy giỏ hàng của user hiện tại (theo JWT).
     */
    @GetMapping
    public ResponseEntity<ApiResponse<CartResponseDto>> getCart(Authentication authentication) {
        if (authentication == null || authentication.getName() == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error("Vui lòng đăng nhập để xem giỏ hàng"));
        }

        try {
            CartResponseDto cart = cartService.getCartDto(authentication.getName());
            return ResponseEntity.ok(ApiResponse.success("Lấy giỏ hàng thành công", cart));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    /**
     * POST /api/cart/items
     * Thêm sản phẩm (productId, size, color, quantity).
     * Nếu đã có item cùng productId + size + color thì cộng dồn quantity.
     */
    @PostMapping("/items")
    public ResponseEntity<ApiResponse<CartResponseDto>> addItem(
            Authentication authentication,
            @Valid @RequestBody AddToCartRequest request
    ) {
        if (authentication == null || authentication.getName() == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error("Vui lòng đăng nhập để thêm sản phẩm vào giỏ hàng"));
        }

        try {
            CartResponseDto cart = cartService.addItem(authentication.getName(), request);
            return ResponseEntity.ok(ApiResponse.success("Thêm sản phẩm vào giỏ hàng thành công", cart));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    /**
     * PUT /api/cart/items/{itemId}
     * Cập nhật quantity của 1 item.
     */
    @PutMapping("/items/{itemId}")
    public ResponseEntity<ApiResponse<CartResponseDto>> updateItem(
            Authentication authentication,
            @PathVariable Long itemId,
            @Valid @RequestBody UpdateCartItemRequest request
    ) {
        if (authentication == null || authentication.getName() == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error("Vui lòng đăng nhập để cập nhật giỏ hàng"));
        }

        try {
            CartResponseDto cart = cartService.updateItemQuantity(authentication.getName(), itemId, request);
            return ResponseEntity.ok(ApiResponse.success("Cập nhật giỏ hàng thành công", cart));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    /**
     * DELETE /api/cart/items/{itemId}
     * Xóa 1 item khỏi giỏ hàng.
     */
    @DeleteMapping("/items/{itemId}")
    public ResponseEntity<ApiResponse<CartResponseDto>> removeItem(
            Authentication authentication,
            @PathVariable Long itemId
    ) {
        if (authentication == null || authentication.getName() == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error("Vui lòng đăng nhập để xóa sản phẩm"));
        }

        try {
            CartResponseDto cart = cartService.removeItem(authentication.getName(), itemId);
            return ResponseEntity.ok(ApiResponse.success("Đã xóa sản phẩm khỏi giỏ hàng", cart));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    /**
     * POST /api/cart/clear
     * Xóa sạch toàn bộ giỏ hàng.
     */
    @PostMapping("/clear")
    public ResponseEntity<ApiResponse<CartResponseDto>> clearCart(Authentication authentication) {
        if (authentication == null || authentication.getName() == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error("Vui lòng đăng nhập"));
        }

        try {
            CartResponseDto cart = cartService.clearCart(authentication.getName());
            return ResponseEntity.ok(ApiResponse.success("Đã xóa toàn bộ giỏ hàng", cart));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }
}

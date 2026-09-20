package com.h2t.store.controller;

import com.h2t.store.dto.ApiResponse;
import com.h2t.store.service.WishlistService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Collections;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/wishlist")
@CrossOrigin(origins = "*")
public class WishlistController {

    private final WishlistService wishlistService;

    public WishlistController(WishlistService wishlistService) {
        this.wishlistService = wishlistService;
    }

    /**
     * GET /api/wishlist
     * Lấy danh sách ID sản phẩm yêu thích của user đăng nhập
     */
    @GetMapping
    public ResponseEntity<ApiResponse<List<String>>> getWishlist(Authentication authentication) {
        if (authentication == null || authentication.getName() == null || "anonymousUser".equalsIgnoreCase(authentication.getName())) {
            return ResponseEntity.ok(ApiResponse.success("Chưa đăng nhập", Collections.emptyList()));
        }
        List<String> productIds = wishlistService.getWishlistProductIds(authentication.getName());
        return ResponseEntity.ok(ApiResponse.success("Lấy danh sách yêu thích thành công", productIds));
    }

    /**
     * POST /api/wishlist/{productId}
     * Toggle yêu thích sản phẩm: thêm nếu chưa có, xóa nếu đã có
     */
    @PostMapping("/{productId}")
    public ResponseEntity<ApiResponse<Map<String, Object>>> toggleWishlist(
            Authentication authentication,
            @PathVariable String productId
    ) {
        if (authentication == null || authentication.getName() == null || "anonymousUser".equalsIgnoreCase(authentication.getName())) {
            return ResponseEntity.status(401)
                    .body(ApiResponse.error("Vui lòng đăng nhập để lưu sản phẩm yêu thích"));
        }

        try {
            boolean isSaved = wishlistService.toggleWishlist(authentication.getName(), productId);
            List<String> currentIds = wishlistService.getWishlistProductIds(authentication.getName());
            Map<String, Object> result = Map.of(
                    "productId", productId,
                    "isSaved", isSaved,
                    "wishlistIds", currentIds,
                    "count", currentIds.size()
            );
            return ResponseEntity.ok(ApiResponse.success(
                    isSaved ? "Đã thêm vào danh sách yêu thích" : "Đã gỡ khỏi danh sách yêu thích",
                    result
            ));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    /**
     * DELETE /api/wishlist/{productId}
     * Xóa sản phẩm khỏi wishlist
     */
    @DeleteMapping("/{productId}")
    public ResponseEntity<ApiResponse<Void>> removeWishlist(
            Authentication authentication,
            @PathVariable String productId
    ) {
        if (authentication == null || authentication.getName() == null || "anonymousUser".equalsIgnoreCase(authentication.getName())) {
            return ResponseEntity.status(401).body(ApiResponse.error("Vui lòng đăng nhập"));
        }
        wishlistService.removeFromWishlist(authentication.getName(), productId);
        return ResponseEntity.ok(ApiResponse.success("Đã xóa khỏi danh sách yêu thích", null));
    }

    /**
     * DELETE /api/wishlist
     * Xóa toàn bộ wishlist
     */
    @DeleteMapping
    public ResponseEntity<ApiResponse<Void>> clearWishlist(Authentication authentication) {
        if (authentication == null || authentication.getName() == null || "anonymousUser".equalsIgnoreCase(authentication.getName())) {
            return ResponseEntity.status(401).body(ApiResponse.error("Vui lòng đăng nhập"));
        }
        wishlistService.clearWishlist(authentication.getName());
        return ResponseEntity.ok(ApiResponse.success("Đã xóa toàn bộ danh sách yêu thích", null));
    }
}

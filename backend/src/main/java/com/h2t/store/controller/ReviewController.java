package com.h2t.store.controller;

import com.h2t.store.dto.ApiResponse;
import com.h2t.store.dto.CreateReviewRequest;
import com.h2t.store.dto.ProductReviewsSummaryDto;
import com.h2t.store.dto.ReviewResponseDto;
import com.h2t.store.service.ReviewService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/reviews")
@CrossOrigin(origins = "*")
public class ReviewController {

    private final ReviewService reviewService;

    public ReviewController(ReviewService reviewService) {
        this.reviewService = reviewService;
    }

    /**
     * GET /api/reviews/product/{productId}
     * Danh sách review đã duyệt (approved = true) của 1 sản phẩm,
     * kèm thống kê: averageRating, tổng số review, phân bố số sao (starCounts 1-5).
     */
    @GetMapping("/product/{productId}")
    public ResponseEntity<ApiResponse<ProductReviewsSummaryDto>> getProductReviews(@PathVariable String productId) {
        try {
            ProductReviewsSummaryDto summary = reviewService.getProductReviewsSummary(productId);
            return ResponseEntity.ok(ApiResponse.success("Lấy danh sách đánh giá thành công", summary));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(e.getMessage()));
        }
    }

    /**
     * POST /api/reviews
     * Tạo review mới (productId, stars, comment, category).
     * Nếu có JWT thì lấy tên/avatar từ user, nếu không thì cho phép gửi kèm tên khách.
     * Mặc định approved = true. Cập nhật lại rating trung bình của Product.
     */
    @PostMapping
    public ResponseEntity<ApiResponse<ReviewResponseDto>> createReview(
            Authentication authentication,
            @Valid @RequestBody CreateReviewRequest request
    ) {
        String userEmail = (authentication != null && authentication.getName() != null)
                ? authentication.getName()
                : null;

        try {
            ReviewResponseDto created = reviewService.createReview(userEmail, request);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("Gửi đánh giá sản phẩm thành công", created));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    /**
     * POST /api/reviews/{id}/helpful
     * Tăng số lượt hữu ích của 1 đánh giá
     */
    @PostMapping("/{id}/helpful")
    public ResponseEntity<ApiResponse<Integer>> voteHelpful(@PathVariable Long id) {
        try {
            int newCount = reviewService.voteHelpful(id);
            return ResponseEntity.ok(ApiResponse.success("Bình chọn hữu ích thành công", newCount));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }
}
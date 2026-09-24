package com.h2t.store.service;

import com.h2t.store.dto.CreateReviewRequest;
import com.h2t.store.dto.ProductReviewsSummaryDto;
import com.h2t.store.dto.ReviewResponseDto;
import com.h2t.store.entity.Product;
import com.h2t.store.entity.Review;
import com.h2t.store.entity.User;
import com.h2t.store.repository.ProductRepository;
import com.h2t.store.repository.ReviewRepository;
import com.h2t.store.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class ReviewService {

    public static final String DEFAULT_AVATAR = "assets/images/avatar/35cd0ce6fa57dc66713a53cba8cf36f4.jpg";

    private final ReviewRepository reviewRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    public ReviewService(ReviewRepository reviewRepository,
                         ProductRepository productRepository,
                         UserRepository userRepository) {
        this.reviewRepository = reviewRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
    }

    /**
     * Lấy danh sách review đã duyệt của sản phẩm kèm thống kê
     */
    @Transactional(readOnly = true)
    public ProductReviewsSummaryDto getProductReviewsSummary(String productId) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy sản phẩm với mã: " + productId));

        List<Review> reviews = reviewRepository.findByProductIdAndApprovedTrueOrderByCreatedAtDesc(productId);

        Map<Integer, Integer> starCounts = new LinkedHashMap<>();
        Map<Integer, Integer> starPercentages = new LinkedHashMap<>();
        for (int i = 5; i >= 1; i--) {
            starCounts.put(i, 0);
            starPercentages.put(i, 0);
        }

        if (reviews.isEmpty()) {
            double defaultRating = product.getRating() != null ? product.getRating() : 5.0;
            starPercentages.put(5, 100);
            return new ProductReviewsSummaryDto(productId, defaultRating, 0, starCounts, starPercentages, new ArrayList<>());
        }

        int total = reviews.size();
        int sum = 0;

        for (Review r : reviews) {
            int stars = Math.min(5, Math.max(1, r.getStars() != null ? r.getStars() : 5));
            starCounts.put(stars, starCounts.get(stars) + 1);
            sum += stars;
        }

        double averageRating = Math.round((sum * 1.0 / total) * 10.0) / 10.0;

        for (int s = 1; s <= 5; s++) {
            int count = starCounts.get(s);
            int percent = (int) Math.round((count * 100.0) / total);
            starPercentages.put(s, percent);
        }

        List<ReviewResponseDto> reviewDtos = reviews.stream()
                .map(r -> toDto(r, product.getName()))
                .collect(Collectors.toList());

        return new ProductReviewsSummaryDto(productId, averageRating, total, starCounts, starPercentages, reviewDtos);
    }

    /**
     * Tạo review mới cho sản phẩm (hỗ trợ cả user có JWT và khách vãng lai)
     */
    @Transactional
    public ReviewResponseDto createReview(String userEmail, CreateReviewRequest request) {
        Product product = productRepository.findById(request.getProductId())
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy sản phẩm với mã: " + request.getProductId()));

        Long userId = null;
        String customerName = "Khách Hàng H2T";
        String avatar = DEFAULT_AVATAR;

        if (userEmail != null && !userEmail.isBlank()) {
            User user = userRepository.findByEmail(userEmail).orElse(null);
            if (user != null) {
                userId = user.getId();
                customerName = (user.getName() != null && !user.getName().isBlank()) ? user.getName() : customerName;
                avatar = (user.getAvatar() != null && !user.getAvatar().isBlank()) ? user.getAvatar() : avatar;
            }
        } else if (request.getCustomerName() != null && !request.getCustomerName().isBlank()) {
            customerName = request.getCustomerName().trim();
        }

        Review review = new Review(
                product.getId(),
                userId,
                customerName,
                avatar,
                request.getStars(),
                request.getComment(),
                request.getCategory()
        );
        review.setApproved(true); // Mặc định duyệt tự động

        Review saved = reviewRepository.save(review);

        // Cập nhật lại rating trung bình của sản phẩm
        updateProductRating(product.getId());

        return toDto(saved, product.getName());
    }

    /**
     * Lấy toàn bộ đánh giá (Dành cho Admin)
     */
    @Transactional(readOnly = true)
    public List<ReviewResponseDto> getAllReviews() {
        List<Review> reviews = reviewRepository.findAllByOrderByCreatedAtDesc();
        return reviews.stream().map(r -> {
            String pName = productRepository.findById(r.getProductId()).map(Product::getName).orElse("Sản phẩm");
            return toDto(r, pName);
        }).collect(Collectors.toList());
    }

    /**
     * Duyệt hoặc ẩn đánh giá (Dành cho Admin)
     */
    @Transactional
    public ReviewResponseDto setReviewApproval(Long reviewId, Boolean approved) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy đánh giá với ID: " + reviewId));

        if (approved != null) {
            review.setApproved(approved);
        } else {
            review.setApproved(!Boolean.TRUE.equals(review.getApproved()));
        }

        Review saved = reviewRepository.save(review);

        // Cập nhật lại điểm rating của sản phẩm tương ứng
        updateProductRating(saved.getProductId());

        String pName = productRepository.findById(saved.getProductId()).map(Product::getName).orElse("Sản phẩm");
        return toDto(saved, pName);
    }

    /**
     * Cập nhật lại rating trung bình của sản phẩm theo các review đã duyệt
     */
    @Transactional
    public void updateProductRating(String productId) {
        Product product = productRepository.findById(productId).orElse(null);
        if (product == null) return;

        List<Review> approvedReviews = reviewRepository.findByProductIdAndApprovedTrue(productId);
        if (approvedReviews.isEmpty()) {
            product.setRating(5.0);
        } else {
            double avg = approvedReviews.stream()
                    .mapToInt(r -> r.getStars() != null ? r.getStars() : 5)
                    .average()
                    .orElse(5.0);
            double rounded = Math.round(avg * 10.0) / 10.0;
            product.setRating(rounded);
        }
        productRepository.save(product);
    }

    /**
     * Tăng số lượt hữu ích (helpful) cho một đánh giá
     */
    @Transactional
    public int voteHelpful(Long reviewId) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy đánh giá với ID: " + reviewId));
        int newCount = review.getHelpfulCount() + 1;
        review.setHelpfulCount(newCount);
        reviewRepository.save(review);
        return newCount;
    }

    private ReviewResponseDto toDto(Review review, String productName) {
        ReviewResponseDto dto = new ReviewResponseDto(
                review.getId(),
                review.getProductId(),
                productName,
                review.getUserId(),
                review.getCustomerName(),
                review.getAvatar(),
                review.getStars(),
                review.getComment(),
                review.getCategory(),
                review.getCreatedAt(),
                review.getApproved()
        );
        dto.setHelpfulCount(review.getHelpfulCount());
        return dto;
    }
}
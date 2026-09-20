package com.h2t.store.repository;

import com.h2t.store.entity.Review;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ReviewRepository extends JpaRepository<Review, Long> {
    List<Review> findByProductId(String productId);
    List<Review> findByProductIdAndApprovedTrue(String productId);
    List<Review> findByProductIdAndApprovedTrueOrderByCreatedAtDesc(String productId);
    List<Review> findByUserId(Long userId);
    List<Review> findByApprovedTrue();
    List<Review> findByApprovedFalse(); // Dành cho admin kiểm duyệt đánh giá
    List<Review> findAllByOrderByCreatedAtDesc();
}


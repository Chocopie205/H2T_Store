package com.h2t.store.repository;

import com.h2t.store.entity.CartItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CartItemRepository extends JpaRepository<CartItem, Long> {

    List<CartItem> findByUserId(Long userId);

    Optional<CartItem> findByIdAndUserId(Long id, Long userId);

    Optional<CartItem> findByUserIdAndProductIdAndSizeAndColor(Long userId, String productId, String size, String color);

    @Modifying
    @Query("DELETE FROM CartItem ci WHERE ci.userId = :userId")
    void deleteByUserId(@Param("userId") Long userId);
}

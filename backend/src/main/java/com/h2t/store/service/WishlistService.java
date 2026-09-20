package com.h2t.store.service;

import com.h2t.store.entity.Product;
import com.h2t.store.entity.User;
import com.h2t.store.entity.WishlistItem;
import com.h2t.store.repository.ProductRepository;
import com.h2t.store.repository.UserRepository;
import com.h2t.store.repository.WishlistRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collections;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class WishlistService {

    private final WishlistRepository wishlistRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    public WishlistService(WishlistRepository wishlistRepository,
                           ProductRepository productRepository,
                           UserRepository userRepository) {
        this.wishlistRepository = wishlistRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
    }

    private Optional<User> findUserByEmail(String email) {
        if (email == null || email.isBlank()) return Optional.empty();
        return userRepository.findByEmail(email);
    }

    /**
     * Lấy danh sách Product ID trong wishlist của user
     */
    @Transactional(readOnly = true)
    public List<String> getWishlistProductIds(String userEmail) {
        Optional<User> userOpt = findUserByEmail(userEmail);
        if (userOpt.isEmpty()) {
            return Collections.emptyList();
        }
        return wishlistRepository.findByUserIdOrderByCreatedAtDesc(userOpt.get().getId())
                .stream()
                .map(WishlistItem::getProductId)
                .collect(Collectors.toList());
    }

    /**
     * Toggle sản phẩm trong Wishlist:
     * - Nếu đã có: Xóa và trả về false
     * - Nếu chưa có: Thêm và trả về true
     */
    @Transactional
    public boolean toggleWishlist(String userEmail, String productId) {
        User user = findUserByEmail(userEmail)
                .orElseThrow(() -> new IllegalArgumentException("Vui lòng đăng nhập để lưu sản phẩm yêu thích"));

        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy sản phẩm với mã: " + productId));

        Optional<WishlistItem> existing = wishlistRepository.findByUserIdAndProductId(user.getId(), productId);
        if (existing.isPresent()) {
            wishlistRepository.delete(existing.get());
            return false;
        } else {
            WishlistItem item = new WishlistItem(user.getId(), productId, product.getName());
            wishlistRepository.save(item);
            return true;
        }
    }

    /**
     * Xóa sản phẩm khỏi Wishlist
     */
    @Transactional
    public void removeFromWishlist(String userEmail, String productId) {
        User user = findUserByEmail(userEmail)
                .orElseThrow(() -> new IllegalArgumentException("Vui lòng đăng nhập để thao tác"));
        wishlistRepository.deleteByUserIdAndProductId(user.getId(), productId);
    }

    /**
     * Xóa toàn bộ Wishlist của user
     */
    @Transactional
    public void clearWishlist(String userEmail) {
        User user = findUserByEmail(userEmail)
                .orElseThrow(() -> new IllegalArgumentException("Vui lòng đăng nhập để thao tác"));
        wishlistRepository.deleteByUserId(user.getId());
    }
}

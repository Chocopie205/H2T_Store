package com.h2t.store.service;

import com.h2t.store.dto.AddToCartRequest;
import com.h2t.store.dto.CartItemResponseDto;
import com.h2t.store.dto.CartResponseDto;
import com.h2t.store.dto.UpdateCartItemRequest;
import com.h2t.store.entity.CartItem;
import com.h2t.store.entity.Product;
import com.h2t.store.entity.User;
import com.h2t.store.repository.CartItemRepository;
import com.h2t.store.repository.ProductRepository;
import com.h2t.store.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
public class CartService {

    public static final double FREE_SHIPPING_THRESHOLD = 499000.0;
    public static final double STANDARD_SHIPPING_FEE = 30000.0;

    private final CartItemRepository cartItemRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    public CartService(CartItemRepository cartItemRepository,
                       ProductRepository productRepository,
                       UserRepository userRepository) {
        this.cartItemRepository = cartItemRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
    }

    private User getUserByEmail(String userEmail) {
        return userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy người dùng với email: " + userEmail));
    }

    /**
     * Lấy chi tiết giỏ hàng kèm DTO đầy đủ
     */
    @Transactional(readOnly = true)
    public CartResponseDto getCartDto(String userEmail) {
        User user = getUserByEmail(userEmail);
        List<CartItem> items = cartItemRepository.findByUserId(user.getId());
        return toCartResponseDto(user.getId(), items);
    }

    /**
     * Thêm sản phẩm vào giỏ hàng.
     * Nếu đã có sản phẩm cùng productId + size + color thì cộng dồn số lượng.
     */
    @Transactional
    public CartResponseDto addItem(String userEmail, AddToCartRequest req) {
        if (req.getQuantity() == null || req.getQuantity() <= 0) {
            throw new IllegalArgumentException("Số lượng sản phẩm phải lớn hơn 0");
        }

        Product product = productRepository.findById(req.getProductId())
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy sản phẩm với mã: " + req.getProductId()));

        User user = getUserByEmail(userEmail);

        // Chuẩn hóa size và color (tránh null != "")
        String size = req.getSize() != null ? req.getSize().trim() : "";
        String color = req.getColor() != null ? req.getColor().trim() : "";

        // Kiểm tra xem đã có item cùng productId + size + color chưa
        Optional<CartItem> existingItemOpt = cartItemRepository.findByUserIdAndProductIdAndSizeAndColor(
                user.getId(), req.getProductId(), size, color);

        if (existingItemOpt.isPresent()) {
            CartItem existingItem = existingItemOpt.get();
            existingItem.setQuantity(existingItem.getQuantity() + req.getQuantity());
            if (existingItem.getTitle() == null || existingItem.getTitle().isBlank()) {
                existingItem.setTitle(product.getName());
            }
            cartItemRepository.save(existingItem);
        } else {
            CartItem newItem = new CartItem(user.getId(), req.getProductId(), product.getName(), size, color, req.getQuantity());
            cartItemRepository.save(newItem);
        }

        List<CartItem> items = cartItemRepository.findByUserId(user.getId());
        return toCartResponseDto(user.getId(), items);
    }

    /**
     * Cập nhật số lượng của một item trong giỏ hàng
     */
    @Transactional
    public CartResponseDto updateItemQuantity(String userEmail, Long itemId, UpdateCartItemRequest req) {
        if (req.getQuantity() == null || req.getQuantity() <= 0) {
            throw new IllegalArgumentException("Số lượng sản phẩm phải lớn hơn 0");
        }

        User user = getUserByEmail(userEmail);

        CartItem targetItem = cartItemRepository.findByIdAndUserId(itemId, user.getId())
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy sản phẩm trong giỏ hàng với mã ID: " + itemId));

        targetItem.setQuantity(req.getQuantity());
        cartItemRepository.save(targetItem);

        List<CartItem> items = cartItemRepository.findByUserId(user.getId());
        return toCartResponseDto(user.getId(), items);
    }

    /**
     * Xóa một item khỏi giỏ hàng
     */
    @Transactional
    public CartResponseDto removeItem(String userEmail, Long itemId) {
        User user = getUserByEmail(userEmail);

        CartItem targetItem = cartItemRepository.findByIdAndUserId(itemId, user.getId())
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy sản phẩm trong giỏ hàng với mã ID: " + itemId));

        cartItemRepository.delete(targetItem);

        List<CartItem> items = cartItemRepository.findByUserId(user.getId());
        return toCartResponseDto(user.getId(), items);
    }

    /**
     * Xóa sạch toàn bộ giỏ hàng
     */
    @Transactional
    public CartResponseDto clearCart(String userEmail) {
        User user = getUserByEmail(userEmail);
        cartItemRepository.deleteByUserId(user.getId());
        return toCartResponseDto(user.getId(), new ArrayList<>());
    }

    /**
     * Chuyển đổi danh sách CartItem sang CartResponseDto kèm tính toán subtotal, shippingFee, total
     */
    public CartResponseDto toCartResponseDto(Long userId, List<CartItem> items) {
        List<CartItemResponseDto> itemDtos = new ArrayList<>();
        double subtotal = 0.0;
        int totalQuantity = 0;

        if (items != null) {
            for (CartItem item : items) {
                Product product = productRepository.findById(item.getProductId()).orElse(null);

                String productName = (item.getTitle() != null && !item.getTitle().isBlank())
                        ? item.getTitle()
                        : (product != null ? product.getName() : "Sản phẩm không khả dụng");
                String productImage = product != null ? product.getCoverImage() : "";
                Double price = (product != null && product.getPrice() != null) ? product.getPrice() : 0.0;
                Double originalPrice = (product != null) ? product.getOriginalPrice() : null;

                double itemTotal = price * item.getQuantity();
                subtotal += itemTotal;
                totalQuantity += item.getQuantity();

                CartItemResponseDto dto = new CartItemResponseDto(
                        item.getId(),
                        item.getProductId(),
                        productName,
                        productImage,
                        price,
                        originalPrice,
                        item.getSize(),
                        item.getColor(),
                        item.getQuantity(),
                        itemTotal
                );
                itemDtos.add(dto);
            }
        }

        int itemCount = itemDtos.size();
        double shippingFee = 0.0;
        if (subtotal > 0) {
            shippingFee = (subtotal >= FREE_SHIPPING_THRESHOLD) ? 0.0 : STANDARD_SHIPPING_FEE;
        }
        double remainingForFreeShip = Math.max(0.0, FREE_SHIPPING_THRESHOLD - subtotal);
        double total = subtotal + shippingFee;

        return new CartResponseDto(
                userId,
                itemDtos,
                totalQuantity,
                itemCount,
                subtotal,
                shippingFee,
                FREE_SHIPPING_THRESHOLD,
                remainingForFreeShip,
                total
        );
    }
}

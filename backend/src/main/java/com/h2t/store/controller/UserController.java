package com.h2t.store.controller;

import com.h2t.store.dto.ApiResponse;
import com.h2t.store.dto.UpdateAvatarRequest;
import com.h2t.store.dto.UpdateProfileRequest;
import com.h2t.store.dto.UserResponseDto;
import com.h2t.store.entity.OrderStatus;
import com.h2t.store.entity.User;
import com.h2t.store.repository.OrderRepository;
import com.h2t.store.repository.UserRepository;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping({"/api/users/me", "/api/users"})
@CrossOrigin(origins = "*")
public class UserController {

    private final UserRepository userRepository;
    private final OrderRepository orderRepository;

    public UserController(UserRepository userRepository, OrderRepository orderRepository) {
        this.userRepository = userRepository;
        this.orderRepository = orderRepository;
    }

    private Double calculateTotalSpent(User user) {
        if (user == null) return 0.0;
        return orderRepository.findAll().stream()
                .filter(o -> (o.getUserId() != null && o.getUserId().equals(user.getId()))
                        || (o.getCustomerEmail() != null && user.getEmail() != null && o.getCustomerEmail().equalsIgnoreCase(user.getEmail())))
                .filter(o -> o.getStatus() == OrderStatus.COMPLETED)
                .mapToDouble(o -> o.getTotal() != null ? o.getTotal() : 0.0)
                .sum();
    }

    private String getAuthenticatedEmail(Authentication authentication) {
        if (authentication == null || authentication.getName() == null || "anonymousUser".equals(authentication.getName())) {
            throw new AccessDeniedException("Vui lòng đăng nhập để thực hiện chức năng này");
        }
        return authentication.getName();
    }

    /**
     * Tự động thăng hạng hội viên theo chi tiêu/điểm tích lũy và lưu vào SQLite
     */
    private User syncAndSaveUserTier(User user, Double totalSpent) {
        if (user == null) return null;
        double spent = totalSpent != null ? totalSpent : 0.0;
        int calculatedPoints = (int) Math.floor(spent / 10000);
        int currentPoints = user.getPoints() != null ? user.getPoints() : 0;
        int finalPoints = Math.max(calculatedPoints, currentPoints);

        String newTier = "Thành Viên Mới";
        if (finalPoints >= 1000 || spent >= 10000000) {
            newTier = "Bạch Kim (VIP)";
        } else if (finalPoints >= 500 || spent >= 5000000) {
            newTier = "Hạng Vàng";
        } else if (finalPoints >= 100 || spent >= 1000000) {
            newTier = "Thân Thiết";
        }

        boolean needsSave = false;
        if (!newTier.equals(user.getMembershipTier())) {
            user.setMembershipTier(newTier);
            needsSave = true;
        }
        if (user.getPoints() == null || user.getPoints() != finalPoints) {
            user.setPoints(finalPoints);
            needsSave = true;
        }

        if (needsSave) {
            return userRepository.save(user);
        }
        return user;
    }

    /**
     * GET /api/users/me hoặc GET /api/users
     * Lấy thông tin hồ sơ và địa chỉ của người dùng hiện tại
     */
    @GetMapping({"", "/me"})
    @Transactional
    public ResponseEntity<ApiResponse<UserResponseDto>> getProfile(Authentication authentication) {
        String email = getAuthenticatedEmail(authentication);
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy người dùng với email: " + email));
        Double totalSpent = calculateTotalSpent(user);
        user = syncAndSaveUserTier(user, totalSpent);
        return ResponseEntity.ok(ApiResponse.success("Lấy thông tin tài khoản thành công", UserResponseDto.fromEntity(user, totalSpent)));
    }

    /**
     * PUT /api/users/me hoặc PUT /api/users
     * Cập nhật thông tin cá nhân và 4 trường địa chỉ giao hàng (address, district, ward, province)
     */
    @PutMapping({"", "/me"})
    @Transactional
    public ResponseEntity<ApiResponse<UserResponseDto>> updateProfile(
            Authentication authentication,
            @RequestBody UpdateProfileRequest request
    ) {
        String email = getAuthenticatedEmail(authentication);
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy người dùng với email: " + email));

        if (request != null) {
            if (request.getName() != null && !request.getName().trim().isEmpty()) {
                user.setName(request.getName().trim());
            }
            if (request.getPhone() != null) {
                user.setPhone(request.getPhone().trim());
            }
            if (request.getAddress() != null) {
                user.setAddress(request.getAddress().trim());
            }
            if (request.getDistrict() != null) {
                user.setDistrict(request.getDistrict().trim());
            }
            if (request.getWard() != null) {
                user.setWard(request.getWard().trim());
            }
            if (request.getProvince() != null) {
                user.setProvince(request.getProvince().trim());
            }
        }

        Double totalSpent = calculateTotalSpent(user);
        user = syncAndSaveUserTier(user, totalSpent);
        User saved = userRepository.save(user);
        return ResponseEntity.ok(ApiResponse.success("Cập nhật thông tin thành công", UserResponseDto.fromEntity(saved, totalSpent)));
    }

    /**
     * PUT /api/users/me/avatar hoặc PUT /api/users/avatar
     * Cập nhật ảnh đại diện của người dùng đang đăng nhập
     */
    @PutMapping({"/avatar", "/me/avatar"})
    @Transactional
    public ResponseEntity<ApiResponse<UserResponseDto>> updateAvatar(
            Authentication authentication,
            @Valid @RequestBody UpdateAvatarRequest request
    ) {
        String email = getAuthenticatedEmail(authentication);
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy người dùng với email: " + email));

        user.setAvatar(request.getAvatar().trim());
        User saved = userRepository.save(user);
        Double totalSpent = calculateTotalSpent(saved);

        return ResponseEntity.ok(ApiResponse.success("Cập nhật ảnh đại diện thành công", UserResponseDto.fromEntity(saved, totalSpent)));
    }
}

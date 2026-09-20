package com.h2t.store.service;

import com.h2t.store.dto.AuthResponse;
import com.h2t.store.dto.LoginRequest;
import com.h2t.store.dto.RegisterRequest;
import com.h2t.store.dto.UserResponseDto;
import com.h2t.store.entity.User;
import com.h2t.store.entity.UserVoucher;
import com.h2t.store.entity.Voucher;
import com.h2t.store.entity.OrderStatus;
import com.h2t.store.repository.OrderRepository;
import com.h2t.store.repository.UserRepository;
import com.h2t.store.repository.UserVoucherRepository;
import com.h2t.store.repository.VoucherRepository;
import com.h2t.store.security.JwtTokenProvider;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
@Transactional
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;
    private final VoucherRepository voucherRepository;
    private final UserVoucherRepository userVoucherRepository;
    private final OrderRepository orderRepository;

    public AuthService(UserRepository userRepository,
                       PasswordEncoder passwordEncoder,
                       JwtTokenProvider jwtTokenProvider,
                       VoucherRepository voucherRepository,
                       UserVoucherRepository userVoucherRepository,
                       OrderRepository orderRepository) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtTokenProvider = jwtTokenProvider;
        this.voucherRepository = voucherRepository;
        this.userVoucherRepository = userVoucherRepository;
        this.orderRepository = orderRepository;
    }

    public Double calculateTotalSpent(User user) {
        if (user == null) return 0.0;
        final Long uid = user.getId();
        final String uEmail = user.getEmail();
        return orderRepository.findAll().stream()
                .filter(o -> (o.getUserId() != null && o.getUserId().equals(uid))
                        || (o.getCustomerEmail() != null && uEmail != null && o.getCustomerEmail().equalsIgnoreCase(uEmail)))
                .filter(o -> o.getStatus() == OrderStatus.COMPLETED)
                .mapToDouble(o -> o.getTotal() != null ? o.getTotal() : 0.0)
                .sum();
    }

    /**
     * Đăng ký tài khoản người dùng mới:
     * - Băm mật khẩu bằng BCrypt
     * - Cấp quyền role = CUSTOMER
     * - Tự động cấp các voucher mẫu (UserVoucher) đang active cho tài khoản mới
     * - Sinh JWT token và trả về thông tin user (ẩn password)
     */
    public AuthResponse register(RegisterRequest request) {
        String email = request.getEmail().trim().toLowerCase();

        if (userRepository.existsByEmail(email)) {
            throw new IllegalArgumentException("Email '" + email + "' đã được đăng ký trong hệ thống");
        }

        User user = new User();
        user.setName(request.getName().trim());
        user.setEmail(email);
        user.setPhone(request.getPhone() != null ? request.getPhone().trim() : "");
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        user.setRole("CUSTOMER");
        user.setAvatar("assets/images/avatar/35cd0ce6fa57dc66713a53cba8cf36f4.jpg");
        user.setCreatedAt(LocalDateTime.now());

        User savedUser = userRepository.save(user);

        // Tự động cấp tất cả voucher active mặc định (usedAt = null) cho tài khoản mới
        List<Voucher> activeVouchers = voucherRepository.findByActiveTrue();
        for (Voucher v : activeVouchers) {
            userVoucherRepository.save(new UserVoucher(savedUser, v, null));
        }

        String token = jwtTokenProvider.generateToken(savedUser);
        return new AuthResponse(token, UserResponseDto.fromEntity(savedUser));
    }

    /**
     * Tự động thăng hạng và lưu vào CSDL SQLite khi người dùng đạt mốc điểm hoặc chi tiêu
     */
    public User syncAndSaveUserTier(User user, Double totalSpent) {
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
     * Đăng nhập người dùng bằng email và mật khẩu
     */
    @Transactional
    public AuthResponse login(LoginRequest request) {
        String identifier = request.getEmail().trim().toLowerCase();
        if ("admin".equals(identifier)) {
            identifier = "admin@h2tstore.vn";
        }
        final String searchEmail = identifier;

        User user = userRepository.findByEmail(searchEmail)
                .orElseThrow(() -> new IllegalArgumentException("Email hoặc mật khẩu không chính xác"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            throw new IllegalArgumentException("Email hoặc mật khẩu không chính xác");
        }

        if (Boolean.TRUE.equals(user.getIsLocked()) || "LOCKED".equalsIgnoreCase(user.getStatus())) {
            throw new IllegalArgumentException("Tài khoản của bạn đã bị tạm khóa. Vui lòng liên hệ ban quản trị H2T Store để được hỗ trợ.");
        }

        Double totalSpent = calculateTotalSpent(user);
        user = syncAndSaveUserTier(user, totalSpent);

        String token = jwtTokenProvider.generateToken(user);
        return new AuthResponse(token, UserResponseDto.fromEntity(user, totalSpent));
    }

    /**
     * Lấy thông tin tài khoản hiện tại từ email đã xác thực
     */
    @Transactional
    public UserResponseDto getCurrentUser(String email) {
        if (email == null || email.isBlank()) {
            throw new IllegalArgumentException("Không tìm thấy thông tin định danh người dùng");
        }

        User user = userRepository.findByEmail(email.trim().toLowerCase())
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy người dùng với email: " + email));

        Double totalSpent = calculateTotalSpent(user);
        user = syncAndSaveUserTier(user, totalSpent);
        return UserResponseDto.fromEntity(user, totalSpent);
    }
}

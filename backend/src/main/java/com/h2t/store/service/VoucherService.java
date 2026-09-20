package com.h2t.store.service;

import com.h2t.store.dto.ValidateVoucherResponse;
import com.h2t.store.dto.VoucherResponseDto;
import com.h2t.store.entity.User;
import com.h2t.store.entity.UserVoucher;
import com.h2t.store.entity.Voucher;
import com.h2t.store.repository.UserRepository;
import com.h2t.store.repository.UserVoucherRepository;
import com.h2t.store.repository.VoucherRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.*;

@Service
public class VoucherService {

    private final UserRepository userRepository;
    private final UserVoucherRepository userVoucherRepository;
    private final VoucherRepository voucherRepository;

    public VoucherService(UserRepository userRepository,
                          UserVoucherRepository userVoucherRepository,
                          VoucherRepository voucherRepository) {
        this.userRepository = userRepository;
        this.userVoucherRepository = userVoucherRepository;
        this.voucherRepository = voucherRepository;
    }

    /**
     * Tự động cấp tất cả các voucher active mặc định vào bảng user_vouchers cho user (nếu chưa có).
     * Mặc định khi cấp: used_at = NULL (chưa sử dụng).
     */
    @Transactional
    public void ensureDefaultVouchersAssigned(User user) {
        if (user == null || user.getId() == null) return;
        List<Voucher> activeVouchers = voucherRepository.findByActiveTrue();
        for (Voucher v : activeVouchers) {
            boolean exists = userVoucherRepository.existsByUserIdAndVoucherId(user.getId(), v.getId());
            if (!exists) {
                UserVoucher uv = new UserVoucher(user, v, null); // usedAt = null (chưa dùng)
                userVoucherRepository.save(uv);
            }
        }
    }

    /**
     * Lấy danh sách voucher trong ví của user hiện tại.
     * @param userEmail Email của user đăng nhập
     * @param includeUsed true nếu muốn lấy cả voucher đã dùng (cho Profile); false thì ẩn mã đã dùng (cho Checkout)
     */
    @Transactional
    public List<VoucherResponseDto> getMyVouchers(String userEmail, boolean includeUsed) {
        User user = userRepository.findByEmail(userEmail.trim().toLowerCase())
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy người dùng"));

        // Luôn đảm bảo nick có đầy đủ các voucher mặc định trong bảng user_vouchers
        ensureDefaultVouchersAssigned(user);

        List<UserVoucher> userVouchers = userVoucherRepository.findByUserId(user.getId());
        List<VoucherResponseDto> result = new ArrayList<>();
        for (UserVoucher uv : userVouchers) {
            if (uv.getVoucher() == null) continue;
            boolean isUsed = uv.isUsed();
            if (!includeUsed && isUsed) {
                // Đã sử dụng rồi thì ẩn đi không cho áp dụng tại Checkout
                continue;
            }
            result.add(VoucherResponseDto.fromUserVoucher(uv));
        }

        return result;
    }

    /**
     * Kiểm tra tính hợp lệ của voucher khi áp dụng vào giỏ hàng/thanh toán
     */
    @Transactional
    public ValidateVoucherResponse validateVoucher(String userEmail, String rawCode, Double orderTotal) {
        if (rawCode == null || rawCode.isBlank()) {
            throw new IllegalArgumentException("Vui lòng nhập mã ưu đãi.");
        }

        if (orderTotal == null || orderTotal < 0) {
            throw new IllegalArgumentException("Tổng tiền đơn hàng không hợp lệ.");
        }

        User user = userRepository.findByEmail(userEmail.trim().toLowerCase())
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy người dùng"));

        ensureDefaultVouchersAssigned(user);

        String code = rawCode.trim().toUpperCase();

        Voucher voucher = voucherRepository.findByCode(code)
                .orElseThrow(() -> new IllegalArgumentException("Mã ưu đãi '" + code + "' không tồn tại trong hệ thống."));

        if (Boolean.FALSE.equals(voucher.getActive())) {
            throw new IllegalArgumentException("Mã giảm giá '" + code + "' hiện không còn hiệu lực.");
        }

        // Kiểm tra xem user này đã từng sử dụng voucher này chưa (dòng trong user_vouchers có used_at != null)
        boolean isUsed = userVoucherRepository.isVoucherCodeUsedByUser(user.getId(), code);
        if (isUsed) {
            throw new IllegalArgumentException("Bạn đã sử dụng mã ưu đãi '" + code + "' rồi và không thể dùng lại.");
        }

        // Kiểm tra ngày hết hạn
        if (voucher.getExpiry() != null && !voucher.getExpiry().isBlank()) {
            try {
                LocalDate exp = LocalDate.parse(voucher.getExpiry().trim());
                if (exp.isBefore(LocalDate.now())) {
                    throw new IllegalArgumentException("Mã giảm giá '" + code + "' đã hết hạn vào ngày " + voucher.getExpiry());
                }
            } catch (DateTimeParseException ignored) {
            }
        }

        // Kiểm tra giá trị đơn hàng tối thiểu
        Double minOrder = voucher.getMinOrderValue();
        if (minOrder != null && minOrder > 0 && orderTotal < minOrder) {
            String formattedMin = String.format("%,.0f", minOrder).replace(',', '.');
            throw new IllegalArgumentException("Mã '" + code + "' chỉ áp dụng cho đơn hàng từ " + formattedMin + "₫.");
        }

        // Tính toán số tiền được giảm
        double discount = 0.0;
        if ("FREESHIP".equalsIgnoreCase(voucher.getCode())) {
            // FREESHIP miễn giảm 30.000đ phí vận chuyển
            discount = 30000.0;
        } else if (voucher.getDiscountPercent() != null && voucher.getDiscountPercent() > 0) {
            discount = (orderTotal * voucher.getDiscountPercent()) / 100.0;
        } else if (voucher.getDiscountAmount() != null && voucher.getDiscountAmount() > 0) {
            discount = voucher.getDiscountAmount();
        }

        discount = Math.min(discount, orderTotal);
        double finalTotal = Math.max(0.0, orderTotal - discount);
        String formattedDiscount = String.format("%,.0f", discount).replace(',', '.');

        String successMsg = "FREESHIP".equalsIgnoreCase(voucher.getCode())
                ? "Áp dụng thành công mã FREESHIP (Miễn giảm 30.000₫ phí giao hàng)!"
                : "Áp dụng thành công mã " + voucher.getCode() + " (Giảm " + formattedDiscount + "₫)!";

        return new ValidateVoucherResponse(
                true,
                voucher.getCode(),
                voucher.getTitle(),
                voucher.getDescription(),
                discount,
                finalTotal,
                successMsg
        );
    }

    /**
     * Tự thêm/lưu 1 mã voucher vào ví của tài khoản (Redeem)
     * @param userEmail Email tài khoản
     * @param rawCode Mã voucher cần lưu
     * @return Thông tin voucher vừa lưu
     */
    @Transactional
    public VoucherResponseDto redeemVoucher(String userEmail, String rawCode) {
        if (rawCode == null || rawCode.isBlank()) {
            throw new IllegalArgumentException("Vui lòng nhập mã ưu đãi.");
        }

        User user = userRepository.findByEmail(userEmail.trim().toLowerCase())
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy người dùng."));

        String code = rawCode.trim().toUpperCase();

        Voucher voucher = voucherRepository.findByCode(code)
                .orElseThrow(() -> new IllegalArgumentException("Mã ưu đãi không tồn tại hoặc đã hết hiệu lực."));

        if (Boolean.FALSE.equals(voucher.getActive())) {
            throw new IllegalArgumentException("Mã ưu đãi không tồn tại hoặc đã hết hiệu lực.");
        }

        // Kiểm tra xem user đã sở hữu voucher này chưa (dù đã dùng hay chưa)
        boolean alreadyHas = userVoucherRepository.existsByUserIdAndVoucherId(user.getId(), voucher.getId());
        if (alreadyHas) {
            throw new IllegalArgumentException("Bạn đã sở hữu mã ưu đãi này rồi.");
        }

        UserVoucher userVoucher = new UserVoucher(user, voucher, null);
        userVoucher = userVoucherRepository.save(userVoucher);

        return VoucherResponseDto.fromUserVoucher(userVoucher);
    }
}

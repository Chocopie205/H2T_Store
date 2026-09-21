package com.h2t.store.dto;

import com.h2t.store.entity.User;
import com.h2t.store.entity.Voucher;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

public class UserResponseDto {

    private Long id;
    private String name;
    private String email;
    private String phone;
    private String avatar;
    private String role;
    private String address;
    private String district;
    private String ward;
    private String province;
    private LocalDateTime createdAt = LocalDateTime.now();
    private Integer points = 0;
    private String membershipTier = "Thành Viên Mới";
    private Double totalSpent = 0.0;
    private String status = "ACTIVE";
    private Boolean isLocked = false;
    private List<VoucherDto> vouchers = new ArrayList<>();

    public UserResponseDto() {
    }

    public static UserResponseDto fromEntity(User user) {
        return fromEntity(user, 0.0);
    }

    public static UserResponseDto fromEntity(User user, Double totalSpent) {
        if (user == null) return null;

        UserResponseDto dto = new UserResponseDto();
        dto.setId(user.getId());
        dto.setName(user.getName());
        dto.setEmail(user.getEmail());
        dto.setPhone(user.getPhone());
        dto.setAvatar(user.getAvatar());
        dto.setRole(user.getRole() != null ? user.getRole().toUpperCase() : "CUSTOMER");
        dto.setAddress(user.getAddress());
        dto.setDistrict(user.getDistrict());
        dto.setWard(user.getWard());
        dto.setProvince(user.getProvince());
        dto.setCreatedAt(user.getCreatedAt());
        dto.setPoints(user.getPoints() != null ? user.getPoints() : 0);
        dto.setMembershipTier(user.getMembershipTier() != null ? user.getMembershipTier() : "Thành Viên Mới");
        dto.setTotalSpent(totalSpent != null ? totalSpent : 0.0);
        dto.setStatus(user.getStatus() != null ? user.getStatus() : "ACTIVE");
        dto.setIsLocked("LOCKED".equalsIgnoreCase(user.getStatus()));

        try {
            if (user.getUserVouchers() != null) {
                dto.setVouchers(user.getUserVouchers().stream()
                        .map(VoucherDto::fromUserVoucher)
                        .filter(java.util.Objects::nonNull)
                        .toList());
            }
        } catch (Exception e) {
            dto.setVouchers(new ArrayList<>());
        }

        return dto;
    }

    public static class VoucherDto {
        private Long id;
        private String code;
        private Integer discountPercent;
        private Double discountAmount;
        private Double minOrderValue;
        private String title;
        private String description;
        private String expiry;
        private Boolean isUsed;

        public static VoucherDto fromUserVoucher(com.h2t.store.entity.UserVoucher uv) {
            if (uv == null || uv.getVoucher() == null) return null;
            Voucher v = uv.getVoucher();
            VoucherDto dto = new VoucherDto();
            dto.setId(v.getId());
            dto.setCode(v.getCode());
            dto.setDiscountPercent(v.getDiscountPercent());
            dto.setDiscountAmount(v.getDiscountAmount());
            dto.setMinOrderValue(v.getMinOrderValue());
            dto.setTitle(v.getTitle());
            dto.setDescription(v.getDescription());
            dto.setExpiry(v.getExpiry());
            dto.setIsUsed(uv.isUsed());
            return dto;
        }

        public static VoucherDto fromEntity(Voucher v) {
            if (v == null) return null;
            VoucherDto dto = new VoucherDto();
            dto.setId(v.getId());
            dto.setCode(v.getCode());
            dto.setDiscountPercent(v.getDiscountPercent());
            dto.setDiscountAmount(v.getDiscountAmount());
            dto.setMinOrderValue(v.getMinOrderValue());
            dto.setTitle(v.getTitle());
            dto.setDescription(v.getDescription());
            dto.setExpiry(v.getExpiry());
            dto.setIsUsed(false);
            return dto;
        }

        public Long getId() {
            return id;
        }

        public void setId(Long id) {
            this.id = id;
        }

        public String getCode() {
            return code;
        }

        public void setCode(String code) {
            this.code = code;
        }

        public Integer getDiscountPercent() {
            return discountPercent;
        }

        public void setDiscountPercent(Integer discountPercent) {
            this.discountPercent = discountPercent;
        }

        public Double getDiscountAmount() {
            return discountAmount;
        }

        public void setDiscountAmount(Double discountAmount) {
            this.discountAmount = discountAmount;
        }

        public Double getMinOrderValue() {
            return minOrderValue;
        }

        public void setMinOrderValue(Double minOrderValue) {
            this.minOrderValue = minOrderValue;
        }

        public String getTitle() {
            return title;
        }

        public void setTitle(String title) {
            this.title = title;
        }

        public String getDescription() {
            return description;
        }

        public void setDescription(String description) {
            this.description = description;
        }

        public String getExpiry() {
            return expiry;
        }

        public void setExpiry(String expiry) {
            this.expiry = expiry;
        }

        public Boolean getIsUsed() {
            return isUsed;
        }

        public void setIsUsed(Boolean isUsed) {
            this.isUsed = isUsed;
        }
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public String getAvatar() {
        return avatar;
    }

    public void setAvatar(String avatar) {
        this.avatar = avatar;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }

    public String getAddress() {
        return address;
    }

    public void setAddress(String address) {
        this.address = address;
    }

    public String getDistrict() {
        return district;
    }

    public void setDistrict(String district) {
        this.district = district;
    }

    public String getWard() {
        return ward;
    }

    public void setWard(String ward) {
        this.ward = ward;
    }

    public String getProvince() {
        return province;
    }

    public void setProvince(String province) {
        this.province = province;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public List<VoucherDto> getVouchers() {
        return vouchers;
    }

    public void setVouchers(List<VoucherDto> vouchers) {
        this.vouchers = vouchers;
    }

    public Integer getPoints() {
        return points != null ? points : 0;
    }

    public void setPoints(Integer points) {
        this.points = points != null ? points : 0;
    }

    public String getMembershipTier() {
        return membershipTier != null ? membershipTier : "Thành Viên Mới";
    }

    public void setMembershipTier(String membershipTier) {
        this.membershipTier = membershipTier != null ? membershipTier : "Thành Viên Mới";
    }

    public Double getTotalSpent() {
        return totalSpent != null ? totalSpent : 0.0;
    }

    public void setTotalSpent(Double totalSpent) {
        this.totalSpent = totalSpent != null ? totalSpent : 0.0;
    }

    public String getStatus() {
        return status != null ? status : "ACTIVE";
    }

    public void setStatus(String status) {
        this.status = status != null ? status : "ACTIVE";
        this.isLocked = "LOCKED".equalsIgnoreCase(this.status);
    }

    public Boolean getIsLocked() {
        return isLocked != null ? isLocked : "LOCKED".equalsIgnoreCase(this.status);
    }

    public void setIsLocked(Boolean isLocked) {
        this.isLocked = Boolean.TRUE.equals(isLocked);
        this.status = this.isLocked ? "LOCKED" : "ACTIVE";
    }
}

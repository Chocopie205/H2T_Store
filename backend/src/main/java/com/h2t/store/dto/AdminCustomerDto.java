package com.h2t.store.dto;

import java.time.LocalDateTime;

public class AdminCustomerDto {

    private Long id;
    private String name;
    private String email;
    private String phone;
    private String avatar;
    private String address;
    private String province;
    private String district;
    private String ward;
    private String fullAddress;
    private LocalDateTime createdAt;
    private Integer totalOrders = 0;
    private Double totalSpent = 0.0;
    private String role;
    private Integer points = 0;
    private String membershipTier = "Thành Viên Mới";
    private String status = "ACTIVE";
    private Boolean isLocked = false;

    public AdminCustomerDto() {
    }

    public AdminCustomerDto(Long id, String name, String email, String phone, String avatar,
                            String address, String province, String district, String ward,
                            String fullAddress, LocalDateTime createdAt, Integer totalOrders, Double totalSpent) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.phone = phone;
        this.avatar = avatar;
        this.address = address;
        this.province = province;
        this.district = district;
        this.ward = ward;
        this.fullAddress = fullAddress;
        this.createdAt = createdAt;
        this.totalOrders = totalOrders;
        this.totalSpent = totalSpent;
        this.role = "CUSTOMER";
        this.points = (int) Math.floor(totalSpent / 10000);
        this.membershipTier = calculateTier(totalSpent);
    }

    public AdminCustomerDto(Long id, String name, String email, String phone, String avatar,
                            String address, String province, String district, String ward,
                            String fullAddress, LocalDateTime createdAt, Integer totalOrders, Double totalSpent, String role) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.phone = phone;
        this.avatar = avatar;
        this.address = address;
        this.province = province;
        this.district = district;
        this.ward = ward;
        this.fullAddress = fullAddress;
        this.createdAt = createdAt;
        this.totalOrders = totalOrders;
        this.totalSpent = totalSpent;
        this.role = role;
        this.points = (int) Math.floor(totalSpent / 10000);
        this.membershipTier = calculateTier(totalSpent);
    }

    public AdminCustomerDto(Long id, String name, String email, String phone, String avatar,
                            String address, String province, String district, String ward,
                            String fullAddress, LocalDateTime createdAt, Integer totalOrders, Double totalSpent, String role,
                            Integer points, String membershipTier) {
        this(id, name, email, phone, avatar, address, province, district, ward, fullAddress, createdAt, totalOrders, totalSpent, role, points, membershipTier, "ACTIVE", false);
    }

    public AdminCustomerDto(Long id, String name, String email, String phone, String avatar,
                            String address, String province, String district, String ward,
                            String fullAddress, LocalDateTime createdAt, Integer totalOrders, Double totalSpent, String role,
                            Integer points, String membershipTier, String status, Boolean isLocked) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.phone = phone;
        this.avatar = avatar;
        this.address = address;
        this.province = province;
        this.district = district;
        this.ward = ward;
        this.fullAddress = fullAddress;
        this.createdAt = createdAt;
        this.totalOrders = totalOrders;
        this.totalSpent = totalSpent;
        this.role = role;
        this.points = points != null ? points : (int) Math.floor(totalSpent / 10000);
        this.membershipTier = (membershipTier != null && !membershipTier.isBlank()) ? membershipTier : calculateTier(totalSpent);
        this.status = (status != null && !status.isBlank()) ? status : (Boolean.TRUE.equals(isLocked) ? "LOCKED" : "ACTIVE");
        this.isLocked = Boolean.TRUE.equals(isLocked) || "LOCKED".equalsIgnoreCase(this.status);
    }

    public static String calculateTier(Double totalSpent) {
        return calculateTier(totalSpent, null);
    }

    public static String calculateTier(Double totalSpent, Integer points) {
        int pts = points != null ? points : 0;
        double spent = totalSpent != null ? totalSpent : 0.0;
        if (pts >= 1000 || spent >= 10000000) return "Bạch Kim (VIP)";
        if (pts >= 500 || spent >= 5000000) return "Hạng Vàng";
        if (pts >= 100 || spent >= 1000000) return "Thân Thiết";
        return "Thành Viên Mới";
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

    public String getAddress() {
        return address;
    }

    public void setAddress(String address) {
        this.address = address;
    }

    public String getProvince() {
        return province;
    }

    public void setProvince(String province) {
        this.province = province;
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

    public String getFullAddress() {
        return fullAddress;
    }

    public void setFullAddress(String fullAddress) {
        this.fullAddress = fullAddress;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public Integer getTotalOrders() {
        return totalOrders;
    }

    public void setTotalOrders(Integer totalOrders) {
        this.totalOrders = totalOrders;
    }

    public Double getTotalSpent() {
        return totalSpent;
    }

    public void setTotalSpent(Double totalSpent) {
        this.totalSpent = totalSpent;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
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
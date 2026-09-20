package com.h2t.store.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "users")
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(unique = true, nullable = false)
    private String email;

    private String phone;

    @JsonIgnore
    private String passwordHash;

    @Column(length = 500)
    private String avatar;

    @Column(nullable = false, length = 20)
    private String role = "CUSTOMER"; // CUSTOMER, ADMIN

    private String address;
    private String district;
    private String ward;
    private String province;

    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "points", nullable = false)
    private Integer points = 0;

    @Column(name = "membership_tier", length = 50)
    private String membershipTier = "Thành Viên Mới";

    @Column(name = "status", length = 20)
    private String status = "ACTIVE"; // ACTIVE, LOCKED

    @OneToMany(mappedBy = "user", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<UserVoucher> userVouchers = new ArrayList<>();

    public User() {
    }

    public User(String name, String email, String phone, String passwordHash, String avatar, String role, String address, String district, String ward, String province) {
        this.name = name;
        this.email = email;
        this.phone = phone;
        this.passwordHash = passwordHash;
        this.avatar = avatar;
        this.role = role != null ? role : "CUSTOMER";
        this.address = address;
        this.district = district;
        this.ward = ward;
        this.province = province;
        this.createdAt = LocalDateTime.now();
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

    public String getPasswordHash() {
        return passwordHash;
    }

    public void setPasswordHash(String passwordHash) {
        this.passwordHash = passwordHash;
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

    public List<UserVoucher> getUserVouchers() {
        return userVouchers;
    }

    public void setUserVouchers(List<UserVoucher> userVouchers) {
        this.userVouchers = userVouchers;
    }

    public void addUserVoucher(UserVoucher userVoucher) {
        userVouchers.add(userVoucher);
        userVoucher.setUser(this);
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
        this.status = (status != null && !status.isBlank()) ? status : "ACTIVE";
    }

    public Boolean getIsLocked() {
        return "LOCKED".equalsIgnoreCase(this.status);
    }
}

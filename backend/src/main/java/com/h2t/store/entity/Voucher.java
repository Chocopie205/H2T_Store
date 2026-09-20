package com.h2t.store.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "vouchers")
public class Voucher {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 50)
    private String code; // ví dụ: "THANHVIENMOI", "FREESHIP", "H2TVIP"

    private String title; // ví dụ: "Ưu Đãi Chào Mừng Thành Viên Mới"

    @Column(columnDefinition = "TEXT")
    private String description;

    private Integer discountPercent; // ví dụ: 20 (giảm 20%), nullable

    private Double discountAmount; // ví dụ: 30000.0 (giảm 30.000₫), nullable

    private Double minOrderValue; // ví dụ: 299000.0 (áp dụng cho đơn từ 299k), nullable

    private String expiry; // ví dụ: "2026-12-31"

    @Column(nullable = false)
    private Boolean active = true;

    public Voucher() {
    }

    public Voucher(String code, String title, String description, Integer discountPercent, Double discountAmount, Double minOrderValue, String expiry, Boolean active) {
        this.code = code;
        this.title = title;
        this.description = description;
        this.discountPercent = discountPercent;
        this.discountAmount = discountAmount;
        this.minOrderValue = minOrderValue;
        this.expiry = expiry;
        this.active = active != null ? active : true;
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

    public String getExpiry() {
        return expiry;
    }

    public void setExpiry(String expiry) {
        this.expiry = expiry;
    }

    public Boolean getActive() {
        return active;
    }

    public void setActive(Boolean active) {
        this.active = active;
    }
}

package com.h2t.store.dto;

import com.h2t.store.entity.UserVoucher;
import com.h2t.store.entity.Voucher;

public class VoucherResponseDto {

    private String code;
    private String title;
    private String description;
    private Integer discountPercent;
    private Double discountAmount;
    private Double minOrderValue;
    private String expiry;
    private Boolean isUsed;

    public VoucherResponseDto() {
    }

    public static VoucherResponseDto fromVoucher(Voucher v) {
        return fromVoucher(v, false);
    }

    public static VoucherResponseDto fromVoucher(Voucher v, boolean isUsed) {
        if (v == null) return null;
        VoucherResponseDto dto = new VoucherResponseDto();
        dto.setCode(v.getCode());
        dto.setTitle(v.getTitle());
        dto.setDescription(v.getDescription());
        dto.setDiscountPercent(v.getDiscountPercent());
        dto.setDiscountAmount(v.getDiscountAmount());
        dto.setMinOrderValue(v.getMinOrderValue());
        dto.setExpiry(v.getExpiry());
        dto.setIsUsed(isUsed);
        return dto;
    }

    public static VoucherResponseDto fromUserVoucher(UserVoucher uv) {
        if (uv == null || uv.getVoucher() == null) return null;
        return fromVoucher(uv.getVoucher(), uv.isUsed());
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

    public Boolean getIsUsed() {
        return isUsed;
    }

    public void setIsUsed(Boolean isUsed) {
        this.isUsed = isUsed;
    }
}

package com.h2t.store.dto;

public class ValidateVoucherResponse {

    private boolean valid;
    private String code;
    private String title;
    private String description;
    private Double discountAmount;
    private Double finalTotal;
    private String message;

    public ValidateVoucherResponse() {
    }

    public ValidateVoucherResponse(boolean valid, String code, String title, String description, Double discountAmount, Double finalTotal, String message) {
        this.valid = valid;
        this.code = code;
        this.title = title;
        this.description = description;
        this.discountAmount = discountAmount;
        this.finalTotal = finalTotal;
        this.message = message;
    }

    public boolean isValid() {
        return valid;
    }

    public void setValid(boolean valid) {
        this.valid = valid;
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

    public Double getDiscountAmount() {
        return discountAmount;
    }

    public void setDiscountAmount(Double discountAmount) {
        this.discountAmount = discountAmount;
    }

    public Double getFinalTotal() {
        return finalTotal;
    }

    public void setFinalTotal(Double finalTotal) {
        this.finalTotal = finalTotal;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }
}

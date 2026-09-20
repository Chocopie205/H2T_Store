package com.h2t.store.dto;

import jakarta.validation.constraints.NotBlank;

public class RedeemVoucherRequest {

    @NotBlank(message = "Vui lòng nhập mã ưu đãi")
    private String code;

    public RedeemVoucherRequest() {
    }

    public RedeemVoucherRequest(String code) {
        this.code = code;
    }

    public String getCode() {
        return code;
    }

    public void setCode(String code) {
        this.code = code;
    }
}

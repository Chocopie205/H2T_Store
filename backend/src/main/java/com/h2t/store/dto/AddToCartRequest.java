package com.h2t.store.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;

public class AddToCartRequest {

    @NotBlank(message = "Mã sản phẩm (productId) không được để trống")
    private String productId;

    private String size;

    private String color;

    @Min(value = 1, message = "Số lượng phải lớn hơn hoặc bằng 1")
    private Integer quantity = 1;

    public AddToCartRequest() {
    }

    public AddToCartRequest(String productId, String size, String color, Integer quantity) {
        this.productId = productId;
        this.size = size;
        this.color = color;
        this.quantity = quantity != null ? quantity : 1;
    }

    public String getProductId() {
        return productId;
    }

    public void setProductId(String productId) {
        this.productId = productId;
    }

    public String getSize() {
        return size;
    }

    public void setSize(String size) {
        this.size = size;
    }

    public String getColor() {
        return color;
    }

    public void setColor(String color) {
        this.color = color;
    }

    public Integer getQuantity() {
        return quantity;
    }

    public void setQuantity(Integer quantity) {
        this.quantity = quantity;
    }
}

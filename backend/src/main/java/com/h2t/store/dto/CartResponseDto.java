package com.h2t.store.dto;

import java.util.ArrayList;
import java.util.List;

public class CartResponseDto {

    private Long id;
    private List<CartItemResponseDto> items = new ArrayList<>();
    private Integer totalQuantity = 0;
    private Integer itemCount = 0;
    private Double subtotal = 0.0;
    private Double shippingFee = 0.0;
    private Double freeShippingThreshold = 499000.0;
    private Double remainingForFreeShip = 499000.0;
    private Double total = 0.0;

    public CartResponseDto() {
    }

    public CartResponseDto(Long id, List<CartItemResponseDto> items, Integer totalQuantity,
                           Integer itemCount, Double subtotal, Double shippingFee,
                           Double freeShippingThreshold, Double remainingForFreeShip, Double total) {
        this.id = id;
        this.items = items != null ? items : new ArrayList<>();
        this.totalQuantity = totalQuantity;
        this.itemCount = itemCount;
        this.subtotal = subtotal;
        this.shippingFee = shippingFee;
        this.freeShippingThreshold = freeShippingThreshold;
        this.remainingForFreeShip = remainingForFreeShip;
        this.total = total;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public List<CartItemResponseDto> getItems() {
        return items;
    }

    public void setItems(List<CartItemResponseDto> items) {
        this.items = items;
    }

    public Integer getTotalQuantity() {
        return totalQuantity;
    }

    public void setTotalQuantity(Integer totalQuantity) {
        this.totalQuantity = totalQuantity;
    }

    public Integer getItemCount() {
        return itemCount;
    }

    public void setItemCount(Integer itemCount) {
        this.itemCount = itemCount;
    }

    public Double getSubtotal() {
        return subtotal;
    }

    public void setSubtotal(Double subtotal) {
        this.subtotal = subtotal;
    }

    public Double getShippingFee() {
        return shippingFee;
    }

    public void setShippingFee(Double shippingFee) {
        this.shippingFee = shippingFee;
    }

    public Double getFreeShippingThreshold() {
        return freeShippingThreshold;
    }

    public void setFreeShippingThreshold(Double freeShippingThreshold) {
        this.freeShippingThreshold = freeShippingThreshold;
    }

    public Double getRemainingForFreeShip() {
        return remainingForFreeShip;
    }

    public void setRemainingForFreeShip(Double remainingForFreeShip) {
        this.remainingForFreeShip = remainingForFreeShip;
    }

    public Double getTotal() {
        return total;
    }

    public void setTotal(Double total) {
        this.total = total;
    }
}

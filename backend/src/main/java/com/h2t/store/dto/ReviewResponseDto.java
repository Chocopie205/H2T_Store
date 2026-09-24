package com.h2t.store.dto;

import java.time.LocalDateTime;

public class ReviewResponseDto {

    private Long id;
    private String productId;
    private String productName;
    private Long userId;
    private String customerName;
    private String avatar;
    private Integer stars;
    private String comment;
    private String category;
    private LocalDateTime createdAt;
    private Boolean approved;
    private Integer helpfulCount = 0;

    public ReviewResponseDto() {
    }

    public ReviewResponseDto(Long id, String productId, String productName, Long userId,
                             String customerName, String avatar, Integer stars,
                             String comment, String category, LocalDateTime createdAt, Boolean approved) {
        this.id = id;
        this.productId = productId;
        this.productName = productName;
        this.userId = userId;
        this.customerName = customerName;
        this.avatar = avatar;
        this.stars = stars;
        this.comment = comment;
        this.category = category;
        this.createdAt = createdAt;
        this.approved = approved;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getProductId() {
        return productId;
    }

    public void setProductId(String productId) {
        this.productId = productId;
    }

    public String getProductName() {
        return productName;
    }

    public void setProductName(String productName) {
        this.productName = productName;
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public String getCustomerName() {
        return customerName;
    }

    public void setCustomerName(String customerName) {
        this.customerName = customerName;
    }

    public String getAvatar() {
        return avatar;
    }

    public void setAvatar(String avatar) {
        this.avatar = avatar;
    }

    public Integer getStars() {
        return stars;
    }

    public void setStars(Integer stars) {
        this.stars = stars;
    }

    public String getComment() {
        return comment;
    }

    public void setComment(String comment) {
        this.comment = comment;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public Boolean getApproved() {
        return approved;
    }

    public void setApproved(Boolean approved) {
        this.approved = approved;
    }

    public Integer getHelpfulCount() {
        return helpfulCount != null ? helpfulCount : 0;
    }

    public void setHelpfulCount(Integer helpfulCount) {
        this.helpfulCount = helpfulCount != null ? helpfulCount : 0;
    }
}
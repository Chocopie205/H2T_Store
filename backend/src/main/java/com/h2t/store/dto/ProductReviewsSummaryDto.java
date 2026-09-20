package com.h2t.store.dto;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

public class ProductReviewsSummaryDto {

    private String productId;
    private Double averageRating = 5.0;
    private Integer totalReviews = 0;
    private Map<Integer, Integer> starCounts = new LinkedHashMap<>();
    private Map<Integer, Integer> starPercentages = new LinkedHashMap<>();
    private List<ReviewResponseDto> reviews = new ArrayList<>();

    public ProductReviewsSummaryDto() {
        for (int i = 5; i >= 1; i--) {
            starCounts.put(i, 0);
            starPercentages.put(i, 0);
        }
    }

    public ProductReviewsSummaryDto(String productId, Double averageRating, Integer totalReviews,
                                   Map<Integer, Integer> starCounts, Map<Integer, Integer> starPercentages,
                                   List<ReviewResponseDto> reviews) {
        this.productId = productId;
        this.averageRating = averageRating;
        this.totalReviews = totalReviews;
        this.starCounts = starCounts != null ? starCounts : new LinkedHashMap<>();
        this.starPercentages = starPercentages != null ? starPercentages : new LinkedHashMap<>();
        this.reviews = reviews != null ? reviews : new ArrayList<>();
    }

    public String getProductId() {
        return productId;
    }

    public void setProductId(String productId) {
        this.productId = productId;
    }

    public Double getAverageRating() {
        return averageRating;
    }

    public void setAverageRating(Double averageRating) {
        this.averageRating = averageRating;
    }

    public Integer getTotalReviews() {
        return totalReviews;
    }

    public void setTotalReviews(Integer totalReviews) {
        this.totalReviews = totalReviews;
    }

    public Map<Integer, Integer> getStarCounts() {
        return starCounts;
    }

    public void setStarCounts(Map<Integer, Integer> starCounts) {
        this.starCounts = starCounts;
    }

    public Map<Integer, Integer> getStarPercentages() {
        return starPercentages;
    }

    public void setStarPercentages(Map<Integer, Integer> starPercentages) {
        this.starPercentages = starPercentages;
    }

    public List<ReviewResponseDto> getReviews() {
        return reviews;
    }

    public void setReviews(List<ReviewResponseDto> reviews) {
        this.reviews = reviews;
    }
}
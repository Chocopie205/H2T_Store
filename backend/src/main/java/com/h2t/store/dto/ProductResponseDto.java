package com.h2t.store.dto;

import com.h2t.store.entity.Product;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

public class ProductResponseDto {

    private String id;
    private String name;
    private Double price;
    private Double originalPrice;
    private String gender;
    private String group;
    private String groupSlug;
    private String subCategory;
    private String subCategoryName;
    private String categoryId;
    private String coverImage;
    private String image;
    private String material;
    private String description;
    private Boolean isNew;
    private Double rating;
    private Integer salesCount;
    private Integer stockQuantity;
    private Boolean active;
    private List<String> sizes = new ArrayList<>();
    private String sizeStock;
    private List<String> colors = new ArrayList<>();
    private List<String> images = new ArrayList<>();
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public ProductResponseDto() {
    }

    public static ProductResponseDto fromEntity(Product product) {
        if (product == null) return null;

        ProductResponseDto dto = new ProductResponseDto();
        dto.setId(product.getId());
        dto.setName(product.getName());
        dto.setPrice(product.getPrice());
        dto.setOriginalPrice(product.getOriginalPrice());
        dto.setGender(product.getGender());
        dto.setGroup(product.getGroup());
        dto.setGroupSlug(product.getGroupSlug());
        dto.setSubCategory(product.getSubCategory());
        dto.setSubCategoryName(product.getSubCategoryName());
        dto.setCategoryId(product.getCategoryId());
        dto.setCoverImage(product.getCoverImage());
        dto.setImage(product.getCoverImage());
        dto.setMaterial(product.getMaterial());
        dto.setDescription(product.getDescription());
        dto.setIsNew(product.getIsNew());
        dto.setRating(product.getRating());
        dto.setSalesCount(product.getSalesCount());
        dto.setStockQuantity(product.getStockQuantity());
        dto.setActive(product.getActive());
        dto.setSizes(product.getSizesList());
        dto.setSizeStock(product.getSizeStock());
        dto.setColors(product.getColorsList());
        dto.setImages(product.getImagesList());
        dto.setCreatedAt(product.getCreatedAt());
        dto.setUpdatedAt(product.getUpdatedAt());

        return dto;
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public Double getPrice() {
        return price;
    }

    public void setPrice(Double price) {
        this.price = price;
    }

    public Double getOriginalPrice() {
        return originalPrice;
    }

    public void setOriginalPrice(Double originalPrice) {
        this.originalPrice = originalPrice;
    }

    public String getGender() {
        return gender;
    }

    public void setGender(String gender) {
        this.gender = gender;
    }

    public String getGroup() {
        return group;
    }

    public void setGroup(String group) {
        this.group = group;
    }

    public String getGroupSlug() {
        return groupSlug;
    }

    public void setGroupSlug(String groupSlug) {
        this.groupSlug = groupSlug;
    }

    public String getSubCategory() {
        return subCategory;
    }

    public void setSubCategory(String subCategory) {
        this.subCategory = subCategory;
    }

    public String getSubCategoryName() {
        return subCategoryName;
    }

    public void setSubCategoryName(String subCategoryName) {
        this.subCategoryName = subCategoryName;
    }

    public String getCoverImage() {
        return coverImage != null && !coverImage.isBlank() ? coverImage : (image != null ? image : (!images.isEmpty() ? images.get(0) : ""));
    }

    public void setCoverImage(String coverImage) {
        this.coverImage = coverImage;
    }

    public String getImage() {
        return image != null && !image.isBlank() ? image : coverImage;
    }

    public void setImage(String image) {
        this.image = image;
    }

    public String getMaterial() {
        return material;
    }

    public void setMaterial(String material) {
        this.material = material;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public Boolean getIsNew() {
        return isNew;
    }

    public void setIsNew(Boolean isNew) {
        this.isNew = isNew;
    }

    public Double getRating() {
        return rating;
    }

    public void setRating(Double rating) {
        this.rating = rating;
    }

    public Integer getSalesCount() {
        return salesCount;
    }

    public void setSalesCount(Integer salesCount) {
        this.salesCount = salesCount;
    }

    public Integer getStockQuantity() {
        return stockQuantity;
    }

    public void setStockQuantity(Integer stockQuantity) {
        this.stockQuantity = stockQuantity;
    }

    public Boolean getActive() {
        return active;
    }

    public void setActive(Boolean active) {
        this.active = active;
    }

    public List<String> getSizes() {
        return sizes;
    }

    public void setSizes(List<String> sizes) {
        this.sizes = sizes;
    }

    public String getSizeStock() {
        return sizeStock;
    }

    public void setSizeStock(String sizeStock) {
        this.sizeStock = sizeStock;
    }

    public List<String> getColors() {
        return colors;
    }

    public void setColors(List<String> colors) {
        this.colors = colors;
    }

    public List<String> getImages() {
        return images;
    }

    public void setImages(List<String> images) {
        this.images = images;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }

    public String getCategoryId() {
        return categoryId;
    }

    public void setCategoryId(String categoryId) {
        this.categoryId = categoryId;
    }
}

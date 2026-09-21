package com.h2t.store.dto;

import java.util.List;

public class UpdateProductAdminRequest {

    private String name;
    private Double price;
    private Double originalPrice;
    private String gender;
    private String group;
    private String groupSlug;
    private String subCategory;
    private String subCategoryName;
    private String categoryId;
    private String image;
    private String material;
    private String description;
    private Boolean isNew;
    private Integer stockQuantity;
    private Boolean active;
    private List<String> sizes;
    private String sizeStock;
    private List<String> colors;
    private List<String> images;

    public UpdateProductAdminRequest() {
    }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public Double getPrice() { return price; }
    public void setPrice(Double price) { this.price = price; }
    public Double getOriginalPrice() { return originalPrice; }
    public void setOriginalPrice(Double originalPrice) { this.originalPrice = originalPrice; }
    public String getGender() { return gender; }
    public void setGender(String gender) { this.gender = gender; }
    public String getGroup() { return group; }
    public void setGroup(String group) { this.group = group; }
    public String getGroupSlug() { return groupSlug; }
    public void setGroupSlug(String groupSlug) { this.groupSlug = groupSlug; }
    public String getSubCategory() { return subCategory; }
    public void setSubCategory(String subCategory) { this.subCategory = subCategory; }
    public String getSubCategoryName() { return subCategoryName; }
    public void setSubCategoryName(String subCategoryName) { this.subCategoryName = subCategoryName; }
    public String getImage() { return image; }
    public void setImage(String image) { this.image = image; }
    public String getMaterial() { return material; }
    public void setMaterial(String material) { this.material = material; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public Boolean getIsNew() { return isNew; }
    public void setIsNew(Boolean isNew) { this.isNew = isNew; }
    public Integer getStockQuantity() { return stockQuantity; }
    public void setStockQuantity(Integer stockQuantity) { this.stockQuantity = stockQuantity; }
    public Boolean getActive() { return active; }
    public void setActive(Boolean active) { this.active = active; }
    public List<String> getSizes() { return sizes; }
    public void setSizes(List<String> sizes) { this.sizes = sizes; }
    public String getSizeStock() { return sizeStock; }
    public void setSizeStock(String sizeStock) { this.sizeStock = sizeStock; }
    public List<String> getColors() { return colors; }
    public void setColors(List<String> colors) { this.colors = colors; }
    public List<String> getImages() { return images; }
    public void setImages(List<String> images) { this.images = images; }
    public String getCategoryId() { return categoryId; }
    public void setCategoryId(String categoryId) { this.categoryId = categoryId; }
}
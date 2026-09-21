package com.h2t.store.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.util.List;

public class CreateProductAdminRequest {

    private String id; // optional, nếu null sẽ tự sinh prod-xxx

    @NotBlank(message = "Tên sản phẩm không được để trống")
    private String name;

    @NotNull(message = "Giá sản phẩm không được để trống")
    @Min(value = 0, message = "Giá sản phẩm không được âm")
    private Double price;

    private Double originalPrice;
    private String gender; // MEN, WOMEN, UNISEX
    private String group;
    private String groupSlug;
    private String subCategory;
    private String subCategoryName;
    private String categoryId;
    private String image;
    private String material;
    private String description;
    private Boolean isNew = false;
    private Integer stockQuantity = 100;
    private List<String> sizes;
    private String sizeStock;
    private List<String> colors;
    private List<String> images;

    public CreateProductAdminRequest() {
    }

    public CreateProductAdminRequest(String id, String name, Double price, Double originalPrice,
                                     String gender, String group, String groupSlug,
                                     String subCategory, String subCategoryName, String image,
                                     String material, String description, Boolean isNew,
                                     Integer stockQuantity, List<String> sizes, List<String> colors) {
        this.id = id;
        this.name = name;
        this.price = price;
        this.originalPrice = originalPrice;
        this.gender = gender;
        this.group = group;
        this.groupSlug = groupSlug;
        this.subCategory = subCategory;
        this.subCategoryName = subCategoryName;
        this.image = image;
        this.material = material;
        this.description = description;
        this.isNew = isNew;
        this.stockQuantity = stockQuantity;
        this.sizes = sizes;
        this.colors = colors;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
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
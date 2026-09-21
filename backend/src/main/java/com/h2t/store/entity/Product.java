package com.h2t.store.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

@Entity
@Table(name = "products")
public class Product {

    // ===== ĐỊNH DANH & NỘI DUNG =====
    // id, name, description, material
    // ===== PHÂN LOẠI =====
    // gender, productGroup, groupSlug, subCategory, subCategoryName
    // ===== GIÁ & KHO =====
    // price, originalPrice, stockQuantity, active
    // ===== HÌNH ẢNH & BIẾN THỂ =====
    // images, sizes, colors
    // ===== THỐNG KÊ =====
    // rating, salesCount, isNew
    // ===== THỜI GIAN =====
    // createdAt, updatedAt

    // ===== ĐỊNH DANH & NỘI DUNG =====
    @Id
    private String id; // ví dụ: "prod-01", "prod-02"

    @Column(nullable = false)
    private String name;

    @Column(columnDefinition = "TEXT")
    private String description; // nullable

    private String material; // ví dụ: "Wind-Proof Cotton Blend"

    // ===== PHÂN LOẠI =====
    @Column(length = 20)
    private String gender; // MEN, WOMEN, UNISEX

    @Column(name = "product_group")
    private String group; // ví dụ: "Áo Khoác Nữ"

    private String groupSlug; // ví dụ: "ao-khoac-nu"

    private String subCategory; // ví dụ: "ao-khoac-phao-nu"

    private String subCategoryName; // ví dụ: "Áo Khoác Gió & Phao"

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "category_id")
    private Category category;

    // ===== GIÁ & KHO =====
    @Column(nullable = false)
    private Double price;

    private Double originalPrice; // nullable

    private Integer stockQuantity = 0;

    private Boolean active = true;

    // ===== HÌNH ẢNH & BIẾN THỂ =====
    @Column(columnDefinition = "TEXT")
    private String images; // Chuỗi URL ảnh phân tách bằng dấu phẩy

    @Column(columnDefinition = "TEXT")
    private String sizes; // ví dụ: "S,M,L,XL"

    @Column(name = "size_stock", columnDefinition = "TEXT")
    private String sizeStock; // JSON lưu số lượng theo từng size, ví dụ: {"S":13,"M":13,"L":12,"XL":12}

    @Column(columnDefinition = "TEXT")
    private String colors; // ví dụ: "#FFFFFF,#8FA89B"

    // ===== THỐNG KÊ =====
    private Double rating = 5.0;

    private Integer salesCount = 0;

    @Column(name = "is_new")
    private Boolean isNew = false;

    // ===== THỜI GIAN =====
    private LocalDateTime createdAt = LocalDateTime.now();

    private LocalDateTime updatedAt = LocalDateTime.now();

    public Product() {
    }

    public Product(String id, String name, Double price, Double originalPrice, String gender, 
                   String group, String groupSlug, String subCategory, String subCategoryName, 
                   String images, String material, String description, Boolean isNew, 
                   Double rating, Integer salesCount, Integer stockQuantity, Boolean active) {
        this.id = id;
        this.name = name;
        this.price = price;
        this.originalPrice = originalPrice;
        this.gender = gender;
        this.group = group;
        this.groupSlug = groupSlug;
        this.subCategory = subCategory;
        this.subCategoryName = subCategoryName;
        this.images = images;
        this.material = material;
        this.description = description;
        this.isNew = isNew;
        this.rating = rating;
        this.salesCount = salesCount;
        this.stockQuantity = stockQuantity;
        this.active = active;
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

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getMaterial() {
        return material;
    }

    public void setMaterial(String material) {
        this.material = material;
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

    public Category getCategory() {
        return category;
    }

    public void setCategory(Category category) {
        this.category = category;
    }

    public String getCategoryId() {
        return category != null ? category.getId() : null;
    }

    public void setCategoryId(String categoryId) {
        if (categoryId != null && !categoryId.isBlank()) {
            Category c = new Category();
            c.setId(categoryId);
            this.category = c;
        } else {
            this.category = null;
        }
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

    public String getImages() {
        return images;
    }

    public void setImages(String images) {
        this.images = images;
    }

    public String getSizes() {
        return sizes;
    }

    public void setSizes(String sizes) {
        this.sizes = sizes;
    }

    public String getColors() {
        return colors;
    }

    public void setColors(String colors) {
        this.colors = colors;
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

    public Boolean getIsNew() {
        return isNew;
    }

    public void setIsNew(Boolean isNew) {
        this.isNew = isNew;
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

    // ===== TIỆN ÍCH HÌNH ẢNH (IMAGES & COVER IMAGE) =====
    public List<String> getImagesList() {
        if (images == null || images.isBlank()) {
            return new ArrayList<>();
        }
        String delimiter = images.contains("|||") ? "\\|\\|\\|" : ",";
        return Arrays.stream(images.split(delimiter))
                .map(String::trim)
                .filter(img -> !img.isEmpty())
                .collect(Collectors.toList());
    }

    public void setImagesList(List<String> imgList) {
        if (imgList == null || imgList.isEmpty()) {
            this.images = "";
        } else {
            boolean hasSpecial = imgList.stream().anyMatch(img -> img != null && (img.contains(",") || img.startsWith("data:")));
            this.images = String.join(hasSpecial ? "|||" : ",", imgList);
        }
    }

    public String getCoverImage() {
        List<String> list = getImagesList();
        return list.isEmpty() ? "" : list.get(0);
    }

    // Alias hỗ trợ tương thích ngược cho các luồng cart, order, v.v.
    public String getImage() {
        return getCoverImage();
    }

    public void setImage(String img) {
        if (img != null && !img.isBlank()) {
            List<String> list = getImagesList();
            if (list.isEmpty()) {
                this.images = img.trim();
            } else {
                list.set(0, img.trim());
                setImagesList(list);
            }
        }
    }

    public void addImage(String imgUrl) {
        if (imgUrl != null && !imgUrl.isBlank()) {
            List<String> list = getImagesList();
            if (!list.contains(imgUrl.trim())) {
                list.add(imgUrl.trim());
                setImagesList(list);
            }
        }
    }

    // ===== TIỆN ÍCH BIẾN THỂ (SIZES & COLORS) =====
    public List<String> getSizesList() {
        if (sizes == null || sizes.isBlank()) return new ArrayList<>();
        return Arrays.stream(sizes.split(","))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .collect(Collectors.toList());
    }

    public void setSizesList(List<String> sizeList) {
        if (sizeList == null || sizeList.isEmpty()) {
            this.sizes = "";
        } else {
            this.sizes = String.join(",", sizeList);
        }
    }

    public List<String> getColorsList() {
        if (colors == null || colors.isBlank()) return new ArrayList<>();
        return Arrays.stream(colors.split(","))
                .map(String::trim)
                .filter(c -> !c.isEmpty())
                .collect(Collectors.toList());
    }

    public void setColorsList(List<String> colorList) {
        if (colorList == null || colorList.isEmpty()) {
            this.colors = "";
        } else {
            this.colors = String.join(",", colorList);
        }
    }

    public void addSize(String size) {
        if (size != null && !size.isBlank()) {
            List<String> list = getSizesList();
            if (!list.contains(size.trim())) {
                list.add(size.trim());
                setSizesList(list);
            }
        }
    }

    public String getSizeStock() {
        return sizeStock;
    }

    public void setSizeStock(String sizeStock) {
        this.sizeStock = sizeStock;
    }

    public void addColor(String colorHex) {
        if (colorHex != null && !colorHex.isBlank()) {
            List<String> list = getColorsList();
            if (!list.contains(colorHex.trim())) {
                list.add(colorHex.trim());
                setColorsList(list);
            }
        }
    }
}

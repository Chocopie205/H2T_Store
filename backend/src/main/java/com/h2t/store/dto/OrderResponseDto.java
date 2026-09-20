package com.h2t.store.dto;

import com.h2t.store.entity.OrderStatus;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

public class OrderResponseDto {

    private String id;
    private Long userId;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private LocalDateTime completedAt;
    private OrderStatus status;
    private String statusLabel;

    private CustomerInfo customer;
    private List<OrderItemInfo> items = new ArrayList<>();
    private ShippingInfo shipping;
    private PaymentInfo payment;
    private OrderSummary summary;

    public OrderResponseDto() {
    }

    public OrderResponseDto(String id, Long userId, LocalDateTime createdAt, LocalDateTime updatedAt,
                            LocalDateTime completedAt, OrderStatus status, String statusLabel,
                            CustomerInfo customer, List<OrderItemInfo> items, ShippingInfo shipping,
                            PaymentInfo payment, OrderSummary summary) {
        this.id = id;
        this.userId = userId;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
        this.completedAt = completedAt;
        this.status = status;
        this.statusLabel = statusLabel;
        this.customer = customer;
        this.items = items != null ? items : new ArrayList<>();
        this.shipping = shipping;
        this.payment = payment;
        this.summary = summary;
    }

    // --- Inner Classes for Nested Structures ---

    public static class CustomerInfo {
        private String fullName;
        private String phone;
        private String email;
        private String province;
        private String district;
        private String ward;
        private String address;
        private String fullAddress;
        private String notes;

        public CustomerInfo() {}

        public CustomerInfo(String fullName, String phone, String email, String province,
                            String district, String ward, String address, String fullAddress, String notes) {
            this.fullName = fullName;
            this.phone = phone;
            this.email = email;
            this.province = province;
            this.district = district;
            this.ward = ward;
            this.address = address;
            this.fullAddress = fullAddress;
            this.notes = notes;
        }

        public String getFullName() { return fullName; }
        public void setFullName(String fullName) { this.fullName = fullName; }
        public String getPhone() { return phone; }
        public void setPhone(String phone) { this.phone = phone; }
        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
        public String getProvince() { return province; }
        public void setProvince(String province) { this.province = province; }
        public String getDistrict() { return district; }
        public void setDistrict(String district) { this.district = district; }
        public String getWard() { return ward; }
        public void setWard(String ward) { this.ward = ward; }
        public String getAddress() { return address; }
        public void setAddress(String address) { this.address = address; }
        public String getFullAddress() { return fullAddress; }
        public void setFullAddress(String fullAddress) { this.fullAddress = fullAddress; }
        public String getNotes() { return notes; }
        public void setNotes(String notes) { this.notes = notes; }
    }

    public static class OrderItemInfo {
        private Long id;
        private String productId;
        private String name;
        private Double price;
        private Integer quantity;
        private String size;
        private String color;
        private String image;
        private Double itemTotal;

        public OrderItemInfo() {}

        public OrderItemInfo(Long id, String productId, String name, Double price, Integer quantity,
                             String size, String color, String image, Double itemTotal) {
            this.id = id;
            this.productId = productId;
            this.name = name;
            this.price = price;
            this.quantity = quantity;
            this.size = size;
            this.color = color;
            this.image = image;
            this.itemTotal = itemTotal;
        }

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getProductId() { return productId; }
        public void setProductId(String productId) { this.productId = productId; }
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public Double getPrice() { return price; }
        public void setPrice(Double price) { this.price = price; }
        public Integer getQuantity() { return quantity; }
        public void setQuantity(Integer quantity) { this.quantity = quantity; }
        public String getSize() { return size; }
        public void setSize(String size) { this.size = size; }
        public String getColor() { return color; }
        public void setColor(String color) { this.color = color; }
        public String getImage() { return image; }
        public void setImage(String image) { this.image = image; }
        public Double getItemTotal() { return itemTotal; }
        public void setItemTotal(Double itemTotal) { this.itemTotal = itemTotal; }
    }

    public static class ShippingInfo {
        private String method;
        private String label;
        private Double fee;
        private String estimatedDays;

        public ShippingInfo() {}

        public ShippingInfo(String method, String label, Double fee, String estimatedDays) {
            this.method = method;
            this.label = label;
            this.fee = fee;
            this.estimatedDays = estimatedDays;
        }

        public String getMethod() { return method; }
        public void setMethod(String method) { this.method = method; }
        public String getLabel() { return label; }
        public void setLabel(String label) { this.label = label; }
        public Double getFee() { return fee; }
        public void setFee(Double fee) { this.fee = fee; }
        public String getEstimatedDays() { return estimatedDays; }
        public void setEstimatedDays(String estimatedDays) { this.estimatedDays = estimatedDays; }
    }

    public static class PaymentInfo {
        private String method;
        private String label;
        private Boolean isPaid;

        public PaymentInfo() {}

        public PaymentInfo(String method, String label, Boolean isPaid) {
            this.method = method;
            this.label = label;
            this.isPaid = isPaid;
        }

        public String getMethod() { return method; }
        public void setMethod(String method) { this.method = method; }
        public String getLabel() { return label; }
        public void setLabel(String label) { this.label = label; }
        public Boolean getIsPaid() { return isPaid; }
        public void setIsPaid(Boolean isPaid) { this.isPaid = isPaid; }
    }

    public static class OrderSummary {
        private Double subtotal;
        private Double discount;
        private Double shippingFee;
        private Double total;
        private String voucherCode;
        private String voucherTitle;

        public OrderSummary() {}

        public OrderSummary(Double subtotal, Double discount, Double shippingFee, Double total,
                            String voucherCode, String voucherTitle) {
            this.subtotal = subtotal;
            this.discount = discount;
            this.shippingFee = shippingFee;
            this.total = total;
            this.voucherCode = voucherCode;
            this.voucherTitle = voucherTitle;
        }

        public Double getSubtotal() { return subtotal; }
        public void setSubtotal(Double subtotal) { this.subtotal = subtotal; }
        public Double getDiscount() { return discount; }
        public void setDiscount(Double discount) { this.discount = discount; }
        public Double getShippingFee() { return shippingFee; }
        public void setShippingFee(Double shippingFee) { this.shippingFee = shippingFee; }
        public Double getTotal() { return total; }
        public void setTotal(Double total) { this.total = total; }
        public String getVoucherCode() { return voucherCode; }
        public void setVoucherCode(String voucherCode) { this.voucherCode = voucherCode; }
        public String getVoucherTitle() { return voucherTitle; }
        public void setVoucherTitle(String voucherTitle) { this.voucherTitle = voucherTitle; }
    }

    // --- Getters & Setters ---

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }

    public LocalDateTime getCompletedAt() { return completedAt; }
    public void setCompletedAt(LocalDateTime completedAt) { this.completedAt = completedAt; }

    public OrderStatus getStatus() { return status; }
    public void setStatus(OrderStatus status) { this.status = status; }

    public String getStatusLabel() { return statusLabel; }
    public void setStatusLabel(String statusLabel) { this.statusLabel = statusLabel; }

    public CustomerInfo getCustomer() { return customer; }
    public void setCustomer(CustomerInfo customer) { this.customer = customer; }

    public List<OrderItemInfo> getItems() { return items; }
    public void setItems(List<OrderItemInfo> items) { this.items = items; }

    public ShippingInfo getShipping() { return shipping; }
    public void setShipping(ShippingInfo shipping) { this.shipping = shipping; }

    public PaymentInfo getPayment() { return payment; }
    public void setPayment(PaymentInfo payment) { this.payment = payment; }

    public OrderSummary getSummary() { return summary; }
    public void setSummary(OrderSummary summary) { this.summary = summary; }
}
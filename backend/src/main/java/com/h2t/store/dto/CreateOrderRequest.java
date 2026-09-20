package com.h2t.store.dto;

import jakarta.validation.constraints.NotBlank;
import java.util.List;

public class CreateOrderRequest {

    @NotBlank(message = "Họ và tên người nhận không được để trống")
    private String fullName;

    @NotBlank(message = "Số điện thoại người nhận không được để trống")
    private String phone;

    private String email;
    private String province;
    private String district;
    private String ward;
    private String address;
    private String notes;

    private String shippingMethod = "standard"; // standard, express
    private String paymentMethod = "cod";       // cod, bank_transfer, momo
    private String voucherCode;

    // Danh sách items nếu đặt trực tiếp / mua ngay / khách vãng lai
    private List<CreateOrderItemRequest> items;

    public CreateOrderRequest() {
    }

    public CreateOrderRequest(String fullName, String phone, String email, String province,
                              String district, String ward, String address, String notes,
                              String shippingMethod, String paymentMethod, String voucherCode,
                              List<CreateOrderItemRequest> items) {
        this.fullName = fullName;
        this.phone = phone;
        this.email = email;
        this.province = province;
        this.district = district;
        this.ward = ward;
        this.address = address;
        this.notes = notes;
        this.shippingMethod = shippingMethod != null ? shippingMethod : "standard";
        this.paymentMethod = paymentMethod != null ? paymentMethod : "cod";
        this.voucherCode = voucherCode;
        this.items = items;
    }

    public String getFullName() {
        return fullName;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getProvince() {
        return province;
    }

    public void setProvince(String province) {
        this.province = province;
    }

    public String getDistrict() {
        return district;
    }

    public void setDistrict(String district) {
        this.district = district;
    }

    public String getWard() {
        return ward;
    }

    public void setWard(String ward) {
        this.ward = ward;
    }

    public String getAddress() {
        return address;
    }

    public void setAddress(String address) {
        this.address = address;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }

    public String getShippingMethod() {
        return shippingMethod;
    }

    public void setShippingMethod(String shippingMethod) {
        this.shippingMethod = shippingMethod;
    }

    public String getPaymentMethod() {
        return paymentMethod;
    }

    public void setPaymentMethod(String paymentMethod) {
        this.paymentMethod = paymentMethod;
    }

    public String getVoucherCode() {
        return voucherCode;
    }

    public void setVoucherCode(String voucherCode) {
        this.voucherCode = voucherCode;
    }

    public List<CreateOrderItemRequest> getItems() {
        return items;
    }

    public void setItems(List<CreateOrderItemRequest> items) {
        this.items = items;
    }
}
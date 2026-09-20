package com.h2t.store.dto;

public class UpdateProfileRequest {

    private String name;
    private String phone;
    private String address;
    private String district;
    private String ward;
    private String province;

    public UpdateProfileRequest() {
    }

    public UpdateProfileRequest(String name, String phone, String address, String district, String ward, String province) {
        this.name = name;
        this.phone = phone;
        this.address = address;
        this.district = district;
        this.ward = ward;
        this.province = province;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public String getAddress() {
        return address;
    }

    public void setAddress(String address) {
        this.address = address;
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

    public String getProvince() {
        return province;
    }

    public void setProvince(String province) {
        this.province = province;
    }
}

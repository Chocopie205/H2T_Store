package com.h2t.store.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "employees")
public class Employee {

    @Id
    @Column(length = 50)
    private String id; // NV-001, NV-002...

    @Column(nullable = false, length = 100)
    private String name;

    @Column(nullable = false, length = 100)
    private String email;

    @Column(length = 30)
    private String phone;

    @Column(length = 100)
    private String role;

    @Column(length = 100)
    private String department;

    @Column(length = 100)
    private String shift;

    @Column(length = 30)
    private String status = "ACTIVE"; // 'ACTIVE' | 'OFF' | 'LOCKED'

    @Column(name = "start_date", length = 50)
    private String startDate;

    @Column(length = 50)
    private String rating = "5.0 ⭐";

    @Column(name = "created_at")
    private LocalDateTime createdAt = LocalDateTime.now();

    public Employee() {
    }

    public Employee(String id, String name, String email, String phone, String role,
                    String department, String shift, String status, String startDate, String rating) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.phone = phone;
        this.role = role;
        this.department = department;
        this.shift = shift;
        this.status = status != null ? status : "ACTIVE";
        this.startDate = startDate;
        this.rating = rating != null ? rating : "5.0 ⭐";
        this.createdAt = LocalDateTime.now();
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

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }

    public String getDepartment() {
        return department;
    }

    public void setDepartment(String department) {
        this.department = department;
    }

    public String getShift() {
        return shift;
    }

    public void setShift(String shift) {
        this.shift = shift;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getStartDate() {
        return startDate;
    }

    public void setStartDate(String startDate) {
        this.startDate = startDate;
    }

    public String getRating() {
        return rating;
    }

    public void setRating(String rating) {
        this.rating = rating;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}

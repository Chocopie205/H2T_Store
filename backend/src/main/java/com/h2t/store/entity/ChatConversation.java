package com.h2t.store.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "chat_conversations")
public class ChatConversation {

    @Id
    @Column(length = 50)
    private String id;

    @Column(name = "user_id")
    private Long userId;

    @Column(name = "customer_name", length = 100)
    private String customerName;

    @Column(name = "customer_email", length = 100)
    private String customerEmail;

    @Column(name = "customer_phone", length = 30)
    private String customerPhone;

    @Column(name = "customer_tier", length = 50)
    private String customerTier = "Thành Viên Mới";

    @Column(length = 100)
    private String topic = "Tư Vấn Sản Phẩm & Đơn Hàng";

    @Column(length = 30)
    private String status = "ACTIVE"; // UNREAD, ACTIVE, RESOLVED

    @Column(name = "last_message", columnDefinition = "TEXT")
    private String lastMessage;

    @Column(name = "last_updated")
    private LocalDateTime lastUpdated = LocalDateTime.now();

    @Column(name = "unread_count_admin")
    private Integer unreadCountAdmin = 0;

    @Column(name = "unread_count_customer")
    private Integer unreadCountCustomer = 0;

    public ChatConversation() {
    }

    public ChatConversation(String id, Long userId, String customerName, String customerEmail, String customerPhone, String customerTier) {
        this.id = id;
        this.userId = userId;
        this.customerName = customerName;
        this.customerEmail = customerEmail;
        this.customerPhone = customerPhone;
        this.customerTier = customerTier != null ? customerTier : "Thành Viên Mới";
        this.topic = "Tư Vấn Sản Phẩm & Đơn Hàng";
        this.status = "ACTIVE";
        this.lastUpdated = LocalDateTime.now();
        this.unreadCountAdmin = 0;
        this.unreadCountCustomer = 0;
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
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

    public String getCustomerEmail() {
        return customerEmail;
    }

    public void setCustomerEmail(String customerEmail) {
        this.customerEmail = customerEmail;
    }

    public String getCustomerPhone() {
        return customerPhone;
    }

    public void setCustomerPhone(String customerPhone) {
        this.customerPhone = customerPhone;
    }

    public String getCustomerTier() {
        return customerTier;
    }

    public void setCustomerTier(String customerTier) {
        this.customerTier = customerTier;
    }

    public String getTopic() {
        return topic;
    }

    public void setTopic(String topic) {
        this.topic = topic;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getLastMessage() {
        return lastMessage;
    }

    public void setLastMessage(String lastMessage) {
        this.lastMessage = lastMessage;
    }

    public LocalDateTime getLastUpdated() {
        return lastUpdated;
    }

    public void setLastUpdated(LocalDateTime lastUpdated) {
        this.lastUpdated = lastUpdated;
    }

    public Integer getUnreadCountAdmin() {
        return unreadCountAdmin;
    }

    public void setUnreadCountAdmin(Integer unreadCountAdmin) {
        this.unreadCountAdmin = unreadCountAdmin;
    }

    public Integer getUnreadCountCustomer() {
        return unreadCountCustomer;
    }

    public void setUnreadCountCustomer(Integer unreadCountCustomer) {
        this.unreadCountCustomer = unreadCountCustomer;
    }
}

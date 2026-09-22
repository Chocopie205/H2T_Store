package com.h2t.store.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "support_tickets")
public class SupportTicket {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "ticket_code", length = 50)
    private String ticketCode;

    @Column(nullable = false, length = 100)
    private String name;

    @Column(length = 100)
    private String email;

    @Column(length = 30)
    private String phone;

    @Column(length = 50)
    private String topic;

    @Column(columnDefinition = "TEXT", nullable = false)
    private String message;

    @Column(length = 30)
    private String status = "open"; // open, replied, closed

    @Column(name = "created_at")
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "admin_reply", columnDefinition = "TEXT")
    private String adminReply;

    @Column(name = "replied_at")
    private LocalDateTime repliedAt;

    @Column(name = "replied_by", length = 100)
    private String repliedBy;

    public SupportTicket() {
    }

    public SupportTicket(String ticketCode, String name, String email, String phone, String topic, String message) {
        this.ticketCode = ticketCode;
        this.name = name;
        this.email = email;
        this.phone = phone;
        this.topic = topic;
        this.message = message;
        this.status = "open";
        this.createdAt = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getTicketCode() {
        return ticketCode;
    }

    public void setTicketCode(String ticketCode) {
        this.ticketCode = ticketCode;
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

    public String getTopic() {
        return topic;
    }

    public void setTopic(String topic) {
        this.topic = topic;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public String getAdminReply() {
        return adminReply;
    }

    public void setAdminReply(String adminReply) {
        this.adminReply = adminReply;
    }

    public LocalDateTime getRepliedAt() {
        return repliedAt;
    }

    public void setRepliedAt(LocalDateTime repliedAt) {
        this.repliedAt = repliedAt;
    }

    public String getRepliedBy() {
        return repliedBy;
    }

    public void setRepliedBy(String repliedBy) {
        this.repliedBy = repliedBy;
    }

    @Transient
    public java.util.List<java.util.Map<String, Object>> getReplies() {
        java.util.List<java.util.Map<String, Object>> list = new java.util.ArrayList<>();
        if (this.adminReply != null && !this.adminReply.trim().isEmpty()) {
            java.util.Map<String, Object> r = new java.util.HashMap<>();
            r.put("id", this.id != null ? this.id : 1L);
            r.put("sender", "agent");
            r.put("senderName", this.repliedBy != null ? this.repliedBy : "H2T Support");
            r.put("text", this.adminReply);
            r.put("createdAt", this.repliedAt != null ? this.repliedAt : this.createdAt);
            list.add(r);
        }
        return list;
    }
}

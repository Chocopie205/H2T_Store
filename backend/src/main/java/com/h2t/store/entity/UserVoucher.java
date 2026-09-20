package com.h2t.store.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(
    name = "user_vouchers",
    uniqueConstraints = {
        @UniqueConstraint(name = "uk_user_voucher", columnNames = {"user_id", "voucher_id"})
    }
)
public class UserVoucher {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "voucher_id", nullable = false)
    private Voucher voucher;

    @Column(name = "used_at")
    private LocalDateTime usedAt; // NULL nếu chưa dùng, có ngày giờ nếu đã dùng

    public UserVoucher() {
    }

    public UserVoucher(User user, Voucher voucher) {
        this.user = user;
        this.voucher = voucher;
        this.usedAt = null; // Mặc định trong ví khi mới cấp: chưa dùng
    }

    public UserVoucher(User user, Voucher voucher, LocalDateTime usedAt) {
        this.user = user;
        this.voucher = voucher;
        this.usedAt = usedAt;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }

    public Voucher getVoucher() {
        return voucher;
    }

    public void setVoucher(Voucher voucher) {
        this.voucher = voucher;
    }

    public LocalDateTime getUsedAt() {
        return usedAt;
    }

    public void setUsedAt(LocalDateTime usedAt) {
        this.usedAt = usedAt;
    }

    public boolean isUsed() {
        return this.usedAt != null;
    }
}

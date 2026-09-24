package com.h2t.store.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "user_membership")
public class UserMembership {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", unique = true, nullable = false)
    private User user;

    @Column(name = "points", nullable = false)
    private Integer points = 0;

    @Column(name = "bonus_points", nullable = false)
    private Integer bonusPoints = 0;

    @Column(name = "spent_points", nullable = false)
    private Integer spentPoints = 0;

    @Column(name = "total_spent", nullable = false)
    private Double totalSpent = 0.0;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt = LocalDateTime.now();

    public UserMembership() {
    }

    public UserMembership(User user, Integer points, Integer bonusPoints, Integer spentPoints, Double totalSpent) {
        this.user = user;
        this.points = points != null ? points : 0;
        this.bonusPoints = bonusPoints != null ? bonusPoints : 0;
        this.spentPoints = spentPoints != null ? spentPoints : 0;
        this.totalSpent = totalSpent != null ? totalSpent : 0.0;
        this.updatedAt = LocalDateTime.now();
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

    public Integer getPoints() {
        return points;
    }

    public void setPoints(Integer points) {
        this.points = points;
    }

    public Integer getBonusPoints() {
        return bonusPoints;
    }

    public void setBonusPoints(Integer bonusPoints) {
        this.bonusPoints = bonusPoints;
    }

    public Integer getSpentPoints() {
        return spentPoints;
    }

    public void setSpentPoints(Integer spentPoints) {
        this.spentPoints = spentPoints;
    }

    public Double getTotalSpent() {
        return totalSpent;
    }

    public void setTotalSpent(Double totalSpent) {
        this.totalSpent = totalSpent;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }
}

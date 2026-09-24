package com.h2t.store.service;

import com.h2t.store.entity.OrderStatus;
import com.h2t.store.entity.User;
import com.h2t.store.entity.UserMembership;
import com.h2t.store.repository.OrderRepository;
import com.h2t.store.repository.UserMembershipRepository;
import com.h2t.store.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@Service
public class MembershipService {

    private final UserRepository userRepository;
    private final UserMembershipRepository userMembershipRepository;
    private final OrderRepository orderRepository;

    public MembershipService(UserRepository userRepository,
                             UserMembershipRepository userMembershipRepository,
                             OrderRepository orderRepository) {
        this.userRepository = userRepository;
        this.userMembershipRepository = userMembershipRepository;
        this.orderRepository = orderRepository;
    }

    @Transactional
    public UserMembership getOrCreateMembership(User user) {
        return userMembershipRepository.findByUserId(user.getId())
                .orElseGet(() -> {
                    Double totalSpent = orderRepository.findAll().stream()
                            .filter(o -> (o.getUserId() != null && o.getUserId().equals(user.getId()))
                                    || (o.getCustomerEmail() != null && o.getCustomerEmail().equalsIgnoreCase(user.getEmail())))
                            .filter(o -> o.getStatus() == OrderStatus.COMPLETED)
                            .mapToDouble(o -> o.getTotal() != null ? o.getTotal() : 0.0)
                            .sum();

                    int basePoints = (int) Math.floor(totalSpent / 10000.0);
                    int userPoints = user.getPoints() != null ? user.getPoints() : 0;
                    int finalPoints = Math.max(basePoints, userPoints);

                    UserMembership membership = new UserMembership(user, finalPoints, 0, 0, totalSpent);
                    return userMembershipRepository.save(membership);
                });
    }

    @Transactional
    public Map<String, Object> getMembershipData(String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy người dùng với email: " + userEmail));

        UserMembership membership = getOrCreateMembership(user);

        // Đồng bộ lại totalSpent mới nhất từ orders
        Double totalSpent = orderRepository.findAll().stream()
                .filter(o -> (o.getUserId() != null && o.getUserId().equals(user.getId()))
                        || (o.getCustomerEmail() != null && o.getCustomerEmail().equalsIgnoreCase(user.getEmail())))
                .filter(o -> o.getStatus() == OrderStatus.COMPLETED)
                .mapToDouble(o -> o.getTotal() != null ? o.getTotal() : 0.0)
                .sum();

        int earnedFromOrders = (int) Math.floor(totalSpent / 10000.0);
        int currentPoints = Math.max(0, earnedFromOrders + (membership.getBonusPoints() != null ? membership.getBonusPoints() : 0) - (membership.getSpentPoints() != null ? membership.getSpentPoints() : 0));

        membership.setTotalSpent(totalSpent);
        membership.setPoints(currentPoints);
        membership.setUpdatedAt(LocalDateTime.now());
        userMembershipRepository.save(membership);

        user.setPoints(currentPoints);
        userRepository.save(user);

        Map<String, Object> result = new HashMap<>();
        result.put("points", currentPoints);
        result.put("bonusPoints", membership.getBonusPoints() != null ? membership.getBonusPoints() : 0);
        result.put("spentPoints", membership.getSpentPoints() != null ? membership.getSpentPoints() : 0);
        result.put("totalSpent", totalSpent);
        return result;
    }

    @Transactional
    public Map<String, Object> addPoints(String userEmail, int amount) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy người dùng với email: " + userEmail));

        UserMembership membership = getOrCreateMembership(user);
        int add = Math.max(0, amount);
        membership.setBonusPoints((membership.getBonusPoints() != null ? membership.getBonusPoints() : 0) + add);
        membership.setPoints((membership.getPoints() != null ? membership.getPoints() : 0) + add);
        membership.setUpdatedAt(LocalDateTime.now());
        userMembershipRepository.save(membership);

        user.setPoints(membership.getPoints());
        userRepository.save(user);

        return getMembershipData(userEmail);
    }

    @Transactional
    public Map<String, Object> redeemPoints(String userEmail, int pointsCost) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy người dùng với email: " + userEmail));

        UserMembership membership = getOrCreateMembership(user);
        int cost = Math.max(0, pointsCost);
        if (membership.getPoints() < cost) {
            throw new IllegalArgumentException("Bạn không đủ điểm thưởng để quy đổi");
        }

        membership.setSpentPoints((membership.getSpentPoints() != null ? membership.getSpentPoints() : 0) + cost);
        membership.setPoints(Math.max(0, membership.getPoints() - cost));
        membership.setUpdatedAt(LocalDateTime.now());
        userMembershipRepository.save(membership);

        user.setPoints(membership.getPoints());
        userRepository.save(user);

        return getMembershipData(userEmail);
    }
}

package com.h2t.store.controller;

import com.h2t.store.dto.ApiResponse;
import com.h2t.store.service.MembershipService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/membership")
@CrossOrigin(origins = "*")
public class MembershipController {

    private final MembershipService membershipService;

    public MembershipController(MembershipService membershipService) {
        this.membershipService = membershipService;
    }

    /**
     * GET /api/membership
     * Lấy dữ liệu điểm thưởng và chi tiêu của user hiện tại
     */
    @GetMapping
    public ResponseEntity<ApiResponse<Map<String, Object>>> getMembership(Authentication authentication) {
        if (authentication == null || authentication.getName() == null) {
            return ResponseEntity.status(401).body(ApiResponse.error("Vui lòng đăng nhập để xem thông tin hội viên"));
        }
        try {
            Map<String, Object> data = membershipService.getMembershipData(authentication.getName());
            return ResponseEntity.ok(ApiResponse.success("Lấy thông tin hội viên thành công", data));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    /**
     * POST /api/membership/add-points
     * Cộng điểm thưởng cho user
     */
    @PostMapping("/add-points")
    public ResponseEntity<ApiResponse<Map<String, Object>>> addPoints(
            Authentication authentication,
            @RequestBody Map<String, Object> body) {
        if (authentication == null || authentication.getName() == null) {
            return ResponseEntity.status(401).body(ApiResponse.error("Vui lòng đăng nhập để thực hiện thao tác"));
        }
        int amount = 0;
        if (body != null && body.containsKey("amount")) {
            amount = ((Number) body.get("amount")).intValue();
        }
        try {
            Map<String, Object> data = membershipService.addPoints(authentication.getName(), amount);
            return ResponseEntity.ok(ApiResponse.success("Cộng điểm thành công", data));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    /**
     * POST /api/membership/redeem-points
     * Trừ điểm khi đổi thưởng
     */
    @PostMapping("/redeem-points")
    public ResponseEntity<ApiResponse<Map<String, Object>>> redeemPoints(
            Authentication authentication,
            @RequestBody Map<String, Object> body) {
        if (authentication == null || authentication.getName() == null) {
            return ResponseEntity.status(401).body(ApiResponse.error("Vui lòng đăng nhập để thực hiện thao tác"));
        }
        int pointsCost = 0;
        if (body != null) {
            if (body.containsKey("pointsCost")) {
                pointsCost = ((Number) body.get("pointsCost")).intValue();
            } else if (body.containsKey("points")) {
                pointsCost = ((Number) body.get("points")).intValue();
            }
        }
        try {
            Map<String, Object> data = membershipService.redeemPoints(authentication.getName(), pointsCost);
            return ResponseEntity.ok(ApiResponse.success("Trừ điểm đổi thưởng thành công", data));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }
}

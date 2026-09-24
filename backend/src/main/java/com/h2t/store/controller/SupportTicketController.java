package com.h2t.store.controller;

import com.h2t.store.dto.ApiResponse;
import com.h2t.store.entity.SupportTicket;
import com.h2t.store.service.SupportTicketService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/support/tickets")
@CrossOrigin(origins = "*")
public class SupportTicketController {

    private final SupportTicketService supportTicketService;

    public SupportTicketController(SupportTicketService supportTicketService) {
        this.supportTicketService = supportTicketService;
    }

    /**
     * POST /api/support/tickets
     * Gửi yêu cầu liên hệ / hỗ trợ mới (Lưu trực tiếp vào CSDL SQLite)
     */
    @PostMapping
    public ResponseEntity<ApiResponse<SupportTicket>> createTicket(@RequestBody Map<String, String> body) {
        String name = body.get("name");
        String email = body.get("email");
        String phone = body.get("phone");
        String topic = body.get("topic");
        String message = body.get("message");

        try {
            SupportTicket created = supportTicketService.createTicket(name, email, phone, topic, message);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("Gửi yêu cầu hỗ trợ thành công", created));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    /**
     * GET /api/support/tickets
     * Lấy danh sách ticket của người dùng hiện tại (nếu có đăng nhập hoặc theo email)
     */
    @GetMapping
    public ResponseEntity<ApiResponse<List<SupportTicket>>> getTickets(
            Authentication authentication,
            @RequestParam(required = false) String email) {
        String targetEmail = null;
        if (authentication != null && authentication.getName() != null) {
            targetEmail = authentication.getName();
        } else if (email != null && !email.isBlank()) {
            targetEmail = email.trim();
        }

        if (targetEmail != null) {
            List<SupportTicket> tickets = supportTicketService.getTicketsByEmail(targetEmail);
            return ResponseEntity.ok(ApiResponse.success("Lấy danh sách yêu cầu hỗ trợ thành công", tickets));
        }
        return ResponseEntity.ok(ApiResponse.success("OK", List.of()));
    }

    /**
     * POST /api/support/tickets/{id}/replies
     * Lưu phản hồi / tin nhắn mới vào CSDL SQLite
     */
    @PostMapping("/{id}/replies")
    public ResponseEntity<ApiResponse<Map<String, Object>>> addReply(
            @PathVariable Long id,
            @RequestBody Map<String, String> body) {
        String sender = body.get("sender");
        String senderName = body.get("senderName");
        String text = body.get("text");

        try {
            Map<String, Object> created = supportTicketService.addReply(id, sender, senderName, text);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("Gửi phản hồi thành công", created));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }
}

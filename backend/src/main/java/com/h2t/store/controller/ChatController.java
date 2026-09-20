package com.h2t.store.controller;

import com.h2t.store.dto.ApiResponse;
import com.h2t.store.entity.ChatConversation;
import com.h2t.store.entity.ChatMessage;
import com.h2t.store.entity.User;
import com.h2t.store.repository.UserRepository;
import com.h2t.store.service.ChatService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/chat")
@CrossOrigin(origins = "*")
public class ChatController {

    @Autowired
    private ChatService chatService;

    @Autowired
    private UserRepository userRepository;

    /**
     * GET /api/chat/conversation
     * Lấy hoặc khởi tạo cuộc hội thoại của khách hàng hiện tại
     */
    @GetMapping("/conversation")
    public ResponseEntity<ApiResponse<ChatConversation>> getOrCreateConversation(
            Authentication auth,
            @RequestParam(required = false) String conversationId,
            @RequestParam(required = false) Long userId,
            @RequestParam(required = false) String customerName,
            @RequestParam(required = false) String customerEmail,
            @RequestParam(required = false) String customerPhone,
            @RequestParam(required = false) String topic
    ) {
        Long resolvedUserId = userId;
        String resolvedName = customerName;
        String resolvedEmail = customerEmail;
        String resolvedPhone = customerPhone;
        String resolvedTier = "Thành Viên Mới";

        // Nếu đã xác thực JWT
        if (auth != null && auth.getName() != null) {
            Optional<User> userOpt = userRepository.findByEmail(auth.getName());
            if (userOpt.isPresent()) {
                User u = userOpt.get();
                resolvedUserId = u.getId();
                resolvedEmail = u.getEmail();
                if (resolvedName == null || resolvedName.trim().isEmpty()) {
                    resolvedName = u.getName();
                }
                if (resolvedPhone == null || resolvedPhone.trim().isEmpty()) {
                    resolvedPhone = u.getPhone();
                }
                if (u.getMembershipTier() != null && !u.getMembershipTier().isEmpty()) {
                    resolvedTier = u.getMembershipTier();
                }
            }
        }

        // Nếu có conversationId cụ thể
        if (conversationId != null && !conversationId.trim().isEmpty()) {
            Optional<ChatConversation> opt = chatService.getConversationById(conversationId);
            if (opt.isPresent()) {
                return ResponseEntity.ok(ApiResponse.success("Lấy cuộc hội thoại thành công", opt.get()));
            }
        }

        ChatConversation conv = chatService.getOrCreateConversation(
                resolvedUserId,
                resolvedName,
                resolvedEmail,
                resolvedPhone,
                resolvedTier,
                topic
        );

        return ResponseEntity.ok(ApiResponse.success("Khởi tạo cuộc hội thoại thành công", conv));
    }

    /**
     * GET /api/chat/messages?conversationId=...
     * Lấy toàn bộ tin nhắn của cuộc hội thoại
     */
    @GetMapping("/messages")
    public ResponseEntity<ApiResponse<List<ChatMessage>>> getMessages(
            @RequestParam String conversationId,
            @RequestParam(defaultValue = "customer") String readerType
    ) {
        List<ChatMessage> messages = chatService.getMessages(conversationId, readerType);
        return ResponseEntity.ok(ApiResponse.success("Lấy danh sách tin nhắn thành công", messages));
    }

    /**
     * POST /api/chat/send
     * Khách hàng gửi tin nhắn vào cuộc hội thoại
     */
    @PostMapping("/send")
    public ResponseEntity<ApiResponse<ChatMessage>> sendCustomerMessage(
            Authentication auth,
            @RequestBody Map<String, Object> payload
    ) {
        String conversationId = (String) payload.get("conversationId");
        String message = (String) payload.get("message");
        String name = (String) payload.get("customerName");
        String email = (String) payload.get("customerEmail");
        String phone = (String) payload.get("customerPhone");

        Long userId = null;
        if (payload.get("userId") != null) {
            try {
                userId = Long.valueOf(payload.get("userId").toString());
            } catch (Exception ignored) {}
        }

        if (auth != null && auth.getName() != null) {
            Optional<User> userOpt = userRepository.findByEmail(auth.getName());
            if (userOpt.isPresent()) {
                User u = userOpt.get();
                userId = u.getId();
                email = u.getEmail();
                if (name == null || name.trim().isEmpty()) {
                    name = u.getName();
                }
                if (phone == null || phone.trim().isEmpty()) {
                    phone = u.getPhone();
                }
            }
        }

        if (message == null || message.trim().isEmpty()) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Nội dung tin nhắn không được để trống"));
        }

        ChatMessage savedMsg = chatService.sendCustomerMessage(
                conversationId,
                userId,
                name,
                email,
                phone,
                message
        );

        return ResponseEntity.ok(ApiResponse.success("Gửi tin nhắn thành công", savedMsg));
    }

    // ==========================================
    // ADMIN ENDPOINTS
    // ==========================================

    /**
     * GET /api/chat/admin/conversations hoặc /api/admin/chat/conversations
     * Admin lấy danh sách toàn bộ cuộc hội thoại
     */
    @GetMapping({"/admin/conversations", "/admin/conversations/"})
    public ResponseEntity<ApiResponse<List<ChatConversation>>> getAdminConversations() {
        List<ChatConversation> list = chatService.getAllConversations();
        return ResponseEntity.ok(ApiResponse.success("Lấy danh sách hội thoại admin thành công", list));
    }

    /**
     * GET /api/chat/admin/conversations/{id}/messages
     * Admin xem tin nhắn cuộc hội thoại
     */
    @GetMapping("/admin/conversations/{id}/messages")
    public ResponseEntity<ApiResponse<List<ChatMessage>>> getAdminConversationMessages(@PathVariable String id) {
        List<ChatMessage> messages = chatService.getMessages(id, "admin");
        return ResponseEntity.ok(ApiResponse.success("Lấy tin nhắn thành công", messages));
    }

    /**
     * POST /api/chat/admin/conversations/{id}/reply
     * Admin trả lời khách hàng
     */
    @PostMapping("/admin/conversations/{id}/reply")
    public ResponseEntity<ApiResponse<ChatMessage>> replyToCustomer(
            @PathVariable String id,
            @RequestBody Map<String, String> payload
    ) {
        String replyText = payload.get("message");
        String agentName = payload.getOrDefault("agentName", "H2T Support");

        if (replyText == null || replyText.trim().isEmpty()) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Nội dung phản hồi không được để trống"));
        }

        ChatMessage msg = chatService.sendAgentReply(id, agentName, replyText);
        return ResponseEntity.ok(ApiResponse.success("Gửi phản hồi thành công", msg));
    }

    /**
     * PUT /api/chat/admin/conversations/{id}/status
     * Admin cập nhật trạng thái cuộc hội thoại (ACTIVE / RESOLVED)
     */
    @PutMapping("/admin/conversations/{id}/status")
    public ResponseEntity<ApiResponse<ChatConversation>> updateConversationStatus(
            @PathVariable String id,
            @RequestBody Map<String, String> payload
    ) {
        String status = payload.get("status");
        if (status == null || status.trim().isEmpty()) {
            status = "ACTIVE";
        }
        ChatConversation conv = chatService.updateStatus(id, status);
        return ResponseEntity.ok(ApiResponse.success("Cập nhật trạng thái thành công", conv));
    }

    /**
     * DELETE /api/chat/admin/conversations/{id}
     * Admin xóa cuộc hội thoại
     */
    @DeleteMapping("/admin/conversations/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteConversation(@PathVariable String id) {
        chatService.deleteConversation(id);
        return ResponseEntity.ok(ApiResponse.success("Xóa cuộc hội thoại thành công", null));
    }
}

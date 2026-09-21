package com.h2t.store.controller;

import com.h2t.store.dto.ApiResponse;
import com.h2t.store.entity.AiChatMessage;
import com.h2t.store.entity.User;
import com.h2t.store.repository.AiChatMessageRepository;
import com.h2t.store.repository.UserRepository;
import com.h2t.store.service.GeminiAiService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.*;

@RestController
@RequestMapping("/api/ai-chat")
@CrossOrigin(origins = "*")
public class AiChatController {

    private static final Logger log = LoggerFactory.getLogger(AiChatController.class);

    @Autowired
    private AiChatMessageRepository aiChatMessageRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private com.h2t.store.service.IGeminiAiService geminiAiService;

    /**
     * GET /api/ai-chat/history
     * Lấy toàn bộ lịch sử tin nhắn của tài khoản hiện tại (hoặc theo sessionId nếu là khách vãng lai)
     */
    @GetMapping("/history")
    public ResponseEntity<ApiResponse<List<AiChatMessage>>> getChatHistory(
            Authentication auth,
            @RequestParam(required = false) String sessionId
    ) {
        Long userId = resolveUserId(auth);
        List<AiChatMessage> messages;

        if (userId != null) {
            messages = aiChatMessageRepository.findByUserIdOrderByCreatedAtAsc(userId);
        } else if (sessionId != null && !sessionId.trim().isEmpty()) {
            messages = aiChatMessageRepository.findBySessionIdOrderByCreatedAtAsc(sessionId.trim());
        } else {
            messages = Collections.emptyList();
        }

        return ResponseEntity.ok(ApiResponse.success("Tải lịch sử chat thành công", messages));
    }

    /**
     * POST /api/ai-chat/message
     * Gửi tin nhắn đến Gemini AI và nhận phản hồi
     */
    @PostMapping("/message")
    @Transactional
    public ResponseEntity<ApiResponse<Map<String, Object>>> sendMessage(
            Authentication auth,
            @RequestBody Map<String, String> payload
    ) {
        String messageText = payload.get("message");
        String sessionId = payload.get("sessionId");

        if (messageText == null || messageText.trim().isEmpty()) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Nội dung tin nhắn không được để trống"));
        }

        Long userId = resolveUserId(auth);

        // 1. Lưu tin nhắn của người dùng
        AiChatMessage userMessage = new AiChatMessage(
                userId,
                sessionId,
                "user",
                messageText.trim()
        );
        userMessage = aiChatMessageRepository.save(userMessage);

        // 2. Lấy lịch sử chat gần đây của tài khoản này
        List<AiChatMessage> history;
        if (userId != null) {
            history = aiChatMessageRepository.findByUserIdOrderByCreatedAtAsc(userId);
        } else if (sessionId != null && !sessionId.trim().isEmpty()) {
            history = aiChatMessageRepository.findBySessionIdOrderByCreatedAtAsc(sessionId.trim());
        } else {
            history = Collections.emptyList();
        }

        // 3. Gọi Gemini AI xử lý và trả lời
        String aiReplyText = geminiAiService.generateReply(messageText.trim(), history);

        // 4. Lưu câu trả lời của AI vào DB
        AiChatMessage aiMessage = new AiChatMessage(
                userId,
                sessionId,
                "model",
                aiReplyText
        );
        aiMessage = aiChatMessageRepository.save(aiMessage);

        Map<String, Object> result = new HashMap<>();
        result.put("userMessage", userMessage);
        result.put("aiMessage", aiMessage);

        return ResponseEntity.ok(ApiResponse.success("Gửi tin nhắn thành công", result));
    }

    /**
     * DELETE /api/ai-chat/history
     * Xóa sạch lịch sử trò chuyện của tài khoản này để bắt đầu đoạn chat mới
     */
    @DeleteMapping("/history")
    @Transactional
    public ResponseEntity<ApiResponse<String>> clearChatHistory(
            Authentication auth,
            @RequestParam(required = false) String sessionId
    ) {
        Long userId = resolveUserId(auth);
        if (userId != null) {
            aiChatMessageRepository.deleteByUserId(userId);
            return ResponseEntity.ok(ApiResponse.success("Đã làm mới cuộc trò chuyện cho tài khoản"));
        } else if (sessionId != null && !sessionId.trim().isEmpty()) {
            aiChatMessageRepository.deleteBySessionId(sessionId.trim());
            return ResponseEntity.ok(ApiResponse.success("Đã làm mới cuộc trò chuyện cho phiên khách"));
        }
        return ResponseEntity.ok(ApiResponse.success("Không có lịch sử cần xóa"));
    }

    /**
     * GET /api/ai-chat/admin/conversations
     * Dành cho Admin xem danh sách các cuộc trò chuyện của khách hàng với AI
     */
    @GetMapping("/admin/conversations")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getAdminAiConversations() {
        List<Long> userIds = aiChatMessageRepository.findDistinctUserIds();
        List<Map<String, Object>> convList = new ArrayList<>();

        for (Long uid : userIds) {
            List<AiChatMessage> msgs = aiChatMessageRepository.findByUserIdOrderByCreatedAtAsc(uid);
            if (msgs.isEmpty()) continue;

            Optional<User> uOpt = userRepository.findById(uid);
            String name = uOpt.map(User::getName).orElse("Khách Hàng #" + uid);
            String email = uOpt.map(User::getEmail).orElse("Chưa có email");
            String phone = uOpt.map(User::getPhone).orElse("");

            AiChatMessage lastMsg = msgs.get(msgs.size() - 1);

            Map<String, Object> conv = new HashMap<>();
            conv.put("id", "user_" + uid);
            conv.put("userId", uid);
            conv.put("customerName", name);
            conv.put("customerEmail", email);
            conv.put("customerPhone", phone);
            conv.put("lastMessage", lastMsg.getContent());
            conv.put("lastUpdated", lastMsg.getCreatedAt());
            conv.put("status", "ACTIVE");
            conv.put("topic", "Tư vấn thời trang AI");
            conv.put("messageCount", msgs.size());
            convList.add(conv);
        }

        // Cũng lấy thêm danh sách guest sessions (nếu có)
        List<String> guestSessions = aiChatMessageRepository.findDistinctGuestSessionIds();
        for (String sess : guestSessions) {
            List<AiChatMessage> msgs = aiChatMessageRepository.findBySessionIdOrderByCreatedAtAsc(sess);
            if (msgs.isEmpty()) continue;

            AiChatMessage lastMsg = msgs.get(msgs.size() - 1);
            Map<String, Object> conv = new HashMap<>();
            conv.put("id", "guest_" + sess);
            conv.put("userId", null);
            conv.put("customerName", "Khách Vãng Lai (" + (sess.length() > 8 ? sess.substring(0, 8) : sess) + ")");
            conv.put("customerEmail", "Khách chưa đăng nhập");
            conv.put("customerPhone", "");
            conv.put("lastMessage", lastMsg.getContent());
            conv.put("lastUpdated", lastMsg.getCreatedAt());
            conv.put("status", "ACTIVE");
            conv.put("topic", "Tư vấn thời trang AI");
            conv.put("messageCount", msgs.size());
            convList.add(conv);
        }

        // Sắp xếp theo tin nhắn mới nhất lên đầu
        convList.sort((a, b) -> {
            LocalDateTime tA = (LocalDateTime) a.get("lastUpdated");
            LocalDateTime tB = (LocalDateTime) b.get("lastUpdated");
            if (tA == null || tB == null) return 0;
            return tB.compareTo(tA);
        });

        return ResponseEntity.ok(ApiResponse.success("Lấy danh sách chat AI thành công", convList));
    }

    /**
     * GET /api/ai-chat/admin/conversations/{id}/messages
     * Lấy toàn bộ lịch sử tin nhắn của 1 phiên chat cụ thể cho Admin xem
     */
    @GetMapping("/admin/conversations/{id}/messages")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getAdminConversationMessages(@PathVariable String id) {
        List<AiChatMessage> msgs = fetchMessagesById(id);
        List<Map<String, Object>> result = new ArrayList<>();

        for (AiChatMessage m : msgs) {
            Map<String, Object> map = new HashMap<>();
            map.put("id", m.getId());
            map.put("conversationId", id);
            map.put("role", m.getRole());
            map.put("content", m.getContent());
            map.put("messageText", m.getContent());
            map.put("sender", "user".equalsIgnoreCase(m.getRole()) ? "customer" : "agent");
            map.put("senderName", "user".equalsIgnoreCase(m.getRole()) ? "Khách Hàng" : "H2T AI Stylist");
            map.put("createdAt", m.getCreatedAt());
            result.add(map);
        }

        return ResponseEntity.ok(ApiResponse.success("Lấy tin nhắn thành công", result));
    }

    /**
     * POST /api/ai-chat/admin/conversations/{id}/reply
     * Admin có thể gửi phản hồi trực tiếp vào đoạn chat của khách hàng
     */
    @PostMapping("/admin/conversations/{id}/reply")
    @Transactional
    public ResponseEntity<ApiResponse<Map<String, Object>>> sendAdminReply(
            @PathVariable String id,
            @RequestBody Map<String, String> payload
    ) {
        String messageText = payload.get("message");
        String agentName = payload.getOrDefault("agentName", "H2T Support");

        if (messageText == null || messageText.trim().isEmpty()) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Nội dung không được để trống"));
        }

        Long userId = null;
        String sessionId = null;
        if (id.startsWith("user_")) {
            try {
                userId = Long.parseLong(id.replace("user_", ""));
            } catch (NumberFormatException ignored) {}
        } else if (id.startsWith("guest_")) {
            sessionId = id.replace("guest_", "");
        } else {
            try {
                userId = Long.parseLong(id);
            } catch (NumberFormatException e) {
                sessionId = id;
            }
        }

        AiChatMessage reply = new AiChatMessage(
                userId,
                sessionId,
                "model",
                "[" + agentName + "]: " + messageText.trim()
        );
        reply = aiChatMessageRepository.save(reply);

        Map<String, Object> map = new HashMap<>();
        map.put("id", reply.getId());
        map.put("conversationId", id);
        map.put("role", reply.getRole());
        map.put("content", reply.getContent());
        map.put("messageText", reply.getContent());
        map.put("sender", "agent");
        map.put("senderName", agentName);
        map.put("createdAt", reply.getCreatedAt());

        return ResponseEntity.ok(ApiResponse.success("Đã gửi phản hồi từ Quản trị viên", map));
    }

    /**
     * PUT /api/ai-chat/admin/conversations/{id}/status
     * Admin cập nhật trạng thái hội thoại
     */
    @PutMapping("/admin/conversations/{id}/status")
    public ResponseEntity<ApiResponse<Map<String, Object>>> updateAdminStatus(
            @PathVariable String id,
            @RequestBody Map<String, String> payload
    ) {
        Map<String, Object> res = new HashMap<>();
        res.put("id", id);
        res.put("status", payload.getOrDefault("status", "RESOLVED"));
        return ResponseEntity.ok(ApiResponse.success("Cập nhật trạng thái thành công", res));
    }

    private List<AiChatMessage> fetchMessagesById(String id) {
        if (id == null) return Collections.emptyList();
        if (id.startsWith("user_")) {
            try {
                Long uid = Long.parseLong(id.replace("user_", ""));
                return aiChatMessageRepository.findByUserIdOrderByCreatedAtAsc(uid);
            } catch (NumberFormatException e) {
                return Collections.emptyList();
            }
        } else if (id.startsWith("guest_")) {
            String sess = id.replace("guest_", "");
            return aiChatMessageRepository.findBySessionIdOrderByCreatedAtAsc(sess);
        } else {
            try {
                Long uid = Long.parseLong(id);
                return aiChatMessageRepository.findByUserIdOrderByCreatedAtAsc(uid);
            } catch (NumberFormatException e) {
                return aiChatMessageRepository.findBySessionIdOrderByCreatedAtAsc(id);
            }
        }
    }

    private Long resolveUserId(Authentication auth) {
        if (auth != null && auth.getName() != null && !auth.getName().equalsIgnoreCase("anonymousUser")) {
            Optional<User> userOpt = userRepository.findByEmail(auth.getName());
            if (userOpt.isPresent()) {
                return userOpt.get().getId();
            }
        }
        return null;
    }
}

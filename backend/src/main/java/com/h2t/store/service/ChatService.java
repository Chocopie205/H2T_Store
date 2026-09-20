package com.h2t.store.service;

import com.h2t.store.entity.ChatConversation;
import com.h2t.store.entity.ChatMessage;
import com.h2t.store.repository.ChatConversationRepository;
import com.h2t.store.repository.ChatMessageRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class ChatService {

    @Autowired
    private ChatConversationRepository conversationRepo;

    @Autowired
    private ChatMessageRepository messageRepo;

    @Transactional
    public ChatConversation getOrCreateConversation(Long userId, String name, String email, String phone, String tier, String topic) {
        ChatConversation conversation = null;

        if (userId != null && userId > 0) {
            Optional<ChatConversation> opt = conversationRepo.findByUserId(userId);
            if (opt.isPresent()) {
                conversation = opt.get();
            }
        }

        if (conversation == null && email != null && !email.trim().isEmpty()) {
            Optional<ChatConversation> opt = conversationRepo.findByCustomerEmail(email.trim());
            if (opt.isPresent()) {
                conversation = opt.get();
            }
        }

        if (conversation == null) {
            String convId = "conv_" + UUID.randomUUID().toString().substring(0, 8);
            conversation = new ChatConversation();
            conversation.setId(convId);
            conversation.setUserId(userId);
            conversation.setCustomerName((name != null && !name.trim().isEmpty()) ? name.trim() : "Khách Hàng H2T");
            conversation.setCustomerEmail(email);
            conversation.setCustomerPhone(phone);
            conversation.setCustomerTier((tier != null && !tier.trim().isEmpty()) ? tier.trim() : "Thành Viên");
            conversation.setTopic((topic != null && !topic.trim().isEmpty()) ? topic.trim() : "Tư Vấn Sản Phẩm & Đơn Hàng");
            conversation.setStatus("ACTIVE");
            conversation.setLastUpdated(LocalDateTime.now());
            conversation.setUnreadCountAdmin(0);
            conversation.setUnreadCountCustomer(0);
            conversation = conversationRepo.save(conversation);
        } else {
            // Update info if user has new display name or phone
            boolean changed = false;
            if (userId != null && conversation.getUserId() == null) {
                conversation.setUserId(userId);
                changed = true;
            }
            if (name != null && !name.trim().isEmpty() && !name.equals(conversation.getCustomerName())) {
                conversation.setCustomerName(name.trim());
                changed = true;
            }
            if (phone != null && !phone.trim().isEmpty() && (conversation.getCustomerPhone() == null || conversation.getCustomerPhone().isEmpty())) {
                conversation.setCustomerPhone(phone.trim());
                changed = true;
            }
            if (tier != null && !tier.trim().isEmpty()) {
                conversation.setCustomerTier(tier.trim());
                changed = true;
            }
            if (changed) {
                conversation = conversationRepo.save(conversation);
            }
        }

        return conversation;
    }

    public List<ChatConversation> getAllConversations() {
        return conversationRepo.findAllByOrderByLastUpdatedDesc();
    }

    public Optional<ChatConversation> getConversationById(String conversationId) {
        return conversationRepo.findById(conversationId);
    }

    @Transactional
    public List<ChatMessage> getMessages(String conversationId, String readerType) {
        // Reset unread counters if appropriate
        Optional<ChatConversation> opt = conversationRepo.findById(conversationId);
        if (opt.isPresent()) {
            ChatConversation conv = opt.get();
            if ("admin".equalsIgnoreCase(readerType)) {
                if (conv.getUnreadCountAdmin() > 0) {
                    conv.setUnreadCountAdmin(0);
                    conversationRepo.save(conv);
                }
            } else if ("customer".equalsIgnoreCase(readerType)) {
                if (conv.getUnreadCountCustomer() > 0) {
                    conv.setUnreadCountCustomer(0);
                    conversationRepo.save(conv);
                }
            }
        }

        return messageRepo.findByConversationIdOrderByCreatedAtAsc(conversationId);
    }

    @Transactional
    public ChatMessage sendCustomerMessage(String conversationId, Long userId, String name, String email, String phone, String text) {
        ChatConversation conv;
        if (conversationId != null && !conversationId.trim().isEmpty()) {
            conv = conversationRepo.findById(conversationId).orElseGet(() -> 
                getOrCreateConversation(userId, name, email, phone, null, null)
            );
        } else {
            conv = getOrCreateConversation(userId, name, email, phone, null, null);
        }

        String senderName = (name != null && !name.trim().isEmpty()) ? name.trim() : conv.getCustomerName();
        ChatMessage msg = new ChatMessage(conv.getId(), "customer", senderName, text.trim());
        msg = messageRepo.save(msg);

        conv.setLastMessage(text.trim());
        conv.setLastUpdated(LocalDateTime.now());
        conv.setStatus("ACTIVE");
        conv.setUnreadCountAdmin((conv.getUnreadCountAdmin() == null ? 0 : conv.getUnreadCountAdmin()) + 1);
        conversationRepo.save(conv);

        return msg;
    }

    @Transactional
    public ChatMessage sendAgentReply(String conversationId, String agentName, String text) {
        ChatConversation conv = conversationRepo.findById(conversationId)
                .orElseThrow(() -> new RuntimeException("Cuộc hội thoại không tồn tại: " + conversationId));

        String displayName = (agentName != null && !agentName.trim().isEmpty()) ? agentName : "H2T Support";
        ChatMessage msg = new ChatMessage(conv.getId(), "agent", displayName, text.trim());
        msg = messageRepo.save(msg);

        conv.setLastMessage(text.trim());
        conv.setLastUpdated(LocalDateTime.now());
        conv.setUnreadCountCustomer((conv.getUnreadCountCustomer() == null ? 0 : conv.getUnreadCountCustomer()) + 1);
        conv.setUnreadCountAdmin(0);
        conversationRepo.save(conv);

        return msg;
    }

    @Transactional
    public ChatConversation updateStatus(String conversationId, String status) {
        ChatConversation conv = conversationRepo.findById(conversationId)
                .orElseThrow(() -> new RuntimeException("Cuộc hội thoại không tồn tại: " + conversationId));
        conv.setStatus(status);
        return conversationRepo.save(conv);
    }

    @Transactional
    public void deleteConversation(String conversationId) {
        messageRepo.deleteByConversationId(conversationId);
        conversationRepo.deleteById(conversationId);
    }
}

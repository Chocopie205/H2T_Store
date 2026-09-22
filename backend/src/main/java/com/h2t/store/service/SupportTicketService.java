package com.h2t.store.service;

import com.h2t.store.entity.SupportTicket;
import com.h2t.store.repository.SupportTicketRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
public class SupportTicketService {

    private final SupportTicketRepository supportTicketRepository;

    public SupportTicketService(SupportTicketRepository supportTicketRepository) {
        this.supportTicketRepository = supportTicketRepository;
    }

    @Transactional
    public SupportTicket createTicket(String name, String email, String phone, String topic, String message) {
        if (name == null || name.isBlank()) {
            throw new IllegalArgumentException("Họ và tên không được để trống");
        }
        if (message == null || message.isBlank()) {
            throw new IllegalArgumentException("Nội dung tin nhắn không được để trống");
        }

        String code = "TICK-" + LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyMMdd"))
                + "-" + String.format("%04d", new Random().nextInt(10000));

        SupportTicket ticket = new SupportTicket(
                code,
                name.trim(),
                email != null ? email.trim() : null,
                phone != null ? phone.trim() : null,
                topic != null ? topic.trim() : "other",
                message.trim()
        );

        return supportTicketRepository.save(ticket);
    }

    @Transactional(readOnly = true)
    public List<SupportTicket> getAllTickets() {
        return supportTicketRepository.findAllByOrderByCreatedAtDesc();
    }

    @Transactional(readOnly = true)
    public List<SupportTicket> getTicketsByEmail(String email) {
        if (email == null || email.isBlank()) return List.of();
        return supportTicketRepository.findByEmailOrderByCreatedAtDesc(email.trim().toLowerCase());
    }

    @Transactional
    public Map<String, Object> addReply(Long ticketId, String sender, String senderName, String text) {
        SupportTicket ticket = supportTicketRepository.findById(ticketId)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy ticket hỗ trợ với ID: " + ticketId));

        if (text == null || text.isBlank()) {
            throw new IllegalArgumentException("Nội dung phản hồi không được để trống");
        }

        LocalDateTime now = LocalDateTime.now();
        ticket.setAdminReply(text.trim());
        ticket.setRepliedBy(senderName != null && !senderName.isBlank() ? senderName.trim() : "H2T Support");
        ticket.setRepliedAt(now);
        ticket.setStatus("replied");
        supportTicketRepository.save(ticket);

        Map<String, Object> reply = new HashMap<>();
        reply.put("id", ticket.getId());
        reply.put("ticketId", ticket.getId());
        reply.put("sender", sender != null ? sender.trim() : "agent");
        reply.put("senderName", ticket.getRepliedBy());
        reply.put("text", text.trim());
        reply.put("createdAt", now);

        return reply;
    }
}

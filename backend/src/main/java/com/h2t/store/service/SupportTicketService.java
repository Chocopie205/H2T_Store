package com.h2t.store.service;

import com.h2t.store.entity.SupportTicket;
import com.h2t.store.entity.SupportTicketMessage;
import com.h2t.store.repository.SupportTicketMessageRepository;
import com.h2t.store.repository.SupportTicketRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Random;

@Service
public class SupportTicketService {

    private final SupportTicketRepository supportTicketRepository;
    private final SupportTicketMessageRepository supportTicketMessageRepository;

    public SupportTicketService(SupportTicketRepository supportTicketRepository,
                                SupportTicketMessageRepository supportTicketMessageRepository) {
        this.supportTicketRepository = supportTicketRepository;
        this.supportTicketMessageRepository = supportTicketMessageRepository;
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
    public SupportTicketMessage addReply(Long ticketId, String sender, String senderName, String text) {
        SupportTicket ticket = supportTicketRepository.findById(ticketId)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy ticket hỗ trợ với ID: " + ticketId));

        if (text == null || text.isBlank()) {
            throw new IllegalArgumentException("Nội dung phản hồi không được để trống");
        }

        SupportTicketMessage msg = new SupportTicketMessage(
                ticket,
                sender != null ? sender.trim() : "user",
                senderName != null ? senderName.trim() : "Bạn",
                text.trim()
        );

        ticket.setStatus("replied");
        supportTicketRepository.save(ticket);
        return supportTicketMessageRepository.save(msg);
    }
}

package com.h2t.store.repository;

import com.h2t.store.entity.SupportTicket;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface SupportTicketRepository extends JpaRepository<SupportTicket, Long> {
    List<SupportTicket> findAllByOrderByCreatedAtDesc();
    List<SupportTicket> findByEmailOrderByCreatedAtDesc(String email);
    Optional<SupportTicket> findByTicketCode(String ticketCode);
}

package com.h2t.store.repository;

import com.h2t.store.entity.ChatConversation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ChatConversationRepository extends JpaRepository<ChatConversation, String> {
    Optional<ChatConversation> findByUserId(Long userId);
    Optional<ChatConversation> findByCustomerEmail(String customerEmail);
    List<ChatConversation> findAllByOrderByLastUpdatedDesc();
}

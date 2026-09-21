package com.h2t.store.repository;

import com.h2t.store.entity.AiChatMessage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AiChatMessageRepository extends JpaRepository<AiChatMessage, Long> {

    List<AiChatMessage> findByUserIdOrderByCreatedAtAsc(Long userId);

    List<AiChatMessage> findBySessionIdOrderByCreatedAtAsc(String sessionId);

    void deleteByUserId(Long userId);

    void deleteBySessionId(String sessionId);

    @Query("SELECT DISTINCT m.userId FROM AiChatMessage m WHERE m.userId IS NOT NULL")
    List<Long> findDistinctUserIds();

    @Query("SELECT DISTINCT m.sessionId FROM AiChatMessage m WHERE m.userId IS NULL AND m.sessionId IS NOT NULL")
    List<String> findDistinctGuestSessionIds();
}

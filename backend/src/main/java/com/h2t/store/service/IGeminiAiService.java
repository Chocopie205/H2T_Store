package com.h2t.store.service;

import com.h2t.store.entity.AiChatMessage;
import java.util.List;

public interface IGeminiAiService {
    String generateReply(String userMessage, List<AiChatMessage> history);
}

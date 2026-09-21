package com.h2t.store.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.h2t.store.entity.AiChatMessage;
import com.h2t.store.repository.AiChatMessageRepository;
import com.h2t.store.service.GeminiAiService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.util.HashMap;
import java.util.Map;

import static org.hamcrest.Matchers.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
public class AiChatControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private AiChatMessageRepository aiChatMessageRepository;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private com.h2t.store.service.IGeminiAiService geminiAiService;

    @BeforeEach
    public void setUp() {
        aiChatMessageRepository.deleteAll();
        Mockito.when(geminiAiService.generateReply(anyString(), any()))
                .thenReturn("Dạ chào bạn! Em là H2T AI Stylist, em có thể giúp gì cho bạn về trang phục ạ?");
    }

    @Test
    public void testGetHistoryEmpty() throws Exception {
        mockMvc.perform(get("/api/ai-chat/history")
                        .param("sessionId", "test_guest_123"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data", hasSize(0)));
    }

    @Test
    public void testSendMessageAndReceiveReply() throws Exception {
        Map<String, String> payload = new HashMap<>();
        payload.put("message", "Tư vấn áo sơ mi nam");
        payload.put("sessionId", "test_guest_123");

        mockMvc.perform(post("/api/ai-chat/message")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(payload)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.userMessage.content").value("Tư vấn áo sơ mi nam"))
                .andExpect(jsonPath("$.data.aiMessage.content", containsString("H2T AI Stylist")));

        // Kiểm tra lịch sử sau khi gửi
        mockMvc.perform(get("/api/ai-chat/history")
                        .param("sessionId", "test_guest_123"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data", hasSize(2)));
    }

    @Test
    public void testClearHistory() throws Exception {
        AiChatMessage msg = new AiChatMessage(null, "test_guest_123", "user", "Xin chào");
        aiChatMessageRepository.save(msg);

        mockMvc.perform(delete("/api/ai-chat/history")
                        .param("sessionId", "test_guest_123"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));

        mockMvc.perform(get("/api/ai-chat/history")
                        .param("sessionId", "test_guest_123"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data", hasSize(0)));
    }

    @Test
    public void testSessionIsolation() throws Exception {
        AiChatMessage msgSessionA = new AiChatMessage(null, "session_A", "user", "Tin nhắn từ A");
        AiChatMessage msgSessionB = new AiChatMessage(null, "session_B", "user", "Tin nhắn từ B");
        aiChatMessageRepository.save(msgSessionA);
        aiChatMessageRepository.save(msgSessionB);

        // Session A chỉ thấy tin nhắn của A
        mockMvc.perform(get("/api/ai-chat/history")
                        .param("sessionId", "session_A"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data", hasSize(1)))
                .andExpect(jsonPath("$.data[0].content").value("Tin nhắn từ A"));

        // Session B chỉ thấy tin nhắn của B
        mockMvc.perform(get("/api/ai-chat/history")
                        .param("sessionId", "session_B"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data", hasSize(1)))
                .andExpect(jsonPath("$.data[0].content").value("Tin nhắn từ B"));
    }
}

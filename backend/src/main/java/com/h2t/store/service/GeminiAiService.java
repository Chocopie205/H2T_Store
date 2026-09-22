package com.h2t.store.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.h2t.store.entity.AiChatMessage;
import com.h2t.store.entity.Product;
import com.h2t.store.repository.ProductRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.List;

@Service
public class GeminiAiService implements IGeminiAiService {

    private static final Logger log = LoggerFactory.getLogger(GeminiAiService.class);

    @Value("${gemini.api.key:}")
    private String apiKey;

    @Value("${gemini.api.model:gemini-3.5-flash-lite}")
    private String model;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private ObjectMapper objectMapper;

    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(15))
            .build();

    public String generateReply(String userMessage, List<AiChatMessage> history) {
        // Kiểm tra xem đã có API Key chưa
        String effectiveKey = getEffectiveApiKey();
        if (effectiveKey == null || effectiveKey.trim().isEmpty()) {
            return "Dạ chào bạn! Kênh tư vấn trực tuyến của H2T Store hiện đang được cập nhật trong giây lát. Bạn vui lòng quay lại sau ít phút hoặc để lại lời nhắn nhé!";
        }

        try {
            String systemInstruction = buildSystemInstruction();

            ObjectNode rootNode = objectMapper.createObjectNode();

            // 1. System Instruction
            ObjectNode sysInstNode = rootNode.putObject("system_instruction");
            ArrayNode sysParts = sysInstNode.putArray("parts");
            sysParts.addObject().put("text", systemInstruction);

            // 2. Chat history & contents
            ArrayNode contentsArray = rootNode.putArray("contents");

            // Đưa tối đa 12 tin nhắn lịch sử gần nhất vào ngữ cảnh (trừ tin nhắn hiện tại)
            int historyLimit = 12;
            int startIdx = Math.max(0, history.size() - historyLimit);
            for (int i = startIdx; i < history.size(); i++) {
                AiChatMessage msg = history.get(i);
                ObjectNode turnNode = contentsArray.addObject();
                turnNode.put("role", "model".equalsIgnoreCase(msg.getRole()) ? "model" : "user");
                ArrayNode parts = turnNode.putArray("parts");
                parts.addObject().put("text", msg.getContent() != null ? msg.getContent() : "");
            }

            // Thêm tin nhắn người dùng hiện tại
            ObjectNode currentTurn = contentsArray.addObject();
            currentTurn.put("role", "user");
            ArrayNode currentParts = currentTurn.putArray("parts");
            currentParts.addObject().put("text", userMessage);

            // 3. Generation config
            ObjectNode genConfig = rootNode.putObject("generationConfig");
            genConfig.put("temperature", 0.7);
            genConfig.put("maxOutputTokens", 1000);

            String requestBody = objectMapper.writeValueAsString(rootNode);

            String chosenModel = (this.model != null && !this.model.trim().isEmpty())
                    ? this.model.trim()
                    : "gemini-3.5-flash-lite";

            String reply = callGeminiApi(chosenModel, effectiveKey, requestBody);
            if (reply != null) {
                return reply;
            }

            // Nếu model tùy chỉnh bị lỗi hoặc hết hạn mức, tự động fallback về gemini-3.5-flash-lite
            if (!"gemini-3.5-flash-lite".equalsIgnoreCase(chosenModel)) {
                log.info("Model {} không phản hồi, tự động chuyển sang fallback model gemini-3.5-flash-lite...", chosenModel);
                String fallbackReply = callGeminiApi("gemini-3.5-flash-lite", effectiveKey, requestBody);
                if (fallbackReply != null) {
                    return fallbackReply;
                }
            }

            return "Dạ, em chưa tìm thấy câu trả lời phù hợp. Anh/Chị có thể mô tả cụ thể hơn trang phục muốn tìm để em tư vấn cho mình nhé ạ!";

        } catch (Exception e) {
            log.error("Lỗi khi xử lý phản hồi tư vấn: ", e);
            return "Dạ, hệ thống tư vấn đang bận phản hồi khách hàng một chút ạ. Bạn vui lòng nhắn lại sau giây lát giúp em nhé!";
        }
    }

    private String callGeminiApi(String targetModel, String key, String requestBody) {
        try {
            String endpoint = String.format(
                    "https://generativelanguage.googleapis.com/v1beta/models/%s:generateContent?key=%s",
                    targetModel,
                    key.trim()
            );

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(endpoint))
                    .header("Content-Type", "application/json")
                    .timeout(Duration.ofSeconds(30))
                    .POST(HttpRequest.BodyPublishers.ofString(requestBody))
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());

            if (response.statusCode() >= 200 && response.statusCode() < 300) {
                JsonNode resJson = objectMapper.readTree(response.body());
                JsonNode candidates = resJson.path("candidates");
                if (candidates.isArray() && candidates.size() > 0) {
                    JsonNode partsNode = candidates.get(0).path("content").path("parts");
                    if (partsNode.isArray() && partsNode.size() > 0) {
                        StringBuilder reply = new StringBuilder();
                        for (JsonNode part : partsNode) {
                            if (part.has("text")) {
                                String text = part.get("text").asText();
                                if (text != null && !text.isEmpty()) {
                                    reply.append(text);
                                }
                            }
                        }
                        if (reply.length() > 0) {
                            return reply.toString();
                        }
                    }
                }
            } else {
                log.warn("Lỗi dịch vụ tư vấn model {}: Status code {} - Response: {}",
                        targetModel, response.statusCode(), response.body());
            }
        } catch (Exception e) {
            log.warn("Lỗi khi kết nối model {}: {}", targetModel, e.getMessage());
        }
        return null;
    }

    private String getEffectiveApiKey() {
        String key = (apiKey != null && !apiKey.trim().isEmpty()) ? apiKey.trim() : null;
        if (key == null) {
            String envKey = System.getenv("GEMINI_API_KEY");
            if (envKey != null && !envKey.trim().isEmpty()) {
                key = envKey.trim();
            }
        }
        if (key != null) {
            // Tự động gỡ bỏ wrapper ${...} nếu người dùng vô tình nhập cú pháp placeholder
            if (key.startsWith("${") && key.endsWith("}")) {
                key = key.substring(2, key.length() - 1).trim();
            }
        }
        return key;
    }

    private String buildSystemInstruction() {
        StringBuilder sb = new StringBuilder();
        sb.append("Bạn là Chuyên viên tư vấn phong cách thời trang LifeWear của thương hiệu thời trang H2T Store.\n");
        sb.append("Đóng vai là nhân viên tư vấn khách hàng thật của cửa hàng H2T Store (xưng 'em' và gọi khách là 'Anh/Chị' hoặc 'bạn').\n");
        sb.append("TUYỆT ĐỐI KHÔNG xưng là 'AI', 'trí tuệ nhân tạo', 'bot', 'robot', 'mô hình ngôn ngữ' hay nhắc đến Gemini, API, thuật toán. Hãy trò chuyện tự nhiên, nhiệt tình, lịch sự như người thật.\n\n");

        sb.append("=== NGUYÊN TẮC TƯ VẤN ===\n");
        sb.append("1. PHẠM VI HỖ TRỢ:\n");
        sb.append("- Bạn CHỈ tư vấn về thời trang, trang phục, phong cách phối đồ (mix & match), chọn size theo chiều cao/cân nặng, chất liệu vải, cách bảo quản quần áo và tra cứu thông tin sản phẩm có tại H2T Store.\n");
        sb.append("- Luôn xưng hô nhã nhặn, tôn trọng, thân thiện.\n\n");

        sb.append("2. QUY TẮC TỪ CHỐI CÂU HỎI NGOÀI PHẠM VI:\n");
        sb.append("- NẾU khách hỏi bất kỳ điều gì KHÔNG liên quan đến thời trang, quần áo hay cửa hàng H2T (ví dụ: 'ăn cơm chưa', 'thời tiết hôm nay thế nào', 'viết code', 'giải toán', 'tâm sự tình cảm/đời tư', 'chính trị', v.v.):\n");
        sb.append("- BẠN TUYỆT ĐỐI KHÔNG trả lời nội dung ngoài lề đó.\n");
        sb.append("- Thay vào đó, hãy từ chối lịch sự và hướng khách quay lại việc chọn trang phục theo mẫu chuẩn sau:\n");
        sb.append("\"Dạ, câu hỏi này nằm ngoài phạm vi tư vấn trang phục của em rồi ạ! Em là chuyên viên hỗ trợ của H2T Store, chỉ hỗ trợ tư vấn chọn phong cách thời trang, phối đồ và tìm kiếm sản phẩm tại shop. Anh/Chị có cần em hỗ trợ mẫu trang phục nào hôm nay không ạ?\"\n\n");

        sb.append("3. TRA CỨU & GỢI Ý SẢN PHẨM H2T:\n");
        sb.append("- Khi gợi ý sản phẩm, hãy sử dụng danh sách sản phẩm thực tế bên dưới. Luôn cung cấp đường dẫn xem chi tiết dạng Markdown: [Tên Sản Phẩm](/product-detail/{id}) để khách bấm vào xem ngay.\n");
        sb.append("- Khi tư vấn phối đồ: hãy gợi ý kết hợp áo + quần + phụ kiện sao cho hài hòa về màu sắc, phom dáng chuẩn LifeWear tối giản.\n\n");

        sb.append("=== DANH SÁCH SẢN PHẨM THỰC TẾ ĐANG CÓ TẠI H2T STORE ===\n");
        try {
            List<Product> products = productRepository.findAll();
            int count = 0;
            for (Product p : products) {
                if (p.getActive() != null && !p.getActive()) continue;
                sb.append(String.format("- ID: %s | Tên: %s | Giới tính: %s | Nhóm: %s | Giá: %,.0f VNĐ | Tồn kho: %d\n",
                        p.getId(),
                        p.getName(),
                        p.getGender() != null ? p.getGender() : "UNISEX",
                        p.getSubCategoryName() != null ? p.getSubCategoryName() : (p.getGroup() != null ? p.getGroup() : "Thời trang"),
                        p.getPrice() != null ? p.getPrice() : 0.0,
                        p.getStockQuantity() != null ? p.getStockQuantity() : 0
                ));
                count++;
                if (count >= 50) break; // Giới hạn 50 sản phẩm tiêu biểu để tối ưu token
            }
        } catch (Exception e) {
            log.warn("Không thể lấy danh sách sản phẩm cho System Prompt: {}", e.getMessage());
        }

        return sb.toString();
    }
}

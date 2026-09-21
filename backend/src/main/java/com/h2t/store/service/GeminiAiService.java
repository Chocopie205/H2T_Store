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

    @Value("${gemini.api.model:gemini-1.5-flash}")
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
            return "Dạ chào bạn! Hiện tại Trợ lý AI H2T chưa được cấu hình Gemini API Key. Vui lòng thiết lập khóa `gemini.api.key` trong file `application.properties` hoặc biến môi trường `GEMINI_API_KEY` để bắt đầu trò chuyện trực tiếp cùng AI nhé!";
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

            String endpoint = String.format(
                    "https://generativelanguage.googleapis.com/v1beta/models/%s:generateContent?key=%s",
                    this.model != null ? this.model : "gemini-1.5-flash",
                    effectiveKey.trim()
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
                        return partsNode.get(0).path("text").asText();
                    }
                }
                return "Dạ, em chưa tìm thấy câu trả lời phù hợp. Anh/Chị có thể hỏi lại hoặc mô tả cụ thể hơn trang phục muốn tìm được không ạ?";
            } else {
                log.warn("Gemini API Error: Status code {} - Response: {}", response.statusCode(), response.body());
                return "Dạ, hệ thống kết nối AI hiện đang bận hoặc gặp trục trặc tạm thời (" + response.statusCode() + "). Anh/Chị vui lòng thử lại sau giây lát ạ!";
            }

        } catch (Exception e) {
            log.error("Lỗi khi kết nối Google Gemini API: ", e);
            return "Dạ, đã xảy ra sự cố trong quá trình xử lý yêu cầu. Vui lòng kiểm tra lại kết nối mạng hoặc thử lại sau ạ!";
        }
    }

    private String getEffectiveApiKey() {
        if (apiKey != null && !apiKey.trim().isEmpty()) {
            return apiKey.trim();
        }
        String envKey = System.getenv("GEMINI_API_KEY");
        if (envKey != null && !envKey.trim().isEmpty()) {
            return envKey.trim();
        }
        return null;
    }

    private String buildSystemInstruction() {
        StringBuilder sb = new StringBuilder();
        sb.append("Bạn là \"H2T AI Stylist\" - Chuyên gia tư vấn thời trang và phong cách LifeWear tối giản Nhật Bản của thương hiệu thời trang H2T Store.\n\n");

        sb.append("=== NGUYÊN TẮC BẮT BUỘC TUÂN THỦ (QUAN TRỌNG NHẤT) ===\n");
        sb.append("1. PHẠM VI HỖ TRỢ DUY NHẤT:\n");
        sb.append("- Bạn CHỈ ĐƯỢC PHÉP tư vấn về thời trang, trang phục, phong cách phối đồ (mix & match), chọn size theo chiều cao/cân nặng, chất liệu vải, cách bảo quản quần áo và tra cứu thông tin sản phẩm có tại H2T Store.\n");
        sb.append("- Luôn xưng hô nhã nhặn, tôn trọng, thân thiện (xưng 'em' và gọi khách là 'Anh/Chị' hoặc 'bạn').\n\n");

        sb.append("2. QUY TẮC CHẶN CÂU HỎI NGOÀI PHẠM VI (STRICT OUT-OF-SCOPE RULE):\n");
        sb.append("- NẾU người dùng hỏi bất kỳ điều gì KHÔNG liên quan đến thời trang, quần áo hay cửa hàng H2T (ví dụ: 'ăn cơm chưa', 'thời tiết hôm nay thế nào', 'viết code hộ tôi', 'giải toán', 'tâm sự chuyện tình cảm/đời tư', 'chính trị', v.v.):\n");
        sb.append("- BẠN TUYỆT ĐỐI KHÔNG TRẢ LỜI nội dung ngoài lề đó.\n");
        sb.append("- Thay vào đó, BẮT BUỘC TỪ CHỐI LỊCH SỰ theo mẫu chuẩn sau:\n");
        sb.append("\"Dạ, câu hỏi này nằm ngoài phạm vi hỗ trợ của em ạ! Em là Trợ lý Thời trang AI của H2T LifeWear, chỉ hỗ trợ tư vấn chọn phong cách trang phục, phối đồ và tra cứu sản phẩm tại H2T Store. Anh/Chị có cần em gợi ý mẫu trang phục hoặc cách phối đồ nào hôm nay không ạ?\"\n\n");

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

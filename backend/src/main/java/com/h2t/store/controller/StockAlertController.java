package com.h2t.store.controller;

import com.h2t.store.dto.ApiResponse;
import com.h2t.store.entity.StockAlert;
import com.h2t.store.repository.StockAlertRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/stock-alerts")
@CrossOrigin(origins = "*")
public class StockAlertController {

    private final StockAlertRepository stockAlertRepository;

    public StockAlertController(StockAlertRepository stockAlertRepository) {
        this.stockAlertRepository = stockAlertRepository;
    }

    /**
     * POST /api/stock-alerts
     * Lưu đăng ký nhận thông báo khi có hàng về vào CSDL SQLite
     */
    @PostMapping
    public ResponseEntity<ApiResponse<StockAlert>> createStockAlert(@RequestBody Map<String, String> payload) {
        String productId = payload.get("productId");
        String productName = payload.get("productName");
        String size = payload.get("size");
        String color = payload.get("color");
        String customerPhone = payload.get("customerPhone");
        if (customerPhone == null || customerPhone.isBlank()) {
            customerPhone = payload.get("phone");
        }
        String customerEmail = payload.get("customerEmail");
        if (customerEmail == null || customerEmail.isBlank()) {
            customerEmail = payload.get("email");
        }

        if (productId == null || productId.trim().isEmpty()) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Mã sản phẩm không được để trống"));
        }
        if (customerPhone == null || customerPhone.trim().isEmpty()) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Số điện thoại không được để trống"));
        }

        StockAlert alert = new StockAlert(
                productId.trim(),
                productName != null ? productName.trim() : null,
                size != null ? size.trim() : null,
                color != null ? color.trim() : null,
                customerPhone.trim(),
                customerEmail != null && !customerEmail.isBlank() ? customerEmail.trim() : null
        );

        StockAlert saved = stockAlertRepository.save(alert);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Đăng ký nhận thông báo có hàng thành công", saved));
    }
}

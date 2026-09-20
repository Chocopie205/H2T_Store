package com.h2t.store.controller;

import com.h2t.store.dto.ApiResponse;
import com.h2t.store.dto.CategoryTreeDto;
import com.h2t.store.entity.Category;
import com.h2t.store.service.ProductService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/categories")
@CrossOrigin(origins = "*")
public class CategoryController {

    private final ProductService productService;

    public CategoryController(ProductService productService) {
        this.productService = productService;
    }

    /**
     * GET /api/categories
     * Trả về toàn bộ cây danh mục đầy đủ (bao gồm cả các nhóm group và items con bên trong)
     * chuẩn cấu trúc CATEGORIES trong frontend/js/constants/categories.js.
     */
    @GetMapping
    public ResponseEntity<ApiResponse<List<CategoryTreeDto>>> getCategoryTree() {
        List<CategoryTreeDto> tree = productService.getCategoryTree();
        return ResponseEntity.ok(ApiResponse.success("Lấy toàn bộ cây danh mục thành công", tree));
    }

    /**
     * GET /api/categories/{id}
     * Lấy thông tin chi tiết một danh mục theo ID.
     */
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Category>> getCategoryById(@PathVariable String id) {
        return productService.getCategoryById(id)
                .map(category -> ResponseEntity.ok(ApiResponse.success("Lấy thông tin danh mục thành công", category)))
                .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error("Không tìm thấy danh mục với id: " + id)));
    }
}

package com.h2t.store.controller;

import com.h2t.store.dto.ApiResponse;
import com.h2t.store.dto.PageResponse;
import com.h2t.store.dto.ProductResponseDto;
import com.h2t.store.service.ProductService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/products")
@CrossOrigin(origins = "*")
public class ProductController {

    private final ProductService productService;

    public ProductController(ProductService productService) {
        this.productService = productService;
    }

    /**
     * GET /api/products
     * Danh sách sản phẩm, hỗ trợ lọc theo: gender, groupSlug, subCategory, search (không dấu),
     * sort (price_asc, price_desc, newest, bestseller), page, size (phân trang).
     *
     * Ví dụ:
     *   GET /api/products?gender=MEN&sort=price_asc
     *   GET /api/products?search=ao khoac&page=0&size=8
     */
    @GetMapping
    public ResponseEntity<ApiResponse<PageResponse<ProductResponseDto>>> getProducts(
            @RequestParam(required = false) String gender,
            @RequestParam(required = false) String groupSlug,
            @RequestParam(required = false) String subCategory,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String sort,
            @RequestParam(defaultValue = "0") Integer page,
            @RequestParam(defaultValue = "12") Integer size
    ) {
        String effectiveCategory = (subCategory != null && !subCategory.isBlank()) ? subCategory : category;
        PageResponse<ProductResponseDto> result = productService.getProducts(
                gender, groupSlug, effectiveCategory, search, sort, page, size
        );
        return ResponseEntity.ok(ApiResponse.success("Lấy danh sách sản phẩm thành công", result));
    }

    /**
     * GET /api/products/{id}
     * Chi tiết 1 sản phẩm theo ID (kèm sizes và colors).
     *
     * Ví dụ:
     *   GET /api/products/prod-01
     */
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<ProductResponseDto>> getProductById(@PathVariable String id) {
        return productService.getProductById(id)
                .map(product -> ResponseEntity.ok(ApiResponse.success("Lấy thông tin sản phẩm thành công", product)))
                .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error("Không tìm thấy sản phẩm với id: " + id)));
    }

    /**
     * GET /api/products/slug/{slug}
     * Frontend H2T Store hiện tại chủ yếu truy vấn sản phẩm bằng id dạng 'prod-01', 'prod-02'...
     * Endpoint này trả về 404 rõ ràng nếu gọi theo slug, hướng dẫn sử dụng id.
     */
    @GetMapping("/slug/{slug}")
    public ResponseEntity<ApiResponse<Object>> getProductBySlug(@PathVariable String slug) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(ApiResponse.error("Sản phẩm không hỗ trợ slug '" + slug + "'. Frontend hiện tại sử dụng ID sản phẩm, vui lòng gọi: /api/products/{id}"));
    }

    /**
     * GET /api/products/featured
     * Danh sách sản phẩm nổi bật (isNew = true, mặc định giới hạn 8).
     */
    @GetMapping("/featured")
    public ResponseEntity<ApiResponse<List<ProductResponseDto>>> getFeaturedProducts(
            @RequestParam(defaultValue = "8") int limit
    ) {
        List<ProductResponseDto> featured = productService.getFeaturedProducts(limit);
        return ResponseEntity.ok(ApiResponse.success("Lấy danh sách sản phẩm nổi bật thành công", featured));
    }

    /**
     * GET /api/products/best-sellers
     * Danh sách sản phẩm bán chạy nhất (sắp theo salesCount giảm dần, mặc định giới hạn 8).
     */
    @GetMapping("/best-sellers")
    public ResponseEntity<ApiResponse<List<ProductResponseDto>>> getBestSellers(
            @RequestParam(defaultValue = "8") int limit
    ) {
        List<ProductResponseDto> bestSellers = productService.getBestSellers(limit);
        return ResponseEntity.ok(ApiResponse.success("Lấy danh sách sản phẩm bán chạy thành công", bestSellers));
    }

    /**
     * GET /api/products/new-arrivals
     * Đồng bộ với khai báo NEW_ARRIVALS trong apiEndpoints.js
     */
    @GetMapping("/new-arrivals")
    public ResponseEntity<ApiResponse<List<ProductResponseDto>>> getNewArrivals(
            @RequestParam(defaultValue = "8") int limit
    ) {
        List<ProductResponseDto> newArrivals = productService.getNewArrivals(limit);
        return ResponseEntity.ok(ApiResponse.success("Lấy danh sách sản phẩm mới về thành công", newArrivals));
    }

    /**
     * GET /api/products/search?q=...
     * Tìm kiếm nhanh theo từ khóa (tiếng Việt có dấu và không dấu).
     *
     * Ví dụ:
     *   GET /api/products/search?q=ao polo
     */
    @GetMapping("/search")
    public ResponseEntity<ApiResponse<List<ProductResponseDto>>> searchProducts(
            @RequestParam(value = "q", required = false) String q,
            @RequestParam(value = "keyword", required = false) String keyword,
            @RequestParam(defaultValue = "20") int limit
    ) {
        String query = (q != null && !q.isBlank()) ? q : keyword;
        List<ProductResponseDto> searchResults = productService.searchProducts(query, limit);
        return ResponseEntity.ok(ApiResponse.success("Tìm kiếm sản phẩm thành công", searchResults));
    }
}

package com.h2t.store.service;

import com.h2t.store.dto.CategoryTreeDto;
import com.h2t.store.dto.PageResponse;
import com.h2t.store.dto.ProductResponseDto;
import com.h2t.store.entity.Category;
import com.h2t.store.entity.Product;
import com.h2t.store.repository.CategoryRepository;
import com.h2t.store.repository.ProductRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.text.Normalizer;
import java.util.*;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;

    public ProductService(ProductRepository productRepository, CategoryRepository categoryRepository) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
    }

    /**
     * Chuẩn hóa chuỗi tiếng Việt không dấu để tìm kiếm linh hoạt (không phân biệt dấu và hoa thường)
     */
    public static String removeVietnameseTones(String str) {
        if (str == null || str.isBlank()) return "";
        String nfd = Normalizer.normalize(str, Normalizer.Form.NFD);
        String withoutAccents = Pattern.compile("\\p{InCombiningDiacriticalMarks}+").matcher(nfd).replaceAll("");
        return withoutAccents.replace('đ', 'd').replace('Đ', 'D').toLowerCase().trim();
    }

    /**
     * Lấy danh sách sản phẩm có lọc, tìm kiếm và phân trang
     */
    public PageResponse<ProductResponseDto> getProducts(
            String gender,
            String groupSlug,
            String subCategory,
            String search,
            String sort,
            Integer page,
            Integer size
    ) {
        List<Product> all = productRepository.findAll();

        // 1. Lọc sản phẩm đang kích hoạt (active == true)
        List<Product> filtered = all.stream()
                .filter(p -> p.getActive() == null || p.getActive())
                .collect(Collectors.toList());

        // 2. Lọc theo Giới tính (gender: MEN, WOMEN, UNISEX)
        if (gender != null && !gender.isBlank()) {
            String g = gender.trim().toUpperCase();
            filtered = filtered.stream()
                    .filter(p -> p.getGender() != null && (p.getGender().equalsIgnoreCase(g) || p.getGender().equalsIgnoreCase("UNISEX")))
                    .collect(Collectors.toList());
        }

        // 3. Lọc theo Nhóm danh mục (groupSlug: ao-khoac-nu, quan-nam...)
        if (groupSlug != null && !groupSlug.isBlank()) {
            String gs = groupSlug.trim().toLowerCase();
            filtered = filtered.stream()
                    .filter(p -> p.getGroupSlug() != null && p.getGroupSlug().equalsIgnoreCase(gs))
                    .collect(Collectors.toList());
        }

        // 4. Lọc theo Danh mục con (subCategory: ao-khoac-phao-nu, m-tshirts, category_id...)
        if (subCategory != null && !subCategory.isBlank()) {
            String sc = subCategory.trim().toLowerCase();
            filtered = filtered.stream()
                    .filter(p -> (p.getSubCategory() != null && p.getSubCategory().equalsIgnoreCase(sc))
                            || (p.getSubCategoryName() != null && p.getSubCategoryName().equalsIgnoreCase(sc))
                            || (p.getCategoryId() != null && p.getCategoryId().equalsIgnoreCase(sc))
                            || (p.getCategory() != null && p.getCategory().getSlug() != null && p.getCategory().getSlug().equalsIgnoreCase(sc)))
                    .collect(Collectors.toList());
        }

        // 5. Tìm kiếm theo từ khóa (tiếng Việt có dấu và không dấu)
        if (search != null && !search.isBlank()) {
            String cleanQuery = removeVietnameseTones(search);
            String[] keywords = cleanQuery.split("\\s+");

            filtered = filtered.stream()
                    .filter(p -> {
                        String nameClean = removeVietnameseTones(p.getName());
                        String descClean = removeVietnameseTones(p.getDescription());
                        String catClean = removeVietnameseTones(p.getSubCategoryName() + " " + p.getSubCategory());
                        String groupClean = removeVietnameseTones(p.getGroup() + " " + p.getGroupSlug());
                        String materialClean = removeVietnameseTones(p.getMaterial());
                        String genderClean = "MEN".equalsIgnoreCase(p.getGender()) ? "nam men" :
                                ("WOMEN".equalsIgnoreCase(p.getGender()) ? "nu women phu nu" : "phu kien accessory");

                        String combined = String.join(" ", nameClean, descClean, catClean, groupClean, materialClean, genderClean);

                        // Nếu tên chứa nguyên cụm query
                        if (nameClean.contains(cleanQuery)) {
                            return true;
                        }
                        // Hoặc chứa tất cả các từ khóa đơn lẻ
                        return Arrays.stream(keywords).allMatch(combined::contains);
                    })
                    .collect(Collectors.toList());
        }

        // 6. Sắp xếp kết quả
        Comparator<Product> comparator;
        if ("price_asc".equalsIgnoreCase(sort)) {
            comparator = Comparator.comparing(p -> p.getPrice() != null ? p.getPrice() : 0.0);
        } else if ("price_desc".equalsIgnoreCase(sort)) {
            comparator = Comparator.<Product, Double>comparing(p -> p.getPrice() != null ? p.getPrice() : 0.0).reversed();
        } else if ("newest".equalsIgnoreCase(sort)) {
            comparator = (p1, p2) -> {
                boolean n1 = Boolean.TRUE.equals(p1.getIsNew());
                boolean n2 = Boolean.TRUE.equals(p2.getIsNew());
                if (n1 != n2) return Boolean.compare(n2, n1);
                return p2.getId().compareTo(p1.getId());
            };
        } else if ("bestseller".equalsIgnoreCase(sort) || "best_sellers".equalsIgnoreCase(sort)) {
            comparator = Comparator.<Product, Integer>comparing(p -> p.getSalesCount() != null ? p.getSalesCount() : 0).reversed();
        } else {
            comparator = Comparator.comparing(Product::getId);
        }
        filtered.sort(comparator);

        // 7. Phân trang
        int totalElements = filtered.size();
        int pageIndex = (page != null && page > 0) ? page : 0;
        int pageSize = (size != null && size > 0) ? size : 12;

        int fromIndex = pageIndex * pageSize;
        List<ProductResponseDto> pageItems;
        if (fromIndex >= totalElements) {
            pageItems = Collections.emptyList();
        } else {
            int toIndex = Math.min(fromIndex + pageSize, totalElements);
            pageItems = filtered.subList(fromIndex, toIndex).stream()
                    .map(ProductResponseDto::fromEntity)
                    .collect(Collectors.toList());
        }

        return new PageResponse<>(pageItems, pageIndex, pageSize, totalElements);
    }

    /**
     * Lấy chi tiết sản phẩm theo ID (kèm sizes và colors)
     */
    public Optional<ProductResponseDto> getProductById(String id) {
        if (id == null || id.isBlank()) return Optional.empty();
        return productRepository.findById(id)
                .map(ProductResponseDto::fromEntity);
    }

    /**
     * Lấy danh sách sản phẩm nổi bật (isNew = true, tối đa limit)
     */
    public List<ProductResponseDto> getFeaturedProducts(int limit) {
        int max = limit > 0 ? limit : 8;
        return productRepository.findAll().stream()
                .filter(p -> (p.getActive() == null || p.getActive()) && Boolean.TRUE.equals(p.getIsNew()))
                .limit(max)
                .map(ProductResponseDto::fromEntity)
                .collect(Collectors.toList());
    }

    /**
     * Lấy danh sách sản phẩm bán chạy nhất (salesCount giảm dần, tối đa limit)
     */
    public List<ProductResponseDto> getBestSellers(int limit) {
        int max = limit > 0 ? limit : 8;
        return productRepository.findAll().stream()
                .filter(p -> p.getActive() == null || p.getActive())
                .sorted(Comparator.<Product, Integer>comparing(p -> p.getSalesCount() != null ? p.getSalesCount() : 0).reversed())
                .limit(max)
                .map(ProductResponseDto::fromEntity)
                .collect(Collectors.toList());
    }

    /**
     * Lấy danh sách sản phẩm mới về (New Arrivals)
     */
    public List<ProductResponseDto> getNewArrivals(int limit) {
        return getFeaturedProducts(limit);
    }

    /**
     * Tìm kiếm nhanh theo từ khóa
     */
    public List<ProductResponseDto> searchProducts(String query, int limit) {
        PageResponse<ProductResponseDto> result = getProducts(null, null, null, query, null, 0, limit > 0 ? limit : 20);
        return result.getContent();
    }

    /**
     * Trả về toàn bộ cây danh mục đầy đủ chuẩn format CATEGORIES của frontend
     */
    public List<CategoryTreeDto> getCategoryTree() {
        List<Category> rootCats = categoryRepository.findByParentIsNull();
        List<CategoryTreeDto> result = new ArrayList<>();

        for (Category root : rootCats) {
            CategoryTreeDto rootDto = new CategoryTreeDto(root.getId(), root.getName(), root.getSlug(), root.getGender());

            List<Category> groups = categoryRepository.findByParent_Id(root.getId());
            List<CategoryTreeDto.CategoryGroupDto> groupDtos = new ArrayList<>();

            for (Category group : groups) {
                CategoryTreeDto.CategoryGroupDto groupDto = new CategoryTreeDto.CategoryGroupDto(
                        group.getId(),
                        group.getName(),
                        group.getSlug()
                );

                List<Category> items = categoryRepository.findByParent_Id(group.getId());
                List<CategoryTreeDto.CategoryItemDto> itemDtos = new ArrayList<>();

                for (Category item : items) {
                    itemDtos.add(new CategoryTreeDto.CategoryItemDto(item.getId(), item.getName(), item.getSlug()));
                }

                groupDto.setItems(itemDtos);
                groupDtos.add(groupDto);
            }

            rootDto.setGroups(groupDtos);
            result.add(rootDto);
        }

        return result;
    }

    /**
     * Lấy thông tin chi tiết 1 danh mục theo ID
     */
    public Optional<Category> getCategoryById(String id) {
        if (id == null || id.isBlank()) return Optional.empty();
        return categoryRepository.findById(id);
    }
}

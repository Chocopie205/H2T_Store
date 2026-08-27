import { filterProducts, sortProducts } from "../productHelpers";

describe("TEST CASE 4: Product Helpers (Lọc & Sắp Xếp Sản Phẩm)", () => {
  const mockProducts = [
    {
      id: "p1",
      name: "Áo Thun Basic Cotton",
      category: "t-shirts",
      price: 200000,
      rating: 4.5,
      isNew: false,
    },
    {
      id: "p2",
      name: "Áo Sơ Mi Silk High-End",
      category: "shirts",
      price: 800000,
      rating: 5.0,
      isNew: true,
    },
    {
      id: "p3",
      name: "Quần Jeans Raw Denim",
      category: "jeans",
      price: 500000,
      rating: 4.8,
      isNew: false,
    },
  ];

  describe("filterProducts()", () => {
    test("Nên lọc sản phẩm theo đúng danh mục (category)", () => {
      const result = filterProducts(mockProducts, { category: "shirts" });
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe("p2");
    });

    test("Nên tìm kiếm không phân biệt chữ hoa/thường theo tên sản phẩm", () => {
      const result = filterProducts(mockProducts, { searchQuery: "thun" });
      expect(result).toHaveLength(1);
      expect(result[0].name).toContain("Áo Thun");
    });

    test("Nên lọc chính xác sản phẩm trong khoảng giá (minPrice, maxPrice)", () => {
      const result = filterProducts(mockProducts, {
        minPrice: 300000,
        maxPrice: 600000,
      });
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe("p3"); // 500.000 VNĐ
    });

    test("Nên kết hợp đồng thời lọc danh mục và khoảng giá", () => {
      const result = filterProducts(mockProducts, {
        category: "t-shirts",
        minPrice: 100000,
        maxPrice: 300000,
      });
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe("p1");
    });
  });

  describe("sortProducts()", () => {
    test("Nên sắp xếp theo giá tăng dần (price-asc)", () => {
      const sorted = sortProducts(mockProducts, "price-asc");
      expect(sorted[0].price).toBe(200000);
      expect(sorted[1].price).toBe(500000);
      expect(sorted[2].price).toBe(800000);
    });

    test("Nên sắp xếp theo giá giảm dần (price-desc)", () => {
      const sorted = sortProducts(mockProducts, "price-desc");
      expect(sorted[0].price).toBe(800000);
      expect(sorted[2].price).toBe(200000);
    });

    test("Nên sắp xếp theo điểm đánh giá cao nhất (rating)", () => {
      const sorted = sortProducts(mockProducts, "rating");
      expect(sorted[0].rating).toBe(5.0);
      expect(sorted[1].rating).toBe(4.8);
      expect(sorted[2].rating).toBe(4.5);
    });
  });
});

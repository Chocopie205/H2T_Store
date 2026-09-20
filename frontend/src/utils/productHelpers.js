/**
 * Lọc danh sách sản phẩm theo danh mục, từ khóa tìm kiếm và khoảng giá
 */
export const filterProducts = (products = [], { category = "all", searchQuery = "", minPrice = 0, maxPrice = Infinity } = {}) => {
  if (!Array.isArray(products)) return [];

  const cleanQuery = (searchQuery || "").trim().toLowerCase();

  return products.filter((product) => {
    // Lọc theo danh mục
    const matchesCategory = category === "all" || product.category === category;

    // Lọc theo từ khóa tìm kiếm (tên hoặc danh mục)
    const matchesSearch =
      !cleanQuery ||
      product.name.toLowerCase().includes(cleanQuery) ||
      (product.category && product.category.toLowerCase().includes(cleanQuery));

    // Lọc theo giá
    const price = Number(product.price) || 0;
    const matchesPrice = price >= minPrice && price <= maxPrice;

    return matchesCategory && matchesSearch && matchesPrice;
  });
};

/**
 * Sắp xếp danh sách sản phẩm theo các tiêu chí: 'price-asc', 'price-desc', 'rating', 'newest'
 */
export const sortProducts = (products = [], sortBy = "default") => {
  if (!Array.isArray(products)) return [];
  const sorted = [...products];

  switch (sortBy) {
    case "price-asc":
      return sorted.sort((a, b) => (a.price || 0) - (b.price || 0));
    case "price-desc":
      return sorted.sort((a, b) => (b.price || 0) - (a.price || 0));
    case "rating":
      return sorted.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    case "newest":
      return sorted.sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0));
    default:
      return sorted;
  }
};

import {
  generateCartItemId,
  calculateCartTotal,
  calculateCartCount,
  addItemToCart,
  removeItemFromCart,
  updateItemQuantity,
} from "../cartHelpers";

describe("TEST CASE 2: Cart Helpers (Quản lý & tính toán giỏ hàng)", () => {
  const mockProduct1 = {
    id: "h2t-001",
    name: "Áo Thun Heavyweight",
    price: 490000,
    category: "t-shirts",
    colors: [{ name: "Onyx Black" }],
    sizes: ["M", "L"],
    image: "test.jpg",
  };

  const mockProduct2 = {
    id: "h2t-002",
    name: "Áo Sơ Mi Silk-Blend",
    price: 890000,
    category: "shirts",
    colors: [{ name: "Pure White" }],
    sizes: ["L"],
    image: "test2.jpg",
  };

  test("generateCartItemId() nên kết hợp productId, color và size thành key duy nhất", () => {
    expect(generateCartItemId("h2t-001", "Black", "L")).toBe("h2t-001-Black-L");
    expect(generateCartItemId("h2t-001", null, null)).toBe("h2t-001-Standard-M");
  });

  test("calculateCartTotal() nên tính chính xác tổng tiền của tất cả sản phẩm", () => {
    const cart = [
      { price: 490000, quantity: 2 }, // 980.000
      { price: 890000, quantity: 1 }, // 890.000
    ];
    expect(calculateCartTotal(cart)).toBe(1870000);
    expect(calculateCartTotal([])).toBe(0);
    expect(calculateCartTotal(null)).toBe(0);
  });

  test("calculateCartCount() nên tính tổng số lượng sản phẩm", () => {
    const cart = [
      { quantity: 2 },
      { quantity: 3 },
    ];
    expect(calculateCartCount(cart)).toBe(5);
    expect(calculateCartCount([])).toBe(0);
  });

  test("addItemToCart() nên thêm sản phẩm mới hoặc cộng dồn số lượng nếu sản phẩm đã có", () => {
    let cart = [];

    // Thêm sản phẩm 1
    cart = addItemToCart(cart, mockProduct1, "Onyx Black", "M", 1);
    expect(cart).toHaveLength(1);
    expect(cart[0].quantity).toBe(1);
    expect(cart[0].cartItemId).toBe("h2t-001-Onyx Black-M");

    // Thêm tiếp cùng sản phẩm 1 (màu & size giống nhau) -> Tăng số lượng
    cart = addItemToCart(cart, mockProduct1, "Onyx Black", "M", 2);
    expect(cart).toHaveLength(1);
    expect(cart[0].quantity).toBe(3);

    // Thêm sản phẩm 2 -> Giỏ hàng có 2 item khác nhau
    cart = addItemToCart(cart, mockProduct2, "Pure White", "L", 1);
    expect(cart).toHaveLength(2);
  });

  test("removeItemFromCart() nên xóa đúng sản phẩm theo cartItemId", () => {
    const cart = [
      { cartItemId: "h2t-001-Black-M", id: "h2t-001" },
      { cartItemId: "h2t-002-White-L", id: "h2t-002" },
    ];
    const updated = removeItemFromCart(cart, "h2t-001-Black-M");
    expect(updated).toHaveLength(1);
    expect(updated[0].cartItemId).toBe("h2t-002-White-L");
  });

  test("updateItemQuantity() nên cập nhật số lượng mới hoặc xóa nếu số lượng <= 0", () => {
    const cart = [{ cartItemId: "item-1", quantity: 2 }];

    // Cập nhật số lượng thành 5
    const updated = updateItemQuantity(cart, "item-1", 5);
    expect(updated[0].quantity).toBe(5);

    // Giảm số lượng về 0 -> Sản phẩm tự động bị xóa khỏi giỏ
    const cleared = updateItemQuantity(cart, "item-1", 0);
    expect(cleared).toHaveLength(0);
  });
});

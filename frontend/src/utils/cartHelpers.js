/**
 * Tạo ID duy nhất cho một item trong giỏ hàng dựa trên ID, màu sắc và kích cỡ
 */
export const generateCartItemId = (productId, color, size) => {
  return `${productId}-${color || "Standard"}-${size || "M"}`;
};

/**
 * Tính tổng số tiền trong giỏ hàng
 */
export const calculateCartTotal = (cartItems = []) => {
  if (!Array.isArray(cartItems)) return 0;
  return cartItems.reduce((sum, item) => {
    const price = Number(item.price) || 0;
    const qty = Number(item.quantity) || 0;
    return sum + price * qty;
  }, 0);
};

/**
 * Tính tổng số lượng sản phẩm trong giỏ hàng
 */
export const calculateCartCount = (cartItems = []) => {
  if (!Array.isArray(cartItems)) return 0;
  return cartItems.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);
};

/**
 * Thêm sản phẩm vào giỏ hàng hoặc tăng số lượng nếu đã tồn tại
 */
export const addItemToCart = (cartItems = [], product, selectedColor, selectedSize, quantity = 1) => {
  if (!product || !product.id) return cartItems;

  const color = selectedColor || product.colors?.[0]?.name || "Standard";
  const size = selectedSize || product.sizes?.[0] || "M";
  const cartItemId = generateCartItemId(product.id, color, size);
  const qtyToAdd = Math.max(1, Number(quantity) || 1);

  const existingIndex = cartItems.findIndex((item) => item.cartItemId === cartItemId);

  if (existingIndex > -1) {
    const updatedCart = [...cartItems];
    updatedCart[existingIndex] = {
      ...updatedCart[existingIndex],
      quantity: updatedCart[existingIndex].quantity + qtyToAdd,
    };
    return updatedCart;
  }

  return [
    ...cartItems,
    {
      cartItemId,
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      category: product.category,
      selectedColor: color,
      selectedSize: size,
      quantity: qtyToAdd,
    },
  ];
};

/**
 * Xóa một sản phẩm khỏi giỏ hàng theo cartItemId
 */
export const removeItemFromCart = (cartItems = [], cartItemId) => {
  if (!Array.isArray(cartItems)) return [];
  return cartItems.filter((item) => item.cartItemId !== cartItemId);
};

/**
 * Cập nhật số lượng của item. Nếu số lượng <= 0 thì tự động xóa khỏi giỏ
 */
export const updateItemQuantity = (cartItems = [], cartItemId, newQty) => {
  if (!Array.isArray(cartItems)) return [];
  const qty = Number(newQty);
  if (qty <= 0) {
    return removeItemFromCart(cartItems, cartItemId);
  }
  return cartItems.map((item) =>
    item.cartItemId === cartItemId ? { ...item, quantity: qty } : item
  );
};

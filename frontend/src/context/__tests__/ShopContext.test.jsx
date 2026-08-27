import React from "react";
import { render, screen, act } from "@testing-library/react";
import { ShopProvider, useShop } from "../ShopContext";

// Component giả lập để kiểm thử Custom Hook useShop
const TestConsumer = () => {
  const {
    user,
    loginUser,
    logoutUser,
    cart,
    addToCart,
    cartTotal,
    cartCount,
    formatVND,
    PRODUCTS,
  } = useShop();

  return (
    <div>
      <div data-testid="user-status">
        {user ? `Logged in: ${user.name} (${user.role})` : "Guest"}
      </div>
      <div data-testid="cart-count">Cart Items: {cartCount}</div>
      <div data-testid="cart-total">Total: {formatVND(cartTotal)}</div>

      <button
        data-testid="login-btn"
        onClick={() => loginUser("admin@h2t.com", "123456")}
      >
        Login Admin
      </button>

      <button data-testid="logout-btn" onClick={logoutUser}>
        Logout
      </button>

      <button
        data-testid="add-item-btn"
        onClick={() => addToCart(PRODUCTS[0], "Onyx Black", "M", 2)}
      >
        Add Product 1
      </button>
    </div>
  );
};

describe("TEST CASE 5: ShopContext & useShop Hook (React Context Integration)", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test("Khởi tạo mặc định khi chưa đăng nhập là Guest và Giỏ hàng trống", () => {
    render(
      <ShopProvider>
        <TestConsumer />
      </ShopProvider>
    );

    expect(screen.getByTestId("user-status").textContent).toBe("Guest");
    expect(screen.getByTestId("cart-count").textContent).toBe("Cart Items: 0");
    expect(screen.getByTestId("cart-total").textContent).toBe("Total: 0 ₫");
  });

  test("Đăng nhập Admin thành công sẽ cập nhật state User", () => {
    render(
      <ShopProvider>
        <TestConsumer />
      </ShopProvider>
    );

    const loginBtn = screen.getByTestId("login-btn");
    act(() => {
      loginBtn.click();
    });

    expect(screen.getByTestId("user-status").textContent).toContain("ADMINISTRATOR (ADMIN)");
  });

  test("Thêm sản phẩm vào giỏ sau khi đã đăng nhập sẽ tính toán lại số lượng và tổng tiền", () => {
    render(
      <ShopProvider>
        <TestConsumer />
      </ShopProvider>
    );

    // Đăng nhập trước
    act(() => {
      screen.getByTestId("login-btn").click();
    });

    // Click thêm sản phẩm (2 cái)
    act(() => {
      screen.getByTestId("add-item-btn").click();
    });

    expect(screen.getByTestId("cart-count").textContent).toBe("Cart Items: 2");
    expect(screen.getByTestId("cart-total").textContent).not.toBe("Total: 0 ₫");
  });

  test("Đăng xuất thành công sẽ dọn dẹp trạng thái user và giỏ hàng về mặc định", () => {
    render(
      <ShopProvider>
        <TestConsumer />
      </ShopProvider>
    );

    act(() => {
      screen.getByTestId("login-btn").click();
      screen.getByTestId("logout-btn").click();
    });

    expect(screen.getByTestId("user-status").textContent).toBe("Guest");
    expect(screen.getByTestId("cart-count").textContent).toBe("Cart Items: 0");
  });
});

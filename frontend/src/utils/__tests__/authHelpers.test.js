import {
  validateAdmin,
  createUserData,
  getUserStorageKey,
} from "../authHelpers";

describe("TEST CASE 3: Auth Helpers (Đăng nhập & phân quyền)", () => {
  describe("validateAdmin()", () => {
    test("Nên trả về hợp lệ khi email admin và mật khẩu đúng là '123456'", () => {
      const res = validateAdmin("admin@h2t.com", "123456");
      expect(res.isAdmin).toBe(true);
      expect(res.isValid).toBe(true);
      expect(res.error).toBeUndefined();
    });

    test("Nên báo lỗi khi nhập đúng email Admin nhưng sai mật khẩu", () => {
      const res = validateAdmin("admin@h2t.com", "wrongpass");
      expect(res.isAdmin).toBe(true);
      expect(res.isValid).toBe(false);
      expect(res.error).toContain("SAI MẬT KHẨU ADMIN");
    });

    test("Nên xác nhận không phải Admin đối với email khách hàng bình thường", () => {
      const res = validateAdmin("user@gmail.com", "123456");
      expect(res.isAdmin).toBe(false);
      expect(res.isValid).toBe(true);
    });
  });

  describe("createUserData()", () => {
    test("Nên tạo đối tượng User với vai trò ADMIN khi email là admin@h2t.com", () => {
      const user = createUserData("admin@h2t.com");
      expect(user.role).toBe("ADMIN");
      expect(user.name).toBe("ADMINISTRATOR");
      expect(user.email).toBe("admin@h2t.com");
    });

    test("Nên tạo đối tượng User với vai trò CUSTOMER và tên trích xuất từ email nếu không có tên", () => {
      const user = createUserData("john.doe@example.com");
      expect(user.role).toBe("CUSTOMER");
      expect(user.name).toBe("JOHN.DOE");
      expect(user.email).toBe("john.doe@example.com");
    });

    test("Nên ưu tiên sử dụng tên tùy chỉnh nếu người dùng cung cấp", () => {
      const user = createUserData("customer@h2t.com", "Nguyễn Văn A");
      expect(user.role).toBe("CUSTOMER");
      expect(user.name).toBe("Nguyễn Văn A");
    });
  });

  describe("getUserStorageKey()", () => {
    test("Nên trả về key cô lập theo email người dùng", () => {
      const user = { email: "user@h2t.com" };
      expect(getUserStorageKey(user, "cart")).toBe("h2t_cart_user@h2t.com");
      expect(getUserStorageKey(user, "wishlist")).toBe("h2t_wishlist_user@h2t.com");
    });

    test("Nên trả về key mặc định cho vách ngăn khách (guest) khi chưa đăng nhập", () => {
      expect(getUserStorageKey(null, "cart")).toBe("h2t_cart_guest");
      expect(getUserStorageKey(null, "wishlist")).toBe("h2t_wishlist_guest");
    });
  });
});

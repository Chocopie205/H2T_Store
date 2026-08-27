import { formatVND, formatRating } from "../formatters";

describe("TEST CASE 1: Utility Formatters (Hàm định dạng)", () => {
  describe("formatVND()", () => {
    test("Nên định dạng số nguyên dương thành chuỗi VNĐ đúng chuẩn", () => {
      expect(formatVND(490000)).toBe("490.000 ₫");
      expect(formatVND(1000000)).toBe("1.000.000 ₫");
      expect(formatVND(1250500)).toBe("1.250.500 ₫");
    });

    test("Nên trả về '0 ₫' khi truyền vào số 0 hoặc số âm", () => {
      expect(formatVND(0)).toBe("0 ₫");
      expect(formatVND(-50000)).toBe("0 ₫");
    });

    test("Nên xử lý đúng khi dữ liệu đầu vào là chuỗi số", () => {
      expect(formatVND("850000")).toBe("850.000 ₫");
    });

    test("Nên trả về '0 ₫' khi truyền vào null, undefined hoặc chuỗi không phải số", () => {
      expect(formatVND(null)).toBe("0 ₫");
      expect(formatVND(undefined)).toBe("0 ₫");
      expect(formatVND("abc")).toBe("0 ₫");
    });
  });

  describe("formatRating()", () => {
    test("Nên định dạng số điểm đánh giá đúng với 1 chữ số thập phân", () => {
      expect(formatRating(4.9)).toBe("4.9 ★");
      expect(formatRating(5)).toBe("5.0 ★");
    });

    test("Nên trả về '0.0 ★' đối với dữ liệu không hợp lệ hoặc số 0", () => {
      expect(formatRating(0)).toBe("0.0 ★");
      expect(formatRating("invalid")).toBe("0.0 ★");
      expect(formatRating(null)).toBe("0.0 ★");
    });
  });
});

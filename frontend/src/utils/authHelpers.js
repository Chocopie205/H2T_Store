/**
 * Kiểm tra tài khoản có phải Admin hợp lệ không
 * @param {string} email 
 * @param {string} password 
 * @returns {{ isAdmin: boolean, error?: string }}
 */
export const validateAdmin = (email = "", password = "") => {
  const cleanEmail = email.trim().toLowerCase();
  const isAdminEmail = cleanEmail === "admin@h2t.com" || cleanEmail === "admin";
  
  if (isAdminEmail) {
    if (password !== "123456") {
      return { isAdmin: true, isValid: false, error: "SAI MẬT KHẨU ADMIN (VUI LÒNG NHẬP 123456)" };
    }
    return { isAdmin: true, isValid: true };
  }
  
  return { isAdmin: false, isValid: true };
};

/**
 * Tạo đối tượng dữ liệu người dùng khi đăng nhập
 * @param {string} email 
 * @param {string} [name] 
 * @returns {object}
 */
export const createUserData = (email, name) => {
  const cleanEmail = (email || "").trim().toLowerCase();
  const isAdmin = cleanEmail === "admin@h2t.com" || cleanEmail === "admin";
  
  const displayName = name 
    ? name.trim() 
    : (isAdmin ? "ADMINISTRATOR" : (cleanEmail.split("@")[0] || "USER").toUpperCase());

  return {
    email: cleanEmail,
    name: displayName,
    role: isAdmin ? "ADMIN" : "CUSTOMER"
  };
};

/**
 * Lấy key localStorage theo user để cô lập dữ liệu giỏ hàng / wishlist
 * @param {object|null} user 
 * @param {string} keyType - 'cart' hoặc 'wishlist'
 * @returns {string}
 */
export const getUserStorageKey = (user, keyType = "cart") => {
  const emailPrefix = user?.email ? user.email.trim().toLowerCase() : "guest";
  return `h2t_${keyType}_${emailPrefix}`;
};

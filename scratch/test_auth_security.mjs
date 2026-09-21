// Test chứng minh bảo mật phân quyền A-01 + A-04
import { isAdminRole, isUserAdmin, getAdminAuthHeaders } from '../frontend/src/utils/authHelpers.js';
import { isAdminUser } from '../frontend/src/constants/roles.js';

let passed = 0;
let failed = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`✅ [PASS]: ${message}`);
    passed++;
  } else {
    console.error(`❌ [FAIL]: ${message}`);
    failed++;
  }
}

console.log('=== TEST KIỂM TRA LỖ HỔNG LEO QUYỀN (A-01 + A-04) ===\n');

// 1. Kiểm tra isAdminRole
assert(isAdminRole('ADMIN') === true, "isAdminRole('ADMIN') === true");
assert(isAdminRole('admin') === true, "isAdminRole('admin') === true (hỗ trợ session role chữ thường)");
assert(isAdminRole('Admin') === true, "isAdminRole('Admin') === true");
assert(isAdminRole('CUSTOMER') === false, "isAdminRole('CUSTOMER') === false");
assert(isAdminRole('customer') === false, "isAdminRole('customer') === false");
assert(isAdminRole('') === false, "isAdminRole('') === false");
assert(isAdminRole(null) === false, "isAdminRole(null) === false");
assert(isAdminRole(undefined) === false, "isAdminRole(undefined) === false");

// 2. Kịch bản tấn công leo quyền: Đăng ký email admin@test.local
const attackerUser1 = {
  id: 99,
  name: 'Attacker One',
  email: 'admin@test.local',
  username: 'admin',
  role: 'customer'
};
assert(isUserAdmin(attackerUser1) === false, "User email admin@test.local, username admin, role customer -> KHÔNG PHẢI ADMIN");
assert(isAdminUser(attackerUser1) === false, "isAdminUser(attackerUser1) -> false");

// 3. Kịch bản tấn công leo quyền: Đăng ký email admin@xyz.com hoặc fake username admin
const attackerUser2 = {
  id: 100,
  name: 'Attacker Two',
  email: 'admin@h2tstore.vn', // Cố tình đặt email giống admin
  username: 'admin',
  role: 'CUSTOMER'
};
assert(isUserAdmin(attackerUser2) === false, "User role CUSTOMER dù email là admin@h2tstore.vn -> KHÔNG PHẢI ADMIN");
assert(isAdminUser(attackerUser2) === false, "isAdminUser(attackerUser2) -> false");

// 4. Tài khoản Admin thật từ backend SQLite (role: 'ADMIN')
const realAdminBackend = {
  id: 1,
  name: 'Quản Trị Viên H2T',
  email: 'admin@h2tstore.vn',
  role: 'ADMIN'
};
assert(isUserAdmin(realAdminBackend) === true, "Admin thật từ backend (role: ADMIN) -> LÀ ADMIN");
assert(isAdminUser(realAdminBackend) === true, "isAdminUser(realAdminBackend) -> true");

// 5. Tài khoản Admin trong session sau khi toLowerCase (role: 'admin')
const realAdminSession = {
  id: 1,
  name: 'Quản Trị Viên H2T',
  email: 'custom_admin@domain.com',
  role: 'admin'
};
assert(isUserAdmin(realAdminSession) === true, "Admin thật trong session (role: admin) -> LÀ ADMIN");
assert(isAdminUser(realAdminSession) === true, "isAdminUser(realAdminSession) -> true");

console.log(`\n=== KẾT QUẢ: ${passed} PASSED, ${failed} FAILED ===`);
if (failed > 0) process.exit(1);

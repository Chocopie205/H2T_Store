/**
 * H2T LifeWear - User Roles & Permissions
 * Phân quyền tài khoản người dùng và quản trị viên
 */

export const USER_ROLES = {
  CUSTOMER: 'CUSTOMER',
  VIP: 'VIP',
  STAFF: 'STAFF',
  ADMIN: 'ADMIN'
};

export const ROLE_PERMISSIONS = {
  [USER_ROLES.CUSTOMER]: {
    canViewStore: true,
    canOrder: true,
    canReview: true,
    canAccessAdmin: false
  },
  [USER_ROLES.VIP]: {
    canViewStore: true,
    canOrder: true,
    canReview: true,
    canUseVIPDiscounts: true,
    canAccessAdmin: false
  },
  [USER_ROLES.STAFF]: {
    canViewStore: true,
    canOrder: true,
    canReview: true,
    canAccessAdmin: true,
    canManageOrders: true,
    canManageProducts: true,
    canManageReviews: true
  },
  [USER_ROLES.ADMIN]: {
    canViewStore: true,
    canOrder: true,
    canReview: true,
    canAccessAdmin: true,
    canManageOrders: true,
    canManageProducts: true,
    canManageCustomers: true,
    canManageReviews: true,
    canViewAnalytics: true,
    canEditSettings: true
  }
};

export function hasPermission(role, permissionName) {
  const perms = ROLE_PERMISSIONS[role] || ROLE_PERMISSIONS[USER_ROLES.CUSTOMER];
  return Boolean(perms[permissionName]);
}

export function isAdminUser(user) {
  if (!user) return false;
  return user.role === USER_ROLES.ADMIN || user.email === 'admin@h2tstore.vn';
}

export default USER_ROLES;

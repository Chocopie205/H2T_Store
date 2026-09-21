/**
 * H2T LifeWear - Storage Keys Constants
 * Quản lý tập trung các khóa lưu trữ LocalStorage / SessionStorage
 */

export const STORAGE_KEYS = {
  // Authentication & User
  AUTH_USER: 'h2t_auth_user',
  AUTH_TOKEN: 'h2t_auth_token',
  SAVED_USERS: 'h2t_saved_users',
  REMEMBER_ME: 'h2t_remember_me',

  // Commerce & Cart
  CART: 'h2t_cart_items',
  WISHLIST: 'h2t_wishlist',
  ORDERS: 'h2t_orders',
  APPLIED_COUPON: 'h2t_applied_coupon',
  SHIPPING_ADDRESS: 'h2t_saved_shipping_address',

  // Community & Reviews
  REVIEWS: 'h2t_reviews',
  RECENT_SEARCHES: 'h2t_recent_searches',
  VIEWED_PRODUCTS: 'h2t_recently_viewed_products',

  // Membership & Points
  MEMBERSHIP_TIER: 'h2t_membership_tier',
  LOYALTY_POINTS: 'h2t_loyalty_points',

  // Support & Notification
  SUPPORT_TICKETS: 'h2t_support_tickets',
  STOCK_SUBSCRIPTIONS: 'h2t_back_in_stock_subscriptions',
  DISMISSED_NOTICES: 'h2t_dismissed_notices',

  // Admin Data
  ADMIN_PRODUCTS: 'h2t_admin_custom_products',
  DELETED_PRODUCTS: 'h2t_deleted_product_ids',
  ADMIN_SETTINGS: 'h2t_admin_store_settings',
  PRODUCT_INVENTORY: 'h2t_product_inventory',
};

export default STORAGE_KEYS;

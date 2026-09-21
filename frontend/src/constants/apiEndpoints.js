/**
 * Hằng số URL endpoint gọi REST API Backend
 * Cấu hình domain đầy đủ đến backend Spring Boot server
 */

export const BASE_URL =
  typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_API_BASE_URL
    ? import.meta.env.VITE_API_BASE_URL.replace(/\/api\/?$/, '')
    : 'http://localhost:8080';

export const API_ENDPOINTS = {
  // Auth
  AUTH: {
    LOGIN: `${BASE_URL}/api/auth/login`,
    REGISTER: `${BASE_URL}/api/auth/register`,
    REFRESH: `${BASE_URL}/api/auth/refresh`,
    GOOGLE: `${BASE_URL}/api/auth/google`,
    ME: `${BASE_URL}/api/auth/me`,
  },

  // Products
  PRODUCTS: {
    LIST: `${BASE_URL}/api/products`,
    DETAIL: (id) => `${BASE_URL}/api/products/${id}`,
    BY_SLUG: (slug) => `${BASE_URL}/api/products/slug/${slug}`,
    FEATURED: `${BASE_URL}/api/products/featured`,
    BEST_SELLERS: `${BASE_URL}/api/products/best-sellers`,
    NEW_ARRIVALS: `${BASE_URL}/api/products/new-arrivals`,
    SEARCH: `${BASE_URL}/api/products/search`,
  },

  // Categories
  CATEGORIES: {
    LIST: `${BASE_URL}/api/categories`,
    DETAIL: (id) => `${BASE_URL}/api/categories/${id}`,
  },

  // Cart
  CART: {
    GET: `${BASE_URL}/api/cart`,
    ADD: `${BASE_URL}/api/cart/items`,
    UPDATE: (itemId) => `${BASE_URL}/api/cart/items/${itemId}`,
    REMOVE: (itemId) => `${BASE_URL}/api/cart/items/${itemId}`,
    CLEAR: `${BASE_URL}/api/cart/clear`,
  },

  // Orders
  ORDERS: {
    CREATE: `${BASE_URL}/api/orders`,
    MY_ORDERS: `${BASE_URL}/api/orders/my-orders`,
    DETAIL: (id) => `${BASE_URL}/api/orders/${id}`,
    TRACK: (orderCode) => `${BASE_URL}/api/orders/track/${orderCode}`,
  },

  // Reviews
  REVIEWS: {
    BY_PRODUCT: (productId) => `${BASE_URL}/api/reviews/product/${productId}`,
    CREATE: `${BASE_URL}/api/reviews`,
  },

  // Admin
  ADMIN: {
    DASHBOARD_STATS: `${BASE_URL}/api/admin/stats`,
    PRODUCTS: `${BASE_URL}/api/admin/products`,
    ORDERS: `${BASE_URL}/api/admin/orders`,
    ORDER_STATUS: (orderId) => `${BASE_URL}/api/admin/orders/${orderId}/status`,
    CUSTOMERS: `${BASE_URL}/api/admin/customers`,
    REVIEWS: `${BASE_URL}/api/admin/reviews`,
    REVIEW_APPROVE: (id) => `${BASE_URL}/api/admin/reviews/${id}/approve`,
  },
};

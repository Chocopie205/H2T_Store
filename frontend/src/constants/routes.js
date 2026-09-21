/**
 * H2T LifeWear - App Routing & URL Resolver
 * Bản đồ điều hướng trang và hàm tự động phân giải đường dẫn giữa trang chủ và thư mục pages/
 */

export const ROUTES = {
  HOME: 'index.html',
  CATALOG: 'catalog.html',
  PRODUCT_DETAIL: 'product-detail.html',
  CHECKOUT: 'checkout.html',
  ORDERS: 'orders.html',
  WISHLIST: 'wishlist.html',
  LOOKBOOK: 'lookbook.html',
  TRACK_ORDER: 'track-order.html',
  SIZE_GUIDE: 'size-guide.html',
  FAQ: 'faq.html',
  ABOUT: 'about.html',
  CONTACT: 'contact.html',
  LOGIN: 'login.html',
  PROFILE: 'profile.html',
  CAREERS: 'careers.html',
  ADMIN: 'admin.html',
  NOT_FOUND: '404.html',
};

/**
 * Tự động phân giải đường dẫn chính xác tùy thuộc vị trí file hiện tại
 * @param {string} routeName - Tên route từ ROUTES
 * @param {object} params - Query params đính kèm { id: 'prod-01', cat: 'ao-thun' }
 * @returns {string} URL hợp lệ
 */
export function resolveRoute(routeName, params = {}) {
  const isInsidePages =
    typeof window !== 'undefined' && window.location.pathname.includes('/pages/');
  let targetFile = ROUTES[routeName] || routeName;

  let finalUrl = '';
  if (targetFile === 'index.html') {
    finalUrl = isInsidePages ? '../index.html' : './index.html';
  } else {
    finalUrl = isInsidePages ? `./${targetFile}` : `./pages/${targetFile}`;
  }

  const queryKeys = Object.keys(params);
  if (queryKeys.length > 0) {
    const searchParams = new URLSearchParams();
    queryKeys.forEach((key) => {
      if (params[key] !== undefined && params[key] !== null) {
        searchParams.append(key, params[key]);
      }
    });
    const queryString = searchParams.toString();
    if (queryString) {
      finalUrl += `?${queryString}`;
    }
  }

  return finalUrl;
}

export default ROUTES;

/**
 * Service quản lý sản phẩm, lọc theo danh mục, tìm kiếm đa năng H2T LifeWear 2026.
 * Kết nối trực tiếp REST API Backend Spring Boot (cổng 8080) qua apiClient.
 */

import { apiClient } from './apiClient.js';
import { API_ENDPOINTS } from '../constants/apiEndpoints.js';

/**
 * Chuẩn hóa chuỗi tiếng Việt không dấu để tìm kiếm không phụ thuộc dấu
 */
export function removeVietnameseTones(str) {
  if (!str) return '';
  str = str.normalize('NFD');
  str = str.replace(/[\u0300-\u036f]/g, '');
  str = str.toLowerCase();
  str = str.replace(/[đĐ]/g, 'd');
  return str.trim();
}

/**
 * Chuẩn hóa cấu trúc sản phẩm để luôn đảm bảo an toàn kiểu dữ liệu (tránh lỗi trắng màn hình):
 * - sizes: luôn là mảng các chuỗi kích cỡ (Array<string>)
 * - colors: luôn là mảng các chuỗi mã màu (Array<string>)
 * - images: luôn là mảng đường dẫn ảnh (Array<string>)
 */
export function normalizeProduct(raw) {
  if (!raw || typeof raw !== 'object') return null;

  // 1. Sizes: Luôn đảm bảo là mảng string
  let sizes = [];
  if (Array.isArray(raw.sizes)) {
    sizes = raw.sizes.filter(Boolean).map((s) => String(s).trim());
  } else if (typeof raw.sizes === 'string' && raw.sizes.trim()) {
    sizes = raw.sizes
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }
  if (sizes.length === 0) {
    sizes = ['S', 'M', 'L', 'XL'];
  }

  // 2. Colors: Luôn đảm bảo là mảng string
  let colors = [];
  if (Array.isArray(raw.colors)) {
    colors = raw.colors.filter(Boolean).map((c) => String(c).trim());
  } else if (typeof raw.colors === 'string' && raw.colors.trim()) {
    colors = raw.colors
      .split(',')
      .map((c) => c.trim())
      .filter(Boolean);
  }
  if (colors.length === 0) {
    colors = ['#1A1A1A', '#FFFFFF'];
  }

  // 3. Images: Luôn đảm bảo là mảng URL
  let images = [];
  if (Array.isArray(raw.images)) {
    images = raw.images.filter((img) => img && typeof img === 'string' && img.trim());
  } else if (typeof raw.images === 'string' && raw.images.trim()) {
    const delimiter = raw.images.includes('|||') ? '|||' : raw.images.includes(',') ? ',' : '\n';
    images = raw.images
      .split(delimiter)
      .map((s) => s.trim())
      .filter(Boolean);
  }
  const coverImage = raw.coverImage || raw.image || raw.thumbnail || images[0] || '';
  if (coverImage && !images.includes(coverImage)) {
    images.unshift(coverImage);
  }

  // 4. Size Stock: phân tích JSON từ backend SQLite (nếu là chuỗi) hoặc giữ nguyên object
  let sizeStock = {};
  if (raw.sizeStock && typeof raw.sizeStock === 'object') {
    sizeStock = raw.sizeStock;
  } else if (typeof raw.sizeStock === 'string' && raw.sizeStock.trim()) {
    try {
      sizeStock = JSON.parse(raw.sizeStock);
    } catch {
      sizeStock = {};
    }
  }

  const stockQuantity =
    raw.stockQuantity !== undefined && raw.stockQuantity !== null
      ? Math.max(0, Number(raw.stockQuantity) || 0)
      : raw.stock !== undefined
        ? Math.max(0, Number(raw.stock) || 0)
        : 50;

  return {
    ...raw,
    price: Number(raw.price) || 0,
    originalPrice:
      raw.originalPrice !== undefined && raw.originalPrice !== null
        ? Number(raw.originalPrice)
        : null,
    stockQuantity,
    stock: stockQuantity,
    sizes,
    colors,
    images,
    coverImage,
    image: coverImage,
    sizeStock,
  };
}

// Bộ nhớ đệm sản phẩm thực tế từ backend SQLite
let _productsCache = [];
try {
  if (typeof window !== 'undefined') {
    sessionStorage.removeItem('h2t_real_products_cache');
    localStorage.removeItem('h2t_real_products_cache');
    localStorage.removeItem('h2t_admin_custom_products');
  }
} catch (e) {}

let _isLoadedFromApi = false;
let _loadPromise = null;

/**
 * Nạp danh sách sản phẩm từ Backend REST API (/api/products)
 */
async function fetchProductsFromApi(params = {}) {
  try {
    const queryParams = new URLSearchParams();
    queryParams.set('page', params.page !== undefined ? params.page : '0');
    queryParams.set('size', params.size !== undefined ? params.size : '100');

    if (params.gender) queryParams.set('gender', params.gender);
    if (params.groupSlug) queryParams.set('groupSlug', params.groupSlug);
    if (params.subCategory) queryParams.set('subCategory', params.subCategory);
    if (params.search) queryParams.set('search', params.search);
    if (params.sort) queryParams.set('sort', params.sort);
    queryParams.set('_t', Date.now().toString());

    const url = `${API_ENDPOINTS.PRODUCTS.LIST}?${queryParams.toString()}`;
    const res = await apiClient.get(url, {
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        Pragma: 'no-cache',
      },
      cache: 'no-store',
    });

    if (res && res.data && res.data.success && res.data.data) {
      const pageData = res.data.data;
      const list = pageData.content || (Array.isArray(pageData) ? pageData : []);
      _productsCache = Array.isArray(list) ? list.map(normalizeProduct).filter(Boolean) : [];
      _isLoadedFromApi = true;
      try {
        if (typeof window !== 'undefined') {
          sessionStorage.setItem('h2t_real_products_cache', JSON.stringify(_productsCache));
        }
      } catch (e) {}
      if (typeof window !== 'undefined') {
        window.dispatchEvent(
          new CustomEvent('h2t:products-changed', { detail: { products: _productsCache } })
        );
      }
      return _productsCache;
    }
  } catch (err) {
    console.warn(
      '[productService] Không thể kết nối API backend (/api/products):',
      err.message || err
    );
  }
  return _productsCache;
}

// Tự động kích hoạt nạp dữ liệu thật từ backend API ngay khi file được import
if (typeof window !== 'undefined') {
  _loadPromise = fetchProductsFromApi();
}

/**
 * So khớp sản phẩm với từ khóa tìm kiếm (chuẩn hóa dùng chung cho toàn bộ storefront).
 * - Ưu tiên khớp theo TÊN sản phẩm trước (nguyên cụm hoặc tất cả từ khóa trong tên).
 * - Khớp theo DANH MỤC / NHÓM: chỉ khi CẢ CỤM TỪ KHÓA GỐC (nguyên câu, không tách rời) xuất hiện.
 * - Không gộp material hay gender vào chuỗi tìm kiếm cứng.
 */
export function matchesSearchQuery(product, query) {
  if (!product || !query || typeof query !== 'string') return false;
  const rawQuery = query.toLowerCase().trim();
  if (!rawQuery) return false;

  const cleanQuery = removeVietnameseTones(rawQuery);
  const keywords = cleanQuery.split(/\s+/).filter(Boolean);
  if (keywords.length === 0) return false;

  const nameRaw = (product.name || '').toLowerCase();
  const nameClean = removeVietnameseTones(product.name || '');

  // 1. Khớp nguyên cụm từ tìm kiếm trong tên sản phẩm (có dấu hoặc không dấu)
  if (nameRaw.includes(rawQuery) || nameClean.includes(cleanQuery)) {
    return true;
  }

  // 2. a) Nếu TẤT CẢ từ khóa đều xuất hiện trong TÊN sản phẩm (nameClean) -> khớp
  if (keywords.every((kw) => nameClean.includes(kw))) {
    return true;
  }

  // 3. b) Khớp theo DANH MỤC / NHÓM: chỉ khi CẢ CỤM TỪ KHÓA GỐC (nguyên câu, không tách rời)
  // xuất hiện trong tên danh mục / nhóm (cả có dấu lẫn không dấu)
  const catRaw = (product.subCategoryName || product.subCategory || '').toLowerCase();
  const catClean = removeVietnameseTones(product.subCategoryName || product.subCategory || '');
  const groupRaw = (product.group || product.groupSlug || '').toLowerCase();
  const groupClean = removeVietnameseTones(product.group || product.groupSlug || '');

  if (
    catRaw.includes(rawQuery) ||
    catClean.includes(cleanQuery) ||
    groupRaw.includes(rawQuery) ||
    groupClean.includes(cleanQuery)
  ) {
    return true;
  }

  return false;
}

export const productService = {
  matchesSearchQuery,

  /**
   * Lấy toàn bộ danh sách sản phẩm hợp nhất (đồng bộ, ưu tiên dữ liệu từ API)
   */
  getAllProducts() {
    if (!_isLoadedFromApi && !_loadPromise) {
      _loadPromise = fetchProductsFromApi();
    }
    return _productsCache;
  },

  /**
   * Đảm bảo dữ liệu từ backend đã nạp xong (dành cho các trang cần async)
   */
  async ensureLoaded() {
    if (_isLoadedFromApi && _productsCache.length > 0) return _productsCache;
    if (_loadPromise) return await _loadPromise;
    _loadPromise = fetchProductsFromApi();
    return await _loadPromise;
  },

  /**
   * Nạp lại toàn bộ sản phẩm từ REST API (bất đồng bộ)
   */
  async fetchAllProducts(params = {}) {
    return await fetchProductsFromApi(params);
  },

  /**
   * Lấy chi tiết sản phẩm theo ID (đồng bộ từ cache)
   */
  getProductById(id) {
    if (!id) return null;
    return _productsCache.find((p) => p.id === id) || null;
  },

  /**
   * Lấy chi tiết sản phẩm theo ID từ API backend (bất đồng bộ)
   */
  async fetchProductById(id) {
    if (!id) return null;
    try {
      const res = await apiClient.get(API_ENDPOINTS.PRODUCTS.DETAIL(id));
      if (res && res.data && res.data.success && res.data.data) {
        const item = normalizeProduct(res.data.data);
        const idx = _productsCache.findIndex((p) => p.id === item.id);
        if (idx !== -1) {
          _productsCache[idx] = item;
        } else {
          _productsCache.push(item);
        }
        return item;
      }
    } catch (err) {
      console.warn(`[productService] Lỗi khi gọi API chi tiết sản phẩm ${id}:`, err.message || err);
    }
    return this.getProductById(id);
  },

  /**
   * Lấy sản phẩm nổi bật từ API hoặc cache
   */
  async fetchFeatured(limit = 8) {
    try {
      const res = await apiClient.get(`${API_ENDPOINTS.PRODUCTS.FEATURED}?limit=${limit}`);
      if (res && res.data && res.data.success && res.data.data) {
        return res.data.data;
      }
    } catch (err) {
      console.warn('[productService] Lỗi khi lấy sản phẩm nổi bật từ API:', err.message || err);
    }
    return _productsCache.filter((p) => p.isNew || p.isFeatured).slice(0, limit);
  },

  /**
   * Lấy sản phẩm bán chạy từ API hoặc cache
   */
  async fetchBestSellers(limit = 8) {
    try {
      const res = await apiClient.get(`${API_ENDPOINTS.PRODUCTS.BEST_SELLERS}?limit=${limit}`);
      if (res && res.data && res.data.success && res.data.data) {
        return res.data.data;
      }
    } catch (err) {
      console.warn('[productService] Lỗi khi lấy sản phẩm bán chạy từ API:', err.message || err);
    }
    return [..._productsCache]
      .sort((a, b) => (b.salesCount || 0) - (a.salesCount || 0))
      .slice(0, limit);
  },

  /**
   * Xóa sản phẩm khỏi danh sách (gọi API Admin nếu có quyền)
   */
  deleteProduct(id) {
    if (!id) return false;
    _productsCache = _productsCache.filter((p) => p.id !== id);

    if (apiClient.getToken()) {
      apiClient
        .delete(`${API_ENDPOINTS.ADMIN.PRODUCTS}/${id}`)
        .catch((err) =>
          console.warn(`[productService] Không thể xóa sản phẩm ${id} qua API:`, err.message)
        );
    }

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('h2t:products-changed', { detail: { deletedId: id } }));
    }
    return true;
  },

  /**
   * Khôi phục sản phẩm đã xóa
   */
  restoreProduct(id) {
    if (!id) return false;
    fetchProductsFromApi();
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('h2t:products-changed', { detail: { restoredId: id } }));
    }
    return true;
  },

  /**
   * Tìm kiếm sản phẩm theo từ khóa (hỗ trợ tiếng Việt có dấu & không dấu)
   */
  searchProducts(query, limit = 20) {
    if (!query || typeof query !== 'string') return [];
    const rawQuery = query.toLowerCase().trim();
    if (!rawQuery) return [];

    const matches = _productsCache.filter((p) => matchesSearchQuery(p, rawQuery));
    return limit ? matches.slice(0, limit) : matches;
  },

  /**
   * Tìm kiếm sản phẩm qua API backend (hỗ trợ tiếng Việt không dấu phía server)
   */
  async fetchSearch(query, limit = 20) {
    if (!query || typeof query !== 'string') return [];
    try {
      const res = await apiClient.get(
        `${API_ENDPOINTS.PRODUCTS.SEARCH}?q=${encodeURIComponent(query)}&limit=${limit}`
      );
      if (res && res.data && res.data.success && res.data.data) {
        return res.data.data;
      }
    } catch (err) {
      console.warn(
        '[productService] Lỗi gọi API tìm kiếm, fallback sang tìm kiếm nội bộ:',
        err.message || err
      );
    }
    return this.searchProducts(query, limit);
  },

  /**
   * Định dạng giá tiền VND
   */
  formatPrice(price) {
    if (!price && price !== 0) return '0đ';
    return price.toLocaleString('vi-VN') + 'đ';
  },
};

export default productService;

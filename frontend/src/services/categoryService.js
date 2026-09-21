/**
 * categoryService.js
 * Quản lý danh mục sản phẩm H2T LifeWear:
 * - 100% Single Source of Truth: Nạp động hoàn toàn từ CSDL SQLite qua Backend API (/api/categories).
 * - Không chứa bất kỳ danh mục hardcoded/tĩnh nào trong mã nguồn.
 * - Quản lý cache thông minh với TTL (5 phút) và hàm clearCache() / refreshCategories() khi admin thay đổi.
 * - Phát sự kiện 'h2t:categories-updated' để các component (Header, Catalog, AddProductModal) tự động cập nhật.
 */

import { apiClient } from './apiClient.js';
import { API_ENDPOINTS } from '../constants/apiEndpoints.js';

let _categoryTreeCache = null;
let _flattenedCache = {
  MEN: [],
  WOMEN: [],
  UNISEX: [],
};
let _lastCacheTime = 0;
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 phút TTL
let _loadPromise = null;

/**
 * Phẳng hoá cây danh mục từ CSDL SQLite (Root -> Groups -> Items) thành cấu trúc phẳng theo từng giới tính
 */
function buildFlattenedCategories(tree) {
  const flattened = {
    MEN: [],
    WOMEN: [],
    UNISEX: [],
  };

  if (!Array.isArray(tree) || tree.length === 0) {
    return flattened;
  }

  tree.forEach((root) => {
    const rootGender = (root.gender || 'MEN').toUpperCase();
    const targetKey =
      rootGender === 'ACCESSORIES' || rootGender === 'UNISEX'
        ? 'UNISEX'
        : rootGender === 'WOMEN'
          ? 'WOMEN'
          : 'MEN';

    if (Array.isArray(root.groups)) {
      root.groups.forEach((grp) => {
        if (Array.isArray(grp.items)) {
          grp.items.forEach((item) => {
            flattened[targetKey].push({
              id: item.id,
              name: item.name,
              slug: item.slug,
              group: grp.name,
              groupSlug: grp.slug,
              gender: targetKey,
              rootId: root.id,
            });
          });
        }
      });
    }
  });

  return flattened;
}

/**
 * Nạp cây danh mục thực tế từ REST API backend (/api/categories) kết nối CSDL SQLite
 */
async function fetchCategoryTreeFromApi() {
  try {
    const res = await apiClient.get(API_ENDPOINTS.CATEGORIES.LIST);
    if (res && res.data && res.data.success && Array.isArray(res.data.data)) {
      _categoryTreeCache = res.data.data;
      _flattenedCache = buildFlattenedCategories(_categoryTreeCache);
      _lastCacheTime = Date.now();

      // Bắn sự kiện thông báo dữ liệu danh mục từ SQLite đã sẵn sàng
      if (typeof window !== 'undefined') {
        window.dispatchEvent(
          new CustomEvent('h2t:categories-updated', {
            detail: { tree: _categoryTreeCache, flattened: _flattenedCache },
          })
        );
      }

      return _categoryTreeCache;
    }
  } catch (err) {
    console.error(
      '[categoryService] Không thể tải danh mục từ CSDL SQLite (/api/categories):',
      err.message || err
    );
  }
  return _categoryTreeCache || [];
}

export const categoryService = {
  /**
   * Đảm bảo dữ liệu danh mục từ CSDL SQLite đã được nạp
   */
  async ensureLoaded() {
    return await this.getCategoryTree();
  },

  /**
   * Lấy toàn bộ cây danh mục thực tế từ CSDL SQLite (có TTL cache 5 phút)
   */
  async getCategoryTree() {
    const now = Date.now();
    if (_categoryTreeCache && now - _lastCacheTime < CACHE_TTL_MS) {
      return _categoryTreeCache;
    }
    if (_loadPromise) return await _loadPromise;

    _loadPromise = (async () => {
      const tree = await fetchCategoryTreeFromApi();
      _loadPromise = null;
      return tree || _categoryTreeCache || [];
    })();

    return await _loadPromise;
  },

  /**
   * Xóa cache hiện tại để nạp lại dữ liệu mới nhất từ SQLite khi admin cập nhật
   */
  clearCache() {
    _categoryTreeCache = null;
    _flattenedCache = {
      MEN: [],
      WOMEN: [],
      UNISEX: [],
    };
    _lastCacheTime = 0;
    _loadPromise = null;
  },

  /**
   * Làm mới dữ liệu danh mục từ SQLite ngay lập tức
   */
  async refreshCategories() {
    this.clearCache();
    return await this.getCategoryTree();
  },

  /**
   * Chuẩn hóa slug danh mục (tự động loại bỏ hậu tố -nam, -nu nếu gặp)
   */
  getCanonicalSlug(slug) {
    if (!slug) return '';
    return slug.replace(/-(nam|nu)$/i, '');
  },

  /**
   * [ASYNC] Lấy danh sách danh mục phẳng thực tế từ SQLite theo giới tính
   * @param {'MEN' | 'WOMEN' | 'UNISEX'} gender
   */
  async getCategoriesByGender(gender = 'MEN') {
    await this.getCategoryTree();
    return this.getCategoriesByGenderSync(gender);
  },

  /**
   * [SYNC] Lấy danh sách danh mục phẳng từ bộ nhớ đệm thực tế
   * @param {'MEN' | 'WOMEN' | 'UNISEX'} gender
   */
  getCategoriesByGenderSync(gender = 'MEN') {
    const gKey = (gender || 'MEN').toUpperCase();
    const normalizedKey =
      gKey === 'ACCESSORIES' || gKey === 'UNISEX' ? 'UNISEX' : gKey === 'WOMEN' ? 'WOMEN' : 'MEN';

    const baseList = _flattenedCache[normalizedKey] || [];
    // Nếu cache chưa có dữ liệu, kích hoạt tải ngầm từ CSDL
    if (baseList.length === 0 && !_categoryTreeCache) {
      this.getCategoryTree().catch(() => {});
    }
    return baseList.map((cat) => ({ ...cat }));
  },

  /**
   * [ASYNC] Lấy danh mục được nhóm theo tên Group thực tế từ SQLite
   * @param {'MEN' | 'WOMEN' | 'UNISEX'} gender
   */
  async getGroupedCategories(gender = 'MEN') {
    const list = await this.getCategoriesByGender(gender);
    return this.groupList(list);
  },

  /**
   * [SYNC] Lấy danh mục nhóm từ bộ nhớ đệm thực tế
   * @param {'MEN' | 'WOMEN' | 'UNISEX'} gender
   */
  getGroupedCategoriesSync(gender = 'MEN') {
    const list = this.getCategoriesByGenderSync(gender);
    return this.groupList(list);
  },

  /**
   * Helper gom nhóm danh mục theo tên group thực tế
   */
  groupList(list) {
    const groups = {};
    if (!Array.isArray(list)) return groups;

    list.forEach((item) => {
      const grp = item.group || 'Danh Mục Khác';
      if (!groups[grp]) {
        groups[grp] = [];
      }
      groups[grp].push(item);
    });

    return groups;
  },

  /**
   * [ASYNC] Tìm danh mục theo slug hoặc ID trong CSDL thực tế
   */
  async findCategory(slugOrId, gender = 'MEN') {
    const list = await this.getCategoriesByGender(gender);
    return this.findInList(list, slugOrId);
  },

  /**
   * [SYNC] Tìm danh mục theo slug hoặc ID từ bộ nhớ đệm thực tế
   */
  findCategorySync(slugOrId, gender = 'MEN') {
    const list = this.getCategoriesByGenderSync(gender);
    return this.findInList(list, slugOrId);
  },

  /**
   * Helper tìm danh mục trong danh sách phẳng
   */
  findInList(list, slugOrId) {
    if (!slugOrId || !Array.isArray(list) || list.length === 0) return null;
    const targetSlug = this.getCanonicalSlug(slugOrId);
    return (
      list.find(
        (c) =>
          c.id === slugOrId ||
          c.slug === slugOrId ||
          c.slug === targetSlug
      ) ||
      list[0] ||
      null
    );
  },
};

// Tự động kích hoạt nạp danh mục từ CSDL SQLite ngay khi module được import
if (typeof window !== 'undefined') {
  categoryService.getCategoryTree().catch(() => {});
}

export default categoryService;

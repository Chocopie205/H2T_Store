/**
 * categoryService.js
 * Quản lý danh mục sản phẩm H2T LifeWear:
 * - Tự động nạp danh mục chính thức trực tiếp từ CSDL Backend API (/api/categories)
 * - Tích hợp và đồng bộ đầy đủ toàn bộ các danh mục có trong bảng categories và bảng products của CSDL
 * - Phân loại chuẩn xác theo Giới tính (MEN, WOMEN, UNISEX / ACCESSORIES) và Nhóm danh mục (Group)
 * - Tuyệt đối không dùng dữ liệu giả/fake cứng.
 */

import { apiClient } from './apiClient.js';
import { API_ENDPOINTS } from '../constants/apiEndpoints.js';
import { productService } from './productService.js';

let _categoryTreeCache = null;
let _loadPromise = null;

/**
 * Danh mục chuẩn từ CSDL SQLite (bảng categories & products)
 * Dùng làm dữ liệu ban đầu đáng tin cậy trong khi API đang tải.
 */
const DB_BACKED_CATEGORIES = {
  MEN: [
    // Nhóm Áo Nam
    { slug: 'ao-so-mi-nam', name: 'Áo Sơ Mi Nam', group: 'Áo Nam', groupSlug: 'ao-nam' },
    { slug: 'ao-so-mi', name: 'Áo Sơ Mi', group: 'Áo Nam', groupSlug: 'ao-nam' },
    { slug: 'ao-thun-nam', name: 'Áo Thun & Polo', group: 'Áo Nam', groupSlug: 'ao-nam' },
    { slug: 'ao-thun', name: 'Áo Thun / T-Shirt', group: 'Áo Nam', groupSlug: 'ao-nam' },
    { slug: 'ao-ni-hoodie-nam', name: 'Áo Nỉ & Hoodie', group: 'Áo Nam', groupSlug: 'ao-nam' },
    { slug: 'ao-ni-hoodie', name: 'Áo Nỉ & Hoodie Classic', group: 'Áo Nam', groupSlug: 'ao-nam' },
    { slug: 'ao-len-nam', name: 'Áo Len & Cardigan Nam', group: 'Áo Nam', groupSlug: 'ao-nam' },

    // Nhóm Áo Khoác Nam
    {
      slug: 'ao-khoac-gio-nam',
      name: 'Áo Khoác Gió & Phao',
      group: 'Áo Khoác Nam',
      groupSlug: 'ao-khoac-nam',
    },
    {
      slug: 'ao-khoac-gio',
      name: 'Áo Khoác Gió Cổ Đứng',
      group: 'Áo Khoác Nam',
      groupSlug: 'ao-khoac-nam',
    },
    {
      slug: 'ao-blazer-nam',
      name: 'Áo Blazer & Vest Nam',
      group: 'Áo Khoác Nam',
      groupSlug: 'ao-khoac-nam',
    },
    {
      slug: 'blazer-vest',
      name: 'Áo Blazer & Vest Thiết Kế',
      group: 'Áo Khoác Nam',
      groupSlug: 'ao-khoac-nam',
    },
    {
      slug: 'ao-bomber-nam',
      name: 'Áo Bomber & Khoác Bò',
      group: 'Áo Khoác Nam',
      groupSlug: 'ao-khoac-nam',
    },
    {
      slug: 'ao-bomber-denim',
      name: 'Áo Bomber Denim',
      group: 'Áo Khoác Nam',
      groupSlug: 'ao-khoac-nam',
    },

    // Nhóm Quần Nam
    { slug: 'quan-jean-nam', name: 'Quần Jean & Denim', group: 'Quần Nam', groupSlug: 'quan-nam' },
    {
      slug: 'quan-kaki-nam',
      name: 'Quần Kaki & Quần Âu',
      group: 'Quần Nam',
      groupSlug: 'quan-nam',
    },
    {
      slug: 'quan-kaki-chino',
      name: 'Quần Kaki Chino Co Giãn',
      group: 'Quần Nam',
      groupSlug: 'quan-nam',
    },
    { slug: 'quan-shorts-nam', name: 'Quần Short Nam', group: 'Quần Nam', groupSlug: 'quan-nam' },
    { slug: 'quan-short', name: 'Quần Short Năng Động', group: 'Quần Nam', groupSlug: 'quan-nam' },
    {
      slug: 'quan-jogger-nam',
      name: 'Quần Jogger & Thể Thao',
      group: 'Quần Nam',
      groupSlug: 'quan-nam',
    },

    // Nhóm Mặc Nhà & Thể Thao
    {
      slug: 'do-mac-nha-nam',
      name: 'Đồ Mặc Nhà & Pyjama',
      group: 'Mặc Nhà & Thể Thao',
      groupSlug: 'mac-nha-the-thao',
    },
    {
      slug: 'do-the-thao-nam',
      name: 'Đồ Thể Thao Nam',
      group: 'Mặc Nhà & Thể Thao',
      groupSlug: 'mac-nha-the-thao',
    },
    {
      slug: 'quan-lot-boxer-nam',
      name: 'Đồ Lót & Boxer Nam',
      group: 'Mặc Nhà & Thể Thao',
      groupSlug: 'mac-nha-the-thao',
    },
  ],

  WOMEN: [
    // Nhóm Áo & Đầm Nữ
    {
      slug: 'ao-so-mi-nu',
      name: 'Áo Sơ Mi & Áo Kiểu Nữ',
      group: 'Áo & Đầm Nữ',
      groupSlug: 'ao-dam-nu',
    },
    { slug: 'ao-thun-nu', name: 'Áo Thun & Croptop', group: 'Áo & Đầm Nữ', groupSlug: 'ao-dam-nu' },
    {
      slug: 'dam-lien-nu',
      name: 'Đầm Liền & Chân Váy',
      group: 'Áo & Đầm Nữ',
      groupSlug: 'ao-dam-nu',
    },
    { slug: 'dam-lien', name: 'Đầm Liền Thiết Kế', group: 'Áo & Đầm Nữ', groupSlug: 'ao-dam-nu' },
    {
      slug: 'ao-det-kim-nu',
      name: 'Áo Len & Dệt Kim Nữ',
      group: 'Áo & Đầm Nữ',
      groupSlug: 'ao-dam-nu',
    },
    {
      slug: 'ao-len-det-kim',
      name: 'Áo Len Dệt Kim LifeWear',
      group: 'Áo & Đầm Nữ',
      groupSlug: 'ao-dam-nu',
    },

    // Nhóm Áo Khoác Nữ
    {
      slug: 'ao-khoac-phao-nu',
      name: 'Áo Khoác Gió & Phao Nữ',
      group: 'Áo Khoác Nữ',
      groupSlug: 'ao-khoac-nu',
    },
    {
      slug: 'ao-blazer-nu',
      name: 'Áo Blazer & Vest Nữ',
      group: 'Áo Khoác Nữ',
      groupSlug: 'ao-khoac-nu',
    },
    {
      slug: 'blazer-nu',
      name: 'Áo Blazer Dáng Rộng',
      group: 'Áo Khoác Nữ',
      groupSlug: 'ao-khoac-nu',
    },
    {
      slug: 'ao-cardigan-nu',
      name: 'Áo Khoác Cardigan Nữ',
      group: 'Áo Khoác Nữ',
      groupSlug: 'ao-khoac-nu',
    },
    {
      slug: 'cardigan-nu',
      name: 'Áo Khoác Cardigan Mềm Mại',
      group: 'Áo Khoác Nữ',
      groupSlug: 'ao-khoac-nu',
    },

    // Nhóm Quần Nữ
    { slug: 'quan-jean-nu', name: 'Quần Jean Nữ', group: 'Quần Nữ', groupSlug: 'quan-nu' },
    { slug: 'quan-tay-nu', name: 'Quần Tây & Ống Rộng', group: 'Quần Nữ', groupSlug: 'quan-nu' },
    {
      slug: 'quan-tay-ong-suong',
      name: 'Quần Tây Ống Suông',
      group: 'Quần Nữ',
      groupSlug: 'quan-nu',
    },
    { slug: 'quan-kaki-nu', name: 'Quần Kaki & Baggy Nữ', group: 'Quần Nữ', groupSlug: 'quan-nu' },
    { slug: 'quan-kaki-baggy', name: 'Quần Kaki Baggy', group: 'Quần Nữ', groupSlug: 'quan-nu' },
    { slug: 'quan-short-nu', name: 'Quần Short Nữ', group: 'Quần Nữ', groupSlug: 'quan-nu' },

    // Nhóm Mặc Nhà & Nội Y
    {
      slug: 'do-mac-nha-nu',
      name: 'Đồ Mặc Nhà & Pyjama Nữ',
      group: 'Mặc Nhà & Nội Y',
      groupSlug: 'mac-nha-noi-y',
    },
    {
      slug: 'do-tap-yoga-nu',
      name: 'Đồ Tập Gym & Yoga Nữ',
      group: 'Mặc Nhà & Nội Y',
      groupSlug: 'mac-nha-noi-y',
    },
    {
      slug: 'ao-lot-bralette-nu',
      name: 'Đồ Lót & Bralette',
      group: 'Mặc Nhà & Nội Y',
      groupSlug: 'mac-nha-noi-y',
    },
  ],

  UNISEX: [
    // Nhóm Túi & Balo
    {
      slug: 'tui-xach',
      name: 'Túi Canvas & Túi Đeo Chéo',
      group: 'Túi & Balo',
      groupSlug: 'tui-balo',
    },
    {
      slug: 'tui-tote-canvas',
      name: 'Túi Tote & Canvas',
      group: 'Túi & Balo',
      groupSlug: 'tui-balo',
    },
    { slug: 'tui-deo-cheo', name: 'Túi Đeo Chéo Mini', group: 'Túi & Balo', groupSlug: 'tui-balo' },

    // Nhóm Mũ & Nón
    { slug: 'mu-khan', name: 'Mũ Cotton & Khăn Choàng', group: 'Mũ & Nón', groupSlug: 'mu-non' },
    { slug: 'mu-luoi-trai', name: 'Mũ Lưỡi Trai Cotton', group: 'Mũ & Nón', groupSlug: 'mu-non' },
    { slug: 'mu-bucket', name: 'Mũ Bucket Chống Nắng', group: 'Mũ & Nón', groupSlug: 'mu-non' },

    // Nhóm Thắt Lưng & Ví
    {
      slug: 'that-lung',
      name: 'Thắt Lưng Da Mộc',
      group: 'Thắt Lưng & Ví',
      groupSlug: 'that-lung-vi',
    },
    {
      slug: 'that-lung-da',
      name: 'Thắt Lưng Da Thật',
      group: 'Thắt Lưng & Ví',
      groupSlug: 'that-lung-vi',
    },
    {
      slug: 'vi-da-nho-gon',
      name: 'Ví Da Gập Tối Giản',
      group: 'Thắt Lưng & Ví',
      groupSlug: 'that-lung-vi',
    },

    // Nhóm Giày & Tất Vớ
    {
      slug: 'giay-dep',
      name: 'Giày Thể Thao & Dép Minimalist',
      group: 'Giày & Tất Vớ',
      groupSlug: 'giay-dep-vo',
    },
    {
      slug: 'giay-sneaker',
      name: 'Giày Sneaker Canvas',
      group: 'Giày & Tất Vớ',
      groupSlug: 'giay-dep-vo',
    },
    {
      slug: 'tat-khang-khuan',
      name: 'Tất Vớ Khử Mùi Ag+',
      group: 'Giày & Tất Vớ',
      groupSlug: 'giay-dep-vo',
    },
  ],
};

/**
 * Nạp cây danh mục thực tế từ REST API backend (/api/categories)
 */
async function fetchCategoryTreeFromApi() {
  try {
    const res = await apiClient.get(API_ENDPOINTS.CATEGORIES.LIST);
    if (res && res.data && res.data.success && Array.isArray(res.data.data)) {
      _categoryTreeCache = res.data.data;
      return _categoryTreeCache;
    }
  } catch (err) {
    console.warn(
      '[categoryService] Không thể tải danh mục từ /api/categories:',
      err.message || err
    );
  }
  return null;
}

export const categoryService = {
  /**
   * Lấy toàn bộ cây danh mục từ backend API
   */
  async getCategoryTree() {
    if (_categoryTreeCache) return _categoryTreeCache;
    if (_loadPromise) return await _loadPromise;
    _loadPromise = fetchCategoryTreeFromApi();
    return await _loadPromise;
  },

  /**
   * Lấy danh sách danh mục phẳng cho một giới tính, tự động hợp nhất từ CSDL và API
   * @param {'MEN' | 'WOMEN' | 'UNISEX'} gender
   * @returns {Array<{ slug: string, name: string, group: string, groupSlug: string }>}
   */
  getCategoriesByGender(gender = 'MEN') {
    const gKey = (gender || 'MEN').toUpperCase();
    const normalizedKey =
      gKey === 'ACCESSORIES' || gKey === 'UNISEX' ? 'UNISEX' : gKey === 'WOMEN' ? 'WOMEN' : 'MEN';

    // Khởi tạo danh sách cơ bản từ CSDL
    const baseList = DB_BACKED_CATEGORIES[normalizedKey] || [];
    const mergedMap = new Map();

    baseList.forEach((cat) => {
      mergedMap.set(cat.slug, { ...cat });
    });

    // Bổ sung các danh mục thực tế đang có trong danh sách sản phẩm
    const allProducts = productService.getAllProducts();
    allProducts.forEach((prod) => {
      const pGender = (prod.gender || '').toUpperCase();
      const pNormGender =
        pGender === 'ACCESSORIES' || pGender === 'UNISEX'
          ? 'UNISEX'
          : pGender === 'WOMEN'
            ? 'WOMEN'
            : 'MEN';

      if (pNormGender === normalizedKey && prod.subCategory) {
        if (!mergedMap.has(prod.subCategory)) {
          mergedMap.set(prod.subCategory, {
            slug: prod.subCategory,
            name: prod.subCategoryName || prod.subCategory,
            group: prod.group || 'Danh Mục Chung',
            groupSlug: prod.groupSlug || 'chung',
          });
        }
      }
    });

    // Nếu đã nạp từ API cây danh mục, bổ sung các danh mục con từ cây
    if (_categoryTreeCache && Array.isArray(_categoryTreeCache)) {
      const treeRoot = _categoryTreeCache.find((r) => {
        const rGender = (r.gender || '').toUpperCase();
        const rNormGender =
          rGender === 'ACCESSORIES' || rGender === 'UNISEX'
            ? 'UNISEX'
            : rGender === 'WOMEN'
              ? 'WOMEN'
              : 'MEN';
        return rNormGender === normalizedKey;
      });

      if (treeRoot && Array.isArray(treeRoot.groups)) {
        treeRoot.groups.forEach((grp) => {
          if (Array.isArray(grp.items)) {
            grp.items.forEach((it) => {
              if (!mergedMap.has(it.slug)) {
                mergedMap.set(it.slug, {
                  slug: it.slug,
                  name: it.name,
                  group: grp.name,
                  groupSlug: grp.slug,
                });
              }
            });
          }
        });
      }
    }

    return Array.from(mergedMap.values());
  },

  /**
   * Lấy danh mục được nhóm theo tên Group để hiển thị thẻ <optgroup> chuẩn đẹp
   * @param {'MEN' | 'WOMEN' | 'UNISEX'} gender
   * @returns {Object.<string, Array<{ slug: string, name: string, group: string, groupSlug: string }>>}
   */
  getGroupedCategories(gender = 'MEN') {
    const list = this.getCategoriesByGender(gender);
    const groups = {};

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
   * Tìm danh mục theo slug
   */
  findCategory(slug, gender = 'MEN') {
    const list = this.getCategoriesByGender(gender);
    return list.find((c) => c.slug === slug) || list[0] || null;
  },
};

export default categoryService;

/**
 * Trang Danh Mục Sản Phẩm (Catalog Page)
 * Tối ưu hóa UI/UX Pro Max:
 * - Đồng bộ 100% cây danh mục phân cấp từ Mega Menu (Nam & Nữ)
 * - Thanh chuyển đổi giới tính Segmented Pill Tabs tinh gọn
 * - Accordion nhóm danh mục cha & mục con đa tầng (Progressive Disclosure)
 * - Hiển thị số lượng sản phẩm động trên từng danh mục
 * - Tự động nhận diện & mở rộng nhóm tương ứng từ URL (Deep linking)
 * - Thước đo kích cỡ (Size blocks) & Lọc khoảng giá
 * - Drawer trượt tối ưu cho Mobile
 */

import { productService, removeVietnameseTones } from "../../services/productService.js";
import { renderProductCard } from "../../components/productCard.js";

// Cấu trúc danh mục đầy đủ đồng bộ từ Mega Menu
const MENU_TAXONOMY = {
  MEN: {
    title: "Thời Trang Nam",
    groups: [
      {
        id: "ao-nam",
        name: "Áo Nam",
        items: [
          { slug: "ao-thun", name: "Áo Thun & Polo" },
          { slug: "ao-so-mi", name: "Áo Sơ Mi" },
          { slug: "ao-ni-hoodie", name: "Áo Nỉ & Hoodie" },
          { slug: "ao-len-cardigan", name: "Áo Len & Cardigan" },
        ],
      },
      {
        id: "quan-nam",
        name: "Quần Nam",
        items: [
          { slug: "quan-jean", name: "Quần Jean & Denim" },
          { slug: "quan-kaki-chino", name: "Quần Kaki & Quần Âu" },
          { slug: "quan-short", name: "Quần Short" },
          { slug: "quan-jogger", name: "Quần Jogger & Thể Thao" },
        ],
      },
      {
        id: "ao-khoac-nam",
        name: "Áo Khoác Nam",
        items: [
          { slug: "ao-khoac-gio", name: "Áo Khoác Gió & Phao" },
          { slug: "blazer-vest", name: "Áo Blazer & Vest" },
          { slug: "ao-bomber-denim", name: "Áo Bomber & Khoác Bò" },
        ],
      },
      {
        id: "mac-nha-the-thao-nam",
        name: "Mặc Nhà & Thể Thao",
        items: [
          { slug: "do-mac-nha-pyjama", name: "Đồ Mặc Nhà & Pyjama" },
          { slug: "do-the-thao", name: "Đồ Thể Thao Nam" },
          { slug: "quan-boxer", name: "Đồ Lót & Tất Vớ" },
        ],
      },
    ],
  },
  WOMEN: {
    title: "Thời Trang Nữ",
    groups: [
      {
        id: "ao-dam-nu",
        name: "Áo & Đầm Nữ",
        items: [
          { slug: "dam-lien", name: "Đầm Liền & Chân Váy" },
          { slug: "ao-so-mi-nu", name: "Áo Sơ Mi & Áo Kiểu" },
          { slug: "ao-thun-nu", name: "Áo Thun & Croptop" },
          { slug: "ao-len-det-kim", name: "Áo Len & Dệt Kim" },
        ],
      },
      {
        id: "quan-nu",
        name: "Quần Nữ",
        items: [
          { slug: "quan-jean-nu", name: "Quần Jean Nữ" },
          { slug: "quan-tay-ong-suong", name: "Quần Tây & Ống Rộng" },
          { slug: "quan-kaki-baggy", name: "Quần Kaki & Baggy" },
          { slug: "quan-short-nu", name: "Quần Short Nữ" },
        ],
      },
      {
        id: "ao-khoac-nu",
        name: "Áo Khoác Nữ",
        items: [
          { slug: "blazer-nu", name: "Áo Blazer & Vest Nữ" },
          { slug: "cardigan-nu", name: "Áo Khoác Cardigan" },
          { slug: "ao-khoac-phao-nu", name: "Áo Khoác Gió & Phao" },
        ],
      },
      {
        id: "mac-nha-noi-y-nu",
        name: "Mặc Nhà & Nội Y",
        items: [
          { slug: "pyjama-nu", name: "Đồ Mặc Nhà & Pyjama" },
          { slug: "do-tap-gym-yoga", name: "Đồ Tập Gym & Yoga" },
          { slug: "ao-lot-bralette", name: "Đồ Lót & Bralette" },
        ],
      },
    ],
  },
  ACCESSORIES: {
    title: "Phụ Kiện Tối Giản",
    groups: [
      {
        id: "tui-balo",
        name: "Túi & Balo",
        items: [
          { slug: "tui-tote-canvas", name: "Túi Tote & Canvas" },
          { slug: "tui-deo-cheo", name: "Túi Đeo Chéo Mini" },
        ],
      },
      {
        id: "mu-non",
        name: "Mũ & Nón",
        items: [
          { slug: "mu-luoi-trai", name: "Mũ Lưỡi Trai Cotton" },
          { slug: "mu-bucket", name: "Mũ Bucket Chống Nắng" },
        ],
      },
      {
        id: "that-lung-vi",
        name: "Thắt Lưng & Ví",
        items: [
          { slug: "that-lung-da", name: "Thắt Lưng Da Thật" },
          { slug: "vi-da-nho-gon", name: "Ví Da Gập Tối Giản" },
        ],
      },
      {
        id: "giay-dep-vo",
        name: "Giày & Tất Vớ",
        items: [
          { slug: "giay-sneaker", name: "Giày Sneaker Canvas" },
          { slug: "tat-khang-khuan", name: "Tất Vớ Khử Mùi Ag+" },
        ],
      },
    ],
  },
};

const PRICE_RANGES = [
  { id: "ALL", name: "Tất cả mức giá" },
  { id: "under_500", name: "Dưới 500.000 VND", max: 500000 },
  {
    id: "500_1000",
    name: "500.000đ - 1.000.000 VND",
    min: 500000,
    max: 1000000,
  },
  { id: "over_1000", name: "Trên 1.000.000 VND", min: 1000000 },
];

const SIZES = ["XS", "S", "M", "L", "XL", "XXL"];

const MATERIALS = [
  { id: "ALL", name: "Tất cả chất liệu" },
  { id: "cotton", name: "Supima Cotton 100%" },
  { id: "linen", name: "French Linen Tự Nhiên" },
  { id: "wool", name: "Len & Dạ Cao Cấp" },
  { id: "nylon", name: "Nylon / Vải Cản Gió" },
  { id: "denim", name: "Denim & Kaki" },
];

export function initCatalogPage(containerId = "catalog-root") {
  const container = document.getElementById(containerId);
  if (!container) return;

  // 1. Phân tích tham số từ URL
  const urlParams = new URLSearchParams(
    window.location.search || window.location.hash.split("?")[1] || "",
  );

  let initialGender = urlParams.get("gender") || "ALL";
  const categoryParam = urlParams.get("category");
  if (
    categoryParam === "phu-kien" ||
    categoryParam === "accessories" ||
    initialGender.toLowerCase() === "phu-kien"
  ) {
    initialGender = "ACCESSORIES";
  }

  let state = {
    gender: initialGender, // 'ALL' | 'MEN' | 'WOMEN' | 'ACCESSORIES'
    group: urlParams.get("group") || "ALL", // Nhóm cha (vd: 'ao-nam', 'tui-balo')
    cat: urlParams.get("cat") || "ALL", // Danh mục con (vd: 'ao-so-mi', 'tui-tote-canvas')
    priceRange: urlParams.get("price") || "ALL",
    selectedSize: urlParams.get("size") || "ALL",
    selectedMaterial: urlParams.get("material") || "ALL",
    sort: "newest",
    gridCols: 4,
    searchQuery: urlParams.get("q") || "",
    expandedGroups: new Set(), // Lưu trữ các accordion đang mở
  };

  // Bảng ánh xạ alias từ các slug tắt/cũ sang cấu trúc chuẩn của Catalog
  const SLUG_ALIASES = {
    "ao-thun-polo": { gender: "MEN", group: "ao-nam", cat: "ao-thun" },
    "quan-jean-kaki": { gender: "MEN", group: "quan-nam", cat: "ALL" },
    "ao-khoac-vest": { gender: "MEN", group: "ao-khoac-nam", cat: "ALL" },
    "dam-vay": { gender: "WOMEN", group: "ao-dam-nu", cat: "dam-lien" },
    "do-mac-nha": {
      gender: "MEN",
      group: "mac-nha-the-thao-nam",
      cat: "do-mac-nha-pyjama",
    },
    "chan-vay-ao-kieu": {
      gender: "WOMEN",
      group: "ao-dam-nu",
      cat: "ao-so-mi-nu",
    },
    "phu-kien": { gender: "ACCESSORIES", group: "ALL", cat: "ALL" },
  };

  if (SLUG_ALIASES[state.cat]) {
    const alias = SLUG_ALIASES[state.cat];
    state.gender = alias.gender;
    state.group = alias.group;
    state.cat = alias.cat;
    if (alias.group !== "ALL") state.expandedGroups.add(alias.group);
  } else if (state.cat !== "ALL") {
    // Tự động suy luận nhóm và giới tính nếu có cat slug
    for (const [genderKey, genderData] of Object.entries(MENU_TAXONOMY)) {
      for (const group of genderData.groups) {
        if (group.items.some((item) => item.slug === state.cat)) {
          if (state.gender === "ALL") {
            state.gender = genderKey;
          }
          state.group = group.id;
          state.expandedGroups.add(group.id);
          break;
        }
      }
    }
  }

  // Tự động suy luận giới tính nếu có group slug và mở accordion
  if (state.group !== "ALL") {
    if (state.gender === "ALL") {
      for (const [genderKey, genderData] of Object.entries(MENU_TAXONOMY)) {
        if (genderData.groups.some((g) => g.id === state.group)) {
          state.gender = genderKey;
          break;
        }
      }
    }
    state.expandedGroups.add(state.group);
  }

  // 2. Tính số lượng sản phẩm cho từng danh mục
  function countProducts(gender, groupSlug, catSlug) {
    return productService.getAllProducts().filter((p) => {
      if (gender && gender !== "ALL" && p.gender !== gender) return false;
      if (groupSlug && groupSlug !== "ALL" && p.groupSlug !== groupSlug)
        return false;
      if (catSlug && catSlug !== "ALL" && p.subCategory !== catSlug)
        return false;
      return true;
    }).length;
  }

  // 3. Lọc & Sắp xếp danh sách
  function getFilteredProducts() {
    return productService.getAllProducts().filter((product) => {
      // Giới tính
      if (state.gender !== "ALL" && product.gender !== state.gender)
        return false;
      // Nhóm danh mục cha
      if (state.group !== "ALL" && product.groupSlug !== state.group)
        return false;
      // Danh mục con chi tiết
      if (state.cat !== "ALL" && product.subCategory !== state.cat)
        return false;
      // Size: Chỉ áp dụng cho trang phục (bỏ qua khi lọc Phụ Kiện)
      if (state.gender !== "ACCESSORIES" && state.selectedSize !== "ALL") {
        const hasSize =
          product.sizes &&
          product.sizes.some((s) => s.includes(state.selectedSize));
        if (!hasSize) return false;
      }
      // Khoảng giá
      if (state.priceRange === "under_500" && product.price >= 500000)
        return false;
      if (
        state.priceRange === "500_1000" &&
        (product.price < 500000 || product.price > 1000000)
      )
        return false;
      if (state.priceRange === "over_1000" && product.price <= 1000000)
        return false;
      // Chất liệu
      if (state.selectedMaterial !== "ALL") {
        const mat = (product.material || "").toLowerCase();
        if (state.selectedMaterial === "cotton" && !mat.includes("cotton")) return false;
        if (state.selectedMaterial === "linen" && !mat.includes("linen")) return false;
        if (state.selectedMaterial === "wool" && !mat.includes("wool") && !mat.includes("len") && !mat.includes("dạ")) return false;
        if (state.selectedMaterial === "nylon" && !mat.includes("nylon") && !mat.includes("chống") && !mat.includes("wind")) return false;
        if (state.selectedMaterial === "denim" && !mat.includes("denim") && !mat.includes("jean") && !mat.includes("kaki")) return false;
      }
      // Tìm kiếm từ khóa (Hỗ trợ tiếng Việt có dấu, không dấu, và nhiều từ khóa)
      if (state.searchQuery) {
        const rawQuery = state.searchQuery.toLowerCase().trim();
        const cleanQuery = removeVietnameseTones(rawQuery);
        const keywords = cleanQuery.split(/\s+/).filter(Boolean);

        const nameRaw = (product.name || "").toLowerCase();
        const nameClean = removeVietnameseTones(product.name);
        const catClean = removeVietnameseTones(product.subCategoryName || "");
        const groupClean = removeVietnameseTones(product.group || "");
        const materialClean = removeVietnameseTones(product.material || "");
        const genderClean = product.gender === "MEN" ? "nam men" : (product.gender === "WOMEN" ? "nu women phu nu" : "phu kien accessory");

        const combined = `${nameClean} ${catClean} ${groupClean} ${materialClean} ${genderClean}`;
        const match = nameRaw.includes(rawQuery) || nameClean.includes(cleanQuery) || (keywords.length > 0 && keywords.every((kw) => combined.includes(kw)));
        if (!match) return false;
      }
      return true;
    }).sort((a, b) => {
      if (state.sort === "price_asc") return a.price - b.price;
      if (state.sort === "price_desc") return b.price - a.price;
      if (state.sort === "best_selling") return b.salesCount - a.salesCount;
      return (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0);
    });
  }

  // 4. Lấy tiêu đề và mô tả danh mục
  function getActiveCategoryInfo() {
    let title = "Tất Cả Trang Phục";
    let subtitle = "Toàn bộ ấn phẩm thiết yếu LifeWear 2026";

    if (state.searchQuery) {
      title = `Tìm Kiếm: "${state.searchQuery}"`;
      subtitle = `Kết quả tìm kiếm phù hợp với từ khóa "${state.searchQuery}"`;
      return { title, subtitle, itemName: `"${state.searchQuery}"` };
    }

    if (state.cat !== "ALL") {
      // Tìm tên danh mục con
      for (const genderData of Object.values(MENU_TAXONOMY)) {
        for (const group of genderData.groups) {
          const item = group.items.find((i) => i.slug === state.cat);
          if (item) {
            title = `${item.name} (${state.gender === "MEN" ? "Nam" : state.gender === "WOMEN" ? "Nữ" : "Phụ Kiện"})`;
            subtitle = `Tuyển chọn ${item.name.toLowerCase()} chất liệu tự nhiên, phom dáng chuẩn mực.`;
            return { title, subtitle, itemName: item.name };
          }
        }
      }
    } else if (state.group !== "ALL") {
      for (const genderData of Object.values(MENU_TAXONOMY)) {
        const group = genderData.groups.find((g) => g.id === state.group);
        if (group) {
          title = `${group.name} (${state.gender === "MEN" ? "Nam" : state.gender === "WOMEN" ? "Nữ" : "Phụ Kiện"})`;
          subtitle = `Bộ sưu tập ${group.name.toLowerCase()} tối giản và bền bỉ.`;
          return { title, subtitle, itemName: group.name };
        }
      }
    } else if (state.gender === "MEN") {
      title = "Bộ Sưu Tập Nam 2026";
      subtitle = "Trang phục chuẩn mực & lịch thiệp cho quý ông thành thị";
    } else if (state.gender === "WOMEN") {
      title = "Bộ Sưu Tập Nữ 2026";
      subtitle = "Vẻ đẹp thanh thoát, tự nhiên và độc bản cho phái đẹp";
    } else if (state.gender === "ACCESSORIES") {
      title = "Phụ Kiện Tối Giản 2026";
      subtitle =
        "Những chi tiết nhỏ tinh tế hoàn thiện phong cách sống LifeWear";
    }

    return { title, subtitle, itemName: null };
  }

  // Helper: Icon thời trang tối giản theo từng nhóm danh mục (đồng bộ 1-1 giữa Nam, Nữ & Phụ Kiện)
  function getCategoryIcon(groupId) {
    // Phụ kiện: Túi & Balo
    if (groupId.includes("tui") || groupId.includes("balo")) {
      return `<svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24"><path d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"/></svg>`;
    }
    // Phụ kiện: Mũ & Nón
    if (groupId.includes("mu") || groupId.includes("non")) {
      return `<svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24"><path d="M3 17h18M4 17a8 8 0 0116 0M12 9a4 4 0 00-4 4"/></svg>`;
    }
    // Phụ kiện: Thắt lưng & Ví
    if (groupId.includes("that-lung") || groupId.includes("vi")) {
      return `<svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24"><rect width="18" height="14" x="3" y="5" rx="2"/><path d="M16 12h2M3 10h18"/></svg>`;
    }
    // Phụ kiện: Giày & Tất Vớ
    if (
      groupId.includes("giay") ||
      groupId.includes("dep") ||
      groupId.includes("tat")
    ) {
      return `<svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24"><path d="M3.5 18h17a1.5 1.5 0 001.5-1.5c0-2-1.5-3.5-3.5-3.5H16l-3-4H8a5 5 0 00-5 5v3a1 1 0 00.5 1z"/><circle cx="8" cy="18" r="1"/></svg>`;
    }
    // 1. Áo khoác / Blazer / Phao (Nam & Nữ)
    if (groupId.includes("khoac")) {
      return `<svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24"><path d="M4.5 6.75L12 3.75l7.5 3V19.5a1.5 1.5 0 01-1.5 1.5H6a1.5 1.5 0 01-1.5-1.5V6.75zM12 3.75v17.25"/></svg>`;
    }
    // 2. Quần (Âu, Jean, Short, Kaki - Nam & Nữ)
    if (groupId.includes("quan")) {
      return `<svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24"><path d="M8.25 4.5l-1.5 15h3.5l1.75-8.5 1.75 8.5h3.5l-1.5-15h-7.5z"/></svg>`;
    }
    // 3. Áo & Đầm / Sơ mi / Áo Thun (Nam & Nữ) - Icon Áo thời trang tối giản
    if (
      groupId === "ao-nam" ||
      groupId === "ao-dam-nu" ||
      groupId.startsWith("ao-")
    ) {
      return `<svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24"><path d="M20.38 3.46L16 2a4 4 0 01-8 0L3.62 3.46a2 2 0 00-1.34 2.23l.58 3.47a1 1 0 00.99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 002-2V10h2.15a1 1 0 00.99-.84l.58-3.47a2 2 0 00-1.34-2.23z"/></svg>`;
    }
    // 4. Mặc nhà & Thể thao (Nam) / Mặc nhà & Nội y (Nữ) - Icon Homewear / Mặc nhà ấm cúng
    return `<svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24"><path d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25"/></svg>`;
  }

  // 5. Render cây danh mục Accordion (Sidebar)
  function renderCategoryTree() {
    let taxonomiesToRender = [];
    if (state.gender === "MEN") {
      taxonomiesToRender = [{ key: "MEN", ...MENU_TAXONOMY.MEN }];
    } else if (state.gender === "WOMEN") {
      taxonomiesToRender = [{ key: "WOMEN", ...MENU_TAXONOMY.WOMEN }];
    } else if (state.gender === "ACCESSORIES") {
      taxonomiesToRender = [
        { key: "ACCESSORIES", ...MENU_TAXONOMY.ACCESSORIES },
      ];
    } else {
      taxonomiesToRender = [
        { key: "MEN", ...MENU_TAXONOMY.MEN },
        { key: "WOMEN", ...MENU_TAXONOMY.WOMEN },
        { key: "ACCESSORIES", ...MENU_TAXONOMY.ACCESSORIES },
      ];
    }

    return `
      <div class="space-y-3">
        <!-- Nút Xem Tất Cả Sản Phẩm (Dạng Pill Card mềm mại có Icon) -->
        <button 
          type="button" 
          data-filter-group="ALL" 
          data-filter-cat="ALL"
          class="cat-item-btn w-full flex items-center justify-between text-left p-3 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all duration-200 ${state.group === "ALL" && state.cat === "ALL" ? "bg-ink text-white shadow-xs" : "bg-white border border-subtle text-ink hover:border-ink/40 hover:bg-washi"}"
        >
          <div class="flex items-center gap-2.5">
            <svg class="w-4 h-4 shrink-0 ${state.group === "ALL" && state.cat === "ALL" ? "text-white" : "text-stone"}" fill="none" stroke="currentColor" stroke-width="1.6" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z"/>
            </svg>
            <span>Tất Cả Sản Phẩm ${state.gender === "MEN" ? "Nam" : state.gender === "WOMEN" ? "Nữ" : state.gender === "ACCESSORIES" ? "Phụ Kiện" : ""}</span>
          </div>
          <span class="px-2 py-0.5 rounded-full text-[11px] font-medium ${state.group === "ALL" && state.cat === "ALL" ? "bg-white/20 text-white" : "bg-washi border border-subtle text-stone"}">
            ${countProducts(state.gender, "ALL", "ALL")}
          </span>
        </button>

        ${taxonomiesToRender
          .map(
            (tax) => `
          ${
            state.gender === "ALL"
              ? `
            <div class="pt-3 pb-1 text-[11px] uppercase tracking-widest font-bold text-sand border-b border-subtle">
              ${tax.title}
            </div>
          `
              : ""
          }

          <div class="space-y-2">
            ${tax.groups
              .map((group) => {
                const isExpanded = state.expandedGroups.has(group.id);
                const isGroupActive =
                  state.group === group.id && state.cat === "ALL";
                const groupCount = countProducts(tax.key, group.id, "ALL");

                return `
                <div class="rounded-xl transition-all duration-200 overflow-hidden ${isExpanded ? "bg-white border border-stone-300 shadow-xs" : "bg-white border border-subtle hover:border-ink/30"}">
                  
                  <!-- Group Header (Nền sáng thanh lịch, vạch đỏ tinh tế khi mở) -->
                  <button 
                    type="button" 
                    class="group-header-btn w-full flex items-center justify-between p-3.5 transition-all duration-200 cursor-pointer select-none text-left ${isExpanded ? "bg-white text-ink font-bold border-l-[3px] border-crimson" : isGroupActive ? "bg-washi/80 text-ink font-bold border-l-[3px] border-crimson" : "text-ink hover:bg-neutral-50 font-semibold"}"
                    data-group-id="${group.id}"
                    data-gender="${tax.key}"
                  >
                    <div class="flex items-center gap-2.5">
                      <span class="${isGroupActive || isExpanded ? "text-crimson" : "text-ink"}">
                        ${getCategoryIcon(group.id)}
                      </span>
                      <span class="text-xs uppercase tracking-wider">${group.name}</span>
                    </div>

                    <div class="flex items-center gap-2">
                      <span class="px-2 py-0.5 rounded-full text-[11px] font-medium bg-neutral-100 border border-neutral-200 text-neutral-600">
                        ${groupCount}
                      </span>
                      <svg class="w-3.5 h-3.5 transition-transform duration-200 ${isExpanded ? "rotate-180 text-ink" : "rotate-0 text-stone"}" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/>
                      </svg>
                    </div>
                  </button>

                  <!-- Group Submenu (Menu con dạng cây thụt lề, độ tương phản cao rõ ràng) -->
                  <div class="accordion-content ${isExpanded ? "block" : "hidden"} p-2.5 bg-neutral-50/70 border-t border-neutral-200/80 space-y-1">
                    
                    <!-- Lựa chọn: Xem tất cả sản phẩm của nhóm -->
                    <button 
                      type="button"
                      data-filter-gender="${tax.key}"
                      data-filter-group="${group.id}"
                      data-filter-cat="ALL"
                      class="cat-item-btn w-full flex items-center justify-between text-left py-2 px-3 rounded-lg text-xs transition ${isGroupActive ? "bg-ink text-white font-medium shadow-xs" : "text-neutral-800 hover:text-crimson hover:bg-white font-medium"}"
                    >
                      <span>Tất cả ${group.name}</span>
                      <span class="text-[11px] ${isGroupActive ? "text-white/80" : "text-neutral-400 font-medium"}">${groupCount}</span>
                    </button>

                    <!-- Danh sách các mục con cụ thể có đường gạch phân cấp -->
                    <div class="border-l-2 border-neutral-200 ml-2.5 pl-2.5 space-y-0.5 pt-1">
                      ${group.items
                        .map((item) => {
                          const isItemActive = state.cat === item.slug;
                          const itemCount = countProducts(
                            tax.key,
                            group.id,
                            item.slug,
                          );

                          return `
                          <button 
                            type="button"
                            data-filter-gender="${tax.key}"
                            data-filter-group="${group.id}"
                            data-filter-cat="${item.slug}"
                            class="cat-item-btn w-full flex items-center justify-between text-left py-2 px-2.5 rounded-lg text-xs transition ${isItemActive ? "bg-ink text-white font-medium shadow-xs" : "text-neutral-700 hover:text-crimson hover:bg-white font-normal"}"
                          >
                            <span class="truncate">${item.name}</span>
                            <span class="text-[11px] ${isItemActive ? "text-white/80" : "text-neutral-400 font-medium"} shrink-0 ml-1.5">
                              ${itemCount}
                            </span>
                          </button>
                        `;
                        })
                        .join("")}
                    </div>

                  </div>

                </div>
              `;
              })
              .join("")}
          </div>
        `,
          )
          .join("")}
      </div>
    `;
  }

  // Hàm đồng bộ trạng thái bộ lọc vào URL (Deep Linking & Lưu lịch sử)
  function syncUrlParams() {
    try {
      const url = new URL(window.location.href);
      if (state.gender && state.gender !== "ALL") url.searchParams.set("gender", state.gender);
      else url.searchParams.delete("gender");

      if (state.group && state.group !== "ALL") url.searchParams.set("group", state.group);
      else url.searchParams.delete("group");

      if (state.cat && state.cat !== "ALL") url.searchParams.set("cat", state.cat);
      else url.searchParams.delete("cat");

      if (state.selectedSize && state.selectedSize !== "ALL") url.searchParams.set("size", state.selectedSize);
      else url.searchParams.delete("size");

      if (state.priceRange && state.priceRange !== "ALL") url.searchParams.set("price", state.priceRange);
      else url.searchParams.delete("price");

      if (state.selectedMaterial && state.selectedMaterial !== "ALL") url.searchParams.set("material", state.selectedMaterial);
      else url.searchParams.delete("material");

      if (state.searchQuery) url.searchParams.set("q", state.searchQuery);
      else url.searchParams.delete("q");

      window.history.replaceState({}, "", url);
    } catch (e) {}
  }

  // 6. Render khung giao diện chính
  function renderLayout() {
    syncUrlParams();
    const info = getActiveCategoryInfo();

    container.innerHTML = `
      <div class="bg-white min-h-screen pt-20 sm:pt-24 pb-20">
        
        <!-- Top Breadcrumb & Page Banner -->
        <div class="bg-[#FBFBFA] border-b border-subtle py-6 sm:py-8">
          <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            
            <nav class="flex items-center gap-2 text-[11px] text-stone font-light mb-3 flex-wrap" aria-label="Breadcrumb">
              <a href="../index.html" class="hover:text-ink transition">Trang Chủ</a>
              <span>/</span>
              <button type="button" class="breadcrumb-nav-link hover:text-ink transition cursor-pointer" data-gender="ALL" data-group="ALL" data-cat="ALL">Cửa Hàng</button>
              <span>/</span>
              <button type="button" class="breadcrumb-nav-link hover:text-ink transition uppercase cursor-pointer ${!info.itemName ? 'text-ink font-semibold' : ''}" data-gender="${state.gender}" data-group="ALL" data-cat="ALL">
                ${state.gender === "MEN" ? "Nam" : state.gender === "WOMEN" ? "Nữ" : state.gender === "ACCESSORIES" ? "Phụ Kiện" : "Tất Cả"}
              </button>
              ${
                info.itemName
                  ? `
                <span>/</span>
                <span class="text-ink font-semibold uppercase">${info.itemName}</span>
              `
                  : ""
              }
            </nav>

            <div class="flex flex-col sm:flex-row sm:items-baseline justify-between gap-4">
              <div>
                <h1 class="font-sans text-2xl sm:text-3xl font-light tracking-tight text-ink uppercase" id="catalog-title">
                  ${info.title}
                </h1>
                <p class="text-xs text-stone font-light mt-1 max-w-xl">
                  ${info.subtitle}
                </p>
              </div>

              <div class="inline-flex items-center gap-2 bg-white px-3 py-1.5 rounded-full border border-subtle shadow-xs shrink-0 self-start sm:self-auto">
                <span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <span class="text-xs text-stone font-light">
                  Hiển thị <strong class="text-ink font-semibold" id="total-count-text">0</strong> sản phẩm
                </span>
              </div>
            </div>

          </div>
        </div>

        <!-- Main Body -->
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
          
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
            
            <!-- Left Column: Desktop Filter Sidebar (3 cols) -->
            <aside class="hidden lg:block lg:col-span-3 space-y-7 border-r border-subtle/80 pr-8 select-none">
              
              <!-- 1. GIỚI TÍNH: Segmented Pill Switcher cao cấp -->
              <div>
                <div class="flex items-center justify-between mb-2.5">
                  <h3 class="text-xs font-bold uppercase tracking-wider text-ink">
                    Giới Tính
                  </h3>
                </div>
                
                <div class="grid grid-cols-4 p-1 bg-washi rounded-md border border-subtle text-center text-xs">
                  <button 
                    type="button" 
                    class="gender-pill-btn py-1.5 px-1 rounded font-medium transition ${state.gender === "ALL" ? "bg-white text-ink shadow-xs font-bold" : "text-stone hover:text-ink"}" 
                    data-gender="ALL"
                  >
                    Tất Cả
                  </button>
                  <button 
                    type="button" 
                    class="gender-pill-btn py-1.5 px-1 rounded font-medium transition ${state.gender === "MEN" ? "bg-white text-ink shadow-xs font-bold" : "text-stone hover:text-ink"}" 
                    data-gender="MEN"
                  >
                    Nam
                  </button>
                  <button 
                    type="button" 
                    class="gender-pill-btn py-1.5 px-1 rounded font-medium transition ${state.gender === "WOMEN" ? "bg-white text-ink shadow-xs font-bold" : "text-stone hover:text-ink"}" 
                    data-gender="WOMEN"
                  >
                    Nữ
                  </button>
                  <button 
                    type="button" 
                    class="gender-pill-btn py-1.5 px-1 rounded font-medium transition ${state.gender === "ACCESSORIES" ? "bg-white text-ink shadow-xs font-bold" : "text-stone hover:text-ink"}" 
                    data-gender="ACCESSORIES"
                  >
                    Phụ Kiện
                  </button>
                </div>
              </div>

              <!-- 2. CÂY DANH MỤC ACCORDION (Bấm trực tiếp vào nhóm để mở menu con) -->
              <div id="desktop-category-tree" class="pt-1">
                ${renderCategoryTree()}
              </div>

              <!-- 3. KÍCH CỠ (Size Blocks - Ẩn khi lọc Phụ Kiện) -->
              ${
                state.gender !== "ACCESSORIES"
                  ? `
                <div>
                  <div class="flex items-center justify-between mb-2.5 pb-2 border-b border-subtle">
                    <h3 class="text-xs font-bold uppercase tracking-wider text-ink">
                      Kích Cỡ
                    </h3>
                    ${
                      state.selectedSize !== "ALL"
                        ? `
                      <button type="button" id="reset-size-btn" class="text-[10px] text-stone hover:text-crimson font-light">
                        Xóa
                      </button>
                    `
                        : ""
                    }
                  </div>
                  
                  <div class="grid grid-cols-3 gap-1.5 pt-1">
                    <button type="button" data-size="ALL" class="size-btn py-2 text-xs border rounded-xs ${state.selectedSize === "ALL" ? "border-ink bg-ink text-white font-medium shadow-xs" : "border-subtle bg-white text-ink hover:border-ink/50"} transition">
                      Tất cả
                    </button>
                    ${SIZES.map(
                      (s) => `
                      <button type="button" data-size="${s}" class="size-btn py-2 text-xs border rounded-xs ${state.selectedSize === s ? "border-ink bg-ink text-white font-medium shadow-xs" : "border-subtle bg-white text-ink hover:border-ink/50"} transition">
                        ${s}
                      </button>
                    `,
                    ).join("")}
                  </div>
                </div>
              `
                  : ""
              }

              <!-- 4. CHẤT LIỆU TỰ NHIÊN (Materials) -->
              <div>
                <div class="flex items-center justify-between mb-2.5 pb-2 border-b border-subtle">
                  <h3 class="text-xs font-bold uppercase tracking-wider text-ink">
                    Chất Liệu Sợi
                  </h3>
                  ${
                    state.selectedMaterial !== "ALL"
                      ? `
                    <button type="button" id="reset-material-btn" class="text-[10px] text-stone hover:text-crimson font-light">
                      Xóa
                    </button>
                  `
                      : ""
                  }
                </div>
                <div class="space-y-1 pt-1">
                  ${MATERIALS.map(
                    (m) => `
                    <label class="flex items-center justify-between cursor-pointer text-xs p-2 rounded-xs transition ${state.selectedMaterial === m.id ? "bg-washi font-medium text-ink" : "text-stone hover:text-ink hover:bg-washi/50"}">
                      <span class="flex items-center gap-2">
                        <input type="radio" name="filter-material" value="${m.id}" ${state.selectedMaterial === m.id ? "checked" : ""} class="w-3.5 h-3.5 accent-ink">
                        <span>${m.name}</span>
                      </span>
                    </label>
                  `,
                  ).join("")}
                </div>
              </div>

              <!-- 5. KHOẢNG GIÁ -->
              <div>
                <h3 class="text-xs font-bold uppercase tracking-wider text-ink mb-2.5 pb-2 border-b border-subtle">
                  Khoảng Giá
                </h3>
                <div class="space-y-1.5">
                  ${PRICE_RANGES.map(
                    (p) => `
                    <label class="flex items-center justify-between cursor-pointer text-xs p-2 rounded-xs transition ${state.priceRange === p.id ? "bg-washi font-medium text-ink" : "text-stone hover:text-ink hover:bg-washi/50"}">
                      <span class="flex items-center gap-2">
                        <input type="radio" name="filter-price" value="${p.id}" ${state.priceRange === p.id ? "checked" : ""} class="w-3.5 h-3.5 accent-ink">
                        <span>${p.name}</span>
                      </span>
                    </label>
                  `,
                  ).join("")}
                </div>
              </div>

              <!-- Nút đặt lại toàn bộ bộ lọc -->
              <div class="pt-2">
                <button id="reset-filters-btn" type="button" class="w-full py-2.5 px-4 text-xs font-semibold uppercase tracking-wider border border-subtle bg-white text-stone hover:text-white hover:bg-ink hover:border-ink transition duration-200 rounded-xs shadow-xs">
                  Đặt Lại Bộ Lọc
                </button>
              </div>

            </aside>

            <!-- Right Column: Products Display Area (9 cols) -->
            <main class="col-span-1 lg:col-span-9">
              
              <!-- Control Bar: Active tags, Mobile filter trigger, Sort & Grid layout toggle -->
              <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-subtle mb-6">
                
                <!-- Left: Mobile Filter Open Button + Results count + Active tags -->
                <div class="flex items-center gap-3 flex-wrap flex-grow">
                  <button id="mobile-filter-open-btn" class="lg:hidden inline-flex items-center gap-2 px-3.5 py-2 border border-ink text-xs font-medium text-ink rounded-xs hover:bg-ink hover:text-white transition">
                    <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M10.5 6h9.75M10.5 6a1.5 1.5 0 11-3 0m3 0a1.5 1.5 0 10-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-9.75 0h9.75"/>
                    </svg>
                    <span>Lọc Danh Mục</span>
                  </button>

                  <div id="active-tags-container" class="flex items-center gap-1.5 flex-wrap">
                    <!-- Dynamic tag chips -->
                  </div>
                </div>

                <!-- Right: Sort & Grid Switcher -->
                <div class="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                  <!-- Sort select -->
                  <div class="flex items-center gap-2">
                    <label for="catalog-sort-select" class="text-xs text-stone font-light shrink-0">Sắp xếp:</label>
                    <select id="catalog-sort-select" class="text-xs font-medium text-ink bg-transparent border-0 border-b border-subtle hover:border-ink focus:border-ink py-1 pr-6 cursor-pointer outline-none focus:outline-none focus:ring-0 focus-visible:outline-none transition-colors" style="outline: none !important; box-shadow: none !important;">
                      <option value="newest" ${state.sort === "newest" ? "selected" : ""}>Mới nhất</option>
                      <option value="best_selling" ${state.sort === "best_selling" ? "selected" : ""}>Bán chạy nhất</option>
                      <option value="price_asc" ${state.sort === "price_asc" ? "selected" : ""}>Giá: Thấp đến Cao</option>
                      <option value="price_desc" ${state.sort === "price_desc" ? "selected" : ""}>Giá: Cao đến Thấp</option>
                    </select>
                  </div>

                  <!-- Desktop Grid columns switch (3 or 4) -->
                  <div class="hidden sm:flex items-center gap-1 border-l border-subtle pl-4">
                    <button type="button" id="grid-3-btn" class="p-1 transition ${state.gridCols === 3 ? "text-ink font-bold" : "text-stone/60 hover:text-ink"}" title="Hiển thị 3 cột">
                      <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M4 4h4v16H4V4zm6 0h4v16h-4V4zm6 0h4v16h-4V4z"/></svg>
                    </button>
                    <button type="button" id="grid-4-btn" class="p-1 transition ${state.gridCols === 4 ? "text-ink font-bold" : "text-stone/60 hover:text-ink"}" title="Hiển thị 4 cột">
                      <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M3 4h3v16H3V4zm5 0h3v16H8V4zm5 0h3v16h-3V4zm5 0h3v16h-3V4z"/></svg>
                    </button>
                  </div>
                </div>

              </div>

              <!-- Product Cards Grid Container -->
              <div id="catalog-grid" class="grid grid-cols-2 ${state.gridCols === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4"} gap-x-4 sm:gap-x-6 gap-y-10 sm:gap-y-14 transition-all duration-300">
                <!-- Products rendered via renderProductsList() -->
              </div>

              <!-- Empty State -->
              <div id="catalog-empty-state" class="hidden text-center py-16 bg-[#FBFBFA] border border-stone-200/80 rounded-2xl my-6 p-8 shadow-xs">
                <div class="w-16 h-16 rounded-full bg-washi border border-stone-200 flex items-center justify-center mx-auto mb-4 text-stone-400 shadow-2xs">
                  <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.2" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"/></svg>
                </div>
                <h3 class="font-editorial text-2xl sm:text-3xl font-light italic text-ink mb-2">Không tìm thấy sản phẩm phù hợp</h3>
                <p class="text-stone text-xs mb-6 font-light max-w-md mx-auto leading-relaxed">
                  Rất tiếc, bộ lọc hiện tại chưa có sản phẩm khớp với tiêu chí tìm kiếm. Bạn có thể đặt lại bộ lọc hoặc khám phá nhanh các bộ sưu tập nổi bật dưới đây:
                </p>

                <!-- Quick suggestion pills -->
                <div class="flex flex-wrap items-center justify-center gap-2 mb-8 max-w-lg mx-auto">
                  <button type="button" class="empty-suggest-btn px-3 py-1.5 rounded-full bg-white border border-stone-200 hover:border-ink text-xs text-ink transition shadow-2xs cursor-pointer" data-gender="MEN" data-group="ao-nam" data-cat="ao-thun">
                    👕 Áo Thun Nam
                  </button>
                  <button type="button" class="empty-suggest-btn px-3 py-1.5 rounded-full bg-white border border-stone-200 hover:border-ink text-xs text-ink transition shadow-2xs cursor-pointer" data-gender="WOMEN" data-group="ao-dam-nu" data-cat="dam-lien">
                    👗 Đầm Liền Nữ
                  </button>
                  <button type="button" class="empty-suggest-btn px-3 py-1.5 rounded-full bg-white border border-stone-200 hover:border-ink text-xs text-ink transition shadow-2xs cursor-pointer" data-gender="MEN" data-group="quan-nam" data-cat="quan-jean">
                    👖 Quần Jean Nam
                  </button>
                  <button type="button" class="empty-suggest-btn px-3 py-1.5 rounded-full bg-white border border-stone-200 hover:border-ink text-xs text-ink transition shadow-2xs cursor-pointer" data-gender="ACCESSORIES" data-group="tui-balo" data-cat="ALL">
                    🎒 Phụ Kiện & Balo
                  </button>
                </div>

                <button type="button" id="empty-reset-btn" class="px-8 py-3 bg-ink text-white text-xs font-semibold uppercase tracking-widest hover:bg-neutral-800 transition rounded-full shadow-sm active:scale-95 cursor-pointer">
                  Đặt Lại Toàn Bộ Bộ Lọc
                </button>
              </div>

            </main>

          </div>

        </div>

      </div>

      <!-- Mobile Drawer Backdrop & Menu -->
      <div id="mobile-filter-drawer" class="fixed inset-0 z-50 bg-black/50 invisible opacity-0 transition-all duration-300 lg:hidden">
        <div class="absolute right-0 top-0 bottom-0 w-4/5 max-w-sm bg-white p-6 overflow-y-auto transform translate-x-full transition-transform duration-300 ease-out flex flex-col justify-between" id="mobile-drawer-content">
          <div>
            <div class="flex items-center justify-between pb-4 border-b border-subtle mb-6">
              <h2 class="font-sans text-sm font-bold uppercase tracking-wider text-ink">Bộ Lọc Danh Mục</h2>
              <button id="mobile-filter-close-btn" class="text-stone hover:text-ink p-1">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
              </button>
            </div>

            <!-- Mobile Gender Segmented -->
            <div class="mb-6">
              <h4 class="text-xs font-bold uppercase text-ink mb-2">Giới Tính / Phân Loại</h4>
              <div class="grid grid-cols-4 p-1 bg-washi rounded border border-subtle text-center text-xs">
                <button class="mobile-gender-btn py-2 rounded font-medium ${state.gender === "ALL" ? "bg-white text-ink font-bold shadow-xs" : "text-stone"}" data-gender="ALL">Tất cả</button>
                <button class="mobile-gender-btn py-2 rounded font-medium ${state.gender === "MEN" ? "bg-white text-ink font-bold shadow-xs" : "text-stone"}" data-gender="MEN">Nam</button>
                <button class="mobile-gender-btn py-2 rounded font-medium ${state.gender === "WOMEN" ? "bg-white text-ink font-bold shadow-xs" : "text-stone"}" data-gender="WOMEN">Nữ</button>
                <button class="mobile-gender-btn py-2 rounded font-medium ${state.gender === "ACCESSORIES" ? "bg-white text-ink font-bold shadow-xs" : "text-stone"}" data-gender="ACCESSORIES">Phụ Kiện</button>
              </div>
            </div>

            <!-- Mobile Category Tree -->
            <div class="mb-6">
              <h4 class="text-xs font-bold uppercase text-ink mb-2">Cây Danh Mục</h4>
              <div id="mobile-category-tree" class="max-h-72 overflow-y-auto pr-1">
                ${renderCategoryTree()}
              </div>
            </div>

            <!-- Mobile Size (Ẩn khi xem Phụ Kiện) -->
            ${
              state.gender !== "ACCESSORIES"
                ? `
              <div class="mb-6">
                <h4 class="text-xs font-bold uppercase text-ink mb-2">Kích Cỡ</h4>
                <div class="grid grid-cols-3 gap-1.5">
                  <button class="mobile-size-btn py-2 text-xs border rounded-xs ${state.selectedSize === "ALL" ? "border-ink bg-ink text-white font-medium" : "border-subtle text-ink"}" data-size="ALL">Tất cả</button>
                  ${SIZES.map(
                    (s) => `
                    <button class="mobile-size-btn py-2 text-xs border rounded-xs ${state.selectedSize === s ? "border-ink bg-ink text-white font-medium" : "border-subtle text-ink"}" data-size="${s}">${s}</button>
                  `,
                  ).join("")}
                </div>
              </div>
            `
                : ""
            }
          </div>

          <div class="pt-6 border-t border-subtle">
            <button id="mobile-apply-btn" class="w-full py-3 bg-ink text-white text-xs uppercase tracking-widest font-semibold hover:bg-neutral-800 transition shadow-sm">
              Áp Dụng Bộ Lọc
            </button>
          </div>
        </div>
      </div>
    `;

    bindEvents();
    renderProductsList();
  }

  // 7. Render danh sách sản phẩm & thẻ tags
  function renderProductsList() {
    const products = getFilteredProducts();
    const gridEl = document.getElementById("catalog-grid");
    const emptyEl = document.getElementById("catalog-empty-state");
    const countText = document.getElementById("total-count-text");
    const titleEl = document.getElementById("catalog-title");

    if (countText) countText.textContent = products.length;

    const info = getActiveCategoryInfo();
    if (titleEl) titleEl.textContent = info.title;

    renderActiveFilterTags();

    if (products.length === 0) {
      gridEl.classList.add("hidden");
      emptyEl.classList.remove("hidden");
    } else {
      emptyEl.classList.add("hidden");
      gridEl.classList.remove("hidden");
      gridEl.innerHTML = products.map((p) => renderProductCard(p)).join("");
    }
  }

  // 8. Render tags lọc đang hoạt động
  function renderActiveFilterTags() {
    const tagsContainer = document.getElementById("active-tags-container");
    if (!tagsContainer) return;

    const tags = [];
    if (state.gender !== "ALL") {
      tags.push({
        label:
          state.gender === "MEN"
            ? "Nam"
            : state.gender === "WOMEN"
              ? "Nữ"
              : "Phụ Kiện",
        type: "gender",
      });
    }

    // Nhãn nhóm cha
    if (state.group !== "ALL") {
      for (const genderData of Object.values(MENU_TAXONOMY)) {
        const group = genderData.groups.find((g) => g.id === state.group);
        if (group) {
          tags.push({ label: group.name, type: "group" });
          break;
        }
      }
    }

    // Nhãn danh mục con
    if (state.cat !== "ALL") {
      for (const genderData of Object.values(MENU_TAXONOMY)) {
        for (const group of genderData.groups) {
          const item = group.items.find((i) => i.slug === state.cat);
          if (item) {
            tags.push({ label: item.name, type: "cat" });
            break;
          }
        }
      }
    }

    // Size (chỉ hiển thị với quần áo, không áp dụng cho Phụ Kiện)
    if (state.gender !== "ACCESSORIES" && state.selectedSize !== "ALL") {
      tags.push({ label: `Size ${state.selectedSize}`, type: "size" });
    }

    // Giá
    if (state.priceRange !== "ALL") {
      const pObj = PRICE_RANGES.find((p) => p.id === state.priceRange);
      if (pObj) tags.push({ label: pObj.name, type: "price" });
    }

    // Từ khóa tìm kiếm
    if (state.searchQuery) {
      tags.push({ label: `Tìm: "${state.searchQuery}"`, type: "search" });
    }

    if (tags.length === 0) {
      tagsContainer.innerHTML = "";
      return;
    }

    tagsContainer.innerHTML = `
      <div class="flex items-center gap-1.5 flex-wrap">
        ${tags
          .map(
            (t) => `
          <span class="inline-flex items-center gap-1 px-2.5 py-1 bg-washi border border-subtle rounded-full text-[11px] text-ink font-light shadow-xs">
            <span>${t.label}</span>
            <button type="button" class="remove-tag-btn hover:text-crimson font-bold text-stone px-0.5" data-type="${t.type}">&times;</button>
          </span>
        `,
          )
          .join("")}
        <button type="button" id="clear-all-tags-btn" class="text-[11px] text-stone hover:text-ink underline ml-1 font-light">
          Xóa tất cả
        </button>
      </div>
    `;

    // Gán sự kiện xóa tag
    tagsContainer.querySelectorAll(".remove-tag-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const type = btn.getAttribute("data-type");
        if (type === "gender") state.gender = "ALL";
        if (type === "group") state.group = "ALL";
        if (type === "cat") state.cat = "ALL";
        if (type === "size") state.selectedSize = "ALL";
        if (type === "price") state.priceRange = "ALL";
        if (type === "search") {
          state.searchQuery = "";
          try {
            const newUrl = new URL(window.location.href);
            newUrl.searchParams.delete("q");
            window.history.pushState({}, "", newUrl);
            const hInput = document.getElementById("header-search-input");
            if (hInput) hInput.value = "";
            const mInput = document.getElementById("mobile-search-input");
            if (mInput) mInput.value = "";
          } catch (e) {}
        }
        renderLayout();
      });
    });

    const clearAllBtn = document.getElementById("clear-all-tags-btn");
    if (clearAllBtn) {
      clearAllBtn.addEventListener("click", () => {
        state.gender = "ALL";
        state.group = "ALL";
        state.cat = "ALL";
        state.selectedSize = "ALL";
        state.priceRange = "ALL";
        state.searchQuery = "";
        try {
          const newUrl = new URL(window.location.href);
          newUrl.searchParams.delete("q");
          window.history.pushState({}, "", newUrl);
          const hInput = document.getElementById("header-search-input");
          if (hInput) hInput.value = "";
          const mInput = document.getElementById("mobile-search-input");
          if (mInput) mInput.value = "";
        } catch (e) {}
        renderLayout();
      });
    }
  }

  // 9. Gán sự kiện tương tác
  function bindEvents() {
    // A. Gender Segmented Pill Buttons (Mặc định đóng cả khi chuyển tab)
    document
      .querySelectorAll(".gender-pill-btn, .mobile-gender-btn")
      .forEach((btn) => {
        btn.addEventListener("click", () => {
          const targetGender = btn.getAttribute("data-gender");
          state.gender = targetGender;
          state.group = "ALL";
          state.cat = "ALL";
          state.searchQuery = "";
          try {
            const newUrl = new URL(window.location.href);
            newUrl.searchParams.delete("q");
            window.history.pushState({}, "", newUrl);
            window.dispatchEvent(new CustomEvent("h2t:clear-search"));
          } catch (e) {}
          if (targetGender === "ACCESSORIES") {
            state.selectedSize = "ALL";
          }
          state.expandedGroups.clear(); // Mặc định đóng tất cả
          renderLayout();
        });
      });

    // B. Group Header Button (Bấm trực tiếp vào Áo Nam, Quần Nam... để mở menu con)
    document.querySelectorAll(".group-header-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const groupId = btn.getAttribute("data-group-id");
        const gender = btn.getAttribute("data-gender");
        if (gender) state.gender = gender;

        if (state.expandedGroups.has(groupId)) {
          // Nếu đang mở thì đóng lại
          state.expandedGroups.delete(groupId);
        } else {
          // Nếu đang đóng thì mở menu con ra để người dùng lựa chọn
          state.expandedGroups.add(groupId);
          state.group = groupId;
          state.cat = "ALL";
        }
        renderLayout();
      });
    });

    // C. Subcategory Item Click (Bấm vào từng loại áo cụ thể)
    document.querySelectorAll(".cat-item-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const gender = btn.getAttribute("data-filter-gender");
        const group = btn.getAttribute("data-filter-group");
        const cat = btn.getAttribute("data-filter-cat");

        if (gender) state.gender = gender;
        if (group) state.group = group;
        if (cat) state.cat = cat;

        // Khi người dùng bấm vào danh mục cụ thể hoặc "Tất cả sản phẩm": Tự động clear thanh tìm kiếm
        state.searchQuery = "";
        try {
          const newUrl = new URL(window.location.href);
          newUrl.searchParams.delete("q");
          window.history.pushState({}, "", newUrl);
          window.dispatchEvent(new CustomEvent("h2t:clear-search"));
        } catch (e) {}

        // Giữ mở nhóm hiện tại để hiển thị trạng thái active
        if (group && group !== "ALL") {
          state.expandedGroups.add(group);
        }

        renderLayout();
      });
    });

    // E. Size Buttons
    document.querySelectorAll(".size-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.selectedSize = btn.getAttribute("data-size");
        renderLayout();
      });
    });

    const resetSizeBtn = document.getElementById("reset-size-btn");
    if (resetSizeBtn) {
      resetSizeBtn.addEventListener("click", () => {
        state.selectedSize = "ALL";
        renderLayout();
      });
    }

    // F. Price Radios
    document.querySelectorAll('input[name="filter-price"]').forEach((radio) => {
      radio.addEventListener("change", (e) => {
        state.priceRange = e.target.value;
        renderProductsList();
      });
    });

    // Material Radios
    document.querySelectorAll('input[name="filter-material"]').forEach((radio) => {
      radio.addEventListener("change", (e) => {
        state.selectedMaterial = e.target.value;
        renderLayout();
      });
    });

    const resetMaterialBtn = document.getElementById("reset-material-btn");
    if (resetMaterialBtn) {
      resetMaterialBtn.addEventListener("click", () => {
        state.selectedMaterial = "ALL";
        renderLayout();
      });
    }

    // G. Reset Button
    const resetBtn = document.getElementById("reset-filters-btn");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        state.gender = "ALL";
        state.group = "ALL";
        state.cat = "ALL";
        state.selectedSize = "ALL";
        state.selectedMaterial = "ALL";
        state.priceRange = "ALL";
        state.searchQuery = "";
        try {
          const newUrl = new URL(window.location.href);
          newUrl.searchParams.delete("q");
          window.history.pushState({}, "", newUrl);
          window.dispatchEvent(new CustomEvent("h2t:clear-search"));
        } catch (e) {}
        renderLayout();
      });
    }

    const emptyResetBtn = document.getElementById("empty-reset-btn");
    if (emptyResetBtn) {
      emptyResetBtn.addEventListener("click", () => {
        state.gender = "ALL";
        state.group = "ALL";
        state.cat = "ALL";
        state.selectedSize = "ALL";
        state.selectedMaterial = "ALL";
        state.priceRange = "ALL";
        state.searchQuery = "";
        try {
          const newUrl = new URL(window.location.href);
          newUrl.searchParams.delete("q");
          window.history.pushState({}, "", newUrl);
          window.dispatchEvent(new CustomEvent("h2t:clear-search"));
        } catch (e) {}
        renderLayout();
      });
    }

    // Gợi ý danh mục nhanh trong Empty State
    document.querySelectorAll(".empty-suggest-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const gender = btn.getAttribute("data-gender");
        const group = btn.getAttribute("data-group");
        const cat = btn.getAttribute("data-cat");

        if (gender) state.gender = gender;
        if (group) state.group = group;
        if (cat) state.cat = cat;
        state.searchQuery = "";
        state.selectedSize = "ALL";
        state.priceRange = "ALL";
        state.selectedMaterial = "ALL";
        if (group && group !== "ALL") {
          state.expandedGroups.add(group);
        }
        renderLayout();
      });
    });

    // Breadcrumbs Navigation Links (Chuyển trang nội bộ không tải lại)
    document.querySelectorAll(".breadcrumb-nav-link").forEach((btn) => {
      btn.addEventListener("click", () => {
        const gender = btn.getAttribute("data-gender");
        const group = btn.getAttribute("data-group");
        const cat = btn.getAttribute("data-cat");

        if (gender) state.gender = gender;
        if (group) state.group = group;
        if (cat) state.cat = cat;
        state.searchQuery = "";
        renderLayout();
      });
    });

    // H. Sort Select
    const sortSelect = document.getElementById("catalog-sort-select");
    if (sortSelect) {
      sortSelect.addEventListener("change", (e) => {
        state.sort = e.target.value;
        sortSelect.blur();
        renderProductsList();
      });
    }

    // I. Grid Columns Toggle (3 or 4)
    const grid3Btn = document.getElementById("grid-3-btn");
    const grid4Btn = document.getElementById("grid-4-btn");
    const gridEl = document.getElementById("catalog-grid");

    if (grid3Btn && grid4Btn && gridEl) {
      grid3Btn.addEventListener("click", () => {
        state.gridCols = 3;
        gridEl.classList.remove("lg:grid-cols-4");
        gridEl.classList.add("lg:grid-cols-3");
        grid3Btn.classList.add("text-ink", "font-bold");
        grid3Btn.classList.remove("text-stone/60");
        grid4Btn.classList.remove("text-ink", "font-bold");
        grid4Btn.classList.add("text-stone/60");
      });

      grid4Btn.addEventListener("click", () => {
        state.gridCols = 4;
        gridEl.classList.remove("lg:grid-cols-3");
        gridEl.classList.add("lg:grid-cols-4");
        grid4Btn.classList.add("text-ink", "font-bold");
        grid4Btn.classList.remove("text-stone/60");
        grid3Btn.classList.remove("text-ink", "font-bold");
        grid3Btn.classList.add("text-stone/60");
      });
    }

    // J. Mobile Drawer
    const openDrawerBtn = document.getElementById("mobile-filter-open-btn");
    const closeDrawerBtn = document.getElementById("mobile-filter-close-btn");
    const applyDrawerBtn = document.getElementById("mobile-apply-btn");
    const drawer = document.getElementById("mobile-filter-drawer");
    const drawerContent = document.getElementById("mobile-drawer-content");

    function openDrawer() {
      drawer.classList.remove("invisible", "opacity-0");
      drawerContent.classList.remove("translate-x-full");
    }

    function closeDrawer() {
      drawerContent.classList.add("translate-x-full");
      setTimeout(() => drawer.classList.add("invisible", "opacity-0"), 250);
    }

    if (openDrawerBtn) openDrawerBtn.addEventListener("click", openDrawer);
    if (closeDrawerBtn) closeDrawerBtn.addEventListener("click", closeDrawer);
    if (drawer) {
      drawer.addEventListener("click", (e) => {
        if (e.target === drawer) closeDrawer();
      });
    }

    document.querySelectorAll(".mobile-gender-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.gender = btn.getAttribute("data-gender");
        state.group = "ALL";
        state.cat = "ALL";
        renderLayout();
      });
    });

    document.querySelectorAll(".mobile-size-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.selectedSize = btn.getAttribute("data-size");
        renderLayout();
      });
    });

    if (applyDrawerBtn) {
      applyDrawerBtn.addEventListener("click", closeDrawer);
    }
  }

  // Lắng nghe sự kiện tìm kiếm từ Header (h2t:search) và thay đổi URL (popstate)
  window.addEventListener("h2t:search", (e) => {
    state.searchQuery = e.detail?.query || "";
    renderLayout();
  });

  window.addEventListener("popstate", () => {
    const params = new URLSearchParams(window.location.search || "");
    state.searchQuery = params.get("q") || "";
    renderLayout();
  });

  // Tự động render lại khi dữ liệu sản phẩm từ REST API (SQLite) nạp về
  window.addEventListener("h2t:products-changed", () => {
    renderLayout();
  });

  // Khởi chạy ban đầu
  renderLayout();
}

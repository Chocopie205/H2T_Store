import React, { useState, useEffect, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { productService, removeVietnameseTones } from '../../services/productService';
import ProductCard from '../../components/ProductCard';
import usePageMeta from '../../hooks/usePageMeta';

// Cấu trúc danh mục đầy đủ đồng bộ từ Mega Menu
const MENU_TAXONOMY = {
  MEN: {
    title: 'Thời Trang Nam',
    groups: [
      {
        id: 'ao-nam',
        name: 'Áo Nam',
        items: [
          { slug: 'ao-thun', name: 'Áo Thun & Polo' },
          { slug: 'ao-so-mi', name: 'Áo Sơ Mi' },
          { slug: 'ao-ni-hoodie', name: 'Áo Nỉ & Hoodie' },
          { slug: 'ao-len-cardigan', name: 'Áo Len & Cardigan' },
        ],
      },
      {
        id: 'quan-nam',
        name: 'Quần Nam',
        items: [
          { slug: 'quan-jean', name: 'Quần Jean & Denim' },
          { slug: 'quan-kaki-chino', name: 'Quần Kaki & Quần Âu' },
          { slug: 'quan-short', name: 'Quần Short' },
          { slug: 'quan-jogger', name: 'Quần Jogger & Thể Thao' },
        ],
      },
      {
        id: 'ao-khoac-nam',
        name: 'Áo Khoác Nam',
        items: [
          { slug: 'ao-khoac-gio', name: 'Áo Khoác Gió & Phao' },
          { slug: 'blazer-vest', name: 'Áo Blazer & Vest' },
          { slug: 'ao-bomber-denim', name: 'Áo Bomber & Khoác Bò' },
        ],
      },
      {
        id: 'mac-nha-the-thao-nam',
        name: 'Mặc Nhà & Thể Thao',
        items: [
          { slug: 'do-mac-nha-pyjama', name: 'Đồ Mặc Nhà & Pyjama' },
          { slug: 'do-the-thao', name: 'Đồ Thể Thao Nam' },
          { slug: 'quan-boxer', name: 'Đồ Lót & Tất Vớ' },
        ],
      },
    ],
  },
  WOMEN: {
    title: 'Thời Trang Nữ',
    groups: [
      {
        id: 'ao-dam-nu',
        name: 'Áo & Đầm Nữ',
        items: [
          { slug: 'dam-lien', name: 'Đầm Liền & Chân Váy' },
          { slug: 'ao-so-mi-nu', name: 'Áo Sơ Mi & Áo Kiểu' },
          { slug: 'ao-thun-nu', name: 'Áo Thun & Croptop' },
          { slug: 'ao-len-det-kim', name: 'Áo Len & Dệt Kim' },
        ],
      },
      {
        id: 'quan-nu',
        name: 'Quần Nữ',
        items: [
          { slug: 'quan-jean-nu', name: 'Quần Jean Nữ' },
          { slug: 'quan-tay-ong-suong', name: 'Quần Tây & Ống Rộng' },
          { slug: 'quan-kaki-baggy', name: 'Quần Kaki & Baggy' },
          { slug: 'quan-short-nu', name: 'Quần Short Nữ' },
        ],
      },
      {
        id: 'ao-khoac-nu',
        name: 'Áo Khoác Nữ',
        items: [
          { slug: 'blazer-nu', name: 'Áo Blazer & Vest Nữ' },
          { slug: 'cardigan-nu', name: 'Áo Khoác Cardigan' },
          { slug: 'ao-khoac-phao-nu', name: 'Áo Khoác Gió & Phao' },
        ],
      },
      {
        id: 'mac-nha-noi-y-nu',
        name: 'Mặc Nhà & Nội Y',
        items: [
          { slug: 'pyjama-nu', name: 'Đồ Mặc Nhà & Pyjama' },
          { slug: 'do-tap-gym-yoga', name: 'Đồ Tập Gym & Yoga' },
          { slug: 'ao-lot-bralette', name: 'Đồ Lót & Bralette' },
        ],
      },
    ],
  },
  ACCESSORIES: {
    title: 'Phụ Kiện Tối Giản',
    groups: [
      {
        id: 'tui-balo',
        name: 'Túi & Balo',
        items: [
          { slug: 'tui-tote-canvas', name: 'Túi Tote & Canvas' },
          { slug: 'tui-deo-cheo', name: 'Túi Đeo Chéo Mini' },
        ],
      },
      {
        id: 'mu-non',
        name: 'Mũ & Nón',
        items: [
          { slug: 'mu-luoi-trai', name: 'Mũ Lưỡi Trai Cotton' },
          { slug: 'mu-bucket', name: 'Mũ Bucket Chống Nắng' },
        ],
      },
      {
        id: 'that-lung-vi',
        name: 'Thắt Lưng & Ví',
        items: [
          { slug: 'that-lung-da', name: 'Thắt Lưng Da Thật' },
          { slug: 'vi-da-nho-gon', name: 'Ví Da Gập Tối Giản' },
        ],
      },
      {
        id: 'giay-dep-vo',
        name: 'Giày & Tất Vớ',
        items: [
          { slug: 'giay-sneaker', name: 'Giày Sneaker Canvas' },
          { slug: 'tat-khang-khuan', name: 'Tất Vớ Khử Mùi Ag+' },
        ],
      },
    ],
  },
};

const PRICE_RANGES = [
  { id: 'ALL', name: 'Tất cả mức giá' },
  { id: 'under_500', name: 'Dưới 500.000 VND', max: 500000 },
  {
    id: '500_1000',
    name: '500.000đ - 1.000.000 VND',
    min: 500000,
    max: 1000000,
  },
  { id: 'over_1000', name: 'Trên 1.000.000 VND', min: 1000000 },
];

const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

const MATERIALS = [
  { id: 'ALL', name: 'Tất cả chất liệu' },
  { id: 'cotton', name: 'Supima Cotton 100%' },
  { id: 'linen', name: 'French Linen Tự Nhiên' },
  { id: 'wool', name: 'Len & Dạ Cao Cấp' },
  { id: 'nylon', name: 'Nylon / Vải Cản Gió' },
  { id: 'denim', name: 'Denim & Kaki' },
];

const SLUG_ALIASES = {
  'ao-thun-polo': { gender: 'MEN', group: 'ao-nam', cat: 'ao-thun' },
  'quan-jean-kaki': { gender: 'MEN', group: 'quan-nam', cat: 'ALL' },
  'ao-khoac-vest': { gender: 'MEN', group: 'ao-khoac-nam', cat: 'ALL' },
  'dam-vay': { gender: 'WOMEN', group: 'ao-dam-nu', cat: 'dam-lien' },
  'do-mac-nha': {
    gender: 'MEN',
    group: 'mac-nha-the-thao-nam',
    cat: 'do-mac-nha-pyjama',
  },
  'chan-vay-ao-kieu': {
    gender: 'WOMEN',
    group: 'ao-dam-nu',
    cat: 'ao-so-mi-nu',
  },
  'phu-kien': { gender: 'ACCESSORIES', group: 'ALL', cat: 'ALL' },
};

function getCategoryIcon(groupId) {
  return (
    <svg
      className="w-4 h-4 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z"
      />
    </svg>
  );
}

export default function CatalogPage() {
  usePageMeta({
    title: 'Cửa Hàng Thời Trang Nam & Nữ | H2T LifeWear 2026',
    description:
      'Khám phá toàn bộ bộ sưu tập thời trang Nam và Nữ phong cách LifeWear tối giản Nhật Bản tại H2T Store. Chất liệu tự nhiên, chuẩn mực và bền bỉ.',
    htmlClass: 'scroll-smooth',
    bodyClass: 'bg-white text-ink font-sans antialiased selection:bg-sand/20 selection:text-ink',
  });

  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [sort, setSort] = useState('newest');
  const [gridCols, setGridCols] = useState(4);
  const [expandedGroups, setExpandedGroups] = useState(new Set());

  // URL State values
  const rawGender = searchParams.get('gender') || 'ALL';
  const categoryParam = searchParams.get('category');
  let gender =
    categoryParam === 'phu-kien' ||
    categoryParam === 'accessories' ||
    rawGender.toLowerCase() === 'phu-kien'
      ? 'ACCESSORIES'
      : rawGender;

  let group = searchParams.get('group') || 'ALL';
  let cat = searchParams.get('cat') || 'ALL';
  const priceRange = searchParams.get('price') || 'ALL';
  const selectedSize = searchParams.get('size') || 'ALL';
  const selectedMaterial = searchParams.get('material') || 'ALL';
  const searchQuery = searchParams.get('q') || '';

  // Handle aliases
  if (SLUG_ALIASES[cat]) {
    const alias = SLUG_ALIASES[cat];
    gender = alias.gender;
    group = alias.group;
    cat = alias.cat;
  }

  // Load products
  useEffect(() => {
    productService.ensureLoaded().then(() => {
      setProducts(productService.getAllProducts());
    });
    const onProducts = () => setProducts(productService.getAllProducts());
    window.addEventListener('h2t:products-changed', onProducts);
    return () => window.removeEventListener('h2t:products-changed', onProducts);
  }, []);

  // Expand accordion for current group
  useEffect(() => {
    if (group !== 'ALL') {
      setExpandedGroups((prev) => new Set([...prev, group]));
    } else if (cat !== 'ALL') {
      for (const genderData of Object.values(MENU_TAXONOMY)) {
        for (const g of genderData.groups) {
          if (g.items.some((it) => it.slug === cat)) {
            setExpandedGroups((prev) => new Set([...prev, g.id]));
            break;
          }
        }
      }
    }
  }, [group, cat]);

  // Helper to update URL params cleanly
  const updateParams = (updates) => {
    const newParams = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([k, v]) => {
      if (v && v !== 'ALL') newParams.set(k, v);
      else newParams.delete(k);
    });
    setSearchParams(newParams);
  };

  // Counting products
  const countProducts = (g, grp, c) => {
    return products.filter((p) => {
      if (g && g !== 'ALL' && p.gender !== g) return false;
      if (grp && grp !== 'ALL' && p.groupSlug !== grp) return false;
      if (c && c !== 'ALL' && p.subCategory !== c) return false;
      return true;
    }).length;
  };

  // Filtered and sorted products
  const filteredProducts = useMemo(() => {
    return products
      .filter((product) => {
        if (gender !== 'ALL' && product.gender !== gender) return false;
        if (group !== 'ALL' && product.groupSlug !== group) return false;
        if (cat !== 'ALL' && product.subCategory !== cat) return false;

        if (gender !== 'ACCESSORIES' && selectedSize !== 'ALL') {
          const szList = Array.isArray(product.sizes)
            ? product.sizes
            : typeof product.sizes === 'string'
              ? product.sizes.split(',').map((s) => s.trim())
              : [];
          const hasSize = szList.some((s) => s && s.includes(selectedSize));
          if (!hasSize) return false;
        }

        if (priceRange === 'under_500' && product.price >= 500000) return false;
        if (priceRange === '500_1000' && (product.price < 500000 || product.price > 1000000))
          return false;
        if (priceRange === 'over_1000' && product.price <= 1000000) return false;

        if (selectedMaterial !== 'ALL') {
          const mat = (product.material || '').toLowerCase();
          if (selectedMaterial === 'cotton' && !mat.includes('cotton')) return false;
          if (selectedMaterial === 'linen' && !mat.includes('linen')) return false;
          if (
            selectedMaterial === 'wool' &&
            !mat.includes('wool') &&
            !mat.includes('len') &&
            !mat.includes('dạ')
          )
            return false;
          if (
            selectedMaterial === 'nylon' &&
            !mat.includes('nylon') &&
            !mat.includes('chống') &&
            !mat.includes('wind')
          )
            return false;
          if (
            selectedMaterial === 'denim' &&
            !mat.includes('denim') &&
            !mat.includes('jean') &&
            !mat.includes('kaki')
          )
            return false;
        }

        if (searchQuery) {
          const rawQuery = searchQuery.toLowerCase().trim();
          const cleanQuery = removeVietnameseTones(rawQuery);
          const keywords = cleanQuery.split(/\s+/).filter(Boolean);

          const nameRaw = (product.name || '').toLowerCase();
          const nameClean = removeVietnameseTones(product.name);
          const catClean = removeVietnameseTones(product.subCategoryName || '');
          const groupClean = removeVietnameseTones(product.group || '');
          const materialClean = removeVietnameseTones(product.material || '');
          const genderClean =
            product.gender === 'MEN'
              ? 'nam men'
              : product.gender === 'WOMEN'
                ? 'nu women phu nu'
                : 'phu kien accessory';

          const combined = `${nameClean} ${catClean} ${groupClean} ${materialClean} ${genderClean}`;
          const match =
            nameRaw.includes(rawQuery) ||
            nameClean.includes(cleanQuery) ||
            (keywords.length > 0 && keywords.every((kw) => combined.includes(kw)));
          if (!match) return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (sort === 'price_asc') return a.price - b.price;
        if (sort === 'price_desc') return b.price - a.price;
        if (sort === 'best_selling') return b.salesCount - a.salesCount;
        return (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0);
      });
  }, [products, gender, group, cat, selectedSize, priceRange, selectedMaterial, searchQuery, sort]);

  // Active category titles
  const info = useMemo(() => {
    let title = 'Tất Cả Trang Phục';
    let subtitle = 'Toàn bộ ấn phẩm thiết yếu LifeWear 2026';

    if (searchQuery) {
      return {
        title: `Tìm Kiếm: "${searchQuery}"`,
        subtitle: `Kết quả tìm kiếm phù hợp với từ khóa "${searchQuery}"`,
        itemName: `"${searchQuery}"`,
      };
    }

    if (cat !== 'ALL') {
      for (const genderData of Object.values(MENU_TAXONOMY)) {
        for (const grp of genderData.groups) {
          const item = grp.items.find((i) => i.slug === cat);
          if (item) {
            return {
              title: `${item.name} (${
                gender === 'MEN' ? 'Nam' : gender === 'WOMEN' ? 'Nữ' : 'Phụ Kiện'
              })`,
              subtitle: `Tuyển chọn ${item.name.toLowerCase()} chất liệu tự nhiên, phom dáng chuẩn mực.`,
              itemName: item.name,
            };
          }
        }
      }
    }

    if (group !== 'ALL') {
      for (const genderData of Object.values(MENU_TAXONOMY)) {
        const grp = genderData.groups.find((g) => g.id === group);
        if (grp) {
          return {
            title: `${grp.name} (${
              gender === 'MEN' ? 'Nam' : gender === 'WOMEN' ? 'Nữ' : 'Phụ Kiện'
            })`,
            subtitle: `Bộ sưu tập ${grp.name.toLowerCase()} LifeWear tối giản.`,
            itemName: grp.name,
          };
        }
      }
    }

    if (gender === 'MEN') {
      return {
        title: 'Thời Trang Nam',
        subtitle: 'Chuẩn mực, sắc sảo và tiện dụng cho nhịp sống đô thị.',
        itemName: 'Thời Trang Nam',
      };
    }
    if (gender === 'WOMEN') {
      return {
        title: 'Thời Trang Nữ',
        subtitle: 'Đường nét mềm mại, gam màu mộc trung tính tôn vinh vẻ đẹp tự nhiên.',
        itemName: 'Thời Trang Nữ',
      };
    }
    if (gender === 'ACCESSORIES') {
      return {
        title: 'Phụ Kiện Tối Giản',
        subtitle: 'Chi tiết nhỏ hoàn thiện phong cách sống LifeWear.',
        itemName: 'Phụ Kiện',
      };
    }

    return { title, subtitle, itemName: '' };
  }, [gender, group, cat, searchQuery]);

  // Toggle group accordion
  const toggleGroup = (groupId) => {
    setExpandedGroups((prev) => {
      const next = new Set(prev);
      if (next.has(groupId)) next.delete(groupId);
      else next.add(groupId);
      return next;
    });
  };

  // Reset all filters
  const handleResetFilters = () => {
    setSearchParams(new URLSearchParams());
  };

  // Render Category tree
  const renderTree = () => {
    let taxonomiesToRender = [];
    if (gender === 'MEN') {
      taxonomiesToRender = [{ key: 'MEN', ...MENU_TAXONOMY.MEN }];
    } else if (gender === 'WOMEN') {
      taxonomiesToRender = [{ key: 'WOMEN', ...MENU_TAXONOMY.WOMEN }];
    } else if (gender === 'ACCESSORIES') {
      taxonomiesToRender = [{ key: 'ACCESSORIES', ...MENU_TAXONOMY.ACCESSORIES }];
    } else {
      taxonomiesToRender = [
        { key: 'MEN', ...MENU_TAXONOMY.MEN },
        { key: 'WOMEN', ...MENU_TAXONOMY.WOMEN },
        { key: 'ACCESSORIES', ...MENU_TAXONOMY.ACCESSORIES },
      ];
    }

    return (
      <div className="space-y-3">
        <button
          type="button"
          onClick={() => updateParams({ group: 'ALL', cat: 'ALL' })}
          className={`cat-item-btn w-full flex items-center justify-between text-left p-3 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all duration-200 cursor-pointer ${
            group === 'ALL' && cat === 'ALL'
              ? 'bg-ink text-white shadow-xs'
              : 'bg-white border border-subtle text-ink hover:border-ink/40 hover:bg-washi'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <svg
              className={`w-4 h-4 shrink-0 ${
                group === 'ALL' && cat === 'ALL' ? 'text-white' : 'text-stone'
              }`}
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z"
              />
            </svg>
            <span>
              Tất Cả Sản Phẩm{' '}
              {gender === 'MEN'
                ? 'Nam'
                : gender === 'WOMEN'
                  ? 'Nữ'
                  : gender === 'ACCESSORIES'
                    ? 'Phụ Kiện'
                    : ''}
            </span>
          </div>
          <span
            className={`px-2 py-0.5 rounded-full text-[11px] font-medium ${
              group === 'ALL' && cat === 'ALL'
                ? 'bg-white/20 text-white'
                : 'bg-washi border border-subtle text-stone'
            }`}
          >
            {countProducts(gender, 'ALL', 'ALL')}
          </span>
        </button>

        {taxonomiesToRender.map((tax) => (
          <div key={tax.key} className="space-y-2">
            {gender === 'ALL' && (
              <div className="pt-3 pb-1 text-[11px] uppercase tracking-widest font-bold text-sand border-b border-subtle">
                {tax.title}
              </div>
            )}
            {tax.groups.map((grp) => {
              const isExpanded = expandedGroups.has(grp.id);
              const isGroupActive = group === grp.id && cat === 'ALL';
              const groupCount = countProducts(tax.key, grp.id, 'ALL');

              return (
                <div
                  key={grp.id}
                  className={`rounded-xl transition-all duration-200 overflow-hidden ${
                    isExpanded
                      ? 'bg-white border border-stone-300 shadow-xs'
                      : 'bg-white border border-subtle hover:border-ink/30'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => toggleGroup(grp.id)}
                    className={`group-header-btn w-full flex items-center justify-between p-3.5 transition-all duration-200 cursor-pointer select-none text-left ${
                      isExpanded
                        ? 'bg-white text-ink font-bold border-l-[3px] border-crimson'
                        : isGroupActive
                          ? 'bg-washi/80 text-ink font-bold border-l-[3px] border-crimson'
                          : 'text-ink hover:bg-neutral-50 font-semibold'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className={isGroupActive || isExpanded ? 'text-crimson' : 'text-ink'}>
                        {getCategoryIcon(grp.id)}
                      </span>
                      <span className="text-xs uppercase tracking-wider">{grp.name}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-neutral-100 border border-neutral-200 text-neutral-600">
                        {groupCount}
                      </span>
                      <svg
                        className={`w-3.5 h-3.5 transition-transform duration-200 ${
                          isExpanded ? 'rotate-180 text-ink' : 'rotate-0 text-stone'
                        }`}
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M19 9l-7 7-7-7"
                        />
                      </svg>
                    </div>
                  </button>

                  {isExpanded && (
                    <div className="accordion-content p-2.5 bg-neutral-50/70 border-t border-neutral-200/80 space-y-1">
                      <button
                        type="button"
                        onClick={() =>
                          updateParams({
                            gender: tax.key,
                            group: grp.id,
                            cat: 'ALL',
                          })
                        }
                        className={`cat-item-btn w-full flex items-center justify-between text-left py-2 px-3 rounded-lg text-xs transition cursor-pointer ${
                          isGroupActive
                            ? 'bg-ink text-white font-medium shadow-xs'
                            : 'text-neutral-800 hover:text-crimson hover:bg-white font-medium'
                        }`}
                      >
                        <span>Tất cả {grp.name}</span>
                        <span
                          className={`text-[11px] ${
                            isGroupActive ? 'text-white/80' : 'text-neutral-400 font-medium'
                          }`}
                        >
                          {groupCount}
                        </span>
                      </button>

                      <div className="border-l-2 border-neutral-200 ml-2.5 pl-2.5 space-y-0.5 pt-1">
                        {grp.items.map((item) => {
                          const isItemActive = cat === item.slug;
                          const itemCount = countProducts(tax.key, grp.id, item.slug);

                          return (
                            <button
                              key={item.slug}
                              type="button"
                              onClick={() =>
                                updateParams({
                                  gender: tax.key,
                                  group: grp.id,
                                  cat: item.slug,
                                })
                              }
                              className={`cat-item-btn w-full flex items-center justify-between text-left py-2 px-2.5 rounded-lg text-xs transition cursor-pointer ${
                                isItemActive
                                  ? 'bg-ink text-white font-medium shadow-xs'
                                  : 'text-neutral-700 hover:text-crimson hover:bg-white font-normal'
                              }`}
                            >
                              <span className="truncate">{item.name}</span>
                              <span
                                className={`text-[11px] ${
                                  isItemActive ? 'text-white/80' : 'text-neutral-400 font-medium'
                                } shrink-0 ml-1.5`}
                              >
                                {itemCount}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    );
  };

  // Active filter tags chips
  const activeChips = [];
  if (selectedSize !== 'ALL') {
    activeChips.push({
      label: `Size: ${selectedSize}`,
      onRemove: () => updateParams({ size: 'ALL' }),
    });
  }
  if (priceRange !== 'ALL') {
    const pr = PRICE_RANGES.find((p) => p.id === priceRange);
    activeChips.push({
      label: pr ? pr.name : priceRange,
      onRemove: () => updateParams({ price: 'ALL' }),
    });
  }
  if (selectedMaterial !== 'ALL') {
    const mat = MATERIALS.find((m) => m.id === selectedMaterial);
    activeChips.push({
      label: mat ? mat.name : selectedMaterial,
      onRemove: () => updateParams({ material: 'ALL' }),
    });
  }
  if (searchQuery) {
    activeChips.push({
      label: `"${searchQuery}"`,
      onRemove: () => updateParams({ q: '' }),
    });
  }

  return (
    <main id="catalog-root">
      <div className="bg-white min-h-screen pt-20 sm:pt-24 pb-20">
        {/* Top Breadcrumb & Page Banner */}
        <div className="bg-[#FBFBFA] border-b border-subtle py-6 sm:py-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <nav
              className="flex items-center gap-2 text-[11px] text-stone font-light mb-3 flex-wrap"
              aria-label="Breadcrumb"
            >
              <Link to="/" className="hover:text-ink transition">
                Trang Chủ
              </Link>
              <span>/</span>
              <button
                type="button"
                onClick={() => updateParams({ gender: 'ALL', group: 'ALL', cat: 'ALL' })}
                className="breadcrumb-nav-link hover:text-ink transition cursor-pointer"
              >
                Cửa Hàng
              </button>
              <span>/</span>
              <button
                type="button"
                onClick={() => updateParams({ group: 'ALL', cat: 'ALL' })}
                className={`breadcrumb-nav-link hover:text-ink transition uppercase cursor-pointer ${
                  !info.itemName ? 'text-ink font-semibold' : ''
                }`}
              >
                {gender === 'MEN'
                  ? 'Nam'
                  : gender === 'WOMEN'
                    ? 'Nữ'
                    : gender === 'ACCESSORIES'
                      ? 'Phụ Kiện'
                      : 'Tất Cả'}
              </button>
              {info.itemName && (
                <>
                  <span>/</span>
                  <span className="text-ink font-semibold uppercase">{info.itemName}</span>
                </>
              )}
            </nav>

            <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-4">
              <div>
                <h1
                  className="font-sans text-2xl sm:text-3xl font-light tracking-tight text-ink uppercase"
                  id="catalog-title"
                >
                  {info.title}
                </h1>
                <p className="text-xs text-stone font-light mt-1 max-w-xl">{info.subtitle}</p>
              </div>

              <div className="inline-flex items-center gap-2 bg-white px-3 py-1.5 rounded-full border border-subtle shadow-xs shrink-0 self-start sm:self-auto">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <span className="text-xs text-stone font-light">
                  Hiển thị{' '}
                  <strong className="text-ink font-semibold" id="total-count-text">
                    {filteredProducts.length}
                  </strong>{' '}
                  sản phẩm
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Main Body */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
            {/* Left Column: Desktop Filter Sidebar (3 cols) */}
            <aside className="hidden lg:block lg:col-span-3 space-y-7 border-r border-subtle/80 pr-8 select-none">
              {/* 1. GIỚI TÍNH: Segmented Pill Switcher */}
              <div>
                <div className="flex items-center justify-between mb-2.5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-ink">Giới Tính</h3>
                </div>

                <div className="grid grid-cols-4 p-1 bg-washi rounded-md border border-subtle text-center text-xs">
                  <button
                    type="button"
                    onClick={() => updateParams({ gender: 'ALL', group: 'ALL', cat: 'ALL' })}
                    className={`gender-pill-btn py-1.5 px-1 rounded font-medium transition cursor-pointer ${
                      gender === 'ALL'
                        ? 'bg-white text-ink shadow-xs font-bold'
                        : 'text-stone hover:text-ink'
                    }`}
                  >
                    Tất Cả
                  </button>
                  <button
                    type="button"
                    onClick={() => updateParams({ gender: 'MEN', group: 'ALL', cat: 'ALL' })}
                    className={`gender-pill-btn py-1.5 px-1 rounded font-medium transition cursor-pointer ${
                      gender === 'MEN'
                        ? 'bg-white text-ink shadow-xs font-bold'
                        : 'text-stone hover:text-ink'
                    }`}
                  >
                    Nam
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updateParams({
                        gender: 'WOMEN',
                        group: 'ALL',
                        cat: 'ALL',
                      })
                    }
                    className={`gender-pill-btn py-1.5 px-1 rounded font-medium transition cursor-pointer ${
                      gender === 'WOMEN'
                        ? 'bg-white text-ink shadow-xs font-bold'
                        : 'text-stone hover:text-ink'
                    }`}
                  >
                    Nữ
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updateParams({
                        gender: 'ACCESSORIES',
                        group: 'ALL',
                        cat: 'ALL',
                      })
                    }
                    className={`gender-pill-btn py-1.5 px-1 rounded font-medium transition cursor-pointer ${
                      gender === 'ACCESSORIES'
                        ? 'bg-white text-ink shadow-xs font-bold'
                        : 'text-stone hover:text-ink'
                    }`}
                  >
                    Phụ Kiện
                  </button>
                </div>
              </div>

              {/* 2. CÂY DANH MỤC ACCORDION */}
              <div id="desktop-category-tree" className="pt-1">
                {renderTree()}
              </div>

              {/* 3. KÍCH CỠ */}
              {gender !== 'ACCESSORIES' && (
                <div>
                  <div className="flex items-center justify-between mb-2.5 pb-2 border-b border-subtle">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-ink">Kích Cỡ</h3>
                    {selectedSize !== 'ALL' && (
                      <button
                        type="button"
                        onClick={() => updateParams({ size: 'ALL' })}
                        className="text-[10px] text-stone hover:text-crimson font-light cursor-pointer"
                      >
                        Xóa
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-3 gap-1.5 pt-1">
                    {SIZES.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() =>
                          updateParams({
                            size: selectedSize === s ? 'ALL' : s,
                          })
                        }
                        className={`size-btn py-2 text-xs font-medium border rounded-xs transition cursor-pointer ${
                          selectedSize === s
                            ? 'border-ink bg-ink text-white font-bold shadow-xs'
                            : 'border-subtle bg-white text-ink hover:border-ink/60 hover:bg-washi'
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* 4. CHẤT LIỆU */}
              <div>
                <div className="flex items-center justify-between mb-2.5 pb-2 border-b border-subtle">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-ink">
                    Chất Liệu Sợi Dệt
                  </h3>
                  {selectedMaterial !== 'ALL' && (
                    <button
                      type="button"
                      onClick={() => updateParams({ material: 'ALL' })}
                      className="text-[10px] text-stone hover:text-crimson font-light cursor-pointer"
                    >
                      Xóa
                    </button>
                  )}
                </div>
                <div className="space-y-1 pt-1">
                  {MATERIALS.map((m) => (
                    <label
                      key={m.id}
                      className={`flex items-center justify-between cursor-pointer text-xs p-2 rounded-xs transition ${
                        selectedMaterial === m.id
                          ? 'bg-washi font-medium text-ink'
                          : 'text-stone hover:text-ink hover:bg-washi/50'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <input
                          type="radio"
                          name="filter-material"
                          value={m.id}
                          checked={selectedMaterial === m.id}
                          onChange={() => updateParams({ material: m.id })}
                          className="w-3.5 h-3.5 accent-ink"
                        />
                        <span>{m.name}</span>
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* 5. KHOẢNG GIÁ */}
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-ink mb-2.5 pb-2 border-b border-subtle">
                  Khoảng Giá
                </h3>
                <div className="space-y-1.5">
                  {PRICE_RANGES.map((p) => (
                    <label
                      key={p.id}
                      className={`flex items-center justify-between cursor-pointer text-xs p-2 rounded-xs transition ${
                        priceRange === p.id
                          ? 'bg-washi font-medium text-ink'
                          : 'text-stone hover:text-ink hover:bg-washi/50'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <input
                          type="radio"
                          name="filter-price"
                          value={p.id}
                          checked={priceRange === p.id}
                          onChange={() => updateParams({ price: p.id })}
                          className="w-3.5 h-3.5 accent-ink"
                        />
                        <span>{p.name}</span>
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Reset button */}
              <div className="pt-2">
                <button
                  id="reset-filters-btn"
                  type="button"
                  onClick={handleResetFilters}
                  className="w-full py-2.5 px-4 text-xs font-semibold uppercase tracking-wider border border-subtle bg-white text-stone hover:text-white hover:bg-ink hover:border-ink transition duration-200 rounded-xs shadow-xs cursor-pointer"
                >
                  Đặt Lại Bộ Lọc
                </button>
              </div>
            </aside>

            {/* Right Column: Products Display Area (9 cols) */}
            <div className="col-span-1 lg:col-span-9">
              {/* Control Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-subtle mb-6">
                <div className="flex items-center gap-3 flex-wrap flex-grow">
                  <button
                    id="mobile-filter-open-btn"
                    onClick={() => setMobileFilterOpen(true)}
                    className="lg:hidden inline-flex items-center gap-2 px-3.5 py-2 border border-ink text-xs font-medium text-ink rounded-xs hover:bg-ink hover:text-white transition cursor-pointer"
                  >
                    <svg
                      className="w-3.5 h-3.5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M10.5 6h9.75M10.5 6a1.5 1.5 0 11-3 0m3 0a1.5 1.5 0 10-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-9.75 0h9.75"
                      />
                    </svg>
                    <span>Lọc Danh Mục</span>
                  </button>

                  {/* Active tag chips */}
                  <div id="active-tags-container" className="flex items-center gap-1.5 flex-wrap">
                    {activeChips.map((chip, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] bg-washi border border-stone-200 text-ink"
                      >
                        <span>{chip.label}</span>
                        <button
                          type="button"
                          onClick={chip.onRemove}
                          className="text-stone hover:text-crimson font-bold cursor-pointer"
                        >
                          ✕
                        </button>
                      </span>
                    ))}
                    {activeChips.length > 0 && (
                      <button
                        type="button"
                        onClick={handleResetFilters}
                        className="text-[11px] text-stone hover:text-crimson underline cursor-pointer"
                      >
                        Xóa tất cả
                      </button>
                    )}
                  </div>
                </div>

                {/* Right: Sort & Grid Switcher */}
                <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                  <div className="flex items-center gap-2">
                    <label
                      htmlFor="catalog-sort-select"
                      className="text-xs text-stone font-light shrink-0"
                    >
                      Sắp xếp:
                    </label>
                    <select
                      id="catalog-sort-select"
                      value={sort}
                      onChange={(e) => setSort(e.target.value)}
                      className="text-xs font-medium text-ink bg-transparent border-0 border-b border-subtle hover:border-ink focus:border-ink py-1 pr-6 cursor-pointer outline-none transition-colors"
                    >
                      <option value="newest">Mới nhất</option>
                      <option value="best_selling">Bán chạy nhất</option>
                      <option value="price_asc">Giá: Thấp đến Cao</option>
                      <option value="price_desc">Giá: Cao đến Thấp</option>
                    </select>
                  </div>

                  <div className="hidden sm:flex items-center gap-1 border-l border-subtle pl-4">
                    <button
                      type="button"
                      id="grid-3-btn"
                      onClick={() => setGridCols(3)}
                      className={`p-1 transition cursor-pointer ${
                        gridCols === 3 ? 'text-ink font-bold' : 'text-stone/60 hover:text-ink'
                      }`}
                      title="Hiển thị 3 cột"
                    >
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M4 4h4v16H4V4zm6 0h4v16h-4V4zm6 0h4v16h-4V4z" />
                      </svg>
                    </button>
                    <button
                      type="button"
                      id="grid-4-btn"
                      onClick={() => setGridCols(4)}
                      className={`p-1 transition cursor-pointer ${
                        gridCols === 4 ? 'text-ink font-bold' : 'text-stone/60 hover:text-ink'
                      }`}
                      title="Hiển thị 4 cột"
                    >
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M3 4h3v16H3V4zm5 0h3v16H8V4zm5 0h3v16h-3V4zm5 0h3v16h-3V4z" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>

              {/* Product Cards Grid */}
              <div
                id="catalog-grid"
                className={`grid grid-cols-2 ${
                  gridCols === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-4'
                } gap-x-4 sm:gap-x-6 gap-y-10 sm:gap-y-14 transition-all duration-300`}
              >
                {filteredProducts.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>

              {/* Empty State */}
              {filteredProducts.length === 0 && (
                <div
                  id="catalog-empty-state"
                  className="text-center py-16 bg-[#FBFBFA] border border-stone-200/80 rounded-2xl my-6 p-8 shadow-xs"
                >
                  <div className="w-16 h-16 rounded-full bg-washi border border-stone-200 flex items-center justify-center mx-auto mb-4 text-stone-400 shadow-2xs">
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="1.2"
                        d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"
                      />
                    </svg>
                  </div>
                  <h3 className="font-editorial text-2xl sm:text-3xl font-light italic text-ink mb-2">
                    Không tìm thấy sản phẩm phù hợp
                  </h3>
                  <p className="text-stone text-xs mb-6 font-light max-w-md mx-auto leading-relaxed">
                    Rất tiếc, bộ lọc hiện tại chưa có sản phẩm khớp với tiêu chí tìm kiếm. Bạn có
                    thể đặt lại bộ lọc hoặc khám phá nhanh các bộ sưu tập nổi bật dưới đây:
                  </p>

                  <div className="flex flex-wrap items-center justify-center gap-2.5">
                    <button
                      type="button"
                      onClick={() =>
                        updateParams({
                          gender: 'MEN',
                          group: 'ao-nam',
                          cat: 'ao-thun',
                        })
                      }
                      className="px-4 py-2 rounded-full border border-subtle bg-white text-ink text-xs hover:border-ink transition cursor-pointer"
                    >
                      Áo Thun & Polo
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateParams({
                          gender: 'MEN',
                          group: 'quan-nam',
                          cat: 'quan-kaki-chino',
                        })
                      }
                      className="px-4 py-2 rounded-full border border-subtle bg-white text-ink text-xs hover:border-ink transition cursor-pointer"
                    >
                      Quần Kaki & Quần Âu
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateParams({
                          gender: 'MEN',
                          group: 'ao-khoac-nam',
                          cat: 'ALL',
                        })
                      }
                      className="px-4 py-2 rounded-full border border-subtle bg-white text-ink text-xs hover:border-ink transition cursor-pointer"
                    >
                      Áo Khoác Nam
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateParams({
                          gender: 'WOMEN',
                          group: 'ALL',
                          cat: 'ALL',
                        })
                      }
                      className="px-4 py-2 rounded-full border border-subtle bg-white text-ink text-xs hover:border-ink transition cursor-pointer"
                    >
                      Bộ Sưu Tập Nữ
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-[99999] lg:hidden">
          <div
            id="mobile-filter-backdrop"
            onClick={() => setMobileFilterOpen(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
          ></div>
          <div
            id="mobile-filter-drawer"
            className="fixed inset-y-0 right-0 max-w-xs w-full bg-white shadow-2xl p-6 overflow-y-auto space-y-6 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-subtle mb-5">
                <h3 className="text-sm font-bold uppercase tracking-wider text-ink">
                  Bộ Lọc Sản Phẩm
                </h3>
                <button
                  type="button"
                  id="mobile-filter-close-btn"
                  onClick={() => setMobileFilterOpen(false)}
                  className="w-8 h-8 rounded-full bg-stone-100 flex items-center justify-center text-xs font-bold text-stone-500 hover:text-ink cursor-pointer"
                >
                  ✕
                </button>
              </div>

              {/* Gender */}
              <div className="mb-6">
                <h4 className="text-xs font-bold uppercase tracking-wider text-ink mb-2">
                  Giới Tính
                </h4>
                <div className="grid grid-cols-4 p-1 bg-washi rounded-md border border-subtle text-center text-[11px]">
                  {['ALL', 'MEN', 'WOMEN', 'ACCESSORIES'].map((gKey) => (
                    <button
                      key={gKey}
                      type="button"
                      onClick={() => updateParams({ gender: gKey, group: 'ALL', cat: 'ALL' })}
                      className={`py-1.5 px-0.5 rounded font-medium transition cursor-pointer ${
                        gender === gKey
                          ? 'bg-white text-ink shadow-xs font-bold'
                          : 'text-stone hover:text-ink'
                      }`}
                    >
                      {gKey === 'ALL'
                        ? 'Tất Cả'
                        : gKey === 'MEN'
                          ? 'Nam'
                          : gKey === 'WOMEN'
                            ? 'Nữ'
                            : 'Phụ Kiện'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Category tree */}
              <div className="mb-6">{renderTree()}</div>

              {/* Size */}
              {gender !== 'ACCESSORIES' && (
                <div className="mb-6">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-ink mb-2">
                    Kích Cỡ
                  </h4>
                  <div className="grid grid-cols-3 gap-1.5">
                    {SIZES.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() =>
                          updateParams({
                            size: selectedSize === s ? 'ALL' : s,
                          })
                        }
                        className={`py-2 text-xs font-medium border rounded-xs transition cursor-pointer ${
                          selectedSize === s
                            ? 'border-ink bg-ink text-white font-bold'
                            : 'border-subtle bg-white text-ink'
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Material */}
              <div className="mb-6">
                <h4 className="text-xs font-bold uppercase tracking-wider text-ink mb-2">
                  Chất Liệu
                </h4>
                <div className="space-y-1">
                  {MATERIALS.map((m) => (
                    <label
                      key={m.id}
                      className="flex items-center gap-2 text-xs p-1.5 cursor-pointer"
                    >
                      <input
                        type="radio"
                        name="mobile-filter-mat"
                        value={m.id}
                        checked={selectedMaterial === m.id}
                        onChange={() => updateParams({ material: m.id })}
                        className="accent-ink"
                      />
                      <span>{m.name}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Price */}
              <div className="mb-6">
                <h4 className="text-xs font-bold uppercase tracking-wider text-ink mb-2">
                  Khoảng Giá
                </h4>
                <div className="space-y-1">
                  {PRICE_RANGES.map((p) => (
                    <label
                      key={p.id}
                      className="flex items-center gap-2 text-xs p-1.5 cursor-pointer"
                    >
                      <input
                        type="radio"
                        name="mobile-filter-price"
                        value={p.id}
                        checked={priceRange === p.id}
                        onChange={() => updateParams({ price: p.id })}
                        className="accent-ink"
                      />
                      <span>{p.name}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-subtle space-y-2">
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                className="w-full py-3 bg-ink text-white text-xs font-semibold uppercase tracking-wider rounded-xl cursor-pointer"
              >
                Áp Dụng ({filteredProducts.length} sản phẩm)
              </button>
              <button
                type="button"
                onClick={handleResetFilters}
                className="w-full py-2.5 text-xs text-stone hover:text-ink font-medium cursor-pointer"
              >
                Xóa Tất Cả Bộ Lọc
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

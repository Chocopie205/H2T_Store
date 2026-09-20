/**
 * Component CategoryGrid ("Tìm theo danh mục")
 * Bố cục tối giản kiểu Uniqlo: Tiêu đề căn trái, lưới 6 cột x 2 hàng (mobile: 3 cột x 4 hàng),
 * ảnh vuông bo góc nhẹ ~120px, tên danh mục căn giữa Title Case, hover scale 1.03 mượt mà.
 */

export const CATEGORY_ITEMS = [
  {
    name: 'Áo Thun & Áo Polo',
    slug: 'ao-thun',
    gender: 'MEN',
    group: 'ao-nam',
    cat: 'ao-thun',
    image: 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?q=80&w=300&auto=format&fit=crop',
  },
  {
    name: 'Áo Sơ Mi',
    slug: 'ao-so-mi',
    gender: 'MEN',
    group: 'ao-nam',
    cat: 'ao-so-mi',
    image: 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?q=80&w=300&auto=format&fit=crop',
  },
  {
    name: 'Quần Jean & Kaki',
    slug: 'quan-nam',
    gender: 'MEN',
    group: 'quan-nam',
    cat: 'ALL',
    image: 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?q=80&w=300&auto=format&fit=crop',
  },
  {
    name: 'Áo Khoác & Áo Vest',
    slug: 'ao-khoac-nam',
    gender: 'MEN',
    group: 'ao-khoac-nam',
    cat: 'ALL',
    image: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?q=80&w=300&auto=format&fit=crop',
  },
  {
    name: 'Áo Len & Cardigan',
    slug: 'ao-len-cardigan',
    gender: 'MEN',
    group: 'ao-nam',
    cat: 'ao-len-cardigan',
    image: 'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?q=80&w=300&auto=format&fit=crop',
  },
  {
    name: 'Đầm & Váy',
    slug: 'dam-lien',
    gender: 'WOMEN',
    group: 'ao-dam-nu',
    cat: 'dam-lien',
    image: 'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?q=80&w=300&auto=format&fit=crop',
  },
  {
    name: 'Đồ Thể Thao',
    slug: 'do-the-thao',
    gender: 'MEN',
    group: 'mac-nha-the-thao-nam',
    cat: 'do-the-thao',
    image: 'https://images.unsplash.com/photo-1517438476312-10d79c077509?q=80&w=300&auto=format&fit=crop',
  },
  {
    name: 'Đồ Mặc Nhà',
    slug: 'do-mac-nha-pyjama',
    gender: 'MEN',
    group: 'mac-nha-the-thao-nam',
    cat: 'do-mac-nha-pyjama',
    image: 'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?q=80&w=300&auto=format&fit=crop',
  },
  {
    name: 'Phụ Kiện (túi, mũ, thắt lưng)',
    slug: 'phu-kien',
    gender: 'ACCESSORIES',
    group: 'ALL',
    cat: 'ALL',
    image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?q=80&w=300&auto=format&fit=crop',
  },
  {
    name: 'Áo Nỉ & Hoodie',
    slug: 'ao-ni-hoodie',
    gender: 'MEN',
    group: 'ao-nam',
    cat: 'ao-ni-hoodie',
    image: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?q=80&w=300&auto=format&fit=crop',
  },
  {
    name: 'Quần Short',
    slug: 'quan-short',
    gender: 'MEN',
    group: 'quan-nam',
    cat: 'quan-short',
    image: 'https://images.unsplash.com/photo-1591195853828-11db59a44f6b?q=80&w=300&auto=format&fit=crop',
  },
  {
    name: 'Chân Váy & Áo Kiểu',
    slug: 'ao-so-mi-nu',
    gender: 'WOMEN',
    group: 'ao-dam-nu',
    cat: 'ao-so-mi-nu',
    image: 'https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?q=80&w=300&auto=format&fit=crop',
  },
];

export function renderCategoryGrid(containerId = 'category-grid-root') {
  const isInsidePages = typeof window !== "undefined" && window.location.pathname.includes("/pages/");
  const catalogBase = isInsidePages ? "./catalog.html" : "./pages/catalog.html";

  const getItemUrl = (item) => {
    const params = new URLSearchParams();
    if (item.gender && item.gender !== 'ALL') params.set('gender', item.gender);
    if (item.group && item.group !== 'ALL') params.set('group', item.group);
    if (item.cat && item.cat !== 'ALL') params.set('cat', item.cat);
    const qs = params.toString();
    return qs ? `${catalogBase}?${qs}` : catalogBase;
  };

  const categoryGridHtml = `
    <section class="bg-white py-12 sm:py-16 border-b border-subtle">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <!-- Section Title & Header Bar (Phong cách Minimalist Editorial) -->
        <div class="flex items-end justify-between mb-8 sm:mb-10 pb-4 border-b border-subtle">
          <div>
            <div class="inline-flex items-center gap-2 mb-1.5">
              <span class="w-1.5 h-1.5 rounded-full bg-sand"></span>
              <span class="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.25em] text-sand">
                Phân Loại Thiết Yếu
              </span>
            </div>
            <h2 class="font-sans text-xl sm:text-2xl font-light tracking-tight text-ink uppercase">
              Tìm Theo Danh Mục
            </h2>
          </div>
          <a 
            href="${catalogBase}" 
            class="group inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-stone hover:text-ink transition pb-1"
          >
            <span>Tất cả danh mục</span>
            <svg class="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"/>
            </svg>
          </a>
        </div>

        <!-- Grid: 6 cột x 2 hàng (Desktop), 3 cột x 4 hàng (Mobile) -->
        <div class="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-x-3 sm:gap-x-6 gap-y-6 sm:gap-y-8">
          ${CATEGORY_ITEMS.map(item => `
            <a 
              href="${getItemUrl(item)}" 
              class="group flex flex-col items-center text-center focus:outline-none"
              title="${item.name}"
            >
              <!-- Circular Image Container (~100-110px hình tròn) với hover scale 1.03 -->
              <div class="w-20 h-20 sm:w-24 sm:h-24 md:w-28 md:h-28 rounded-full bg-washi overflow-hidden flex items-center justify-center p-1 mb-2.5 transition-transform duration-200 ease-out group-hover:scale-[1.04] shadow-xs border border-subtle/70">
                <img 
                  src="${item.image}" 
                  alt="${item.name}" 
                  loading="lazy"
                  class="w-full h-full object-cover object-center rounded-full"
                />
              </div>

              <!-- Category Name (Font Inter, cỡ nhỏ, Title Case, căn giữa) -->
              <span class="font-sans text-xs sm:text-[13px] font-normal text-ink group-hover:text-stone transition-colors duration-200 leading-snug line-clamp-2 max-w-[120px]">
                ${item.name}
              </span>
            </a>
          `).join('')}
        </div>

      </div>
    </section>
  `;

  const target = typeof document !== 'undefined' ? document.getElementById(containerId) : null;
  if (target) {
    target.innerHTML = categoryGridHtml;
  }
  return categoryGridHtml;
}

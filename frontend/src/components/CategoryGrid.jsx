import React from 'react';
import { Link } from 'react-router-dom';

export const CATEGORY_ITEMS = [
  {
    name: 'Áo Thun & Áo Polo',
    slug: 'ao-thun',
    gender: 'MEN',
    group: 'ao-nam',
    cat: 'ao-thun',
    image:
      'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?q=80&w=300&auto=format&fit=crop',
  },
  {
    name: 'Áo Sơ Mi',
    slug: 'ao-so-mi',
    gender: 'MEN',
    group: 'ao-nam',
    cat: 'ao-so-mi',
    image:
      'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?q=80&w=300&auto=format&fit=crop',
  },
  {
    name: 'Quần Jean & Kaki',
    slug: 'quan-nam',
    gender: 'MEN',
    group: 'quan-nam',
    cat: 'ALL',
    image:
      'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?q=80&w=300&auto=format&fit=crop',
  },
  {
    name: 'Áo Khoác & Áo Vest',
    slug: 'ao-khoac-nam',
    gender: 'MEN',
    group: 'ao-khoac-nam',
    cat: 'ALL',
    image:
      'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?q=80&w=300&auto=format&fit=crop',
  },
  {
    name: 'Áo Len & Cardigan',
    slug: 'ao-len-cardigan',
    gender: 'MEN',
    group: 'ao-nam',
    cat: 'ao-len-cardigan',
    image:
      'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?q=80&w=300&auto=format&fit=crop',
  },
  {
    name: 'Đầm & Váy',
    slug: 'dam-lien',
    gender: 'WOMEN',
    group: 'ao-dam-nu',
    cat: 'dam-lien',
    image:
      'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?q=80&w=300&auto=format&fit=crop',
  },
  {
    name: 'Đồ Thể Thao',
    slug: 'do-the-thao',
    gender: 'MEN',
    group: 'mac-nha-the-thao-nam',
    cat: 'do-the-thao',
    image:
      'https://images.unsplash.com/photo-1517438476312-10d79c077509?q=80&w=300&auto=format&fit=crop',
  },
  {
    name: 'Đồ Mặc Nhà',
    slug: 'do-mac-nha-pyjama',
    gender: 'MEN',
    group: 'mac-nha-the-thao-nam',
    cat: 'do-mac-nha-pyjama',
    image:
      'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?q=80&w=300&auto=format&fit=crop',
  },
  {
    name: 'Phụ Kiện (túi, mũ, thắt lưng)',
    slug: 'phu-kien',
    gender: 'ACCESSORIES',
    group: 'ALL',
    cat: 'ALL',
    image:
      'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?q=80&w=300&auto=format&fit=crop',
  },
  {
    name: 'Áo Nỉ & Hoodie',
    slug: 'ao-ni-hoodie',
    gender: 'MEN',
    group: 'ao-nam',
    cat: 'ao-ni-hoodie',
    image:
      'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?q=80&w=300&auto=format&fit=crop',
  },
  {
    name: 'Quần Short',
    slug: 'quan-short',
    gender: 'MEN',
    group: 'quan-nam',
    cat: 'quan-short',
    image:
      'https://images.unsplash.com/photo-1591195853828-11db59a44f6b?q=80&w=300&auto=format&fit=crop',
  },
  {
    name: 'Chân Váy & Áo Kiểu',
    slug: 'ao-so-mi-nu',
    gender: 'WOMEN',
    group: 'ao-dam-nu',
    cat: 'ao-so-mi-nu',
    image:
      'https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?q=80&w=300&auto=format&fit=crop',
  },
];

export default function CategoryGrid() {
  const getItemUrl = (item) => {
    const params = new URLSearchParams();
    if (item.gender && item.gender !== 'ALL') params.set('gender', item.gender);
    if (item.group && item.group !== 'ALL') params.set('group', item.group);
    if (item.cat && item.cat !== 'ALL') params.set('cat', item.cat);
    const qs = params.toString();
    return qs ? `/catalog?${qs}` : '/catalog';
  };

  return (
    <section className="bg-white py-12 sm:py-16 border-b border-subtle">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Title & Header Bar */}
        <div className="flex items-end justify-between mb-8 sm:mb-10 pb-4 border-b border-subtle">
          <div>
            <div className="inline-flex items-center gap-2 mb-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-sand"></span>
              <span className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.25em] text-sand">
                Phân Loại Thiết Yếu
              </span>
            </div>
            <h2 className="font-sans text-xl sm:text-2xl font-light tracking-tight text-ink uppercase">
              Tìm Theo Danh Mục
            </h2>
          </div>
          <Link
            to="/catalog"
            className="group inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-stone hover:text-ink transition pb-1"
          >
            <span>Tất cả danh mục</span>
            <svg
              className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M14 5l7 7m0 0l-7 7m7-7H3"
              />
            </svg>
          </Link>
        </div>

        {/* Grid: 6 cols (Desktop), 3 cols (Mobile) */}
        <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-x-3 sm:gap-x-6 gap-y-6 sm:gap-y-8">
          {CATEGORY_ITEMS.map((item) => (
            <Link
              key={item.slug}
              to={getItemUrl(item)}
              className="group flex flex-col items-center text-center focus:outline-none"
              title={item.name}
            >
              {/* Circular Image Container */}
              <div className="w-20 h-20 sm:w-24 sm:h-24 md:w-28 md:h-28 rounded-full bg-washi overflow-hidden flex items-center justify-center p-1 mb-2.5 transition-transform duration-200 ease-out group-hover:scale-[1.04] shadow-xs border border-subtle/70">
                <img
                  src={item.image}
                  alt={item.name}
                  loading="lazy"
                  className="w-full h-full object-cover object-center rounded-full"
                />
              </div>

              {/* Category Name */}
              <span className="font-sans text-xs sm:text-[13px] font-normal text-ink group-hover:text-stone transition-colors duration-200 leading-snug line-clamp-2 max-w-[120px]">
                {item.name}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

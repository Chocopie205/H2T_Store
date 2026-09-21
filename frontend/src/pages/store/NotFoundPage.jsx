import React from 'react';
import { Link } from 'react-router-dom';
import usePageMeta from '../../hooks/usePageMeta.js';

export default function NotFoundPage() {
  usePageMeta({
    title: '404 — Không Tìm Thấy Trang | H2T LifeWear 2026',
    description:
      'Trang bạn tìm kiếm không tồn tại hoặc đã được chuyển hướng. Khám phá các bộ sưu tập thời trang LifeWear mới nhất tại H2T.',
    bodyClass:
      'bg-[#FAFAF9] text-ink font-sans antialiased selection:bg-sand/20 selection:text-ink min-h-screen flex flex-col',
  });

  return (
    <div className="flex-grow pt-16 sm:pt-20 flex flex-col justify-center">
      {/* 404 Hero Banner */}
      <section className="py-16 sm:py-24 text-center px-4">
        <div className="max-w-xl mx-auto">
          <span className="font-editorial text-7xl sm:text-9xl font-light text-sand/60 block mb-4 tracking-wider">
            404
          </span>
          <h1 className="text-2xl sm:text-4xl font-light text-ink tracking-tight mb-4">
            Trang Này Hiện Không Tồn Tại
          </h1>
          <p className="text-xs sm:text-sm text-stone leading-relaxed mb-8 max-w-md mx-auto font-light">
            Đường dẫn có thể đã thay đổi hoặc trang vừa bị xóa. Xin quý khách thông cảm vì sự gián
            đoạn không mong muốn này.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/"
              className="px-7 py-3 rounded-full bg-ink text-white text-xs font-semibold uppercase tracking-wider hover:bg-neutral-800 transition shadow-sm"
            >
              Quay Về Trang Chủ
            </Link>
            <Link
              to="/catalog"
              className="px-6 py-3 rounded-full bg-white border border-subtle text-ink text-xs font-medium uppercase tracking-wider hover:border-ink transition"
            >
              Xem Tất Cả Sản Phẩm
            </Link>
          </div>
        </div>
      </section>

      {/* Recommended Best Sellers Grid */}
      <section className="py-12 border-t border-subtle bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-8">
            <span className="text-xs uppercase tracking-widest text-sand font-semibold block mb-1">
              Gợi Ý Cho Bạn
            </span>
            <h2 className="text-lg sm:text-xl font-medium text-ink">
              Những Mẫu Thiết Kế Được Yêu Thích Nhất
            </h2>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            <Link to="/product-detail?id=prod-01" className="group block">
              <div className="aspect-[3/4] rounded-2xl overflow-hidden bg-stone/10 mb-3 relative">
                <img
                  src="https://images.unsplash.com/photo-1544441893-675973e31985?q=80&w=600&auto=format&fit=crop"
                  alt="Áo Khoác Blouson"
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                />
              </div>
              <h3 className="text-xs font-medium text-ink group-hover:text-sand transition line-clamp-1">
                Áo Khoác Blouson Cản Gió Cổ Đứng
              </h3>
              <p className="text-xs font-semibold text-ink mt-1">980.000₫</p>
            </Link>

            <Link to="/product-detail?id=prod-03" className="group block">
              <div className="aspect-[3/4] rounded-2xl overflow-hidden bg-stone/10 mb-3 relative">
                <img
                  src="https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?q=80&w=600&auto=format&fit=crop"
                  alt="Áo Thun Supima"
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                />
              </div>
              <h3 className="text-xs font-medium text-ink group-hover:text-sand transition line-clamp-1">
                Áo Thun Cổ Tròn Supima Cotton 100%
              </h3>
              <p className="text-xs font-semibold text-ink mt-1">392.000₫</p>
            </Link>

            <Link to="/product-detail?id=prod-05" className="group block">
              <div className="aspect-[3/4] rounded-2xl overflow-hidden bg-stone/10 mb-3 relative">
                <img
                  src="https://images.unsplash.com/photo-1596755094514-f87e34085b2c?q=80&w=600&auto=format&fit=crop"
                  alt="Áo Sơ Mi Linen"
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                />
              </div>
              <h3 className="text-xs font-medium text-ink group-hover:text-sand transition line-clamp-1">
                Áo Sơ Mi Dài Tay French Linen Cao Cấp
              </h3>
              <p className="text-xs font-semibold text-ink mt-1">686.000₫</p>
            </Link>

            <Link to="/product-detail?id=prod-09" className="group block">
              <div className="aspect-[3/4] rounded-2xl overflow-hidden bg-stone/10 mb-3 relative">
                <img
                  src="https://images.unsplash.com/photo-1552902865-b72c031ac5ea?q=80&w=600&auto=format&fit=crop"
                  alt="Quần Âu Tapered"
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                />
              </div>
              <h3 className="text-xs font-medium text-ink group-hover:text-sand transition line-clamp-1">
                Quần Tây Xếp Ly Ống Suông Tapered
              </h3>
              <p className="text-xs font-semibold text-ink mt-1">784.000₫</p>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

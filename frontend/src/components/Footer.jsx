import React from 'react';
import { useShop } from '../context/ShopContext';

export default function Footer() {
  const { navigateTo, language } = useShop();

  return (
    <footer className="bg-black text-white pt-20 pb-12 border-t border-neutral-900">
      <div className="max-w-[1440px] mx-auto px-4 md:px-8">
        
        {/* Main Footer Grid */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-10 pb-16 border-b border-neutral-800">
          
          {/* Column 1: Brand & Logo */}
          <div className="md:col-span-2 space-y-6">
            <button
              onClick={() => navigateTo('home')}
              className="text-left group flex flex-col justify-center inline-block"
            >
              <div className="flex items-center gap-1.5">
                <span className="text-3xl font-black tracking-tighter uppercase text-white transition-colors duration-300">
                  H2T FASHION
                </span>
              </div>
            </button>

            <p className="text-xs text-neutral-400 uppercase tracking-widest font-medium leading-relaxed max-w-sm">
              {language === 'vi'
                ? 'Định hình phong cách thời trang hiện đại với thiết kế tối giản, chất liệu cao cấp và chất lượng vượt trội.'
                : 'Redefining modern luxury through minimalist design, superior craftsmanship, and uncompromising quality.'}
            </p>

            <div className="text-[11px] text-neutral-500 uppercase tracking-widest font-semibold pt-2">
              {language === 'vi' ? '© 2026 H2T FASHION. TẤT CẢ QUYỀN ĐƯỢC BẢO LƯU.' : '© 2026 H2T FASHION. ALL RIGHTS RESERVED.'}
            </div>
          </div>

          {/* Column 2: SHOP */}
          <div className="space-y-4">
            <h4 className="text-xs font-black uppercase tracking-[0.25em] text-white">
              {language === 'vi' ? 'CỬA HÀNG' : 'SHOP'}
            </h4>
            <ul className="space-y-2.5 text-xs uppercase tracking-widest font-medium text-neutral-400">
              <li>
                <button onClick={() => navigateTo('catalog', 'all')} className="hover:text-white transition">
                  {language === 'vi' ? 'Hàng Mới Về' : 'New Arrivals'}
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo('catalog', 'men')} className="hover:text-white transition">
                  {language === 'vi' ? 'Thời Trang Nam' : 'Men Collection'}
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo('catalog', 'women')} className="hover:text-white transition">
                  {language === 'vi' ? 'Thời Trang Nữ' : 'Women Collection'}
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo('catalog', 'accessories')} className="hover:text-white transition">
                  {language === 'vi' ? 'Phụ Kiện' : 'Accessories'}
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo('catalog', 'all')} className="hover:text-white transition font-bold">
                  {language === 'vi' ? 'Khuyến Mãi' : 'Sale'}
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: ABOUT */}
          <div className="space-y-4">
            <h4 className="text-xs font-black uppercase tracking-[0.25em] text-white">
              {language === 'vi' ? 'VỀ H2T' : 'ABOUT'}
            </h4>
            <ul className="space-y-2.5 text-xs uppercase tracking-widest font-medium text-neutral-400">
              <li>
                <button onClick={() => navigateTo('our-story')} className="hover:text-white transition">
                  {language === 'vi' ? 'Câu Chuyện Thương Hiệu' : 'Our Story'}
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo('editorial-2026')} className="hover:text-white transition">
                  {language === 'vi' ? 'Bộ Sưu Tập Editorial 2026' : 'Editorial 2026'}
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo('sustainability')} className="hover:text-white transition">
                  {language === 'vi' ? 'Phát Triển Bền Vững' : 'Sustainability'}
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo('careers')} className="hover:text-white transition">
                  {language === 'vi' ? 'Tuyển Dụng' : 'Careers'}
                </button>
              </li>
            </ul>
          </div>

          {/* Column 4: SUPPORT */}
          <div className="space-y-4">
            <h4 className="text-xs font-black uppercase tracking-[0.25em] text-white">
              {language === 'vi' ? 'HỖ TRỢ KHÁCH HÀNG' : 'SUPPORT'}
            </h4>
            <ul className="space-y-2.5 text-xs uppercase tracking-widest font-medium text-neutral-400">
              <li>
                <button onClick={() => navigateTo('shipping-delivery')} className="hover:text-white transition">
                  {language === 'vi' ? 'Vận Chuyển & Giao Hàng' : 'Shipping & Delivery'}
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo('returns-exchanges')} className="hover:text-white transition">
                  {language === 'vi' ? 'Đổi Trả & Hoàn Tiền' : 'Returns & Exchanges'}
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo('size-guide')} className="hover:text-white transition">
                  {language === 'vi' ? 'Hướng Dẫn Chọn Size' : 'Size Guide'}
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo('contact-us')} className="hover:text-white transition">
                  {language === 'vi' ? 'Liên Hệ Cửa Hàng' : 'Contact Us'}
                </button>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom Sub-strip */}
        <div className="pt-8 flex flex-col md:flex-row justify-between items-center text-[10px] uppercase font-bold text-neutral-500 tracking-[0.25em] space-y-4 md:space-y-0">
          <div>H2T FASHION • THỜI TRANG TỐI GIẢN CAO CẤP</div>
          <div className="flex space-x-6">
            <button onClick={() => navigateTo('returns-exchanges')} className="hover:text-white transition">
              {language === 'vi' ? 'Chính Sách Bảo Mật' : 'Privacy Policy'}
            </button>
            <button onClick={() => navigateTo('returns-exchanges')} className="hover:text-white transition">
              {language === 'vi' ? 'Điều Khoản Dịch Vụ' : 'Terms of Service'}
            </button>
            <button onClick={() => navigateTo('returns-exchanges')} className="hover:text-white transition">
              {language === 'vi' ? 'Chính Sách Cookie' : 'Cookies'}
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}

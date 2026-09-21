import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  const handleNewsletterSubmit = (e) => {
    e.preventDefault();
    alert('Cảm ơn bạn đã đăng ký nhận bản tin H2T.');
  };

  const handleOpenPrivacy = () => {
    if (typeof window.openPolicyModal === 'function') {
      window.openPolicyModal('privacy');
    }
  };

  const handleOpenTerms = () => {
    if (typeof window.openPolicyModal === 'function') {
      window.openPolicyModal('terms');
    }
  };

  return (
    <footer className="bg-white text-ink pt-20 pb-16 border-t border-subtle">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Editorial Brand Statement */}
        <div className="pb-16 border-b border-subtle/80 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-md">
            <span className="font-editorial italic text-base text-sand block mb-2">
              Triết lý LifeWear 2026
            </span>
            <p className="font-sans text-xl sm:text-2xl font-normal text-ink leading-snug tracking-tight">
              Đơn giản trong thiết kế, tỉ mỉ trong từng chất liệu, mang lại sự dễ chịu bền lâu.
            </p>
          </div>

          {/* Newsletter Form Minimalist */}
          <div className="w-full md:w-80">
            <span className="text-xs uppercase tracking-widest text-stone block mb-2">
              Bản Tin H2T
            </span>
            <form
              onSubmit={handleNewsletterSubmit}
              className="flex items-center border-b border-ink py-1"
            >
              <input
                type="email"
                required
                placeholder="Nhập địa chỉ email..."
                className="w-full bg-transparent text-xs text-ink placeholder-stone/60 focus:outline-none py-1"
              />
              <button
                type="submit"
                className="text-xs uppercase font-medium tracking-wider text-ink hover:text-stone transition pl-2"
              >
                Gửi
              </button>
            </form>
          </div>
        </div>

        {/* 4 Minimal Columns */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 sm:gap-12 py-16 border-b border-subtle/80 text-xs">
          {/* Col 1: Về H2T */}
          <div>
            <h4 className="text-xs uppercase tracking-widest text-ink font-semibold mb-5">
              Về H2T Store
            </h4>
            <ul className="space-y-3 text-stone">
              <li>
                <Link to="/about#philosophy" className="hover:text-ink transition">
                  Triết lý thiết kế
                </Link>
              </li>
              <li>
                <Link to="/about#sustainability" className="hover:text-ink transition">
                  Phát triển bền vững
                </Link>
              </li>
              <li>
                <Link to="/about#materials" className="hover:text-ink transition">
                  Chất liệu tự nhiên
                </Link>
              </li>
              <li>
                <Link to="/about#stores" className="hover:text-ink transition">
                  Hệ thống cửa hàng
                </Link>
              </li>
              <li>
                <Link
                  to="/careers"
                  className="hover:text-ink transition flex items-center gap-1.5 font-medium text-ink"
                >
                  <span>Tuyển dụng &amp; Sự nghiệp</span>
                  <span className="px-1.5 py-0.5 text-[9px] uppercase tracking-wider bg-sand/20 text-ink rounded">
                    Tuyển mới
                  </span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 2: Sản phẩm */}
          <div>
            <h4 className="text-xs uppercase tracking-widest text-ink font-semibold mb-5">
              Bộ Sưu Tập
            </h4>
            <ul className="space-y-3 text-stone">
              <li>
                <Link to="/catalog?gender=WOMEN" className="hover:text-ink transition">
                  Trang phục Nữ
                </Link>
              </li>
              <li>
                <Link to="/catalog?gender=MEN" className="hover:text-ink transition">
                  Trang phục Nam
                </Link>
              </li>
              <li>
                <Link to="/catalog?category=phu-kien" className="hover:text-ink transition">
                  Phụ kiện &amp; Túi Canvas
                </Link>
              </li>
              <li>
                <Link to="/catalog?material=linen" className="hover:text-ink transition">
                  Dòng sản phẩm French Linen
                </Link>
              </li>
              <li>
                <Link to="/lookbook" className="hover:text-ink transition font-medium text-ink">
                  Lookbook Phối Đồ 2026 ✨
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Hỗ trợ */}
          <div>
            <h4 className="text-xs uppercase tracking-widest text-ink font-semibold mb-5">
              Dịch Vụ &amp; Hỗ Trợ
            </h4>
            <ul className="space-y-3 text-stone">
              <li>
                <Link to="/size-guide" className="hover:text-ink transition">
                  Hướng dẫn chọn kích cỡ
                </Link>
              </li>
              <li>
                <Link to="/track-order" className="hover:text-ink transition">
                  Tra cứu tiến trình đơn hàng
                </Link>
              </li>
              <li>
                <Link to="/faq" className="hover:text-ink transition">
                  Câu hỏi thường gặp (FAQ)
                </Link>
              </li>
              <li>
                <Link to="/faq" className="hover:text-ink transition">
                  Chính sách đổi trả 30 ngày
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Liên hệ */}
          <div>
            <h4 className="text-xs uppercase tracking-widest text-ink font-semibold mb-5">
              Liên Hệ &amp; Showroom
            </h4>
            <div className="space-y-3 text-stone leading-relaxed">
              <p>
                <Link to="/contact" className="hover:text-ink transition font-medium">
                  Hệ thống 3 Flagship Store →
                </Link>
              </p>
              <p>
                Hotline miễn cước:{' '}
                <a href="tel:18008829" className="hover:text-ink transition font-semibold text-ink">
                  1800 8829
                </a>
              </p>
              <p>
                Email:{' '}
                <a href="mailto:cskh@h2tstore.vn" className="hover:text-ink transition">
                  cskh@h2tstore.vn
                </a>
              </p>
              <p>Mở cửa: 08:30 – 22:00 mỗi ngày</p>
            </div>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-[11px] text-stone/80 gap-4">
          <p>© 2026 H2T STORE. TẤT CẢ CÁC QUYỀN ĐƯỢC BẢO LƯU.</p>
          <div className="flex items-center gap-4 sm:gap-6 flex-wrap">
            <button
              type="button"
              id="footer-privacy-btn"
              onClick={handleOpenPrivacy}
              className="hover:text-ink transition cursor-pointer"
            >
              Chính sách bảo mật
            </button>
            <button
              type="button"
              id="footer-terms-btn"
              onClick={handleOpenTerms}
              className="hover:text-ink transition cursor-pointer"
            >
              Điều khoản dịch vụ
            </button>
            <button
              type="button"
              id="footer-clear-cache-btn"
              onClick={() => window.clearH2TCache && window.clearH2TCache()}
              className="hover:text-rose-600 transition cursor-pointer flex items-center gap-1 text-[10px] text-stone/80 hover:underline"
              title="Xóa bộ nhớ đệm và nạp dữ liệu mới nhất từ CSDL SQLite"
            >
              🔄 <span>Làm mới dữ liệu (Xóa cache)</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}

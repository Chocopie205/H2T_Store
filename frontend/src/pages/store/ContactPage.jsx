import React, { useState, useEffect } from 'react';
import { authService } from '../../services/authService';
import { supportTicketService } from '../../services/supportTicketService';
import { showToast } from '../../utils/toast';
import usePageMeta from '../../hooks/usePageMeta';

export default function ContactPage() {
  usePageMeta({
    title: 'Liên Hệ & Hệ Thống Showroom | H2T LifeWear 2026',
    description:
      'Liên hệ với đội ngũ CSKH H2T LifeWear 24/7 và thông tin hệ thống 3 Flagship Showrooms tại Hà Nội, TP.HCM và Đà Nẵng.',
    htmlClass: 'scroll-smooth',
    bodyClass:
      'bg-[#FAFAF9] text-ink font-sans antialiased selection:bg-sand/20 selection:text-ink min-h-screen flex flex-col',
  });

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    topic: 'size',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const currentUser = authService.getCurrentUser();
    if (currentUser) {
      setFormData((prev) => ({
        ...prev,
        name: currentUser.name || prev.name,
        phone: currentUser.phone || prev.phone,
        email: currentUser.email || prev.email,
      }));
    }
  }, []);

  const handleChange = (e) => {
    const { id, value } = e.target;
    const fieldMap = {
      'contact-name': 'name',
      'contact-phone': 'phone',
      'contact-email': 'email',
      'contact-topic': 'topic',
      'contact-message': 'message',
    };
    const key = fieldMap[id] || id;
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitting(true);

    setTimeout(() => {
      const ticket = supportTicketService.createTicket({
        name: formData.name.trim(),
        phone: formData.phone.trim(),
        email: formData.email.trim(),
        topic: formData.topic,
        message: formData.message.trim(),
      });

      setSubmitting(false);
      setFormData((prev) => ({
        ...prev,
        message: '',
      }));

      showToast({
        title: `Đã gửi yêu cầu #${ticket.id}!`,
        message: `Bản sao đã được đồng bộ về email ${formData.email || formData.phone} và lưu vào Hộp thư hỗ trợ trên trang cá nhân của bạn.`,
        type: 'success',
      });
    }, 900);
  };

  return (
    <main id="contact-root" className="flex-grow pt-16 sm:pt-20">
      {/* 1. HEADER */}
      <section className="bg-washi border-b border-subtle py-12 sm:py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <span className="text-xs uppercase tracking-[0.25em] text-sand font-semibold block mb-2">
            Kết Nối Với Chúng Tôi
          </span>
          <h1 className="text-3xl sm:text-5xl font-light text-ink tracking-tight mb-4">
            Liên Hệ & Trải Nghiệm Showroom
          </h1>
          <p className="text-stone text-xs sm:text-sm max-w-xl mx-auto leading-relaxed">
            Đội ngũ chăm sóc khách hàng H2T luôn sẵn sàng lắng nghe mọi góp ý và đồng hành cùng bạn
            trong trải nghiệm thời trang LifeWear.
          </p>
        </div>
      </section>

      {/* 2. CONTACT FORM & DIRECT CHANNELS (Split Layout) */}
      <section className="py-12 sm:py-20 bg-white border-b border-subtle">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
            {/* Left 7 cols: Contact Form */}
            <div className="lg:col-span-7 bg-washi/40 rounded-3xl border border-subtle p-6 sm:p-10 shadow-xs">
              <h2 className="text-xl sm:text-2xl font-semibold text-ink mb-2">
                Gửi Tin Nhắn Cho H2T
              </h2>
              <p className="text-xs text-stone mb-8 leading-relaxed">
                Điền thông tin bên dưới, chuyên viên hỗ trợ của chúng tôi sẽ phản hồi qua Email hoặc
                Số điện thoại trong vòng tối đa 2 giờ làm việc.
              </p>

              <form id="contact-feedback-form" className="space-y-4" onSubmit={handleSubmit}>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-semibold text-ink uppercase tracking-wider mb-2"
                    >
                      Họ và tên *
                    </label>
                    <input
                      type="text"
                      id="contact-name"
                      placeholder="Nguyễn Văn A"
                      className="w-full bg-white border border-subtle rounded-xl px-4 py-3 text-xs text-ink focus:outline-none focus:border-ink"
                      required
                      value={formData.name}
                      onChange={handleChange}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="contact-phone"
                      className="block text-xs font-semibold text-ink uppercase tracking-wider mb-2"
                    >
                      Số điện thoại *
                    </label>
                    <input
                      type="tel"
                      id="contact-phone"
                      placeholder="09xx xxx xxx"
                      className="w-full bg-white border border-subtle rounded-xl px-4 py-3 text-xs text-ink focus:outline-none focus:border-ink"
                      required
                      value={formData.phone}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-xs font-semibold text-ink uppercase tracking-wider mb-2"
                  >
                    Địa chỉ Email
                  </label>
                  <input
                    type="email"
                    id="contact-email"
                    placeholder="example@gmail.com"
                    className="w-full bg-white border border-subtle rounded-xl px-4 py-3 text-xs text-ink focus:outline-none focus:border-ink"
                    value={formData.email}
                    onChange={handleChange}
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-topic"
                    className="block text-xs font-semibold text-ink uppercase tracking-wider mb-2"
                  >
                    Vấn đề cần hỗ trợ *
                  </label>
                  <select
                    id="contact-topic"
                    className="w-full bg-white border border-subtle rounded-xl px-4 py-3 text-xs text-ink focus:outline-none focus:border-ink cursor-pointer"
                    value={formData.topic}
                    onChange={handleChange}
                  >
                    <option value="size">Tư vấn chọn size & chất liệu</option>
                    <option value="order">Hỗ trợ tra cứu / thay đổi đơn hàng</option>
                    <option value="return">Yêu cầu đổi hàng / trả hàng 30 ngày</option>
                    <option value="repair">Dịch vụ sửa gấu quần / đơm cúc miễn phí</option>
                    <option value="partnership">Hợp tác kinh doanh & Bán sỉ</option>
                    <option value="other">Góp ý chất lượng dịch vụ khác</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-semibold text-ink uppercase tracking-wider mb-2"
                  >
                    Nội dung chi tiết *
                  </label>
                  <textarea
                    id="contact-message"
                    rows="4"
                    placeholder="Vui lòng mô tả chi tiết yêu cầu để H2T hỗ trợ bạn nhanh nhất có thể..."
                    className="w-full bg-white border border-subtle rounded-xl p-4 text-xs text-ink focus:outline-none focus:border-ink resize-none"
                    required
                    value={formData.message}
                    onChange={handleChange}
                  ></textarea>
                </div>

                <button
                  type="submit"
                  id="contact-submit-btn"
                  disabled={submitting}
                  className="w-full py-3.5 rounded-xl bg-ink text-white text-xs font-semibold uppercase tracking-wider hover:bg-neutral-800 transition cursor-pointer shadow-sm flex items-center justify-center gap-2 disabled:opacity-75"
                >
                  {submitting ? (
                    <>
                      <svg
                        className="animate-spin h-4 w-4 text-white"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        ></circle>
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        ></path>
                      </svg>
                      <span>Đang gửi tin nhắn & đồng bộ...</span>
                    </>
                  ) : (
                    <span>Gửi Yêu Cầu Hỗ Trợ</span>
                  )}
                </button>
              </form>
            </div>

            {/* Right 5 cols: Fast Contact Channels */}
            <div className="lg:col-span-5 space-y-6 flex flex-col justify-between">
              <div>
                <span className="text-xs uppercase tracking-[0.25em] text-sand font-semibold block mb-2">
                  Tổng Đài Trực Tuyến
                </span>
                <h2 className="text-xl sm:text-2xl font-semibold text-ink mb-4">
                  Các Kênh Liên Hệ Nhanh
                </h2>
                <p className="text-xs text-stone leading-relaxed mb-6 font-light">
                  Nếu bạn cần hỗ trợ khẩn cấp về đơn hàng đang giao, hãy kết nối trực tiếp với chúng
                  tôi qua các kênh dưới đây:
                </p>

                {/* Cards */}
                <div className="space-y-4">
                  {/* Hotline */}
                  <div className="p-5 rounded-2xl border border-subtle bg-white hover:border-ink transition flex items-start gap-4 shadow-xs">
                    <div className="w-10 h-10 rounded-xl bg-crimson/10 text-crimson flex items-center justify-center text-lg shrink-0">
                      📞
                    </div>
                    <div>
                      <h3 className="text-xs font-semibold text-ink uppercase tracking-wider">
                        Hotline Miễn Phí 24/7
                      </h3>
                      <a
                        href="tel:18008829"
                        className="text-base font-bold text-crimson hover:underline block my-0.5"
                      >
                        1800 8829
                      </a>
                      <span className="text-[11px] text-stone">
                        Nhánh 1: Mua hàng • Nhánh 2: Đổi trả bảo hành
                      </span>
                    </div>
                  </div>

                  {/* Zalo OA */}
                  <div className="p-5 rounded-2xl border border-subtle bg-white hover:border-ink transition flex items-start gap-4 shadow-xs">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-lg shrink-0">
                      💬
                    </div>
                    <div>
                      <h3 className="text-xs font-semibold text-ink uppercase tracking-wider">
                        Zalo Official Account
                      </h3>
                      <a
                        href="https://zalo.me"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm font-semibold text-blue-600 hover:underline block my-0.5"
                      >
                        H2T LifeWear Vietnam
                      </a>
                      <span className="text-[11px] text-stone">
                        Phản hồi trung bình: dưới 3 phút
                      </span>
                    </div>
                  </div>

                  {/* Email CSKH */}
                  <div className="p-5 rounded-2xl border border-subtle bg-white hover:border-ink transition flex items-start gap-4 shadow-xs">
                    <div className="w-10 h-10 rounded-xl bg-sand/10 text-sand flex items-center justify-center text-lg shrink-0">
                      ✉️
                    </div>
                    <div>
                      <h3 className="text-xs font-semibold text-ink uppercase tracking-wider">
                        Hòm Thư Điện Tử
                      </h3>
                      <a
                        href="mailto:cskh@h2tstore.vn"
                        className="text-sm font-semibold text-ink hover:underline block my-0.5"
                      >
                        cskh@h2tstore.vn
                      </a>
                      <span className="text-[11px] text-stone">
                        Hỗ trợ khiếu nại, xuất hóa đơn VAT điện tử
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Operating Hours Box */}
              <div className="p-6 rounded-2xl bg-washi border border-subtle text-xs text-stone space-y-2">
                <span className="text-ink font-semibold uppercase tracking-wider block mb-1">
                  Thời Gian Tiếp Nhận:
                </span>
                <p className="flex justify-between">
                  <span>Thứ 2 — Thứ 7:</span>
                  <strong className="text-ink">08:30 — 22:00</strong>
                </p>
                <p className="flex justify-between">
                  <span>Chủ Nhật & Ngày Lễ:</span>
                  <strong className="text-ink">09:00 — 21:00</strong>
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. FLAGSHIP STORES INTERACTIVE MAP SECTION */}
      <section className="py-12 sm:py-20 bg-washi/30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-xl mx-auto mb-12">
            <span className="text-xs uppercase tracking-[0.25em] text-sand font-semibold block mb-2">
              Không Gian Trực Tiếp
            </span>
            <h2 className="text-2xl sm:text-3xl font-light text-ink tracking-tight mb-2">
              Hệ Thống 3 Showroom Flagship
            </h2>
            <p className="text-stone text-xs leading-relaxed">
              Đến với H2T để tự mình chạm vào chất liệu nguyên bản và trải nghiệm không gian tĩnh
              tại chuẩn Nhật Bản.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Store 1: Hà Nội */}
            <div className="bg-white rounded-3xl border border-subtle overflow-hidden shadow-xs hover:shadow-md transition">
              <div className="h-44 bg-stone/20 relative">
                <img
                  src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?q=80&w=600&auto=format&fit=crop"
                  alt="H2T Hà Nội"
                  className="w-full h-full object-cover"
                />
                <span className="absolute top-3 left-3 bg-white/95 text-ink text-[10px] font-bold px-2 py-0.5 rounded tracking-wider uppercase">
                  Hà Nội
                </span>
              </div>
              <div className="p-6">
                <h3 className="text-base font-bold text-ink mb-2">H2T Flagship Tràng Thi</h3>
                <p className="text-xs text-stone mb-4 leading-relaxed">
                  48 Tràng Thi, Phường Hàng Bông, Quận Hoàn Kiếm, TP. Hà Nội
                </p>
                <div className="space-y-1 text-xs text-stone mb-6">
                  <p>🕒 09:00 — 22:00 (Mỗi ngày)</p>
                  <p>📞 024.3928.8899</p>
                </div>
                <a
                  href="https://maps.google.com/?q=48+Trang+Thi+Hanoi"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 rounded-xl border border-subtle hover:border-ink bg-washi/50 text-ink text-xs font-semibold flex items-center justify-center gap-1.5 transition"
                >
                  <span>📍 Mở Chỉ Đường Google Maps</span>
                </a>
              </div>
            </div>

            {/* Store 2: TP. HCM */}
            <div className="bg-white rounded-3xl border border-subtle overflow-hidden shadow-xs hover:shadow-md transition">
              <div className="h-44 bg-stone/20 relative">
                <img
                  src="https://images.unsplash.com/photo-1555529669-e69e7aa0ba9a?q=80&w=600&auto=format&fit=crop"
                  alt="H2T TP.HCM"
                  className="w-full h-full object-cover"
                />
                <span className="absolute top-3 left-3 bg-white/95 text-ink text-[10px] font-bold px-2 py-0.5 rounded tracking-wider uppercase">
                  TP. Hồ Chí Minh
                </span>
              </div>
              <div className="p-6">
                <h3 className="text-base font-bold text-ink mb-2">H2T Store Đồng Khởi</h3>
                <p className="text-xs text-stone mb-4 leading-relaxed">
                  128 Đồng Khởi, Phường Bến Nghé, Quận 1, TP. Hồ Chí Minh
                </p>
                <div className="space-y-1 text-xs text-stone mb-6">
                  <p>🕒 09:30 — 22:30 (Mỗi ngày)</p>
                  <p>📞 028.3822.6688</p>
                </div>
                <a
                  href="https://maps.google.com/?q=128+Dong+Khoi+Ho+Chi+Minh"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 rounded-xl border border-subtle hover:border-ink bg-washi/50 text-ink text-xs font-semibold flex items-center justify-center gap-1.5 transition"
                >
                  <span>📍 Mở Chỉ Đường Google Maps</span>
                </a>
              </div>
            </div>

            {/* Store 3: Đà Nẵng */}
            <div className="bg-white rounded-3xl border border-subtle overflow-hidden shadow-xs hover:shadow-md transition">
              <div className="h-44 bg-stone/20 relative">
                <img
                  src="https://images.unsplash.com/photo-1472851294608-062f824d29cc?q=80&w=600&auto=format&fit=crop"
                  alt="H2T Đà Nẵng"
                  className="w-full h-full object-cover"
                />
                <span className="absolute top-3 left-3 bg-white/95 text-ink text-[10px] font-bold px-2 py-0.5 rounded tracking-wider uppercase">
                  Đà Nẵng
                </span>
              </div>
              <div className="p-6">
                <h3 className="text-base font-bold text-ink mb-2">H2T Store Bạch Đằng</h3>
                <p className="text-xs text-stone mb-4 leading-relaxed">
                  86 Bạch Đằng, Phường Hải Châu 1, Quận Hải Châu, TP. Đà Nẵng
                </p>
                <div className="space-y-1 text-xs text-stone mb-6">
                  <p>🕒 09:00 — 21:30 (Mỗi ngày)</p>
                  <p>📞 0236.388.5566</p>
                </div>
                <a
                  href="https://maps.google.com/?q=86+Bach+Dang+Da+Nang"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 rounded-xl border border-subtle hover:border-ink bg-washi/50 text-ink text-xs font-semibold flex items-center justify-center gap-1.5 transition"
                >
                  <span>📍 Mở Chỉ Đường Google Maps</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

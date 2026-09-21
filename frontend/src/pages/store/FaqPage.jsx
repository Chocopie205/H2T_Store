import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import usePageMeta from '../../hooks/usePageMeta.js';

const CATEGORY_META = {
  returns: {
    icon: '🔄',
    badge: 'bg-emerald-50 text-emerald-800 border-emerald-200/90',
  },
  shipping: {
    icon: '🚚',
    badge: 'bg-sky-50 text-sky-800 border-sky-200/90',
  },
  payment: {
    icon: '💳',
    badge: 'bg-amber-50 text-amber-800 border-amber-200/90',
  },
  materials: {
    icon: '🌿',
    badge: 'bg-sand/15 text-sand-dark border-sand/40',
  },
};

const FAQ_DATA = [
  {
    category: 'returns',
    categoryName: 'Đổi Trả & Bảo Hành',
    question: 'Chính sách đổi hàng trong vòng 30 ngày của H2T hoạt động như thế nào?',
    answer:
      'H2T hỗ trợ đổi size, đổi màu hoặc đổi sang sản phẩm khác trong vòng 30 ngày kể từ khi bạn nhận hàng. Sản phẩm chỉ cần chưa qua giặt ủi và còn nguyên tem mác. Đặc biệt, nhân viên giao nhận sẽ mang sản phẩm mới đến tận nhà đổi và thu hồi sản phẩm cũ cùng lúc, bạn không cần phải ra bưu cục gửi hàng.',
  },
  {
    category: 'returns',
    categoryName: 'Đổi Trả & Bảo Hành',
    question: 'H2T có hỗ trợ lên gấu quần và sửa đồ miễn phí không?',
    answer:
      'Có. Toàn bộ khách hàng mua sản phẩm quần âu, quần kaki hoặc sơ mi tại H2T đều được hưởng đặc quyền chỉnh sửa lên gấu quần, bóp eo nhẹ hoặc đơm lại cúc áo MIỄN PHÍ TRỌN ĐỜI tại tất cả các Flagship Showroom của H2T trên toàn quốc.',
  },
  {
    category: 'returns',
    categoryName: 'Đổi Trả & Bảo Hành',
    question: 'Nếu sản phẩm nhận được bị lỗi đường may hoặc sai mẫu thì xử lý ra sao?',
    answer:
      'H2T thành thật xin lỗi vì sự bất tiện này. Quý khách chỉ cần chụp ảnh sản phẩm lỗi và liên hệ hotline 1800 8829 hoặc nhắn tin qua Zalo CSKH. H2T sẽ gửi ngay một sản phẩm mới tinh đến đổi tận nhà hoàn toàn miễn phí trong vòng 24 giờ.',
  },
  {
    category: 'shipping',
    categoryName: 'Vận Chuyển & Giao Hàng',
    question: 'Đơn hàng bao nhiêu thì được Miễn Phí Vận Chuyển (Freeship)?',
    answer:
      'Tất cả đơn hàng có giá trị thanh toán từ 499.000đ trở lên đều được H2T áp dụng chính sách MIỄN PHÍ GIAO HÀNG TOÀN QUỐC. Đối với đơn hàng dưới 499.000đ, phí giao hàng tiêu chuẩn đồng giá là 30.000đ.',
  },
  {
    category: 'shipping',
    categoryName: 'Vận Chuyển & Giao Hàng',
    question: 'Thời gian giao hàng mất bao lâu?',
    answer:
      'Khu vực nội thành Hà Nội & TP. Hồ Chí Minh: Giao nhanh từ 12 — 24 giờ. Các tỉnh thành khác: Giao tiêu chuẩn từ 2 — 3 ngày làm việc. Bạn có thể sử dụng trang Tra Cứu Đơn Hàng trên website để xem hành trình bưu tá theo thời gian thực.',
  },
  {
    category: 'shipping',
    categoryName: 'Vận Chuyển & Giao Hàng',
    question: 'Tôi có được kiểm tra hàng (đồng kiểm) trước khi thanh toán không?',
    answer:
      'Hoàn toàn được! Bạn được quyền mở kiện hàng kiểm tra đúng mẫu mã, màu sắc, size và số lượng trước khi thanh toán tiền cho bưu tá.',
  },
  {
    category: 'payment',
    categoryName: 'Thanh Toán & Mã Giảm Giá',
    question: 'H2T chấp nhận những hình thức thanh toán nào?',
    answer:
      'H2T hỗ trợ các phương thức thanh toán linh hoạt và an toàn tuyệt đối: 1) Thanh toán tiền mặt khi nhận hàng (COD); 2) Chuyển khoản ngân hàng tự động quét mã VietQR chuẩn Napas 24/7; 3) Ví điện tử MoMo.',
  },
  {
    category: 'payment',
    categoryName: 'Thanh Toán & Mã Giảm Giá',
    question: 'Làm thế nào để sử dụng mã ưu đãi giảm giá (Voucher)?',
    answer:
      'Tại bước Giỏ hàng hoặc Trang Thanh toán, bạn chỉ cần nhập mã ưu đãi (ví dụ: THANHVIENMOI) vào ô "Mã giảm giá" và bấm Áp Dụng. Hệ thống sẽ tự động trừ phần trăm hoặc số tiền chiết khấu tương ứng vào tổng tiền đơn hàng.',
  },
  {
    category: 'materials',
    categoryName: 'Chất Liệu & Bảo Quản',
    question: 'Trang phục Supima Cotton và French Linen nên giặt và bảo quản như thế nào?',
    answer:
      'Đối với chất liệu tự nhiên cao cấp: 1) Nên giặt ở nhiệt độ thường (dưới 30°C) với chu trình nhẹ hoặc cho vào túi giặt; 2) Không sử dụng thuốc tẩy clo mạnh; 3) Phơi trong bóng râm thoáng gió, tránh ánh nắng gắt trực tiếp; 4) Với vải French Linen, ủi khi vải còn hơi ẩm để giữ độ mềm mộc tự nhiên.',
  },
];

export default function FaqPage() {
  usePageMeta({
    title: 'Câu Hỏi Thường Gặp (FAQ) | H2T LifeWear 2026',
    description:
      'Trung tâm trợ giúp H2T: Giải đáp các thắc mắc về chính sách đổi trả 30 ngày, miễn phí vận chuyển, phương thức thanh toán và bảo quản trang phục.',
    bodyClass:
      'bg-[#FAFAF9] text-ink font-sans antialiased selection:bg-sand/20 selection:text-ink min-h-screen flex flex-col',
  });

  const [activeFilter, setActiveFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [openItems, setOpenItems] = useState({});
  const [feedbackGiven, setFeedbackGiven] = useState({});

  const toggleItem = (idx) => {
    setOpenItems((prev) => ({
      ...prev,
      [idx]: !prev[idx],
    }));
  };

  const handleFeedback = (idx) => {
    setFeedbackGiven((prev) => ({
      ...prev,
      [idx]: true,
    }));
  };

  const filteredFaqs = FAQ_DATA.filter((item) => {
    const matchFilter = activeFilter === 'all' || item.category === activeFilter;
    const matchSearch =
      !searchQuery ||
      item.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.answer.toLowerCase().includes(searchQuery.toLowerCase());
    return matchFilter && matchSearch;
  });

  return (
    <div id="faq-root" className="flex-grow pt-16 sm:pt-20">
      {/* HEADER */}
      <section className="bg-washi border-b border-subtle py-12 sm:py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <span className="text-xs uppercase tracking-[0.25em] text-sand font-semibold block mb-2">
            Trung Tâm Trợ Giúp H2T
          </span>
          <h1 className="text-3xl sm:text-5xl font-light text-ink tracking-tight mb-4">
            Câu Hỏi Thường Gặp (FAQ)
          </h1>
          <p className="text-stone text-xs sm:text-sm max-w-xl mx-auto leading-relaxed mb-8">
            Giải đáp nhanh chóng các thắc mắc về chính sách mua sắm, vận chuyển, đổi hàng 30 ngày và
            chăm sóc trang phục LifeWear.
          </p>

          {/* Search Input */}
          <div className="max-w-md mx-auto relative">
            <input
              type="text"
              id="faq-search-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm kiếm câu hỏi (ví dụ: đổi hàng, freeship, bảo quản...)"
              className="w-full bg-white border border-stone-300/80 rounded-full pl-5 pr-12 py-3.5 text-xs text-ink placeholder-neutral-400 focus:outline-none focus:border-ink shadow-sm"
            />
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-stone">🔍</span>
          </div>
        </div>
      </section>

      {/* MAIN FAQ ACCORDIONS */}
      <section className="py-12 sm:py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          {/* Category Filter Pills */}
          <div className="flex flex-wrap items-center justify-center gap-2 mb-10 text-xs">
            <button
              type="button"
              onClick={() => setActiveFilter('all')}
              className={`faq-filter-btn px-4 py-2 rounded-full border font-medium transition cursor-pointer ${
                activeFilter === 'all'
                  ? 'active border-ink bg-ink text-white shadow-2xs'
                  : 'border-stone-200 bg-white text-stone hover:text-ink'
              }`}
            >
              Tất Cả ({FAQ_DATA.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveFilter('returns')}
              className={`faq-filter-btn px-4 py-2 rounded-full border font-medium transition cursor-pointer ${
                activeFilter === 'returns'
                  ? 'active border-ink bg-ink text-white shadow-2xs'
                  : 'border-stone-200 bg-white text-stone hover:text-ink'
              }`}
            >
              🔄 Đổi Trả &amp; Bảo Hành
            </button>
            <button
              type="button"
              onClick={() => setActiveFilter('shipping')}
              className={`faq-filter-btn px-4 py-2 rounded-full border font-medium transition cursor-pointer ${
                activeFilter === 'shipping'
                  ? 'active border-ink bg-ink text-white shadow-2xs'
                  : 'border-stone-200 bg-white text-stone hover:text-ink'
              }`}
            >
              🚚 Vận Chuyển &amp; Giao Hàng
            </button>
            <button
              type="button"
              onClick={() => setActiveFilter('payment')}
              className={`faq-filter-btn px-4 py-2 rounded-full border font-medium transition cursor-pointer ${
                activeFilter === 'payment'
                  ? 'active border-ink bg-ink text-white shadow-2xs'
                  : 'border-stone-200 bg-white text-stone hover:text-ink'
              }`}
            >
              💳 Thanh Toán &amp; Voucher
            </button>
            <button
              type="button"
              onClick={() => setActiveFilter('materials')}
              className={`faq-filter-btn px-4 py-2 rounded-full border font-medium transition cursor-pointer ${
                activeFilter === 'materials'
                  ? 'active border-ink bg-ink text-white shadow-2xs'
                  : 'border-stone-200 bg-white text-stone hover:text-ink'
              }`}
            >
              🌿 Chất Liệu &amp; Bảo Quản
            </button>
          </div>

          {/* FAQ List */}
          <div id="faq-list-container" className="space-y-3.5 sm:space-y-4">
            {filteredFaqs.length === 0 ? (
              <div className="text-center py-16 bg-washi/30 rounded-3xl border border-stone-200">
                <div className="text-3xl mb-2">🔍</div>
                <p className="text-xs text-stone">
                  Không tìm thấy câu hỏi phù hợp với từ khóa "{searchQuery}".
                </p>
              </div>
            ) : (
              filteredFaqs.map((item, idx) => {
                const meta = CATEGORY_META[item.category] || {
                  icon: '❓',
                  badge: 'bg-stone-100 text-stone-700 border-stone-200',
                };
                const isOpen = Boolean(openItems[idx]);
                const hasFeedback = Boolean(feedbackGiven[idx]);

                return (
                  <div
                    key={idx}
                    className={`faq-item rounded-2xl border bg-white overflow-hidden transition-all duration-300 shadow-2xs hover:shadow-md ${
                      isOpen
                        ? 'border-ink shadow-md ring-1 ring-ink/10'
                        : 'border-stone-200/90 hover:border-stone-400/80'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleItem(idx)}
                      className="faq-toggle w-full px-5 sm:px-7 py-4.5 sm:py-5 text-left flex items-center justify-between gap-4 cursor-pointer hover:bg-[#FAF9F6]/80 transition group"
                    >
                      <div className="flex items-start sm:items-center gap-3.5 sm:gap-4 flex-grow min-w-0">
                        {/* Category Icon Badge */}
                        <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-washi border border-stone-200/80 flex items-center justify-center text-base sm:text-lg shrink-0 group-hover:scale-105 group-hover:border-stone-400 transition-all">
                          {meta.icon}
                        </div>

                        <div className="space-y-1 min-w-0">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase border ${meta.badge}`}
                          >
                            {item.categoryName}
                          </span>
                          <h3 className="text-xs sm:text-[15px] font-semibold text-ink group-hover:text-stone-700 transition-colors leading-snug">
                            {item.question}
                          </h3>
                        </div>
                      </div>

                      {/* Circle Action Bubble with SVG Chevron */}
                      <div
                        className={`faq-bubble w-8 h-8 sm:w-9 sm:h-9 rounded-full border flex items-center justify-center transition-all duration-300 shrink-0 shadow-2xs ${
                          isOpen
                            ? 'bg-ink text-white border-ink'
                            : 'bg-washi border-stone-200 text-stone group-hover:bg-ink group-hover:text-white group-hover:border-ink'
                        }`}
                      >
                        <svg
                          className={`w-4 h-4 transition-transform duration-300 faq-chevron ${isOpen ? 'rotate-180' : ''}`}
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M19.5 8.25l-7.5 7.5-7.5-7.5"
                          />
                        </svg>
                      </div>
                    </button>

                    {/* Answer Body */}
                    {isOpen && (
                      <div className="faq-answer px-5 sm:px-7 pb-6 pt-2 bg-[#FCFCFA] border-t border-stone-200/60 transition-all">
                        <div className="border-l-2 border-ink/80 pl-4 sm:pl-5 py-1 text-xs sm:text-[13px] text-stone-700 leading-relaxed font-light">
                          <p>{item.answer}</p>
                        </div>

                        <div className="mt-4 pt-3 border-t border-stone-200/50 flex flex-wrap items-center justify-between gap-3 text-[11px] text-stone-500">
                          <span className="flex items-center gap-1.5">
                            <span className="text-emerald-600 font-bold">✓</span>
                            Chính sách áp dụng trên toàn hệ thống 2026
                          </span>
                          <div className="flex items-center gap-2">
                            {hasFeedback ? (
                              <span className="text-emerald-700 font-semibold">
                                Cảm ơn bạn đã gửi phản hồi!
                              </span>
                            ) : (
                              <>
                                <span>Hữu ích với bạn?</span>
                                <button
                                  type="button"
                                  onClick={() => handleFeedback(idx)}
                                  className="faq-feedback-btn px-2.5 py-1 rounded-md bg-white border border-stone-200 hover:border-ink hover:text-ink transition cursor-pointer"
                                >
                                  👍 Có
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleFeedback(idx)}
                                  className="faq-feedback-btn px-2.5 py-1 rounded-md bg-white border border-stone-200 hover:border-ink hover:text-ink transition cursor-pointer"
                                >
                                  👎 Chưa rõ
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* Bottom Assistance Box */}
          <div className="mt-14 p-8 rounded-3xl bg-washi/60 border border-stone-200/80 text-center shadow-2xs">
            <h3 className="text-base font-semibold text-ink mb-1">
              Vẫn Chưa Tìm Thấy Câu Trả Lời Bạn Cần?
            </h3>
            <p className="text-xs text-stone mb-6 max-w-md mx-auto font-light leading-relaxed">
              Đội ngũ tư vấn viên H2T luôn sẵn sàng hỗ trợ trực tiếp từ 08:30 đến 22:00 mỗi ngày.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/contact"
                className="px-6 py-2.5 rounded-full bg-ink text-white text-xs font-semibold hover:bg-neutral-800 transition shadow-xs"
              >
                Gửi Yêu Cầu Cho Chúng Tôi
              </Link>
              <a
                href="tel:18008829"
                className="px-6 py-2.5 rounded-full bg-white border border-stone-200 text-ink text-xs font-semibold hover:border-ink transition shadow-2xs"
              >
                Gọi Hotline Miễn Phí: 1800 8829
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

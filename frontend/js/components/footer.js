/**
 * Component Footer
 * Phong cách Minimalist Editorial: Chia cột thông tin gọn gàng, chữ nhỏ,
 * nhiều khoảng trắng, thanh lịch, tinh tế.
 */

import { floatingContact } from "./floatingContact.js?v=2.1";

export function renderFooter(containerId = "footer-root") {
  const isInsidePages =
    typeof window !== "undefined" &&
    window.location.pathname.includes("/pages/");
  const pUrl = (p) => (isInsidePages ? `./${p}` : `./pages/${p}`);

  const footerHtml = `
    <footer class="bg-white text-ink pt-20 pb-16 border-t border-subtle">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <!-- Editorial Brand Statement -->
        <div class="pb-16 border-b border-subtle/80 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div class="max-w-md">
            <span class="font-editorial italic text-base text-sand block mb-2">
              Triết lý LifeWear 2026
            </span>
            <p class="font-sans text-xl sm:text-2xl font-normal text-ink leading-snug tracking-tight">
              Đơn giản trong thiết kế, tỉ mỉ trong từng chất liệu, mang lại sự dễ chịu bền lâu.
            </p>
          </div>

          <!-- Newsletter Form Minimalist -->
          <div class="w-full md:w-80">
            <span class="text-xs uppercase tracking-widest text-stone block mb-2">Bản Tin H2T</span>
            <form onsubmit="event.preventDefault(); alert('Cảm ơn bạn đã đăng ký nhận bản tin H2T.');" class="flex items-center border-b border-ink py-1">
              <input 
                type="email" 
                required
                placeholder="Nhập địa chỉ email..." 
                class="w-full bg-transparent text-xs text-ink placeholder-stone/60 focus:outline-none py-1"
              />
              <button type="submit" class="text-xs uppercase font-medium tracking-wider text-ink hover:text-stone transition pl-2">
                Gửi
              </button>
            </form>
          </div>
        </div>

        <!-- 4 Minimal Columns -->
        <div class="grid grid-cols-2 md:grid-cols-4 gap-8 sm:gap-12 py-16 border-b border-subtle/80 text-xs">
          
          <!-- Col 1: Về H2T -->
          <div>
            <h4 class="text-xs uppercase tracking-widest text-ink font-semibold mb-5">
              Về H2T Store
            </h4>
            <ul class="space-y-3 text-stone">
              <li><a href="${pUrl("about.html")}#philosophy" class="hover:text-ink transition">Triết lý thiết kế</a></li>
              <li><a href="${pUrl("about.html")}#sustainability" class="hover:text-ink transition">Phát triển bền vững</a></li>
              <li><a href="${pUrl("about.html")}#materials" class="hover:text-ink transition">Chất liệu tự nhiên</a></li>
              <li><a href="${pUrl("about.html")}#stores" class="hover:text-ink transition">Hệ thống cửa hàng</a></li>
              <li><a href="${pUrl("careers.html")}" class="hover:text-ink transition flex items-center gap-1.5 font-medium text-ink"><span>Tuyển dụng &amp; Sự nghiệp</span> <span class="px-1.5 py-0.5 text-[9px] uppercase tracking-wider bg-sand/20 text-ink rounded">Tuyển mới</span></a></li>
            </ul>
          </div>

          <!-- Col 2: Sản phẩm -->
          <div>
            <h4 class="text-xs uppercase tracking-widest text-ink font-semibold mb-5">
              Bộ Sưu Tập
            </h4>
            <ul class="space-y-3 text-stone">
              <li><a href="${pUrl("catalog.html")}?gender=WOMEN" class="hover:text-ink transition">Trang phục Nữ</a></li>
              <li><a href="${pUrl("catalog.html")}?gender=MEN" class="hover:text-ink transition">Trang phục Nam</a></li>
              <li><a href="${pUrl("catalog.html")}?category=phu-kien" class="hover:text-ink transition">Phụ kiện & Túi Canvas</a></li>
              <li><a href="${pUrl("catalog.html")}?material=linen" class="hover:text-ink transition">Dòng sản phẩm French Linen</a></li>
              <li><a href="${pUrl("lookbook.html")}" class="hover:text-ink transition font-medium text-ink">Lookbook Phối Đồ 2026 ✨</a></li>
            </ul>
          </div>

          <!-- Col 3: Hỗ trợ -->
          <div>
            <h4 class="text-xs uppercase tracking-widest text-ink font-semibold mb-5">
              Dịch Vụ & Hỗ Trợ
            </h4>
            <ul class="space-y-3 text-stone">
              <li><a href="${pUrl("size-guide.html")}" class="hover:text-ink transition">Hướng dẫn chọn kích cỡ</a></li>
              <li><a href="${pUrl("track-order.html")}" class="hover:text-ink transition">Tra cứu tiến trình đơn hàng</a></li>
              <li><a href="${pUrl("faq.html")}" class="hover:text-ink transition">Câu hỏi thường gặp (FAQ)</a></li>
              <li><a href="${pUrl("faq.html")}" class="hover:text-ink transition">Chính sách đổi trả 30 ngày</a></li>
            </ul>
          </div>

          <!-- Col 4: Liên hệ -->
          <div>
            <h4 class="text-xs uppercase tracking-widest text-ink font-semibold mb-5">
              Liên Hệ & Showroom
            </h4>
            <div class="space-y-3 text-stone leading-relaxed">
              <p><a href="${pUrl("contact.html")}" class="hover:text-ink transition font-medium">Hệ thống 3 Flagship Store →</a></p>
              <p>Hotline miễn cước: <a href="tel:18008829" class="hover:text-ink transition font-semibold text-ink">1800 8829</a></p>
              <p>Email: <a href="mailto:cskh@h2tstore.vn" class="hover:text-ink transition">cskh@h2tstore.vn</a></p>
              <p>Mở cửa: 08:30 – 22:00 mỗi ngày</p>
            </div>
          </div>

        </div>

        <!-- Bottom Copyright -->
        <div class="pt-8 flex flex-col sm:flex-row items-center justify-between text-[11px] text-stone/80 gap-4">
          <p>© 2026 H2T STORE. TẤT CẢ CÁC QUYỀN ĐƯỢC BẢO LƯU.</p>
          <div class="flex items-center gap-4 sm:gap-6 flex-wrap">
            <button type="button" id="footer-privacy-btn" class="hover:text-ink transition cursor-pointer">Chính sách bảo mật</button>
            <button type="button" id="footer-terms-btn" class="hover:text-ink transition cursor-pointer">Điều khoản dịch vụ</button>
            <button type="button" id="footer-clear-cache-btn" onclick="window.clearH2TCache && window.clearH2TCache()" class="hover:text-rose-600 transition cursor-pointer flex items-center gap-1 text-[10px] text-stone/80 hover:underline" title="Xóa bộ nhớ đệm và nạp dữ liệu mới nhất từ CSDL SQLite">
              🔄 <span>Làm mới dữ liệu (Xóa cache)</span>
            </button>
          </div>
        </div>

      </div>
    </footer>

    <!-- Policy & Terms Modal (Japanese Minimalist Style) -->
    <div id="footer-policy-modal" class="hidden fixed inset-0 z-[9999] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div class="bg-white text-ink w-full max-w-2xl rounded-3xl shadow-2xl border border-stone-200 overflow-hidden flex flex-col max-h-[85vh] animate-in fade-in duration-200">
        <!-- Modal Header -->
        <div class="px-6 py-5 border-b border-subtle flex items-center justify-between">
          <div class="flex items-center gap-3">
            <div class="w-2.5 h-2.5 rounded-full bg-crimson"></div>
            <h3 id="footer-modal-title" class="font-bold text-base tracking-tight">Chính Sách Bảo Mật H2T LifeWear</h3>
          </div>
          <button type="button" id="footer-modal-close" class="p-1.5 rounded-full hover:bg-neutral-100 text-stone hover:text-ink transition cursor-pointer" aria-label="Đóng">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
          </button>
        </div>

        <!-- Modal Body (Scrollable) -->
        <div id="footer-modal-content" class="p-6 sm:p-8 overflow-y-auto text-xs sm:text-sm text-stone leading-relaxed space-y-4 font-light">
          <!-- Content dynamically rendered -->
        </div>

        <!-- Modal Footer -->
        <div class="px-6 py-4 bg-washi border-t border-subtle flex items-center justify-between text-xs">
          <span class="text-stone">Áp dụng từ: 01/01/2026</span>
          <button type="button" id="footer-modal-ok" class="px-6 py-2 rounded-full bg-ink text-white font-semibold hover:bg-neutral-800 transition cursor-pointer">
            Đã Hiểu & Đóng
          </button>
        </div>
      </div>
    </div>
  `;

  const target = document.getElementById(containerId);
  if (target) {
    target.innerHTML = footerHtml;

    // Modal elements
    const modal = target.querySelector("#footer-policy-modal");
    const modalTitle = target.querySelector("#footer-modal-title");
    const modalContent = target.querySelector("#footer-modal-content");
    const closeBtn = target.querySelector("#footer-modal-close");
    const okBtn = target.querySelector("#footer-modal-ok");
    const privacyBtn = target.querySelector("#footer-privacy-btn");
    const termsBtn = target.querySelector("#footer-terms-btn");

    const privacyContent = `
      <div class="space-y-4">
        <div>
          <h4 class="font-semibold text-ink text-sm mb-1">1. Thu thập thông tin cá nhân</h4>
          <p>H2T Store thu thập thông tin của quý khách (Họ tên, Số điện thoại, Email, Địa chỉ nhận hàng) chỉ nhằm mục đích xử lý đơn hàng, tích lũy điểm hội viên và nâng cao chất lượng trải nghiệm thời trang LifeWear.</p>
        </div>
        <div>
          <h4 class="font-semibold text-ink text-sm mb-1">2. Bảo vệ và mã hóa dữ liệu</h4>
          <p>Toàn bộ thông tin tài khoản được lưu trữ an toàn theo tiêu chuẩn bảo mật. H2T cam kết tuyệt đối không bán, chia sẻ hay trao đổi thông tin khách hàng cho bất kỳ bên thứ ba nào vì mục đích thương mại.</p>
        </div>
        <div>
          <h4 class="font-semibold text-ink text-sm mb-1">3. Quyền của khách hàng</h4>
          <p>Quý khách có toàn quyền xem, chỉnh sửa thông tin cá nhân trong mục Hồ sơ, cập nhật sổ địa chỉ hoặc yêu cầu hỗ trợ xóa tài khoản bất cứ lúc nào qua Hotline 1800 8829 hoặc email cskh@h2tstore.vn.</p>
        </div>
        <div>
          <h4 class="font-semibold text-ink text-sm mb-1">4. Lưu trữ cục bộ (Local Storage & Cookies)</h4>
          <p>Hệ thống sử dụng bộ nhớ cục bộ trên trình duyệt để ghi nhớ giỏ hàng, danh sách yêu thích và phiên đăng nhập nhằm mang lại trải nghiệm mua sắm liền mạch nhất.</p>
        </div>
      </div>
    `;

    const termsContent = `
      <div class="space-y-4">
        <div>
          <h4 class="font-semibold text-ink text-sm mb-1">1. Quy định chung</h4>
          <p>Khi truy cập và đặt hàng tại H2T Store, quý khách đồng ý tuân thủ các điều khoản dịch vụ và chính sách bán hàng hiện hành của thương hiệu thời trang H2T LifeWear 2026.</p>
        </div>
        <div>
          <h4 class="font-semibold text-ink text-sm mb-1">2. Chính sách Đổi trả 30 ngày</h4>
          <p>Khách hàng được quyền đổi size, đổi mẫu trong vòng 30 ngày kể từ ngày nhận hàng với điều kiện sản phẩm còn nguyên tem mác, chưa qua giặt ủi và không có mùi lạ. Hỗ trợ đổi hàng tận nơi trên toàn quốc.</p>
        </div>
        <div>
          <h4 class="font-semibold text-ink text-sm mb-1">3. Giá cả & Thanh toán</h4>
          <p>Giá niêm yết trên website là giá thanh toán cuối cùng đã bao gồm thuế GTGT. Chúng tôi hỗ trợ đa dạng phương thức thanh toán: COD (Thanh toán khi nhận hàng), Chuyển khoản ngân hàng VietQR, và Ví điện tử (Momo, VNPay).</p>
        </div>
        <div>
          <h4 class="font-semibold text-ink text-sm mb-1">4. Bảo hành may đo & Lên gấu</h4>
          <p>Toàn bộ sản phẩm quần âu, quần jean tại H2T Store được bảo hành đường may trọn đời và hỗ trợ lên gấu miễn phí tại toàn bộ hệ thống Flagship Store trên toàn quốc.</p>
        </div>
      </div>
    `;

    function openModal(type) {
      if (!modal || !modalTitle || !modalContent) return;
      if (type === "privacy") {
        modalTitle.textContent = "Chính Sách Bảo Mật H2T LifeWear";
        modalContent.innerHTML = privacyContent;
      } else {
        modalTitle.textContent = "Điều Khoản Dịch Vụ H2T LifeWear";
        modalContent.innerHTML = termsContent;
      }
      modal.classList.remove("hidden");
      document.body.classList.add("overflow-hidden");
    }

    function closeModal() {
      if (!modal) return;
      modal.classList.add("hidden");
      document.body.classList.remove("overflow-hidden");
    }

    if (privacyBtn)
      privacyBtn.addEventListener("click", () => openModal("privacy"));
    if (termsBtn) termsBtn.addEventListener("click", () => openModal("terms"));
    if (closeBtn) closeBtn.addEventListener("click", closeModal);
    if (okBtn) okBtn.addEventListener("click", closeModal);

    modal?.addEventListener("click", (e) => {
      if (e.target === modal) closeModal();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && modal && !modal.classList.contains("hidden")) {
        closeModal();
      }
    });

    window.openPolicyModal = openModal;
  }

  // Initialize Global Floating Contact Hub & Back-to-Top
  try {
    floatingContact.init();
  } catch (err) {
    console.warn("Floating contact init error:", err);
  }

  return footerHtml;
}

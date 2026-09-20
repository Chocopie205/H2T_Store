/**
 * Trang Liên Hệ & Hệ Thống Showroom H2T LifeWear 2026
 * Tích hợp Form liên hệ, Kênh hỗ trợ đa nền tảng và Bản đồ Showroom
 */

import { showToast } from "../../components/toastNotification.js";
import { authService } from "../../services/authService.js";
import { supportTicketService } from "../../services/supportTicketService.js";

export function initContactPage(containerId = "contact-root") {
  const container = document.getElementById(containerId);
  if (!container) return;

  const html = `
    <!-- 1. HEADER -->
    <section class="bg-washi border-b border-subtle py-12 sm:py-16">
      <div class="max-w-4xl mx-auto px-4 sm:px-6 text-center">
        <span class="text-xs uppercase tracking-[0.25em] text-sand font-semibold block mb-2">
          Kết Nối Với Chúng Tôi
        </span>
        <h1 class="text-3xl sm:text-5xl font-light text-ink tracking-tight mb-4">
          Liên Hệ & Trải Nghiệm Showroom
        </h1>
        <p class="text-stone text-xs sm:text-sm max-w-xl mx-auto leading-relaxed">
          Đội ngũ chăm sóc khách hàng H2T luôn sẵn sàng lắng nghe mọi góp ý và đồng hành cùng bạn trong trải nghiệm thời trang LifeWear.
        </p>
      </div>
    </section>

    <!-- 2. CONTACT FORM & DIRECT CHANNELS (Split Layout) -->
    <section class="py-12 sm:py-20 bg-white border-b border-subtle">
      <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
          
          <!-- Left 7 cols: Contact Form -->
          <div class="lg:col-span-7 bg-washi/40 rounded-3xl border border-subtle p-6 sm:p-10 shadow-xs">
            <h2 class="text-xl sm:text-2xl font-semibold text-ink mb-2">Gửi Tin Nhắn Cho H2T</h2>
            <p class="text-xs text-stone mb-8 leading-relaxed">
              Điền thông tin bên dưới, chuyên viên hỗ trợ của chúng tôi sẽ phản hồi qua Email hoặc Số điện thoại trong vòng tối đa 2 giờ làm việc.
            </p>

            <form id="contact-feedback-form" class="space-y-4">
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label for="contact-name" class="block text-xs font-semibold text-ink uppercase tracking-wider mb-2">Họ và tên *</label>
                  <input 
                    type="text" 
                    id="contact-name" 
                    placeholder="Nguyễn Văn A" 
                    class="w-full bg-white border border-subtle rounded-xl px-4 py-3 text-xs text-ink focus:outline-none focus:border-ink" 
                    required 
                  />
                </div>
                <div>
                  <label for="contact-phone" class="block text-xs font-semibold text-ink uppercase tracking-wider mb-2">Số điện thoại *</label>
                  <input 
                    type="tel" 
                    id="contact-phone" 
                    placeholder="09xx xxx xxx" 
                    class="w-full bg-white border border-subtle rounded-xl px-4 py-3 text-xs text-ink focus:outline-none focus:border-ink" 
                    required 
                  />
                </div>
              </div>

              <div>
                <label for="contact-email" class="block text-xs font-semibold text-ink uppercase tracking-wider mb-2">Địa chỉ Email</label>
                <input 
                  type="email" 
                  id="contact-email" 
                  placeholder="example@gmail.com" 
                  class="w-full bg-white border border-subtle rounded-xl px-4 py-3 text-xs text-ink focus:outline-none focus:border-ink" 
                />
              </div>

              <div>
                <label for="contact-topic" class="block text-xs font-semibold text-ink uppercase tracking-wider mb-2">Vấn đề cần hỗ trợ *</label>
                <select id="contact-topic" class="w-full bg-white border border-subtle rounded-xl px-4 py-3 text-xs text-ink focus:outline-none focus:border-ink cursor-pointer">
                  <option value="size">Tư vấn chọn size & chất liệu</option>
                  <option value="order">Hỗ trợ tra cứu / thay đổi đơn hàng</option>
                  <option value="return">Yêu cầu đổi hàng / trả hàng 30 ngày</option>
                  <option value="repair">Dịch vụ sửa gấu quần / đơm cúc miễn phí</option>
                  <option value="partnership">Hợp tác kinh doanh & Bán sỉ</option>
                  <option value="other">Góp ý chất lượng dịch vụ khác</option>
                </select>
              </div>

              <div>
                <label for="contact-message" class="block text-xs font-semibold text-ink uppercase tracking-wider mb-2">Nội dung chi tiết *</label>
                <textarea 
                  id="contact-message" 
                  rows="4" 
                  placeholder="Vui lòng mô tả chi tiết yêu cầu để H2T hỗ trợ bạn nhanh nhất có thể..." 
                  class="w-full bg-white border border-subtle rounded-xl p-4 text-xs text-ink focus:outline-none focus:border-ink resize-none" 
                  required
                ></textarea>
              </div>

              <button 
                type="submit" 
                id="contact-submit-btn"
                class="w-full py-3.5 rounded-xl bg-ink text-white text-xs font-semibold uppercase tracking-wider hover:bg-neutral-800 transition cursor-pointer shadow-sm flex items-center justify-center gap-2"
              >
                <span>Gửi Yêu Cầu Hỗ Trợ</span>
              </button>
            </form>
          </div>

          <!-- Right 5 cols: Fast Contact Channels -->
          <div class="lg:col-span-5 space-y-6 flex flex-col justify-between">
            <div>
              <span class="text-xs uppercase tracking-[0.25em] text-sand font-semibold block mb-2">
                Tổng Đài Trực Tuyến
              </span>
              <h2 class="text-xl sm:text-2xl font-semibold text-ink mb-4">Các Kênh Liên Hệ Nhanh</h2>
              <p class="text-xs text-stone leading-relaxed mb-6 font-light">
                Nếu bạn cần hỗ trợ khẩn cấp về đơn hàng đang giao, hãy kết nối trực tiếp với chúng tôi qua các kênh dưới đây:
              </p>

              <!-- Cards -->
              <div class="space-y-4">
                
                <!-- Hotline -->
                <div class="p-5 rounded-2xl border border-subtle bg-white hover:border-ink transition flex items-start gap-4 shadow-xs">
                  <div class="w-10 h-10 rounded-xl bg-crimson/10 text-crimson flex items-center justify-center text-lg shrink-0">
                    📞
                  </div>
                  <div>
                    <h3 class="text-xs font-semibold text-ink uppercase tracking-wider">Hotline Miễn Phí 24/7</h3>
                    <a href="tel:18008829" class="text-base font-bold text-crimson hover:underline block my-0.5">1800 8829</a>
                    <span class="text-[11px] text-stone">Nhánh 1: Mua hàng • Nhánh 2: Đổi trả bảo hành</span>
                  </div>
                </div>

                <!-- Zalo OA -->
                <div class="p-5 rounded-2xl border border-subtle bg-white hover:border-ink transition flex items-start gap-4 shadow-xs">
                  <div class="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-lg shrink-0">
                    💬
                  </div>
                  <div>
                    <h3 class="text-xs font-semibold text-ink uppercase tracking-wider">Zalo Official Account</h3>
                    <a href="https://zalo.me" target="_blank" rel="noopener noreferrer" class="text-sm font-semibold text-blue-600 hover:underline block my-0.5">H2T LifeWear Vietnam</a>
                    <span class="text-[11px] text-stone">Phản hồi trung bình: dưới 3 phút</span>
                  </div>
                </div>

                <!-- Email CSKH -->
                <div class="p-5 rounded-2xl border border-subtle bg-white hover:border-ink transition flex items-start gap-4 shadow-xs">
                  <div class="w-10 h-10 rounded-xl bg-sand/10 text-sand flex items-center justify-center text-lg shrink-0">
                    ✉️
                  </div>
                  <div>
                    <h3 class="text-xs font-semibold text-ink uppercase tracking-wider">Hòm Thư Điện Tử</h3>
                    <a href="mailto:cskh@h2tstore.vn" class="text-sm font-semibold text-ink hover:underline block my-0.5">cskh@h2tstore.vn</a>
                    <span class="text-[11px] text-stone">Hỗ trợ khiếu nại, xuất hóa đơn VAT điện tử</span>
                  </div>
                </div>

              </div>
            </div>

            <!-- Operating Hours Box -->
            <div class="p-6 rounded-2xl bg-washi border border-subtle text-xs text-stone space-y-2">
              <span class="text-ink font-semibold uppercase tracking-wider block mb-1">Thời Gian Tiếp Nhận:</span>
              <p class="flex justify-between">
                <span>Thứ 2 — Thứ 7:</span>
                <strong class="text-ink">08:30 — 22:00</strong>
              </p>
              <p class="flex justify-between">
                <span>Chủ Nhật & Ngày Lễ:</span>
                <strong class="text-ink">09:00 — 21:00</strong>
              </p>
            </div>

          </div>

        </div>

      </div>
    </section>

    <!-- 3. FLAGSHIP STORES INTERACTIVE MAP SECTION -->
    <section class="py-12 sm:py-20 bg-washi/30">
      <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div class="text-center max-w-xl mx-auto mb-12">
          <span class="text-xs uppercase tracking-[0.25em] text-sand font-semibold block mb-2">
            Không Gian Trực Tiếp
          </span>
          <h2 class="text-2xl sm:text-3xl font-light text-ink tracking-tight mb-2">
            Hệ Thống 3 Showroom Flagship
          </h2>
          <p class="text-stone text-xs leading-relaxed">
            Đến với H2T để tự mình chạm vào chất liệu nguyên bản và trải nghiệm không gian tĩnh tại chuẩn Nhật Bản.
          </p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          <!-- Store 1: Hà Nội -->
          <div class="bg-white rounded-3xl border border-subtle overflow-hidden shadow-xs hover:shadow-md transition">
            <div class="h-44 bg-stone/20 relative">
              <img src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?q=80&w=600&auto=format&fit=crop" alt="H2T Hà Nội" class="w-full h-full object-cover" />
              <span class="absolute top-3 left-3 bg-white/95 text-ink text-[10px] font-bold px-2 py-0.5 rounded tracking-wider uppercase">
                Hà Nội
              </span>
            </div>
            <div class="p-6">
              <h3 class="text-base font-bold text-ink mb-2">H2T Flagship Tràng Thi</h3>
              <p class="text-xs text-stone mb-4 leading-relaxed">
                48 Tràng Thi, Phường Hàng Bông, Quận Hoàn Kiếm, TP. Hà Nội
              </p>
              <div class="space-y-1 text-xs text-stone mb-6">
                <p>🕒 09:00 — 22:00 (Mỗi ngày)</p>
                <p>📞 024.3928.8899</p>
              </div>
              <a 
                href="https://maps.google.com/?q=48+Trang+Thi+Hanoi" 
                target="_blank" 
                rel="noopener noreferrer" 
                class="w-full py-2.5 rounded-xl border border-subtle hover:border-ink bg-washi/50 text-ink text-xs font-semibold flex items-center justify-center gap-1.5 transition"
              >
                <span>📍 Mở Chỉ Đường Google Maps</span>
              </a>
            </div>
          </div>

          <!-- Store 2: TP. HCM -->
          <div class="bg-white rounded-3xl border border-subtle overflow-hidden shadow-xs hover:shadow-md transition">
            <div class="h-44 bg-stone/20 relative">
              <img src="https://images.unsplash.com/photo-1555529669-e69e7aa0ba9a?q=80&w=600&auto=format&fit=crop" alt="H2T TP.HCM" class="w-full h-full object-cover" />
              <span class="absolute top-3 left-3 bg-white/95 text-ink text-[10px] font-bold px-2 py-0.5 rounded tracking-wider uppercase">
                TP. Hồ Chí Minh
              </span>
            </div>
            <div class="p-6">
              <h3 class="text-base font-bold text-ink mb-2">H2T Store Đồng Khởi</h3>
              <p class="text-xs text-stone mb-4 leading-relaxed">
                128 Đồng Khởi, Phường Bến Nghé, Quận 1, TP. Hồ Chí Minh
              </p>
              <div class="space-y-1 text-xs text-stone mb-6">
                <p>🕒 09:30 — 22:30 (Mỗi ngày)</p>
                <p>📞 028.3822.6688</p>
              </div>
              <a 
                href="https://maps.google.com/?q=128+Dong+Khoi+Ho+Chi+Minh" 
                target="_blank" 
                rel="noopener noreferrer" 
                class="w-full py-2.5 rounded-xl border border-subtle hover:border-ink bg-washi/50 text-ink text-xs font-semibold flex items-center justify-center gap-1.5 transition"
              >
                <span>📍 Mở Chỉ Đường Google Maps</span>
              </a>
            </div>
          </div>

          <!-- Store 3: Đà Nẵng -->
          <div class="bg-white rounded-3xl border border-subtle overflow-hidden shadow-xs hover:shadow-md transition">
            <div class="h-44 bg-stone/20 relative">
              <img src="https://images.unsplash.com/photo-1472851294608-062f824d29cc?q=80&w=600&auto=format&fit=crop" alt="H2T Đà Nẵng" class="w-full h-full object-cover" />
              <span class="absolute top-3 left-3 bg-white/95 text-ink text-[10px] font-bold px-2 py-0.5 rounded tracking-wider uppercase">
                Đà Nẵng
              </span>
            </div>
            <div class="p-6">
              <h3 class="text-base font-bold text-ink mb-2">H2T Store Bạch Đằng</h3>
              <p class="text-xs text-stone mb-4 leading-relaxed">
                86 Bạch Đằng, Phường Hải Châu 1, Quận Hải Châu, TP. Đà Nẵng
              </p>
              <div class="space-y-1 text-xs text-stone mb-6">
                <p>🕒 09:00 — 21:30 (Mỗi ngày)</p>
                <p>📞 0236.388.5566</p>
              </div>
              <a 
                href="https://maps.google.com/?q=86+Bach+Dang+Da+Nang" 
                target="_blank" 
                rel="noopener noreferrer" 
                class="w-full py-2.5 rounded-xl border border-subtle hover:border-ink bg-washi/50 text-ink text-xs font-semibold flex items-center justify-center gap-1.5 transition"
              >
                <span>📍 Mở Chỉ Đường Google Maps</span>
              </a>
            </div>
          </div>

        </div>

      </div>
    </section>
  `;

  container.innerHTML = html;

  // Prefill user data if logged in
  const currentUser = authService.getCurrentUser();
  if (currentUser) {
    const nameInput = container.querySelector("#contact-name");
    const phoneInput = container.querySelector("#contact-phone");
    const emailInput = container.querySelector("#contact-email");
    if (nameInput && currentUser.name) nameInput.value = currentUser.name;
    if (phoneInput && currentUser.phone) phoneInput.value = currentUser.phone;
    if (emailInput && currentUser.email) emailInput.value = currentUser.email;
  }

  // Form submit handler
  const form = container.querySelector("#contact-feedback-form");
  const submitBtn = container.querySelector("#contact-submit-btn");

  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = container.querySelector("#contact-name").value.trim();
      const phone = container.querySelector("#contact-phone").value.trim();
      const email = container.querySelector("#contact-email").value.trim();
      const topic = container.querySelector("#contact-topic").value;
      const message = container.querySelector("#contact-message").value.trim();

      submitBtn.disabled = true;
      submitBtn.innerHTML = `
        <svg class="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        <span>Đang gửi tin nhắn & đồng bộ...</span>
      `;

      setTimeout(() => {
        // Lưu vé hỗ trợ và đồng bộ Email
        const ticket = supportTicketService.createTicket({
          name,
          phone,
          email,
          topic,
          message,
        });

        submitBtn.disabled = false;
        submitBtn.innerHTML = `<span>Gửi Yêu Cầu Hỗ Trợ</span>`;
        form.reset();

        showToast({
          title: `Đã gửi yêu cầu #${ticket.id}!`,
          message: `Bản sao đã được đồng bộ về email ${email || phone} và lưu vào Hộp thư hỗ trợ trên trang cá nhân của bạn.`,
          type: "success",
        });
      }, 900);
    });
  }
}

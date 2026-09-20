/**
 * Back In Stock Modal Component H2T LifeWear 2026
 * Cho phép khách hàng đăng ký nhận thông báo SMS/Email khi sản phẩm/size có hàng trở lại
 */

import { showToast } from './toastNotification.js';

export const backInStockModal = {
  open(options = {}) {
    const {
      productId = 'prod-01',
      productName = 'Trang phục H2T LifeWear',
      productImage = 'https://images.unsplash.com/photo-1544441893-675973e31985?q=80&w=300&auto=format&fit=crop',
      size = 'L',
      color = 'Tiêu chuẩn'
    } = options;

    let modalEl = document.getElementById('h2t-stock-alert-modal');
    if (modalEl) modalEl.remove();

    modalEl = document.createElement('div');
    modalEl.id = 'h2t-stock-alert-modal';
    modalEl.className = 'fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs transition-opacity duration-300';

    modalEl.innerHTML = `
      <div class="bg-white w-full max-w-md rounded-3xl border border-subtle shadow-2xl p-6 sm:p-8 max-h-[90vh] overflow-y-auto transform transition-all duration-300">
        
        <!-- Header -->
        <div class="flex items-center justify-between pb-4 border-b border-subtle mb-5">
          <div class="flex items-center gap-2">
            <span class="text-xl">🔔</span>
            <div>
              <span class="text-[10px] text-sand uppercase tracking-wider font-semibold block">Thông Báo Hàng Về</span>
              <h3 class="text-base font-bold text-ink">Báo Tôi Khi Có Hàng</h3>
            </div>
          </div>
          <button type="button" id="close-stock-modal" class="text-stone hover:text-ink p-1 cursor-pointer text-lg font-bold">
            ✕
          </button>
        </div>

        <!-- Product Preview -->
        <div class="flex items-center gap-4 p-3 bg-washi rounded-2xl border border-subtle mb-5">
          <img src="${productImage}" alt="${productName}" class="w-14 h-18 object-cover rounded-xl bg-stone/10 shrink-0" />
          <div>
            <h4 class="text-xs font-semibold text-ink leading-snug line-clamp-1">${productName}</h4>
            <span class="text-[11px] text-stone font-mono block mt-0.5">Phân loại: Size ${size} • ${color}</span>
            <span class="text-[10px] text-amber-700 font-medium mt-1 inline-block">Tình trạng: Tạm hết hàng</span>
          </div>
        </div>

        <p class="text-xs text-stone mb-5 leading-relaxed">
          Xưởng may H2T đang tiến hành bổ sung đợt may mới. Để lại thông tin để nhận thông báo sớm nhất ngay khi sản phẩm sẵn sàng:
        </p>

        <!-- Form -->
        <form id="submit-stock-alert-form" class="space-y-4">
          <div>
            <label for="stock-alert-phone" class="block text-xs font-semibold text-ink uppercase tracking-wider mb-2">Số điện thoại nhận tin (SMS / Zalo) *</label>
            <input 
              type="tel" 
              id="stock-alert-phone" 
              placeholder="09xx xxx xxx" 
              class="w-full bg-white border border-subtle rounded-xl px-4 py-3 text-xs text-ink focus:outline-none focus:border-ink" 
              required 
            />
          </div>

          <div>
            <label for="stock-alert-email" class="block text-xs font-semibold text-ink uppercase tracking-wider mb-2">Địa chỉ Email (Tùy chọn)</label>
            <input 
              type="email" 
              id="stock-alert-email" 
              placeholder="example@gmail.com" 
              class="w-full bg-white border border-subtle rounded-xl px-4 py-3 text-xs text-ink focus:outline-none focus:border-ink" 
            />
          </div>

          <div class="pt-2">
            <button 
              type="submit" 
              class="w-full py-3.5 rounded-xl bg-ink text-white text-xs font-semibold uppercase tracking-wider hover:bg-neutral-800 transition cursor-pointer shadow-sm"
            >
              Đăng Ký Nhận Thông Báo
            </button>
          </div>
        </form>

      </div>
    `;

    document.body.appendChild(modalEl);

    function closeModal() {
      modalEl.remove();
    }

    modalEl.querySelector('#close-stock-modal').addEventListener('click', closeModal);

    modalEl.querySelector('#submit-stock-alert-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const phone = modalEl.querySelector('#stock-alert-phone').value.trim();

      // Store in localStorage
      try {
        const alerts = JSON.parse(localStorage.getItem('h2t_stock_alerts') || '[]');
        alerts.push({
          productId,
          productName,
          size,
          color,
          phone,
          date: new Date().toLocaleDateString('vi-VN')
        });
        localStorage.setItem('h2t_stock_alerts', JSON.stringify(alerts));
      } catch {}

      showToast(`Đã ghi nhận! H2T sẽ gửi tin nhắn đến số ${phone} ngay khi size ${size} có hàng trở lại.`, 'success');
      closeModal();
    });
  }
};

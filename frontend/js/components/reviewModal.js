/**
 * Review Modal Component H2T LifeWear 2026
 * Cho phép khách hàng chấm sao ⭐, chọn độ vừa vặn và viết nhận xét thực tế
 */

import { membershipService } from '../services/membershipService.js';
import { showToast } from './toastNotification.js';
import { authService, resolveAvatarUrl } from '../services/authService.js';
import { reviewService } from '../services/reviewService.js';
import { openAuthModal } from './authModal.js?v=2.0';
import { getColorName, formatProductVariant } from '../utils/productHelpers.js';

function normalizeVariantString(str) {
  if (!str) return 'Màu: Be Sữa Vintage / Size: Tiêu chuẩn';
  const match = str.match(/^Size\s+([^\s•/]+)\s*[•/]\s*(.+)$/i);
  if (match) {
    const size = match[1].trim();
    const rawColor = match[2].trim().replace(/^Màu:\s*/i, '');
    const colorName = getColorName(rawColor);
    return `Màu: ${colorName} / Size: ${size}`;
  }
  return str;
}

export const reviewModal = {
  open(options = {}) {
    const {
      productId = 'prod-01',
      productName = 'Trang phục H2T LifeWear',
      productImage = 'https://images.unsplash.com/photo-1544441893-675973e31985?q=80&w=300&auto=format&fit=crop',
      variant = 'Màu: Trắng Ngà Washi / Size: L',
      onSubmitted = null
    } = options;

    // ── Auth Guard: Phải đăng nhập mới được đánh giá ──
    const currentUser = authService.getCurrentUser();
    if (!currentUser) {
      showToast({
        title: 'Yêu cầu đăng nhập',
        message: 'Bạn cần đăng nhập để viết đánh giá sản phẩm.',
        type: 'warning',
        duration: 3500
      });
      openAuthModal({ mode: 'login' });
      return;
    }

    const userName = currentUser.name || 'Khách hàng H2T';
    const userAvatar = currentUser.avatar || '';

    let modalEl = document.getElementById('h2t-review-modal');
    if (modalEl) modalEl.remove();

    const siteHeader = document.getElementById('site-header');
    if (siteHeader) siteHeader.classList.add('pointer-events-none');
    document.querySelectorAll('.mega-dropdown').forEach(m => {
      m.classList.add('invisible', 'opacity-0');
    });

    modalEl = document.createElement('div');
    modalEl.id = 'h2t-review-modal';
    modalEl.className = 'fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-xs transition-opacity duration-300';

    modalEl.innerHTML = `
      <div class="bg-white w-full max-w-lg rounded-3xl border border-subtle shadow-2xl p-6 sm:p-8 max-h-[86vh] overflow-y-auto transform transition-all duration-300 my-auto">
        
        <!-- Header -->
        <div class="flex items-center justify-between pb-4 border-b border-subtle mb-6">
          <div>
            <span class="text-[10px] text-sand uppercase tracking-wider font-semibold block">Đánh Giá Sản Phẩm</span>
            <h3 class="text-base font-bold text-ink">Cảm Nhận Của Bạn Về Sản Phẩm</h3>
          </div>
          <button type="button" id="close-review-modal" class="text-stone hover:text-ink p-1 cursor-pointer text-lg font-bold">
            ✕
          </button>
        </div>

        <!-- Product Preview & Reviewer Identity -->
        <div class="space-y-3 mb-6">
          <div class="flex items-center gap-4 p-3.5 bg-washi rounded-2xl border border-subtle">
            <img src="${productImage}" alt="${productName}" class="w-14 h-18 object-cover rounded-xl bg-stone/10 shrink-0" />
            <div class="min-w-0">
              <h4 class="text-xs font-semibold text-ink leading-snug line-clamp-1">${productName}</h4>
              <span class="text-[11px] text-stone font-mono block mt-0.5">${normalizeVariantString(variant)}</span>
              <span class="text-[10px] text-emerald-700 font-medium mt-1 inline-block">✓ Đơn hàng đã mua chính hãng</span>
            </div>
          </div>

          <!-- Reviewer Info -->
          <div class="flex items-center gap-3 px-3.5 py-2.5 bg-stone-50 rounded-xl border border-stone-200/70">
            ${userAvatar ? `
              <img src="${resolveAvatarUrl(userAvatar)}" alt="${userName}" class="w-7 h-7 rounded-full object-cover border border-stone-200 shrink-0" />
            ` : `
              <div class="w-7 h-7 rounded-full bg-ink text-white font-bold text-xs flex items-center justify-center uppercase shrink-0">
                ${userName.charAt(0)}
              </div>
            `}
            <div class="text-[11px] text-stone-600 truncate">
              Người viết đánh giá: <strong class="text-ink font-semibold">${userName}</strong>
            </div>
          </div>
        </div>

        <!-- Review Form -->
        <form id="submit-review-form" class="space-y-6">
          
          <!-- 1. Star Rating Picker -->
          <div class="text-center">
            <span class="block text-xs font-semibold text-ink mb-2">Chất lượng tổng thể:</span>
            <div class="flex items-center justify-center gap-2 text-2xl text-stone-300 cursor-pointer" id="stars-picker">
              <span data-val="1" class="star-item hover:scale-125 transition text-amber-500">★</span>
              <span data-val="2" class="star-item hover:scale-125 transition text-amber-500">★</span>
              <span data-val="3" class="star-item hover:scale-125 transition text-amber-500">★</span>
              <span data-val="4" class="star-item hover:scale-125 transition text-amber-500">★</span>
              <span data-val="5" class="star-item hover:scale-125 transition text-amber-500">★</span>
            </div>
            <span id="star-rating-label" class="text-xs font-bold text-amber-600 mt-1 block">Rất hài lòng (5/5 sao)</span>
          </div>

          <!-- 2. Fit Evaluation Pills -->
          <div>
            <label class="block text-xs font-semibold text-ink mb-2">Độ vừa vặn của phom dáng:</label>
            <div class="grid grid-cols-3 gap-2">
              <button type="button" data-fit="tight" class="fit-pill py-2 text-xs rounded-xl border border-subtle bg-white text-stone hover:text-ink transition cursor-pointer text-center">
                Hơi chật
              </button>
              <button type="button" data-fit="perfect" class="fit-pill active py-2 text-xs rounded-xl border border-ink bg-ink text-white font-medium transition cursor-pointer text-center">
                Vừa vặn chuẩn
              </button>
              <button type="button" data-fit="loose" class="fit-pill py-2 text-xs rounded-xl border border-subtle bg-white text-stone hover:text-ink transition cursor-pointer text-center">
                Hơi rộng rãi
              </button>
            </div>
          </div>

          <!-- 3. Review Comment Textarea -->
          <div>
            <label class="block text-xs font-semibold text-ink mb-2">Chia sẻ trải nghiệm thực tế của bạn:</label>
            <textarea 
              id="review-comment-input"
              rows="3" 
              placeholder="Chất vải mềm mịn thế nào? Độ hoàn thiện đường may ra sao? Bạn mặc đi làm hay đi chơi..."
              class="w-full bg-washi/50 border border-subtle rounded-2xl p-3.5 text-xs text-ink placeholder-neutral-400 focus:outline-none focus:border-ink resize-none"
              required
            ></textarea>
          </div>

          <!-- Reward Note -->
          <div class="p-3 bg-amber-50/70 border border-amber-200/60 rounded-xl flex items-center gap-2.5 text-[11px] text-amber-800">
            <span>🎁</span>
            <span>Gửi đánh giá để nhận ngay <strong>+50 Điểm thưởng H2T Club</strong> tích lũy đổi Voucher!</span>
          </div>

          <!-- Action Buttons -->
          <div class="flex items-center gap-3 pt-2">
            <button 
              type="button" 
              id="cancel-review-btn" 
              class="w-1/3 py-3 rounded-xl border border-subtle text-xs font-medium text-stone hover:text-ink hover:border-stone-400 transition cursor-pointer"
            >
              Hủy Bỏ
            </button>
            <button 
              type="submit" 
              class="w-2/3 py-3 rounded-xl bg-ink text-white text-xs font-semibold uppercase tracking-wider hover:bg-neutral-800 transition cursor-pointer shadow-sm"
            >
              Gửi Đánh Giá Ngay
            </button>
          </div>

        </form>

      </div>
    `;

    document.body.appendChild(modalEl);

    // Logic
    let currentRating = 5;
    let currentFit = 'Vừa vặn chuẩn';

    const starItems = modalEl.querySelectorAll('.star-item');
    const starLabel = modalEl.querySelector('#star-rating-label');
    const labels = ['', 'Chưa hài lòng (1/5)', 'Tạm ổn (2/5)', 'Bình thường (3/5)', 'Hài lòng (4/5)', 'Rất hài lòng (5/5 sao)'];

    starItems.forEach(item => {
      item.addEventListener('click', () => {
        currentRating = parseInt(item.dataset.val, 10);
        starLabel.textContent = labels[currentRating];
        starItems.forEach(st => {
          const v = parseInt(st.dataset.val, 10);
          if (v <= currentRating) {
            st.classList.add('text-amber-500');
            st.classList.remove('text-stone-300');
          } else {
            st.classList.remove('text-amber-500');
            st.classList.add('text-stone-300');
          }
        });
      });
    });

    const fitPills = modalEl.querySelectorAll('.fit-pill');
    fitPills.forEach(pill => {
      pill.addEventListener('click', () => {
        fitPills.forEach(p => {
          p.classList.remove('active', 'border-ink', 'bg-ink', 'text-white', 'font-medium');
          p.classList.add('border-subtle', 'bg-white', 'text-stone');
        });
        pill.classList.add('active', 'border-ink', 'bg-ink', 'text-white', 'font-medium');
        pill.classList.remove('border-subtle', 'bg-white', 'text-stone');
        currentFit = pill.textContent.trim();
      });
    });

    function closeModal() {
      const siteHeader = document.getElementById('site-header');
      if (siteHeader) siteHeader.classList.remove('pointer-events-none');
      modalEl.remove();
    }

    modalEl.querySelector('#close-review-modal').addEventListener('click', closeModal);
    modalEl.querySelector('#cancel-review-btn').addEventListener('click', closeModal);

    modalEl.querySelector('#submit-review-form').addEventListener('submit', async (e) => {
      e.preventDefault();

      // Double-check: đảm bảo user vẫn đang đăng nhập khi submit
      const submitUser = authService.getCurrentUser();
      if (!submitUser) {
        showToast({
          title: 'Phiên đăng nhập hết hạn',
          message: 'Vui lòng đăng nhập lại để gửi đánh giá.',
          type: 'error',
          duration: 3500
        });
        closeModal();
        openAuthModal({ mode: 'login' });
        return;
      }

      const comment = modalEl.querySelector('#review-comment-input').value.trim();
      const finalVariant = normalizeVariantString(variant);
      const submitBtn = modalEl.querySelector('button[type="submit"]');

      try {
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = 'Đang gửi...';
        }

        // Lưu trực tiếp vào CSDL SQLite Backend
        await reviewService.addReview({
          productId,
          productName,
          stars: currentRating,
          comment,
          variant: `${finalVariant} • ${currentFit}`,
          name: userName,
          avatar: userAvatar
        });
      } catch (err) {
        console.warn('Lỗi khi lưu đánh giá lên CSDL:', err);
        showToast({
          title: 'Không thể gửi đánh giá',
          message: err?.message || 'Có lỗi xảy ra khi lưu đánh giá vào CSDL.',
          type: 'error',
          duration: 3500
        });
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Gửi đánh giá';
        }
        return;
      }

      // Add points
      membershipService.addPoints(50);

      if (currentRating === 5) {
        showToast({
          title: 'Đánh giá 5 sao thành công!',
          message: 'Tuyệt vời! Đánh giá 5★ từ đơn mua của bạn đã được đưa lên hiển thị ở vị trí đầu tiên trên Trang Chủ!',
          type: 'success',
          duration: 4500
        });
      } else {
        showToast({
          title: 'Đánh giá thành công!',
          message: 'Cảm ơn bạn! Đã ghi nhận đánh giá và bạn được cộng +50 điểm H2T Club!',
          type: 'success',
          duration: 4000
        });
      }

      closeModal();
      if (typeof onSubmitted === 'function') onSubmitted();
    });
  }
};

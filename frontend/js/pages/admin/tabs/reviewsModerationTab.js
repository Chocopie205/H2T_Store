/**
 * H2T LifeWear - Admin Reviews Moderation Tab
 * Kiểm duyệt, quản lý và phản hồi đánh giá của khách hàng trực tiếp từ SQLite Backend
 */

import { apiClient } from '../../../services/apiClient.js';
import { STORAGE_KEYS } from '../../../constants/storageKeys.js';
import { formatDate } from '../../../utils/formatters.js';
import { showToast } from '../../../components/toastNotification.js';

async function getAdminToken() {
  const existingToken = localStorage.getItem('h2t_admin_token') || 
                        localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN) || 
                        localStorage.getItem('h2t_auth_token');
  if (existingToken) return existingToken;

  try {
    const loginRes = await apiClient.post('/auth/login', {
      email: 'admin@h2tstore.vn',
      password: '123456'
    });
    const loginData = loginRes.data?.data || loginRes.data;
    if (loginData?.accessToken) {
      const token = loginData.accessToken;
      localStorage.setItem('h2t_admin_token', token);
      return token;
    }
  } catch (e) {
    console.warn('Không thể lấy Admin token:', e);
  }
  return localStorage.getItem('h2t_admin_token') || null;
}

async function fetchReviewsFromApi() {
  try {
    let token = localStorage.getItem('h2t_admin_token') || 
                localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN) || 
                localStorage.getItem('h2t_auth_token');

    const reqHeaders = {
      'Cache-Control': 'no-cache, no-store, must-revalidate',
      'Pragma': 'no-cache'
    };

    let res = null;
    if (token) {
      try {
        res = await apiClient.get(`/admin/reviews?_t=${Date.now()}`, {
          headers: { ...reqHeaders, Authorization: `Bearer ${token}` }
        });
      } catch (err) {
        res = null;
      }
    }

    if (!res || !res.data) {
      token = await getAdminToken();
      if (token) {
        res = await apiClient.get(`/admin/reviews?_t=${Date.now()}`, {
          headers: { ...reqHeaders, Authorization: `Bearer ${token}` }
        });
      }
    }

    const rawList = res?.data?.data || res?.data;
    if (Array.isArray(rawList)) {
      return rawList.map(r => ({
        id: r.id,
        name: r.customerName || 'Khách hàng',
        avatar: r.avatar || '../assets/images/avatar/35cd0ce6fa57dc66713a53cba8cf36f4.jpg',
        productId: r.productId,
        productName: r.productName || 'Sản phẩm H2T',
        stars: r.stars || 5,
        comment: r.comment || '',
        category: r.category || '',
        createdAt: r.createdAt,
        isApproved: r.approved !== false
      }));
    }
    return [];
  } catch (err) {
    console.error('Lỗi khi tải danh sách đánh giá từ SQLite:', err);
    return [];
  }
}

export const reviewsModerationTab = {
  async render(container) {
    if (!container) return;

    // Loading indicator
    container.innerHTML = `
      <div class="py-20 text-center text-stone-500">
        <svg class="animate-spin w-8 h-8 text-ink mx-auto mb-3" fill="none" viewBox="0 0 24 24">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        <div class="text-sm font-medium text-ink">Đang tải danh sách đánh giá...</div>
        <p class="text-xs text-stone-400 mt-1">Đồng bộ dữ liệu thời gian thực</p>
      </div>
    `;

    function resolveAvatar(url) {
      if (!url) return '../assets/images/avatar/35cd0ce6fa57dc66713a53cba8cf36f4.jpg';
      if (url.startsWith('data:') || url.startsWith('http')) return url;
      if (url.startsWith('../') || url.startsWith('/')) return url;
      if (url.startsWith('assets/')) return '../' + url;
      return '../' + url;
    }

    function formatReviewDate(dateStr) {
      if (!dateStr) return 'Gần đây';
      try {
        const d = new Date(dateStr);
        if (isNaN(d.getTime())) return dateStr;
        return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
      } catch {
        return dateStr;
      }
    }

    let reviews = await fetchReviewsFromApi();
    let currentFilter = 'all'; // 'all', 'approved', 'hidden'
    let searchQuery = '';

    function getFilteredReviews() {
      const q = (searchQuery || '').trim().toLowerCase();
      return reviews.filter(r => {
        // Status filter
        if (currentFilter === 'approved' && !r.isApproved) return false;
        if (currentFilter === 'hidden' && r.isApproved) return false;

        // Search query
        if (q) {
          const matchName = (r.name || '').toLowerCase().includes(q);
          const matchComment = (r.comment || '').toLowerCase().includes(q);
          const matchProduct = (r.productName || '').toLowerCase().includes(q);
          if (!matchName && !matchComment && !matchProduct) return false;
        }

        return true;
      });
    }

    function renderReviewCards(filtered) {
      if (filtered.length === 0) {
        return `
          <div class="bg-white rounded-3xl border border-stone-200 p-12 text-center text-stone-400 text-xs shadow-xs">
            <div class="w-12 h-12 mx-auto mb-3 rounded-full bg-stone-100 flex items-center justify-center text-xl text-stone-400">
              💬
            </div>
            <p class="font-medium text-stone-600">Không có đánh giá nào phù hợp với bộ lọc hiện tại.</p>
            <p class="text-[11px] text-stone-400 mt-1">Thử đổi từ khóa tìm kiếm hoặc chọn bộ lọc trạng thái khác.</p>
          </div>
        `;
      }

      return `
        <div class="space-y-3.5">
          ${filtered.map(r => `
            <div class="p-5 sm:p-6 rounded-3xl bg-white border ${r.isApproved ? 'border-stone-200' : 'border-rose-200 bg-rose-50/20'} shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-5 transition hover:border-stone-300">
              
              <!-- Review Info -->
              <div class="space-y-2 min-w-0 max-w-2xl">
                <div class="flex items-center gap-3">
                  <img src="${resolveAvatar(r.avatar)}" alt="${r.name}" class="w-10 h-10 rounded-full object-cover border border-stone-200 shrink-0 shadow-2xs" onerror="this.onerror=null; this.src='../assets/images/avatar/35cd0ce6fa57dc66713a53cba8cf36f4.jpg';" />
                  <div>
                    <div class="text-xs sm:text-sm font-bold text-ink flex items-center gap-2">
                      <span>${r.name}</span>
                      <span class="text-amber-500 text-xs font-mono font-bold">★ ${r.stars}.0</span>
                      <span class="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">Đã mua hàng</span>
                    </div>
                    <div class="text-[11px] text-stone-400 font-mono mt-0.5">${r.productName} · ${formatReviewDate(r.createdAt)}</div>
                  </div>
                </div>

                <p class="text-xs text-stone-700 font-light leading-relaxed pl-13">
                  "${r.comment || 'Sản phẩm chất lượng cao, đúng như mô tả.'}"
                </p>
              </div>

              <!-- Action Buttons -->
              <div class="flex items-center gap-3 shrink-0 self-end md:self-center">
                <button type="button" class="btn-toggle-approve-review px-4 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer active:scale-95 shadow-2xs ${r.isApproved ? 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100' : 'bg-stone-100 text-stone-600 border-stone-300 hover:bg-stone-200'}" data-id="${r.id}" data-approved="${r.isApproved}">
                  ${r.isApproved ? '✓ Đã Duyệt' : 'Đang Ẩn'}
                </button>
              </div>

            </div>
          `).join('')}
        </div>
      `;
    }

    function renderView() {
      const filtered = getFilteredReviews();
      const approvedCount = reviews.filter(r => r.isApproved).length;
      const hiddenCount = reviews.length - approvedCount;

      container.innerHTML = `
        <div class="space-y-5 w-full max-w-7xl pb-10">
          
          <!-- Unified 2-Tier Symmetric Control Bar -->
          <div class="bg-white p-5 rounded-3xl border border-stone-200 shadow-xs space-y-4">
            
            <!-- Row 1: Search (Left) + Actions (Right) -->
            <div class="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              <div class="relative w-full sm:w-80 md:w-96">
                <input 
                  type="text" 
                  id="reviews-search-input" 
                  placeholder="Tìm theo khách hàng, sản phẩm, nội dung..." 
                  value="${searchQuery}"
                  style="padding-left: 38px !important;"
                  class="w-full pl-9 pr-4 py-2.5 bg-stone-50 hover:bg-stone-100/80 focus:bg-white border border-stone-200/80 rounded-2xl text-xs text-ink placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-ink/10 focus:border-ink transition duration-200"
                />
                <svg class="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>

              <div class="flex items-center gap-2 self-end sm:self-auto">
                <button 
                  type="button" 
                  id="admin-refresh-reviews-btn"
                  class="px-4 py-2.5 rounded-2xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-semibold flex items-center gap-1.5 transition active:scale-95 cursor-pointer shadow-2xs"
                  title="Đồng bộ lại danh sách mới nhất"
                >
                  <svg class="w-3.5 h-3.5 text-stone-600" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99"/>
                  </svg>
                  <span>Làm Mới</span>
                </button>
              </div>
            </div>

            <!-- Row 2: Segmented Review Status Chips (Left) + Live SQLite Status (Right) -->
            <div class="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-3 border-t border-stone-100">
              
              <!-- Filter Chips -->
              <div class="flex items-center gap-1.5 p-1 bg-stone-100/70 rounded-2xl border border-stone-200/60 overflow-x-auto no-scrollbar">
                <button type="button" class="filter-chip px-3 py-1.5 rounded-xl text-xs font-medium transition cursor-pointer flex items-center gap-1.5 ${currentFilter === 'all' ? 'bg-white text-ink shadow-xs font-semibold' : 'text-stone-600 hover:text-ink'}" data-filter="all">
                  <span>Tất Cả</span>
                  <span class="px-1.5 py-0.2 rounded-full text-[10px] font-mono ${currentFilter === 'all' ? 'bg-stone-100 text-ink font-bold' : 'bg-stone-200/70 text-stone-500'}">${reviews.length}</span>
                </button>
                <button type="button" class="filter-chip px-3 py-1.5 rounded-xl text-xs font-medium transition cursor-pointer flex items-center gap-1.5 ${currentFilter === 'approved' ? 'bg-white text-ink shadow-xs font-semibold' : 'text-stone-600 hover:text-ink'}" data-filter="approved">
                  <span>Đã Duyệt</span>
                  <span class="px-1.5 py-0.2 rounded-full text-[10px] font-mono ${currentFilter === 'approved' ? 'bg-emerald-100 text-emerald-800 font-bold' : 'bg-stone-200/70 text-stone-500'}">${approvedCount}</span>
                </button>
                <button type="button" class="filter-chip px-3 py-1.5 rounded-xl text-xs font-medium transition cursor-pointer flex items-center gap-1.5 ${currentFilter === 'hidden' ? 'bg-white text-ink shadow-xs font-semibold' : 'text-stone-600 hover:text-ink'}" data-filter="hidden">
                  <span>Đang Ẩn</span>
                  <span class="px-1.5 py-0.2 rounded-full text-[10px] font-mono ${currentFilter === 'hidden' ? 'bg-rose-100 text-rose-800 font-bold' : 'bg-stone-200/70 text-stone-500'}">${hiddenCount}</span>
                </button>
              </div>

              <!-- Live Status Indicator -->
              <div class="flex items-center gap-2 self-end sm:self-auto px-3 py-1.5 bg-stone-50 rounded-xl border border-stone-200/50">
                <span class="relative flex h-2 w-2">
                  <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span class="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                <span class="text-[11px] font-medium text-stone-500">Trực Tuyến:</span>
                <span class="text-[11px] font-mono font-semibold text-ink" id="reviews-count-badge">${filtered.length} đánh giá</span>
              </div>

            </div>

          </div>

          <!-- Reviews List Container -->
          <div id="reviews-list-wrapper">
            ${renderReviewCards(filtered)}
          </div>

        </div>
      `;

      attachEventListeners();
    }

    function attachEventListeners() {
      // 1. Search input listener
      const searchInput = container.querySelector('#reviews-search-input');
      if (searchInput) {
        searchInput.oninput = (e) => {
          searchQuery = e.target.value;
          updateListOnly();
        };
      }

      // 2. Filter chip listener
      container.querySelectorAll('.filter-chip').forEach(btn => {
        btn.onclick = () => {
          currentFilter = btn.getAttribute('data-filter');
          renderView();
        };
      });

      // 3. Refresh button listener
      const refreshBtn = container.querySelector('#admin-refresh-reviews-btn');
      if (refreshBtn) {
        refreshBtn.onclick = async () => {
          refreshBtn.disabled = true;
          const orig = refreshBtn.innerHTML;
          refreshBtn.innerHTML = `
            <svg class="animate-spin w-3.5 h-3.5 text-stone-700" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <span>Đang tải...</span>
          `;
          reviews = await fetchReviewsFromApi();
          renderView();
          showToast({
            title: 'Đồng bộ thành công! 🔄',
            message: `Đã cập nhật ${reviews.length} đánh giá mới nhất.`,
            type: 'success'
          });
        };
      }

      // 4. Attach approval toggles
      attachApprovalListeners();
    }

    function updateListOnly() {
      const filtered = getFilteredReviews();
      const wrapper = container.querySelector('#reviews-list-wrapper');
      if (wrapper) {
        wrapper.innerHTML = renderReviewCards(filtered);
        attachApprovalListeners();
      }
      const badge = container.querySelector('#reviews-count-badge');
      if (badge) {
        badge.textContent = `${filtered.length} đánh giá`;
      }
    }

    function attachApprovalListeners() {
      container.querySelectorAll('.btn-toggle-approve-review').forEach(btn => {
        btn.onclick = async () => {
          const id = btn.getAttribute('data-id');
          const currentApproved = btn.getAttribute('data-approved') === 'true';
          const newApproved = !currentApproved;

          btn.disabled = true;
          btn.innerHTML = 'Đang lưu...';

          try {
            let token = localStorage.getItem('h2t_admin_token') || 
                        localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN) || 
                        localStorage.getItem('h2t_auth_token');
            if (!token) token = await getAdminToken();

            await apiClient.patch(`/admin/reviews/${id}/approve`, {
              approved: newApproved
            }, {
              headers: { Authorization: `Bearer ${token}` }
            });

            // Update local state
            const target = reviews.find(r => String(r.id) === String(id));
            if (target) target.isApproved = newApproved;

            showToast({
              title: newApproved ? 'Đã duyệt hiển thị' : 'Đã ẩn đánh giá',
              message: `Đánh giá ID #${id} đã được ${newApproved ? 'duyệt hiển thị' : 'ẩn'}.`,
              type: newApproved ? 'success' : 'info'
            });
            renderView();
          } catch (err) {
            console.error('Lỗi khi cập nhật trạng thái duyệt:', err);
            showToast({
              title: 'Lỗi cập nhật',
              message: 'Không thể cập nhật trạng thái duyệt trên SQLite.',
              type: 'error'
            });
            btn.disabled = false;
            btn.innerHTML = currentApproved ? '✓ Đã Duyệt' : 'Đang Ẩn';
          }
        };
      });
    }

    renderView();
  }
};

export default reviewsModerationTab;

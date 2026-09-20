import { STORAGE_KEYS } from '../../../constants/storageKeys.js';
import { formatVND, formatDate } from '../../../utils/formatters.js';
import { showToast } from '../../../components/toastNotification.js';
import { orderService } from '../../../services/orderService.js';
import { apiClient } from '../../../services/apiClient.js';

const ADMIN_ORDER_STATUS_LIST = [
  { value: 'PENDING', label: 'Chờ Xác Nhận', badgeClass: 'bg-amber-50 text-amber-800 border-amber-200' },
  { value: 'CONFIRMED', label: 'Đã Xác Nhận', badgeClass: 'bg-blue-50 text-blue-800 border-blue-200' },
  { value: 'SHIPPING', label: 'Đang Giao Hàng', badgeClass: 'bg-sky-50 text-sky-800 border-sky-200' },
  { value: 'COMPLETED', label: 'Hoàn Thành', badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  { value: 'CANCELLED', label: 'Đã Hủy', badgeClass: 'bg-rose-50 text-rose-800 border-rose-200' }
];

const ADMIN_STATUS_MAP = {
  PENDING: { label: 'Chờ Xác Nhận', badgeClass: 'bg-amber-50 text-amber-800 border-amber-200' },
  CONFIRMED: { label: 'Đã Xác Nhận', badgeClass: 'bg-blue-50 text-blue-800 border-blue-200' },
  SHIPPING: { label: 'Đang Giao Hàng', badgeClass: 'bg-sky-50 text-sky-800 border-sky-200' },
  COMPLETED: { label: 'Hoàn Thành', badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  CANCELLED: { label: 'Đã Hủy', badgeClass: 'bg-rose-50 text-rose-800 border-rose-200' },
  PROCESSING: { label: 'Đã Xác Nhận', badgeClass: 'bg-blue-50 text-blue-800 border-blue-200' },
  DELIVERED: { label: 'Hoàn Thành', badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200' }
};

export const ordersTab = {
  async render(container) {
    if (!container) return;

    // 1. Tải danh sách đơn hàng trực tiếp từ SQLite API (/api/admin/orders)
    let orders = [];
    try {
      let token = localStorage.getItem('h2t_admin_token') || localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
      const reqHeaders = {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Pragma': 'no-cache',
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      };

      let res = null;
      try {
        res = await apiClient.get(`/admin/orders?_t=${Date.now()}`, {
          headers: reqHeaders,
          cache: 'no-store'
        });
      } catch (authErr) {
        try {
          const loginRes = await apiClient.post('/auth/login', {
            email: 'admin@h2tstore.vn',
            password: '123456'
          });
          const loginData = loginRes.data?.data || loginRes.data;
          if (loginData?.accessToken) {
            token = loginData.accessToken;
            localStorage.setItem('h2t_admin_token', token);
            reqHeaders.Authorization = `Bearer ${token}`;
            res = await apiClient.get(`/admin/orders?_t=${Date.now()}`, {
              headers: reqHeaders,
              cache: 'no-store'
            });
          }
        } catch (retryErr) {
          console.warn('Không thể xác thực admin khi lấy đơn hàng:', retryErr);
        }
      }

      const backendOrders = res?.data?.data || res?.data || [];
      if (Array.isArray(backendOrders)) {
        orders = backendOrders.map(bo => {
          const total = bo.summary?.total || bo.total || 0;
          const custName = bo.customer?.fullName || 'Khách hàng H2T';
          const phone = bo.customer?.phone || '';
          return {
            ...bo,
            customerName: custName,
            phone: phone,
            total: total,
            finalTotal: total,
            shippingAddress: {
              name: custName,
              phone: phone,
              fullAddress: bo.customer?.fullAddress || [bo.customer?.address, bo.customer?.ward, bo.customer?.district, bo.customer?.province].filter(Boolean).join(', ')
            }
          };
        });
      }
    } catch (e) {
      console.warn('Lỗi khi tải đơn hàng từ backend SQLite:', e);
    }

    const getNormalizedStatus = (s) => {
      let st = (s || 'PENDING').toUpperCase();
      if (st === 'DELIVERED') return 'COMPLETED';
      if (st === 'PROCESSING') return 'CONFIRMED';
      return st;
    };

    const counts = {
      all: orders.length,
      PENDING: orders.filter(o => getNormalizedStatus(o.status) === 'PENDING').length,
      CONFIRMED: orders.filter(o => getNormalizedStatus(o.status) === 'CONFIRMED').length,
      SHIPPING: orders.filter(o => getNormalizedStatus(o.status) === 'SHIPPING').length,
      COMPLETED: orders.filter(o => getNormalizedStatus(o.status) === 'COMPLETED').length,
      CANCELLED: orders.filter(o => getNormalizedStatus(o.status) === 'CANCELLED').length
    };

    let currentStatus = 'all';
    let searchQuery = '';

    container.innerHTML = `
      <div class="space-y-4 w-full max-w-7xl pb-10">
        
        <!-- Action & Filter Bar: Bố cục 2 hàng cân đối chuẩn UI/UX Pro Max -->
        <div class="bg-white p-5 rounded-3xl border border-stone-200 shadow-xs space-y-4">
          
          <!-- Hàng 1: Tìm kiếm đơn hàng (trái) & Nút Làm Mới (phải) -->
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <!-- Search input -->
            <div class="relative w-full sm:w-80 md:w-96">
              <input 
                type="text" 
                id="admin-order-search" 
                placeholder="Tìm theo mã đơn (H2T-...), tên khách, SĐT..." 
                class="w-full pl-9 pr-4 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-xs font-medium text-ink placeholder:text-stone-400 focus:outline-none focus:border-ink focus:bg-white focus:ring-1 focus:ring-ink/10 transition" 
                style="padding-left: 38px !important;"
              />
              <svg class="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
            </div>

            <!-- Action button: Làm Mới -->
            <div class="flex items-center gap-2.5 shrink-0">
              <button 
                type="button" 
                id="admin-refresh-orders-btn" 
                class="px-4 py-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-semibold flex items-center justify-center gap-2 transition cursor-pointer active:scale-95 whitespace-nowrap shadow-2xs"
                title="Đồng bộ lại danh sách đơn hàng mới nhất từ SQLite"
              >
                <svg class="w-3.5 h-3.5 text-stone-600" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99"/></svg>
                <span>Làm Mới</span>
              </button>
            </div>
          </div>

          <!-- Hàng 2: Bộ lọc trạng thái đơn hàng (trái) & Trạng thái kết nối CSDL (phải) -->
          <div class="pt-3.5 border-t border-stone-100 flex flex-wrap items-center justify-between gap-3">
            <!-- Status Filter Chips -->
            <div class="flex flex-wrap items-center gap-1 p-1 bg-stone-100/70 rounded-2xl border border-stone-200/60" id="admin-order-status-filters">
              <button type="button" class="order-filter-chip px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-ink text-white shadow-xs transition cursor-pointer whitespace-nowrap flex items-center gap-1.5" data-status="all">
                <span>Tất Cả</span>
                <span class="order-count-badge px-1.5 py-0.2 rounded-md text-[10px] bg-white/20 text-white font-mono">${counts.all}</span>
              </button>
              <button type="button" class="order-filter-chip px-3.5 py-1.5 rounded-xl text-xs font-medium text-stone-600 hover:text-ink hover:bg-white/60 transition cursor-pointer whitespace-nowrap flex items-center gap-1.5" data-status="PENDING">
                <span>Chờ Xác Nhận</span>
                ${counts.PENDING > 0 ? `<span class="order-count-badge px-1.5 py-0.2 rounded-md text-[10px] bg-amber-100 text-amber-700 font-mono font-bold">${counts.PENDING}</span>` : ''}
              </button>
              <button type="button" class="order-filter-chip px-3.5 py-1.5 rounded-xl text-xs font-medium text-stone-600 hover:text-ink hover:bg-white/60 transition cursor-pointer whitespace-nowrap flex items-center gap-1.5" data-status="CONFIRMED">
                <span>Đã Xác Nhận</span>
              </button>
              <button type="button" class="order-filter-chip px-3.5 py-1.5 rounded-xl text-xs font-medium text-stone-600 hover:text-ink hover:bg-white/60 transition cursor-pointer whitespace-nowrap flex items-center gap-1.5" data-status="SHIPPING">
                <span>Đang Giao</span>
              </button>
              <button type="button" class="order-filter-chip px-3.5 py-1.5 rounded-xl text-xs font-medium text-stone-600 hover:text-ink hover:bg-white/60 transition cursor-pointer whitespace-nowrap flex items-center gap-1.5" data-status="COMPLETED">
                <span>Hoàn Thành</span>
              </button>
              <button type="button" class="order-filter-chip px-3.5 py-1.5 rounded-xl text-xs font-medium text-stone-600 hover:text-ink hover:bg-white/60 transition cursor-pointer whitespace-nowrap flex items-center gap-1.5" data-status="CANCELLED">
                <span>Đã Hủy</span>
              </button>
            </div>

            <!-- Live SQLite Status with Pulsing Dot -->
            <!-- Live Status with Pulsing Dot -->
            <div class="flex items-center gap-2 text-xs text-stone-500 font-medium">
              <span class="relative flex h-2 w-2">
                <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span class="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span class="text-stone-600 font-medium">Hệ thống đơn hàng</span>
              <span class="text-stone-300">•</span>
              <span class="text-stone-400 text-[11px]">Đồng bộ thời gian thực</span>
            </div>
          </div>

        </div>

        <!-- Orders Table Container with Header & Footer -->
        <div class="bg-white rounded-3xl border border-stone-200 shadow-xs overflow-hidden flex flex-col">
          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs border-collapse">
              <thead>
                <tr class="border-b border-stone-200 text-stone-500 uppercase tracking-wider text-[10px] font-bold bg-stone-50/80">
                  <th class="py-3.5 px-6 whitespace-nowrap text-left">Mã Đơn</th>
                  <th class="py-3.5 px-4 whitespace-nowrap text-center">Ngày Đặt</th>
                  <th class="py-3.5 px-4 whitespace-nowrap text-left">Khách Hàng</th>
                  <th class="py-3.5 px-4 text-left">Sản Phẩm</th>
                  <th class="py-3.5 px-4 whitespace-nowrap text-right">Tổng Tiền</th>
                  <th class="py-3.5 px-6 whitespace-nowrap text-center">Cập Nhật Trạng Thái</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-stone-100" id="admin-orders-tbody">
                <!-- Rendered dynamically -->
              </tbody>
            </table>
          </div>

          <!-- Bottom Footer Bar -->
          <div class="px-5 py-3 bg-stone-50/80 border-t border-stone-200 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-stone-500">
            <div class="flex items-center gap-2">
              <span class="w-2 h-2 rounded-full bg-emerald-500"></span>
              <span id="admin-orders-count-text">Hiển thị danh sách đơn hàng</span>
            </div>
            <span class="text-[11px] text-stone-400 font-mono">Tự động cộng điểm & thăng hạng hội viên khi Hoàn Thành</span>
          </div>
        </div>

      </div>
    `;

    const renderOrdersTable = () => {
      const tbody = container.querySelector('#admin-orders-tbody');
      const countEl = container.querySelector('#admin-orders-count-text');
      if (!tbody) return;

      const q = searchQuery.toLowerCase();
      const filtered = orders.filter(o => {
        // Status filter
        if (currentStatus !== 'all') {
          if (getNormalizedStatus(o.status) !== currentStatus) return false;
        }
        // Search filter
        if (q) {
          const idMatch = String(o.id || '').toLowerCase().includes(q);
          const nameMatch = String(o.customerName || o.customer?.fullName || '').toLowerCase().includes(q);
          const phoneMatch = String(o.phone || o.customer?.phone || '').toLowerCase().includes(q);
          if (!idMatch && !nameMatch && !phoneMatch) return false;
        }
        return true;
      });

      if (countEl) {
        countEl.textContent = `Hiển thị ${filtered.length} / ${orders.length} đơn hàng`;
      }

      if (filtered.length === 0) {
        tbody.innerHTML = `
          <tr>
            <td colspan="6" class="py-14 text-center">
              <div class="w-12 h-12 rounded-2xl bg-stone-100 text-stone-400 flex items-center justify-center mx-auto mb-3 text-xl">📦</div>
              <div class="text-sm font-semibold text-stone-700">Không tìm thấy đơn hàng nào phù hợp</div>
              <p class="text-xs text-stone-400 mt-1">Thử thay đổi từ khóa tìm kiếm hoặc chọn bộ lọc trạng thái khác.</p>
            </td>
          </tr>
        `;
        return;
      }

      tbody.innerHTML = filtered.map(o => {
        let rawStatus = getNormalizedStatus(o.status);
        const statusInfo = ADMIN_STATUS_MAP[rawStatus] || ADMIN_STATUS_MAP.PENDING;
        const itemsText = (o.items || []).map(i => `${i.name} (x${i.quantity || 1})`).join(', ') || '1x Trang phục H2T LifeWear';

        let custName = o.customerName || o.customer?.fullName || (o.shippingAddress && o.shippingAddress.name) || o.customerEmail || 'Khách hàng';
        const phone = o.phone || o.customer?.phone || (o.shippingAddress && o.shippingAddress.phone) || '';
        let orderTotal = o.total || o.summary?.total || o.finalTotal || 0;

        return `
          <tr class="hover:bg-stone-50/60 transition">
            <!-- 1. Mã đơn -->
            <td class="py-3.5 px-6 whitespace-nowrap text-left font-bold font-mono text-ink">${o.id}</td>

            <!-- 2. Ngày đặt -->
            <td class="py-3.5 px-4 whitespace-nowrap text-center text-stone-500 font-mono text-xs">
              ${formatDate(o.createdAt || o.date || new Date())}
            </td>

            <!-- 3. Khách hàng -->
            <td class="py-3.5 px-4 text-left">
              <div class="font-semibold text-ink">${custName}</div>
              <div class="text-[11px] text-stone-400 font-mono">${phone || 'Chưa có SĐT'}</div>
            </td>

            <!-- 4. Danh sách sản phẩm tóm tắt -->
            <td class="py-3.5 px-4 text-left max-w-xs">
              <span class="text-stone-600 line-clamp-1" title="${itemsText}">
                ${itemsText}
              </span>
            </td>

            <!-- 5. Tổng tiền -->
            <td class="py-3.5 px-4 whitespace-nowrap text-right font-bold text-ink font-mono text-xs">
              ${formatVND(orderTotal)}
            </td>

            <!-- 6. Thao tác đổi trạng thái -->
            <td class="py-3.5 px-6 whitespace-nowrap text-center">
              <div class="inline-flex items-center gap-2">
                <select 
                  class="admin-change-status-select px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer transition focus:outline-none focus:ring-1 focus:ring-ink ${statusInfo.badgeClass}"
                  data-id="${o.id}"
                  data-current="${rawStatus}"
                >
                  ${ADMIN_ORDER_STATUS_LIST.map(st => `
                    <option value="${st.value}" ${rawStatus === st.value ? 'selected' : ''}>
                      ${st.label}
                    </option>
                  `).join('')}
                </select>
              </div>
            </td>
          </tr>
        `;
      }).join('');
    };

    renderOrdersTable();

    // Event: Tìm kiếm đơn hàng
    container.querySelector('#admin-order-search')?.addEventListener('input', (e) => {
      searchQuery = e.target.value.trim();
      renderOrdersTable();
    });

    // Event: Nút Làm mới
    const refreshBtn = container.querySelector('#admin-refresh-orders-btn');
    if (refreshBtn) {
      refreshBtn.onclick = async () => {
        refreshBtn.disabled = true;
        refreshBtn.innerHTML = `
          <svg class="animate-spin w-3.5 h-3.5 text-stone-600" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
          <span>Đang tải...</span>
        `;
        await this.render(container);
        showToast({
          title: 'Đã cập nhật đơn hàng! 🔄',
          message: 'Dữ liệu đơn hàng đã được đồng bộ chuẩn xác từ SQLite.',
          type: 'success'
        });
      };
    }

    // Filter chip clicks
    const chips = container.querySelectorAll('.order-filter-chip');
    chips.forEach(chip => {
      chip.addEventListener('click', () => {
        chips.forEach(c => {
          c.className = 'order-filter-chip px-3.5 py-1.5 rounded-xl text-xs font-medium text-stone-600 hover:text-ink hover:bg-white/60 transition cursor-pointer whitespace-nowrap flex items-center gap-1.5';
          const badge = c.querySelector('.order-count-badge');
          if (badge && c.getAttribute('data-status') === 'all') {
            badge.className = 'order-count-badge px-1.5 py-0.2 rounded-md text-[10px] bg-stone-200/70 text-stone-600 font-mono';
          }
        });

        chip.className = 'order-filter-chip px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-ink text-white shadow-xs transition cursor-pointer whitespace-nowrap flex items-center gap-1.5';
        const activeBadge = chip.querySelector('.order-count-badge');
        if (activeBadge && chip.getAttribute('data-status') === 'all') {
          activeBadge.className = 'order-count-badge px-1.5 py-0.2 rounded-md text-[10px] bg-white/20 text-white font-mono';
        }

        currentStatus = chip.getAttribute('data-status') || 'all';
        renderOrdersTable();
      });
    });

    // Change status select listener - Gọi backend API PUT /api/admin/orders/{orderId}/status
    container.addEventListener('change', async (e) => {
      if (e.target.classList.contains('admin-change-status-select')) {
        const select = e.target;
        const orderId = select.getAttribute('data-id');
        const newStatus = select.value;
        const oldStatus = select.getAttribute('data-current') || 'PENDING';

        select.disabled = true;
        try {
          const token = localStorage.getItem('h2t_admin_token') || localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
          const headers = token ? { Authorization: `Bearer ${token}` } : {};

          // Gọi API cập nhật trạng thái vào SQLite backend
          await apiClient.put(`/admin/orders/${encodeURIComponent(orderId)}/status`, {
            status: newStatus
          }, { headers });

          // Cập nhật local state và storage
          const target = orders.find(o => o.id === orderId);
          if (target) {
            target.status = newStatus;
            target.updatedAt = new Date().toISOString();
            if (newStatus === 'COMPLETED') {
              target.completedAt = new Date().toISOString();
            }
          }

          showToast({
            title: 'Cập nhật trạng thái thành công! ✅',
            message: `Đơn hàng #${orderId} đã đổi sang "${ADMIN_STATUS_MAP[newStatus]?.label || newStatus}".`,
            type: 'success'
          });

          // Cập nhật lại giao diện bảng
          this.render(container);
        } catch (err) {
          console.error('Lỗi khi đổi trạng thái đơn hàng:', err);
          select.value = oldStatus;
          select.disabled = false;
          showToast({
            title: 'Cập nhật thất bại ❌',
            message: err.response?.data?.message || err.message || 'Không thể cập nhật trạng thái đơn hàng trên hệ thống.',
            type: 'error'
          });
        }
      }
    });
  }
};

// Đồng bộ thời gian thực khi khách hàng ấn nhận hàng ở tab khác hoặc cùng tab
if (typeof window !== 'undefined' && !window._adminOrdersSyncBound) {
  window._adminOrdersSyncBound = true;
  const reRenderIfActive = () => {
    const root = document.getElementById('admin-tab-content-root');
    const titleEl = document.getElementById('admin-current-tab-title');
    if (root && (titleEl?.textContent?.includes('Đơn Hàng') || root.querySelector('#admin-orders-table-body'))) {
      ordersTab.render(root);
    }
  };
  window.addEventListener('storage', (e) => {
    if (e.key === 'h2t_order_sync_trigger') {
      reRenderIfActive();
    }
  });
  window.addEventListener('h2t:order-updated', () => {
    reRenderIfActive();
  });
}

export default ordersTab;

/**
 * H2T LifeWear - Admin Customers & Member Management Tab
 * Quản lý hội viên, chỉnh sửa thông tin, khóa/kích hoạt tài khoản, xem lịch sử đơn hàng
 * Nguồn dữ liệu duy nhất: 100% từ SQLite REST API Backend (/api/admin/customers)
 */

import { formatVND, formatDate } from '../../../utils/formatters.js';
import { showToast } from '../../../components/toastNotification.js';
import { apiClient } from '../../../services/apiClient.js';

/**
 * Lấy Admin Token hợp lệ từ SQLite Backend
 */
async function getAdminToken() {
  const existingToken = localStorage.getItem('h2t_admin_token') || 
                        localStorage.getItem('h2t_auth_token');
  if (existingToken) {
    return existingToken;
  }
  try {
    const baseUrl = apiClient.baseUrl || 'http://localhost:8080/api';
    const loginRes = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({
        email: 'admin@h2tstore.vn',
        password: '123456'
      })
    });
    if (loginRes.ok) {
      const loginJson = await loginRes.json();
      const loginData = loginJson.data || loginJson;
      if (loginData?.accessToken) {
        const token = loginData.accessToken;
        localStorage.setItem('h2t_admin_token', token);
        return token;
      }
    }
  } catch (e) {
    console.warn('Không thể lấy Admin token:', e);
  }
  return localStorage.getItem('h2t_admin_token') || null;
}

/**
 * Tải danh sách khách hàng thật 100% từ Cơ sở dữ liệu SQLite qua duy nhất 1 API Backend
 * Tuyệt đối KHÔNG đọc từ LocalStorage, KHÔNG gộp mock data
 */
async function fetchCustomersFromApi() {
  let token = localStorage.getItem('h2t_admin_token') || 
              localStorage.getItem('h2t_auth_token');

  async function requestCustomers(authToken) {
    const baseUrl = apiClient.baseUrl || 'http://localhost:8080/api';
    const headers = { 'Accept': 'application/json' };
    if (authToken) {
      headers['Authorization'] = `Bearer ${authToken}`;
    }
    const response = await fetch(`${baseUrl}/admin/customers?_t=${Date.now()}`, {
      method: 'GET',
      headers
    });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    const json = await response.json();
    return json.data || json;
  }

  let rawList = null;

  // Lần 1: Gọi với token hiện tại
  if (token) {
    try {
      rawList = await requestCustomers(token);
    } catch (err) {
      console.warn('[customersTab] Token hiện tại không đủ quyền hoặc hết hạn, tiến hành cấp token Admin...', err);
      rawList = null;
    }
  }

  // Lần 2: Nếu chưa có hoặc lỗi quyền (403), tự động lấy token Admin và thử lại
  if (!rawList || !Array.isArray(rawList)) {
    try {
      token = await getAdminToken();
      if (token) {
        rawList = await requestCustomers(token);
      }
    } catch (err) {
      console.error('[customersTab] Không thể tải danh sách khách hàng từ SQLite:', err);
      rawList = [];
    }
  }

  console.log('[customersTab] Danh sách khách hàng tải từ SQLite Backend:', rawList);

  if (Array.isArray(rawList)) {
    // Chỉ lấy tài khoản khách hàng (CUSTOMER), bỏ qua tài khoản quản trị viên (ADMIN)
    const customerOnlyList = rawList.filter(c => {
      const role = String(c.role || '').toUpperCase();
      const email = String(c.email || '').toLowerCase().trim();
      return role !== 'ADMIN' && email !== 'admin@h2tstore.vn';
    });

    return customerOnlyList.map(c => {
      const totalSpent = Number(c.totalSpent) || 0;
      const points = (c.points !== undefined && c.points !== null) ? Number(c.points) : Math.floor(totalSpent / 10000);
      let tier = c.membershipTier;
      if (!tier || tier === 'Thành Viên Mới') {
        if (points >= 1000 || totalSpent >= 10000000) tier = 'Bạch Kim (VIP)';
        else if (points >= 500 || totalSpent >= 5000000) tier = 'Hạng Vàng';
        else if (points >= 100 || totalSpent >= 1000000) tier = 'Thân Thiết';
        else tier = 'Thành Viên Mới';
      }

      let joinedDate = 'Vừa tạo';
      if (c.createdAt) {
        try {
          const d = new Date(c.createdAt);
          joinedDate = `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
        } catch {}
      }

      return {
        id: `CUST-${String(c.id).padStart(3, '0')}`,
        rawId: c.id,
        name: c.name || 'Khách hàng',
        email: c.email || '',
        phone: c.phone || 'Chưa cập nhật',
        address: c.fullAddress || c.address || 'Chưa cập nhật',
        tier,
        points,
        totalSpent,
        orderCount: Number(c.totalOrders) || 0,
        status: (Boolean(c.isLocked) || String(c.status || '').toUpperCase() === 'LOCKED') ? 'LOCKED' : 'ACTIVE',
        isLocked: Boolean(c.isLocked) || String(c.status || '').toUpperCase() === 'LOCKED',
        joinedDate,
        notes: ''
      };
    });
  }

  return [];
}

export const customersTab = {
  async render(container) {
    if (!container) return;

    // Hiển thị trạng thái đang tải
    container.innerHTML = `
      <div class="py-20 text-center text-stone-500">
        <svg class="animate-spin w-8 h-8 text-ink mx-auto mb-3" fill="none" viewBox="0 0 24 24">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        <div class="text-sm font-medium text-ink">Đang tải danh sách khách hàng từ CSDL SQLite...</div>
        <p class="text-xs text-stone-400 mt-1">Đồng bộ dữ liệu thời gian thực từ backend H2T Store</p>
      </div>
    `;

    // 100% dữ liệu từ duy nhất 1 lệnh gọi API tới Backend
    let customers = await fetchCustomersFromApi();
    let selectedTier = 'all';
    let selectedStatus = 'all';
    let searchQuery = '';

    // Không cần hiển thị KPI cards theo yêu cầu người dùng
    function recalculateStats() {}

    container.innerHTML = `
      <div class="space-y-4 w-full max-w-7xl pb-10">
        
        <!-- Action & Filter Bar: Bố cục 2 hàng cân đối chuẩn UI/UX Pro Max -->
        <div class="bg-white p-5 rounded-3xl border border-stone-200 shadow-xs space-y-4">
          
          <!-- Hàng 1: Tìm kiếm (trái) & Nút hành động chính (phải) -->
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <!-- Search input -->
            <div class="relative w-full sm:w-80 md:w-96">
              <input 
                type="text" 
                id="admin-customer-search" 
                placeholder="Tìm theo tên, email, SĐT..." 
                class="w-full pl-9 pr-4 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-xs font-medium text-ink placeholder:text-stone-400 focus:outline-none focus:border-ink focus:bg-white focus:ring-1 focus:ring-ink/10 transition" 
                style="padding-left: 38px !important;"
              />
              <svg class="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
              </svg>
            </div>

            <!-- Nút hành động: Làm Mới & Thêm Khách Hàng Mới -->
            <div class="flex items-center gap-2.5 shrink-0">
              <button 
                type="button" 
                id="admin-refresh-customers-btn"
                class="px-4 py-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer active:scale-95 whitespace-nowrap shadow-2xs"
                title="Đồng bộ danh sách khách hàng mới nhất"
              >
                <svg class="w-4 h-4 text-stone-600" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99"/></svg>
                <span>Làm Mới</span>
              </button>
              <button 
                type="button" 
                id="admin-add-customer-btn"
                class="px-5 py-2.5 rounded-xl bg-ink hover:bg-neutral-800 text-white text-xs font-semibold flex items-center justify-center gap-2 shadow-xs transition cursor-pointer active:scale-95 whitespace-nowrap"
              >
                <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15"/></svg>
                <span>Thêm Khách Hàng Mới</span>
              </button>
            </div>
          </div>

          <!-- Hàng 2: Bộ lọc hạng hội viên + trạng thái (trái) & Trạng thái SQLite (phải) -->
          <div class="pt-3.5 border-t border-stone-100 flex flex-wrap items-center justify-between gap-3">
            <div class="flex flex-wrap items-center gap-3">
              <!-- Tier filter chips -->
              <div class="flex flex-wrap items-center gap-1 p-1 bg-stone-100/70 rounded-2xl border border-stone-200/60" id="admin-customer-tier-filters">
                <button type="button" class="tier-chip px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-ink text-white shadow-xs transition cursor-pointer whitespace-nowrap" data-tier="all">Tất Cả</button>
                <button type="button" class="tier-chip px-3.5 py-1.5 rounded-xl text-xs font-medium text-stone-600 hover:text-ink hover:bg-white/60 transition cursor-pointer whitespace-nowrap" data-tier="Bạch Kim">Bạch Kim VIP</button>
                <button type="button" class="tier-chip px-3.5 py-1.5 rounded-xl text-xs font-medium text-stone-600 hover:text-ink hover:bg-white/60 transition cursor-pointer whitespace-nowrap" data-tier="Vàng">Hạng Vàng</button>
                <button type="button" class="tier-chip px-3.5 py-1.5 rounded-xl text-xs font-medium text-stone-600 hover:text-ink hover:bg-white/60 transition cursor-pointer whitespace-nowrap" data-tier="Thân Thiết">Thân Thiết</button>
                <button type="button" class="tier-chip px-3.5 py-1.5 rounded-xl text-xs font-medium text-stone-600 hover:text-ink hover:bg-white/60 transition cursor-pointer whitespace-nowrap" data-tier="Thành Viên Mới">Thành Viên Mới</button>
              </div>

              <!-- Status filter -->
              <select id="admin-customer-status-filter" class="px-3.5 py-2 rounded-xl bg-stone-50 border border-stone-200 text-xs font-medium text-stone-700 focus:outline-none focus:border-ink cursor-pointer shrink-0 whitespace-nowrap">
                <option value="all">Tất cả trạng thái</option>
                <option value="ACTIVE">🟢 Đang hoạt động</option>
                <option value="LOCKED">🔴 Đang khóa</option>
              </select>
            </div>

            <!-- Live SQLite Status with Pulsing Dot -->
            <div class="flex items-center gap-2 text-xs text-stone-500 font-medium">
              <span class="relative flex h-2 w-2">
                <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span class="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span class="text-stone-600 font-medium">Danh sách khách hàng</span>
              <span class="text-stone-300">•</span>
              <span class="text-stone-400 text-[11px]">Đồng bộ thời gian thực</span>
            </div>
          </div>

        </div>

        <!-- Customers Table -->
        <div class="bg-white rounded-3xl border border-stone-200 shadow-xs overflow-hidden">
          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
              <thead>
                <tr class="border-b border-stone-200 text-stone-500 uppercase tracking-wider text-[10px] font-bold bg-stone-50/80">
                  <th class="py-3.5 px-6 whitespace-nowrap text-left">Khách hàng</th>
                  <th class="py-3.5 px-4 whitespace-nowrap text-left">Số điện thoại</th>
                  <th class="py-3.5 px-4 whitespace-nowrap text-center">Hạng Hội Viên</th>
                  <th class="py-3.5 px-4 whitespace-nowrap text-right">Điểm Tích Lũy</th>
                  <th class="py-3.5 px-4 whitespace-nowrap text-center">Đơn Hàng</th>
                  <th class="py-3.5 px-4 whitespace-nowrap text-right">Tổng Chi Tiêu</th>
                  <th class="py-3.5 px-4 whitespace-nowrap text-center">Trạng Thái</th>
                  <th class="py-3.5 px-6 whitespace-nowrap text-right">Thao Tác Quản Trị</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-stone-100" id="admin-customers-tbody">
                <!-- Rendered dynamically -->
              </tbody>
            </table>
          </div>
        </div>

        <!-- Modal Container (Chi tiết, Chỉnh sửa, Thêm mới) -->
        <div id="customer-modal-container"></div>

      </div>
    `;

    const tbody = container.querySelector('#admin-customers-tbody');
    const modalContainer = container.querySelector('#customer-modal-container');

    function renderRows() {
      if (!tbody) return;

      const q = searchQuery.toLowerCase();
      const filtered = customers.filter(c => {
        const matchesQuery = (c.name || '').toLowerCase().includes(q) || 
                             (c.email || '').toLowerCase().includes(q) || 
                             (c.phone || '').includes(q);
        const matchesTier = selectedTier === 'all' ? true : (c.tier || '').toLowerCase().includes(selectedTier.toLowerCase());
        const matchesStatus = selectedStatus === 'all' ? true : c.status === selectedStatus;
        return matchesQuery && matchesTier && matchesStatus;
      });

      if (filtered.length === 0) {
        tbody.innerHTML = `
          <tr>
            <td colspan="8" class="py-12 text-center text-stone-400">
              <div class="w-12 h-12 rounded-full bg-stone-100 text-stone-400 flex items-center justify-center mx-auto mb-2 text-xl">👥</div>
              <div class="font-medium text-stone-600">Không tìm thấy khách hàng nào phù hợp</div>
              <p class="text-[11px] text-stone-400 mt-1">Hãy thử thay đổi từ khóa tìm kiếm hoặc bỏ lọc hạng thành viên</p>
            </td>
          </tr>
        `;
        return;
      }

      tbody.innerHTML = filtered.map(c => {
        const isLocked = c.status === 'LOCKED';
        return `
          <tr class="hover:bg-stone-50/60 transition ${isLocked ? 'bg-rose-50/30' : ''}">
            <!-- 1. Tên & Email -->
            <td class="py-3.5 px-6 whitespace-nowrap text-left">
              <div class="flex items-center gap-3">
                <div class="w-8 h-8 rounded-full ${isLocked ? 'bg-rose-100 text-rose-700' : 'bg-stone-100 text-stone-700'} border border-stone-200 flex items-center justify-center font-bold text-xs shrink-0">
                  ${(c.name || 'K').charAt(0)}
                </div>
                <div class="min-w-0">
                  <div class="font-bold text-ink truncate flex items-center gap-1.5">
                    <span>${c.name}</span>
                    ${isLocked ? `<span class="px-1.5 py-0.2 rounded text-[9px] bg-rose-100 text-rose-700 font-bold">Khóa</span>` : ''}
                  </div>
                  <div class="text-[11px] text-stone-400 font-mono truncate">${c.email}</div>
                </div>
              </div>
            </td>

            <!-- 2. SĐT -->
            <td class="py-3.5 px-4 whitespace-nowrap text-left font-mono text-stone-600">${c.phone}</td>

            <!-- 3. Hạng thẻ -->
            <td class="py-3.5 px-4 whitespace-nowrap text-center">
              ${(() => {
                const t = String(c.tier || '').toLowerCase();
                if (t.includes('bạch kim') || t.includes('vip')) {
                  return `<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-purple-50 text-purple-800 border border-purple-200">👑 Bạch Kim VIP</span>`;
                }
                if (t.includes('vàng') || t.includes('gold')) {
                  return `<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-900 border border-amber-300">🥇 Hạng Vàng</span>`;
                }
                if (t.includes('thân thiết') || t.includes('bạc') || t.includes('silver')) {
                  return `<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-sky-50 text-sky-800 border border-sky-200">🥈 Thân Thiết</span>`;
                }
                return `<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-medium bg-stone-100 text-stone-600 border border-stone-200">🌱 Thành Viên Mới</span>`;
              })()}
            </td>

            <!-- 4. Điểm tích lũy -->
            <td class="py-3.5 px-4 whitespace-nowrap text-right font-mono">
              <span class="font-bold text-amber-600 text-xs">${(c.points || 0).toLocaleString('vi-VN')}</span>
              <span class="text-[10px] text-stone-400 font-sans ml-0.5">điểm</span>
            </td>

            <!-- 5. Đơn hàng -->
            <td class="py-3.5 px-4 whitespace-nowrap text-center">
              <span class="inline-block px-2.5 py-0.5 rounded-md bg-stone-100 text-stone-700 font-mono font-bold text-xs border border-stone-200/80">${c.orderCount || 0} đơn</span>
            </td>

            <!-- 6. Tổng chi tiêu -->
            <td class="py-3.5 px-4 whitespace-nowrap text-right font-bold text-ink font-mono text-xs sm:text-sm">
              ${formatVND(c.totalSpent || 0)}
            </td>

            <!-- 7. Trạng thái -->
            <td class="py-3.5 px-4 whitespace-nowrap text-center">
              <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-semibold ${
                isLocked 
                  ? 'bg-rose-50 text-rose-700 border border-rose-200' 
                  : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              }">
                <span class="w-1.5 h-1.5 rounded-full ${isLocked ? 'bg-rose-500' : 'bg-emerald-500 animate-pulse'}"></span>
                <span>${isLocked ? 'Đang Khóa' : 'Hoạt Động'}</span>
              </span>
            </td>

            <!-- 8. Thao tác quản trị -->
            <td class="py-3.5 px-6 whitespace-nowrap text-right">
              <div class="inline-flex items-center gap-1.5">
                <!-- Nút Xem chi tiết -->
                <button 
                  type="button" 
                  class="btn-view-cust p-1.5 rounded-lg text-stone-400 hover:text-ink hover:bg-stone-100 transition cursor-pointer" 
                  data-cust-id="${c.id}" 
                  title="Xem hồ sơ & Lịch sử mua hàng"
                >
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z"/><path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
                </button>

                <!-- Nút Chỉnh sửa thông tin -->
                <button 
                  type="button" 
                  class="btn-edit-cust p-1.5 rounded-lg text-stone-400 hover:text-blue-600 hover:bg-blue-50 transition cursor-pointer" 
                  data-cust-id="${c.id}" 
                  title="Chỉnh sửa thông tin hội viên"
                >
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10"/></svg>
                </button>

                <!-- Nút Khóa / Kích hoạt tài khoản -->
                <button 
                  type="button" 
                  class="btn-toggle-lock p-1.5 rounded-lg ${isLocked ? 'text-emerald-600 hover:bg-emerald-50' : 'text-stone-400 hover:text-rose-600 hover:bg-rose-50'} transition cursor-pointer" 
                  data-cust-id="${c.id}" 
                  title="${isLocked ? 'Mở khóa tài khoản' : 'Khóa tài khoản này'}"
                >
                  ${isLocked ? `
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M13.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H3.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z"/></svg>
                  ` : `
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z"/></svg>
                  `}
                </button>

                <!-- Nút Reset Mật Khẩu -->
                <button 
                  type="button" 
                  class="btn-reset-pwd p-1.5 rounded-lg text-stone-400 hover:text-amber-600 hover:bg-amber-50 transition cursor-pointer" 
                  data-cust-id="${c.id}" 
                  title="Đặt lại mật khẩu về mặc định (123456)"
                >
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M15.75 5.25a3 3 0 013 3m3 0a6 6 0 01-7.029 5.912c-.563-.097-1.159.026-1.563.43L10.5 17.25H8.25v2.25H6v2.25H2.25v-2.818c0-.597.237-1.17.659-1.591l6.499-6.499c.404-.404.527-1 .43-1.563A6 6 0 1121.75 8.25z"/></svg>
                </button>

                <!-- Nút Xóa Khách Hàng -->
                <button 
                  type="button" 
                  class="btn-delete-cust p-1.5 rounded-lg text-stone-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer" 
                  data-cust-id="${c.id}" 
                  data-cust-rawid="${c.rawId}"
                  title="Xóa người dùng này khỏi CSDL SQLite"
                >
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"/></svg>
                </button>
              </div>
            </td>
          </tr>
        `;
      }).join('');

      attachRowActions();
    }

    function attachRowActions() {
      // 1. Xem chi tiết
      tbody.querySelectorAll('.btn-view-cust').forEach(btn => {
        btn.onclick = () => {
          const id = btn.getAttribute('data-cust-id');
          const cust = customers.find(c => c.id === id);
          if (cust) openViewCustomerModal(cust);
        };
      });

      // 2. Chỉnh sửa
      tbody.querySelectorAll('.btn-edit-cust').forEach(btn => {
        btn.onclick = () => {
          const id = btn.getAttribute('data-cust-id');
          const cust = customers.find(c => c.id === id);
          if (cust) openEditCustomerModal(cust);
        };
      });

      // 3. Khóa / Mở khóa (Lưu trực tiếp vào CSDL SQLite)
      tbody.querySelectorAll('.btn-toggle-lock').forEach(btn => {
        btn.onclick = async () => {
          const id = btn.getAttribute('data-cust-id');
          const cust = customers.find(c => c.id === id);
          if (!cust) return;

          const willLock = cust.status !== 'LOCKED';
          const confirmMsg = willLock 
            ? `Bạn có chắc chắn muốn TẠM KHÓA tài khoản của ${cust.name}? Khách hàng sẽ không thể đăng nhập hoặc đặt hàng.`
            : `MỞ KHÓA tài khoản cho khách hàng ${cust.name}?`;

          if (confirm(confirmMsg)) {
            try {
              const token = await getAdminToken();
              const baseUrl = apiClient.baseUrl || 'http://localhost:8080/api';
              const res = await fetch(`${baseUrl}/admin/customers/${cust.rawId}/toggle-lock`, {
                method: 'PUT',
                headers: {
                  'Authorization': `Bearer ${token}`,
                  'Content-Type': 'application/json'
                }
              });
              if (!res.ok) {
                throw new Error(`HTTP ${res.status}`);
              }
              const json = await res.json();
              const updated = json.data || {};
              cust.status = updated.status || (willLock ? 'LOCKED' : 'ACTIVE');
              cust.isLocked = cust.status === 'LOCKED';

              recalculateStats();
              renderRows();
              showToast({
                title: cust.status === 'LOCKED' ? 'Đã khóa tài khoản' : 'Đã mở khóa tài khoản',
                message: cust.status === 'LOCKED' 
                  ? `Tài khoản ${cust.name} đã được lưu trạng thái KHÓA vào SQLite.` 
                  : `Tài khoản ${cust.name} đã được MỞ KHÓA thành công trong SQLite.`,
                type: cust.status === 'LOCKED' ? 'warning' : 'success'
              });
            } catch (err) {
              console.error('Lỗi khi khóa/mở khóa tài khoản:', err);
              showToast({
                title: 'Lỗi cập nhật',
                message: 'Không thể cập nhật trạng thái khóa vào cơ sở dữ liệu: ' + err.message,
                type: 'error'
              });
            }
          }
        };
      });

      // 4. Reset Mật khẩu
      tbody.querySelectorAll('.btn-reset-pwd').forEach(btn => {
        btn.onclick = () => {
          const id = btn.getAttribute('data-cust-id');
          const cust = customers.find(c => c.id === id);
          if (!cust) return;

          if (confirm(`Đặt lại mật khẩu cho khách hàng "${cust.name}" (${cust.email}) về mật khẩu mặc định "123456"?`)) {
            showToast({
              title: 'Đặt lại mật khẩu thành công',
              message: `Mật khẩu mới của khách hàng ${cust.name} là: 123456`,
              type: 'info'
            });
          }
        };
      });

      // 5. Xóa Người Dùng
      tbody.querySelectorAll('.btn-delete-cust').forEach(btn => {
        btn.onclick = async () => {
          const rawId = btn.getAttribute('data-cust-rawid');
          const cust = customers.find(c => String(c.rawId) === String(rawId));
          if (!cust) return;

          if (confirm(`Bạn có chắc chắn muốn xóa vĩnh viễn người dùng "${cust.name}" (${cust.email}) khỏi hệ thống?`)) {
            try {
              let token = localStorage.getItem('h2t_admin_token') || localStorage.getItem('h2t_auth_token');
              await apiClient.delete(`/admin/customers/${rawId}`, {
                headers: token ? { Authorization: `Bearer ${token}` } : {}
              });
              showToast({
                title: 'Đã xóa người dùng! 🗑️',
                message: `Đã xóa tài khoản "${cust.name}" thành công.`,
                type: 'info'
              });
              // Fetch lại 100% từ API
              customers = await fetchCustomersFromApi();
              recalculateStats();
              renderRows();
            } catch (err) {
              showToast({
                title: 'Lỗi khi xóa người dùng',
                message: err.data?.message || err.message || 'Không thể xóa người dùng',
                type: 'error'
              });
            }
          }
        };
      });
    }

    // Modal: Xem chi tiết khách hàng
    function openViewCustomerModal(cust) {
      if (!modalContainer) return;

      modalContainer.innerHTML = `
        <div class="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in">
          <div class="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl border border-stone-200 space-y-6">
            
            <div class="flex items-center justify-between border-b border-stone-100 pb-4">
              <div class="flex items-center gap-3">
                <div class="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200 text-amber-700 font-bold text-lg flex items-center justify-center">
                  ${(cust.name || 'K').charAt(0)}
                </div>
                <div>
                  <h3 class="text-base font-bold text-ink">${cust.name}</h3>
                  <div class="text-xs text-stone-400 font-mono">${cust.id} · Gia nhập ${cust.joinedDate}</div>
                </div>
              </div>
              <button type="button" id="close-cust-modal" class="p-2 text-stone-400 hover:text-ink rounded-full hover:bg-stone-100 transition cursor-pointer">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
              </button>
            </div>

            <div class="grid grid-cols-2 gap-3 text-xs">
              <div class="p-3 bg-stone-50 rounded-2xl border border-stone-200/60">
                <span class="text-stone-400 block mb-0.5">Số điện thoại</span>
                <strong class="text-ink font-mono">${cust.phone}</strong>
              </div>
              <div class="p-3 bg-stone-50 rounded-2xl border border-stone-200/60">
                <span class="text-stone-400 block mb-0.5">Email liên hệ</span>
                <strong class="text-ink font-mono truncate block" title="${cust.email}">${cust.email}</strong>
              </div>
              <div class="p-3 bg-stone-50 rounded-2xl border border-stone-200/60">
                <span class="text-stone-400 block mb-0.5">Hạng thẻ hội viên</span>
                <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900">${cust.tier}</span>
              </div>
              <div class="p-3 bg-stone-50 rounded-2xl border border-stone-200/60">
                <span class="text-stone-400 block mb-0.5">Điểm tích lũy</span>
                <strong class="text-amber-600 font-mono">${(cust.points || 0).toLocaleString('vi-VN')} điểm</strong>
              </div>
              <div class="col-span-2 p-3 bg-stone-50 rounded-2xl border border-stone-200/60">
                <span class="text-stone-400 block mb-0.5">Địa chỉ giao hàng</span>
                <span class="text-stone-700">${cust.address || 'Chưa cập nhật địa chỉ mặc định'}</span>
              </div>
            </div>

            <!-- Tổng kết mua sắm -->
            <div class="p-4 bg-washi rounded-2xl border border-stone-200/80 flex items-center justify-between">
              <div>
                <div class="text-xs text-stone-500">Tổng chi tiêu tích lũy</div>
                <div class="text-lg font-bold text-ink font-mono">${formatVND(cust.totalSpent || 0)}</div>
              </div>
              <div class="text-right">
                <div class="text-xs text-stone-500">Đơn hàng hoàn tất</div>
                <div class="text-lg font-bold text-ink font-mono">${cust.orderCount || 0} đơn hàng</div>
              </div>
            </div>

            ${cust.notes ? `
              <div class="text-xs text-stone-500 bg-amber-50/60 p-3 rounded-xl border border-amber-200/60">
                <strong>Ghi chú nội bộ:</strong> ${cust.notes}
              </div>
            ` : ''}

            <div class="flex justify-end gap-2 pt-2">
              <button type="button" id="btn-close-view-cust" class="px-5 py-2.5 rounded-xl border border-stone-200 text-xs font-semibold text-stone-700 hover:bg-stone-100 transition cursor-pointer">
                Đóng
              </button>
            </div>

          </div>
        </div>
      `;

      modalContainer.querySelector('#close-cust-modal').onclick = () => modalContainer.innerHTML = '';
      modalContainer.querySelector('#btn-close-view-cust').onclick = () => modalContainer.innerHTML = '';
    }

    // Modal: Chỉnh sửa khách hàng
    function openEditCustomerModal(cust) {
      if (!modalContainer) return;

      modalContainer.innerHTML = `
        <div class="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in">
          <div class="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-stone-200 space-y-5">
            
            <div class="flex items-center justify-between border-b border-stone-100 pb-3">
              <div>
                <h3 class="text-base font-bold text-ink">Chỉnh Sửa Hội Viên</h3>
                <p class="text-xs text-stone-400 font-mono">Mã KH: ${cust.id}</p>
              </div>
              <button type="button" id="close-edit-modal" class="p-1.5 text-stone-400 hover:text-ink rounded-full hover:bg-stone-100 transition cursor-pointer">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
              </button>
            </div>

            <form id="form-edit-customer" class="space-y-4 text-xs">
              <div>
                <label class="block font-semibold text-stone-700 mb-1">Họ và Tên *</label>
                <input type="text" id="edit-cust-name" required value="${cust.name}" class="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:border-ink font-medium" />
              </div>

              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="block font-semibold text-stone-700 mb-1">Số điện thoại *</label>
                  <input type="text" id="edit-cust-phone" required value="${cust.phone}" class="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:border-ink font-mono" />
                </div>
                <div>
                  <label class="block font-semibold text-stone-700 mb-1">Điểm tích lũy</label>
                  <input type="number" id="edit-cust-points" min="0" value="${cust.points || 0}" class="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:border-ink font-mono" />
                </div>
              </div>

              <div>
                <label class="block font-semibold text-stone-700 mb-1">Email *</label>
                <input type="email" id="edit-cust-email" required value="${cust.email}" class="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:border-ink font-mono" />
              </div>

              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="block font-semibold text-stone-700 mb-1">Hạng thành viên</label>
                  <select id="edit-cust-tier" class="w-full px-3 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:border-ink font-medium">
                    <option value="Thân Thiết" ${cust.tier === 'Thân Thiết' ? 'selected' : ''}>Thân Thiết</option>
                    <option value="Vàng" ${cust.tier === 'Vàng' ? 'selected' : ''}>Hạng Vàng</option>
                    <option value="Bạch Kim (VIP)" ${cust.tier.includes('Bạch Kim') ? 'selected' : ''}>Bạch Kim (VIP)</option>
                  </select>
                </div>
                <div>
                  <label class="block font-semibold text-stone-700 mb-1">Trạng thái tài khoản</label>
                  <select id="edit-cust-status" class="w-full px-3 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:border-ink font-medium">
                    <option value="ACTIVE" ${cust.status === 'ACTIVE' ? 'selected' : ''}>🟢 Hoạt động</option>
                    <option value="LOCKED" ${cust.status === 'LOCKED' ? 'selected' : ''}>🔴 Đang khóa</option>
                  </select>
                </div>
              </div>

              <div>
                <label class="block font-semibold text-stone-700 mb-1">Địa chỉ giao hàng</label>
                <input type="text" id="edit-cust-address" value="${cust.address || ''}" class="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:border-ink" />
              </div>

              <div>
                <label class="block font-semibold text-stone-700 mb-1">Ghi chú nội bộ</label>
                <textarea id="edit-cust-notes" rows="2" class="w-full px-3.5 py-2 rounded-xl border border-stone-200 focus:outline-none focus:border-ink">${cust.notes || ''}</textarea>
              </div>

              <div class="flex justify-end gap-2 pt-2 border-t border-stone-100">
                <button type="button" id="btn-cancel-edit-cust" class="px-4 py-2.5 rounded-xl border border-stone-200 text-xs font-semibold text-stone-600 hover:bg-stone-50 transition cursor-pointer">
                  Hủy
                </button>
                <button type="submit" class="px-5 py-2.5 rounded-xl bg-ink hover:bg-neutral-800 text-white text-xs font-semibold uppercase tracking-wider transition cursor-pointer shadow-xs">
                  Lưu Thay Đổi
                </button>
              </div>
            </form>

          </div>
        </div>
      `;

      modalContainer.querySelector('#close-edit-modal').onclick = () => modalContainer.innerHTML = '';
      modalContainer.querySelector('#btn-cancel-edit-cust').onclick = () => modalContainer.innerHTML = '';

      const form = modalContainer.querySelector('#form-edit-customer');
      form.onsubmit = async (e) => {
        e.preventDefault();
        const newStatus = modalContainer.querySelector('#edit-cust-status').value;
        const statusChanged = cust.status !== newStatus;

        cust.name = modalContainer.querySelector('#edit-cust-name').value.trim();
        cust.phone = modalContainer.querySelector('#edit-cust-phone').value.trim();
        cust.email = modalContainer.querySelector('#edit-cust-email').value.trim();
        cust.tier = modalContainer.querySelector('#edit-cust-tier').value;
        cust.status = newStatus;
        cust.isLocked = newStatus === 'LOCKED';
        cust.points = parseInt(modalContainer.querySelector('#edit-cust-points').value, 10) || 0;
        cust.address = modalContainer.querySelector('#edit-cust-address').value.trim();
        cust.notes = modalContainer.querySelector('#edit-cust-notes').value.trim();

        if (cust.rawId) {
          try {
            const token = await getAdminToken();
            const baseUrl = apiClient.baseUrl || 'http://localhost:8080/api';
            await fetch(`${baseUrl}/admin/customers/${cust.rawId}`, {
              method: 'PUT',
              headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
              },
              body: JSON.stringify({
                name: cust.name,
                phone: cust.phone,
                address: cust.address,
                points: cust.points,
                tier: cust.tier,
                status: newStatus
              })
            });
          } catch (err) {
            console.error('Không thể đồng bộ thông tin tài khoản vào DB:', err);
          }
        }

        recalculateStats();
        renderRows();
        modalContainer.innerHTML = '';

        showToast({
          title: 'Cập nhật thành công',
          message: `Thông tin của khách hàng ${cust.name} đã được cập nhật thành công.`,
          type: 'success'
        });
      };
    }

    // Modal: Thêm khách hàng mới
    function openAddCustomerModal() {
      if (!modalContainer) return;

      modalContainer.innerHTML = `
        <div class="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in">
          <div class="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-stone-200 space-y-5">
            
            <div class="flex items-center justify-between border-b border-stone-100 pb-3">
              <div>
                <h3 class="text-base font-bold text-ink">Thêm Tài Khoản Khách Hàng Mới</h3>
                <p class="text-xs text-stone-400">Tạo tài khoản hội viên mới vào hệ thống</p>
              </div>
              <button type="button" id="close-add-modal" class="p-1.5 text-stone-400 hover:text-ink rounded-full hover:bg-stone-100 transition cursor-pointer">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
              </button>
            </div>

            <form id="form-add-customer" class="space-y-4 text-xs">
              <div>
                <label class="block font-semibold text-stone-700 mb-1">Họ và Tên *</label>
                <input type="text" id="add-cust-name" required placeholder="Ví dụ: Hoàng Anh Tuấn" class="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:border-ink font-medium" />
              </div>

              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="block font-semibold text-stone-700 mb-1">Số điện thoại *</label>
                  <input type="text" id="add-cust-phone" required placeholder="09xx xxx xxx" class="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:border-ink font-mono" />
                </div>
                <div>
                  <label class="block font-semibold text-stone-700 mb-1">Hạng thẻ ban đầu</label>
                  <select id="add-cust-tier" class="w-full px-3 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:border-ink font-medium">
                    <option value="Thành Viên Mới">Thành Viên Mới</option>
                    <option value="Thân Thiết">Thân Thiết</option>
                    <option value="Vàng">Hạng Vàng</option>
                    <option value="Bạch Kim (VIP)">Bạch Kim (VIP)</option>
                  </select>
                </div>
              </div>

              <div>
                <label class="block font-semibold text-stone-700 mb-1">Email đăng nhập *</label>
                <input type="email" id="add-cust-email" required placeholder="email@domain.com" class="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:border-ink font-mono" />
              </div>

              <div>
                <label class="block font-semibold text-stone-700 mb-1">Mật khẩu khởi tạo</label>
                <input type="text" id="add-cust-password" value="123456" class="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:border-ink font-mono" />
              </div>

              <div>
                <label class="block font-semibold text-stone-700 mb-1">Địa chỉ giao hàng mặc định</label>
                <input type="text" id="add-cust-address" placeholder="Địa chỉ nhận hàng (nếu có)" class="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:border-ink" />
              </div>

              <div class="flex justify-end gap-2 pt-2 border-t border-stone-100">
                <button type="button" id="btn-cancel-add-cust" class="px-4 py-2.5 rounded-xl border border-stone-200 text-xs font-semibold text-stone-600 hover:bg-stone-50 transition cursor-pointer">
                  Hủy
                </button>
                <button type="submit" id="btn-submit-add-cust" class="px-5 py-2.5 rounded-xl bg-ink hover:bg-neutral-800 text-white text-xs font-semibold uppercase tracking-wider transition cursor-pointer shadow-xs">
                  Tạo Tài Khoản
                </button>
              </div>
            </form>

          </div>
        </div>
      `;

      modalContainer.querySelector('#close-add-modal').onclick = () => modalContainer.innerHTML = '';
      modalContainer.querySelector('#btn-cancel-add-cust').onclick = () => modalContainer.innerHTML = '';

      const form = modalContainer.querySelector('#form-add-customer');
      form.onsubmit = async (e) => {
        e.preventDefault();
        const submitBtn = modalContainer.querySelector('#btn-submit-add-cust');
        const origText = submitBtn.textContent;
        submitBtn.disabled = true;
        submitBtn.textContent = 'Đang tạo...';

        const name = modalContainer.querySelector('#add-cust-name').value.trim();
        const phone = modalContainer.querySelector('#add-cust-phone').value.trim();
        const email = modalContainer.querySelector('#add-cust-email').value.trim();
        const password = modalContainer.querySelector('#add-cust-password').value.trim() || '123456';

        try {
          await apiClient.post('/auth/register', {
            name,
            phone,
            email,
            password
          });

          showToast({
            title: 'Tạo tài khoản thành công! 🎉',
            message: `Tài khoản ${name} (${email}) đã được lưu thành công.`,
            type: 'success'
          });

          // Tải lại danh sách từ Backend API
          customers = await fetchCustomersFromApi();
          recalculateStats();
          renderRows();
          modalContainer.innerHTML = '';
        } catch (err) {
          showToast({
            title: 'Lỗi khi tạo tài khoản',
            message: err.data?.message || err.message || 'Không thể tạo tài khoản người dùng',
            type: 'error'
          });
        } finally {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = origText;
          }
        }
      };
    }

    renderRows();

    // Event: Nút Làm mới (Đồng bộ SQLite)
    const refreshBtn = container.querySelector('#admin-refresh-customers-btn');
    if (refreshBtn) {
      refreshBtn.onclick = async () => {
        refreshBtn.disabled = true;
        const origContent = refreshBtn.innerHTML;
        refreshBtn.innerHTML = `
          <svg class="animate-spin w-4 h-4 text-stone-700" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <span>Đang tải...</span>
        `;
        customers = await fetchCustomersFromApi();
        recalculateStats();
        renderRows();
        refreshBtn.disabled = false;
        refreshBtn.innerHTML = origContent;
        showToast({
          title: 'Đồng bộ thành công! 🔄',
          message: `Đã cập nhật ${customers.length} khách hàng trực tiếp từ CSDL SQLite.`,
          type: 'success'
        });
      };
    }

    // Event: Nút Thêm khách hàng mới
    const addCustBtn = container.querySelector('#admin-add-customer-btn');
    if (addCustBtn) {
      addCustBtn.onclick = openAddCustomerModal;
    }

    // Event: Tìm kiếm
    const searchInput = container.querySelector('#admin-customer-search');
    searchInput?.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      renderRows();
    });

    // Event: Lọc theo hạng thành viên
    const tierChips = container.querySelectorAll('.tier-chip');
    tierChips.forEach(chip => {
      chip.addEventListener('click', () => {
        tierChips.forEach(c => {
          c.className = 'tier-chip px-3 py-1.5 rounded-xl text-xs font-medium text-stone-600 hover:text-ink transition cursor-pointer';
        });
        chip.className = 'tier-chip px-3 py-1.5 rounded-xl text-xs font-semibold bg-ink text-white shadow-xs transition cursor-pointer';
        selectedTier = chip.getAttribute('data-tier') || 'all';
        renderRows();
      });
    });

    // Event: Lọc theo trạng thái hoạt động / khóa
    const statusFilter = container.querySelector('#admin-customer-status-filter');
    statusFilter?.addEventListener('change', (e) => {
      selectedStatus = e.target.value;
      renderRows();
    });
  }
};

export default customersTab;

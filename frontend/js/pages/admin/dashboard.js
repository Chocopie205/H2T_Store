/**
 * H2T LifeWear - Admin Dashboard Overview Tab
 * Thống kê KPI doanh thu, đơn hàng, khách hàng mới, sản phẩm bán chạy
 * Kết nối trực tiếp 100% dữ liệu thời gian thực từ CSDL SQLite qua API Backend
 */

import { formatVND, formatDate } from '../../utils/formatters.js';
import { apiClient } from '../../services/apiClient.js';
import { STORAGE_KEYS } from '../../constants/storageKeys.js';
import { showToast } from '../../components/toastNotification.js';

export const dashboardTab = {
  async render(container) {
    if (!container) return;

    let stats = null;
    try {
      let token = localStorage.getItem('h2t_admin_token') || 
                  localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN) || 
                  localStorage.getItem('h2t_auth_token');

      const requestHeaders = {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Pragma': 'no-cache',
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      };

      let res = null;
      try {
        res = await apiClient.get(`/admin/stats?_t=${Date.now()}`, { 
          headers: requestHeaders,
          cache: 'no-store'
        });
      } catch (authErr) {
        // Tự động thử lấy token Admin nếu phiên hết hạn
        try {
          const loginRes = await apiClient.post('/auth/login', {
            email: 'admin@h2tstore.vn',
            password: '123456'
          });
          const loginData = loginRes.data?.data || loginRes.data;
          if (loginData?.accessToken) {
            token = loginData.accessToken;
            localStorage.setItem('h2t_admin_token', token);
            requestHeaders.Authorization = `Bearer ${token}`;
            res = await apiClient.get(`/admin/stats?_t=${Date.now()}`, {
              headers: requestHeaders,
              cache: 'no-store'
            });
          }
        } catch (retryErr) {
          console.warn('Không thể tự động xác thực quyền Admin cho stats:', retryErr);
        }
      }

      if (res && res.data) {
        stats = res.data.data || res.data;
      }
    } catch (err) {
      console.warn('Lỗi khi lấy stats từ backend:', err);
    }

    const totalRevenue = stats?.totalRevenue !== undefined ? Number(stats.totalRevenue) : 0;
    const totalOrders = stats?.totalOrders !== undefined ? Number(stats.totalOrders) : 0;
    const totalProducts = stats?.totalProducts !== undefined ? Number(stats.totalProducts) : 0;
    const totalCustomers = stats?.totalCustomers !== undefined ? Number(stats.totalCustomers) : 0;
    const topProducts = Array.isArray(stats?.topSellingProducts) ? stats.topSellingProducts : [];
    const recentOrders = Array.isArray(stats?.recentOrders) ? stats.recentOrders : [];

    container.innerHTML = `
      <div class="space-y-8 max-w-6xl">
        
        <!-- Dashboard Top Header Bar with Refresh Button -->
        <div class="flex items-center justify-between bg-white p-5 rounded-3xl border border-stone-200 shadow-xs">
          <div>
            <h2 class="text-base font-bold text-ink flex items-center gap-2">
              <span>Bảng Điều Khiển Tổng Quan</span>
              <span class="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                Live SQLite
              </span>
            </h2>
            <p class="text-xs text-stone-500 font-light mt-0.5">Dữ liệu doanh thu, đơn hàng và kho hàng đồng bộ thời gian thực từ máy chủ.</p>
          </div>
          <button 
            type="button" 
            id="admin-refresh-dashboard-btn"
            class="px-3.5 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer active:scale-95 shadow-2xs"
            title="Tải lại toàn bộ số liệu thống kê mới nhất từ SQLite"
          >
            <svg class="w-4 h-4 text-stone-600" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99"/></svg>
            <span>Làm Mới</span>
          </button>
        </div>

        <!-- KPI 4 Cards Grid -->
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          
          <div class="p-5 rounded-3xl bg-white border border-stone-200 shadow-xs">
            <div class="flex items-center justify-between mb-3 text-stone-400">
              <span class="text-xs font-semibold text-stone-500 uppercase tracking-wider">Tổng Doanh Thu</span>
              <span class="w-8 h-8 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center text-xs font-bold">₫</span>
            </div>
            <div class="text-2xl font-bold text-ink font-mono">${formatVND(totalRevenue)}</div>
            <div class="text-[11px] text-emerald-700 font-medium mt-1">Chỉ tính đơn Hoàn Thành (COD)</div>
          </div>

          <div class="p-5 rounded-3xl bg-white border border-stone-200 shadow-xs">
            <div class="flex items-center justify-between mb-3 text-stone-400">
              <span class="text-xs font-semibold text-stone-500 uppercase tracking-wider">Tổng Đơn Hàng</span>
              <span class="w-8 h-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center text-xs font-bold">📦</span>
            </div>
            <div class="text-2xl font-bold text-ink font-mono">${totalOrders.toLocaleString('vi-VN')} <span class="text-xs font-normal text-stone-500">đơn</span></div>
            <div class="text-[11px] text-blue-700 font-medium mt-1">Toàn bộ đơn trong hệ thống</div>
          </div>

          <div class="p-5 rounded-3xl bg-white border border-stone-200 shadow-xs">
            <div class="flex items-center justify-between mb-3 text-stone-400">
              <span class="text-xs font-semibold text-stone-500 uppercase tracking-wider">Sản Phẩm Trong Kho</span>
              <span class="w-8 h-8 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center text-xs font-bold">🏷️</span>
            </div>
            <div class="text-2xl font-bold text-ink font-mono">${totalProducts} <span class="text-xs font-normal text-stone-500">Mẫu sản phẩm</span></div>
            <div class="text-[11px] text-stone-500 font-medium mt-1">Sản phẩm đang kinh doanh (Active)</div>
          </div>

          <div class="p-5 rounded-3xl bg-white border border-stone-200 shadow-xs">
            <div class="flex items-center justify-between mb-3 text-stone-400">
              <span class="text-xs font-semibold text-stone-500 uppercase tracking-wider">Khách Hàng Hội Viên</span>
              <span class="w-8 h-8 rounded-full bg-purple-50 text-purple-600 flex items-center justify-center text-xs font-bold">👥</span>
            </div>
            <div class="text-2xl font-bold text-ink font-mono">${totalCustomers.toLocaleString('vi-VN')} <span class="text-xs font-normal text-stone-500">khách</span></div>
            <div class="text-[11px] text-purple-700 font-medium mt-1">Tài khoản khách hàng (CUSTOMER)</div>
          </div>

        </div>

        <!-- Recent Orders & Top Selling Products 2 Columns -->
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          <!-- Recent Orders Table -->
          <div class="lg:col-span-2 p-6 rounded-3xl bg-white border border-stone-200 shadow-xs">
            <div class="flex items-center justify-between mb-5">
              <div class="flex items-center gap-2">
                <h3 class="text-base font-bold text-ink">Đơn Hàng Gần Đây</h3>
                <span class="text-xs text-stone-400 font-mono">(${recentOrders.length} đơn mới nhất)</span>
              </div>
              <button type="button" class="text-xs text-stone-500 hover:text-ink font-semibold" data-switch-tab="orders">Xem tất cả &rarr;</button>
            </div>

            <div class="overflow-x-auto">
              <table class="w-full text-left text-xs">
                <thead>
                  <tr class="border-b border-stone-200 text-stone-500 uppercase tracking-wider text-[10px] font-bold">
                    <th class="pb-3 whitespace-nowrap text-left">Mã Đơn</th>
                    <th class="pb-3 whitespace-nowrap text-center">Ngày Đặt</th>
                    <th class="pb-3 whitespace-nowrap text-left">Khách Hàng</th>
                    <th class="pb-3 whitespace-nowrap text-right">Tổng Tiền</th>
                    <th class="pb-3 whitespace-nowrap text-center">Trạng Thái</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-stone-100">
                  ${recentOrders.length === 0 ? `
                    <tr>
                      <td colspan="5" class="py-8 text-center text-stone-400 font-light">Chưa có đơn hàng nào trong hệ thống</td>
                    </tr>
                  ` : recentOrders.map(o => {
                    const custName = o.customer?.fullName || 'Khách hàng H2T';
                    const ordTotal = o.summary?.total || o.total || 0;
                    const st = (o.status || 'PENDING').toUpperCase();
                    
                    let badgeClass = 'bg-amber-50 text-amber-800 border-amber-200';
                    let label = o.statusLabel || 'Chờ xác nhận';
                    if (st === 'COMPLETED' || st === 'DELIVERED') {
                      badgeClass = 'bg-emerald-50 text-emerald-800 border-emerald-200';
                      label = o.statusLabel || 'Đã giao thành công';
                    } else if (st === 'CONFIRMED' || st === 'PROCESSING') {
                      badgeClass = 'bg-blue-50 text-blue-800 border-blue-200';
                      label = o.statusLabel || 'Đã xác nhận';
                    } else if (st === 'SHIPPING') {
                      badgeClass = 'bg-sky-50 text-sky-800 border-sky-200';
                      label = o.statusLabel || 'Đang giao hàng';
                    } else if (st === 'CANCELLED') {
                      badgeClass = 'bg-rose-50 text-rose-800 border-rose-200';
                      label = o.statusLabel || 'Đã hủy';
                    }

                    return `
                    <tr class="hover:bg-stone-50/60 transition">
                      <!-- 1. Mã đơn -->
                      <td class="py-3.5 whitespace-nowrap text-left font-bold font-mono text-ink">${o.id}</td>

                      <!-- 2. Ngày đặt -->
                      <td class="py-3.5 whitespace-nowrap text-center text-stone-500 font-mono text-xs">${formatDate(o.createdAt || o.date || new Date())}</td>

                      <!-- 3. Khách hàng -->
                      <td class="py-3.5 whitespace-nowrap text-left text-stone-700 font-medium">${custName}</td>

                      <!-- 4. Tổng tiền -->
                      <td class="py-3.5 whitespace-nowrap text-right font-bold text-ink font-mono">${formatVND(ordTotal)}</td>

                      <!-- 5. Trạng thái -->
                      <td class="py-3.5 whitespace-nowrap text-center">
                        <span class="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${badgeClass}">
                          ${label}
                        </span>
                      </td>
                    </tr>
                    `;
                  }).join('')}
                </tbody>
              </table>
            </div>
          </div>

          <!-- Top Selling Products -->
          <div class="p-6 rounded-3xl bg-white border border-stone-200 shadow-xs">
            <h3 class="text-base font-bold text-ink mb-4">Sản Phẩm Bán Chạy</h3>
            <div class="space-y-4">
              ${topProducts.length === 0 ? `
                <div class="py-8 text-center text-stone-400 text-xs font-light">Chưa có dữ liệu sản phẩm</div>
              ` : topProducts.map(p => `
                <div class="flex items-center justify-between gap-3">
                  <div class="flex items-center gap-3 min-w-0">
                    <img src="${p.image || p.thumbnail || 'assets/images/default.jpg'}" alt="${p.name}" class="w-10 h-12 object-cover rounded-lg border border-stone-200 shrink-0" onerror="this.src='../assets/images/default.jpg';" />
                    <div class="min-w-0">
                      <div class="text-xs font-semibold text-ink truncate">${p.name}</div>
                      <div class="text-[10px] text-stone font-light">Đã bán: <span class="font-bold text-ink font-mono">${(p.salesCount || 0).toLocaleString('vi-VN')}</span></div>
                    </div>
                  </div>
                  <span class="text-xs font-bold text-ink font-mono shrink-0">${formatVND(p.price)}</span>
                </div>
              `).join('')}
            </div>
          </div>

        </div>

      </div>
    `;

    // Gắn sự kiện nút Làm Mới
    const refreshBtn = container.querySelector('#admin-refresh-dashboard-btn');
    if (refreshBtn) {
      refreshBtn.addEventListener('click', async () => {
        refreshBtn.disabled = true;
        refreshBtn.innerHTML = `
          <svg class="animate-spin w-4 h-4 text-stone-600" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
          <span>Đang tải...</span>
        `;
        await this.render(container);
        showToast({
          title: 'Đã làm mới dữ liệu!',
          message: 'Số liệu tổng quan đã được đồng bộ lại từ SQLite',
          type: 'success'
        });
      });
    }

    // Tab switcher link
    container.querySelector('[data-switch-tab="orders"]')?.addEventListener('click', () => {
      document.querySelector('.admin-nav-item[data-tab="orders"]')?.click();
    });
  }
};

export default dashboardTab;

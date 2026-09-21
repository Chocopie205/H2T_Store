import React, { useState, useEffect } from 'react';
import { formatVND, formatDate } from '../../../utils/formatters.js';
import { apiClient } from '../../../services/apiClient.js';
import { showToast } from '../../../utils/toast.js';
import { getAdminAuthHeaders, handleAdminSessionExpired } from '../../../utils/authHelpers.js';

export default function DashboardTab({ onSwitchTab }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchStats = async () => {
    try {
      const authHeaders = getAdminAuthHeaders();
      if (!authHeaders) {
        handleAdminSessionExpired();
        return;
      }

      const headers = {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        Pragma: 'no-cache',
        ...authHeaders,
      };

      const res = await apiClient.get(`/admin/stats?_t=${Date.now()}`, { headers });
      if (res && res.data) {
        setStats(res.data.data || res.data);
      }
    } catch (err) {
      console.warn('Lỗi khi lấy stats từ backend:', err);
      if (
        err.status === 401 ||
        err.status === 403 ||
        err.response?.status === 401 ||
        err.response?.status === 403
      ) {
        handleAdminSessionExpired();
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchStats();
    showToast({
      title: 'Đã cập nhật',
      message: 'Số liệu thống kê thời gian thực đã được làm mới từ SQLite!',
      type: 'success',
    });
  };

  const totalRevenue = stats?.totalRevenue !== undefined ? Number(stats.totalRevenue) : 0;
  const totalOrders = stats?.totalOrders !== undefined ? Number(stats.totalOrders) : 0;
  const totalProducts = stats?.totalProducts !== undefined ? Number(stats.totalProducts) : 0;
  const totalCustomers = stats?.totalCustomers !== undefined ? Number(stats.totalCustomers) : 0;
  const topProducts = Array.isArray(stats?.topSellingProducts) ? stats.topSellingProducts : [];
  const recentOrders = Array.isArray(stats?.recentOrders) ? stats.recentOrders : [];

  if (loading && !stats) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-2 border-ink border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-6xl">
      {/* Dashboard Top Header Bar with Refresh Button */}
      <div className="flex items-center justify-between bg-white p-5 rounded-3xl border border-stone-200 shadow-xs">
        <div>
          <h2 className="text-base font-bold text-ink flex items-center gap-2">
            <span>Bảng Điều Khiển Tổng Quan</span>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
              Live SQLite
            </span>
          </h2>
          <p className="text-xs text-stone-500 font-light mt-0.5">
            Dữ liệu doanh thu, đơn hàng và kho hàng đồng bộ thời gian thực từ máy chủ.
          </p>
        </div>
        <button
          type="button"
          id="admin-refresh-dashboard-btn"
          onClick={handleRefresh}
          disabled={refreshing}
          className="px-3.5 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer active:scale-95 shadow-2xs"
          title="Tải lại toàn bộ số liệu thống kê mới nhất từ SQLite"
        >
          {refreshing ? (
            <>
              <svg className="animate-spin w-4 h-4 text-stone-600" fill="none" viewBox="0 0 24 24">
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
              <span>Đang tải...</span>
            </>
          ) : (
            <>
              <svg
                className="w-4 h-4 text-stone-600"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99"
                />
              </svg>
              <span>Làm Mới</span>
            </>
          )}
        </button>
      </div>

      {/* KPI 4 Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="p-5 rounded-3xl bg-white border border-stone-200 shadow-xs">
          <div className="flex items-center justify-between mb-3 text-stone-400">
            <span className="text-xs font-semibold text-stone-500 uppercase tracking-wider">
              Tổng Doanh Thu
            </span>
            <span className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center text-xs font-bold">
              ₫
            </span>
          </div>
          <div className="text-2xl font-bold text-ink font-mono">{formatVND(totalRevenue)}</div>
          <div className="text-[11px] text-emerald-700 font-medium mt-1">
            Chỉ tính đơn Hoàn Thành (COD)
          </div>
        </div>

        <div className="p-5 rounded-3xl bg-white border border-stone-200 shadow-xs">
          <div className="flex items-center justify-between mb-3 text-stone-400">
            <span className="text-xs font-semibold text-stone-500 uppercase tracking-wider">
              Tổng Đơn Hàng
            </span>
            <span className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center text-xs font-bold">
              📦
            </span>
          </div>
          <div className="text-2xl font-bold text-ink font-mono">
            {totalOrders.toLocaleString('vi-VN')}{' '}
            <span className="text-xs font-normal text-stone-500">đơn</span>
          </div>
          <div className="text-[11px] text-blue-700 font-medium mt-1">
            Toàn bộ đơn trong hệ thống
          </div>
        </div>

        <div className="p-5 rounded-3xl bg-white border border-stone-200 shadow-xs">
          <div className="flex items-center justify-between mb-3 text-stone-400">
            <span className="text-xs font-semibold text-stone-500 uppercase tracking-wider">
              Sản Phẩm Trong Kho
            </span>
            <span className="w-8 h-8 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center text-xs font-bold">
              🏷️
            </span>
          </div>
          <div className="text-2xl font-bold text-ink font-mono">
            {totalProducts} <span className="text-xs font-normal text-stone-500">Mẫu sản phẩm</span>
          </div>
          <div className="text-[11px] text-stone-500 font-medium mt-1">
            Sản phẩm đang kinh doanh (Active)
          </div>
        </div>

        <div className="p-5 rounded-3xl bg-white border border-stone-200 shadow-xs">
          <div className="flex items-center justify-between mb-3 text-stone-400">
            <span className="text-xs font-semibold text-stone-500 uppercase tracking-wider">
              Khách Hàng Hội Viên
            </span>
            <span className="w-8 h-8 rounded-full bg-purple-50 text-purple-600 flex items-center justify-center text-xs font-bold">
              👥
            </span>
          </div>
          <div className="text-2xl font-bold text-ink font-mono">
            {totalCustomers.toLocaleString('vi-VN')}{' '}
            <span className="text-xs font-normal text-stone-500">khách</span>
          </div>
          <div className="text-[11px] text-purple-700 font-medium mt-1">
            Tài khoản khách hàng (CUSTOMER)
          </div>
        </div>
      </div>

      {/* Recent Orders & Top Selling Products 2 Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Orders Table */}
        <div className="lg:col-span-2 p-6 rounded-3xl bg-white border border-stone-200 shadow-xs">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-ink">Đơn Hàng Gần Đây</h3>
              <span className="text-xs text-stone-400 font-mono">
                ({recentOrders.length} đơn mới nhất)
              </span>
            </div>
            <button
              type="button"
              onClick={() => onSwitchTab && onSwitchTab('orders')}
              className="text-xs text-stone-500 hover:text-ink font-semibold cursor-pointer"
            >
              Xem tất cả &rarr;
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-stone-200 text-stone-500 uppercase tracking-wider text-[10px] font-bold">
                  <th className="pb-3 whitespace-nowrap text-left">Mã Đơn</th>
                  <th className="pb-3 whitespace-nowrap text-center">Ngày Đặt</th>
                  <th className="pb-3 whitespace-nowrap text-left">Khách Hàng</th>
                  <th className="pb-3 whitespace-nowrap text-right">Tổng Tiền</th>
                  <th className="pb-3 whitespace-nowrap text-center">Trạng Thái</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {recentOrders.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-stone-400 font-light">
                      Chưa có đơn hàng nào trong hệ thống
                    </td>
                  </tr>
                ) : (
                  recentOrders.map((o) => {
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

                    return (
                      <tr key={o.id} className="hover:bg-stone-50/60 transition">
                        <td className="py-3.5 whitespace-nowrap text-left font-bold font-mono text-ink">
                          {o.id}
                        </td>
                        <td className="py-3.5 whitespace-nowrap text-center text-stone-500 font-mono text-xs">
                          {formatDate(o.createdAt || o.date || new Date())}
                        </td>
                        <td className="py-3.5 whitespace-nowrap text-left text-stone-700 font-medium">
                          {custName}
                        </td>
                        <td className="py-3.5 whitespace-nowrap text-right font-bold text-ink font-mono">
                          {formatVND(ordTotal)}
                        </td>
                        <td className="py-3.5 whitespace-nowrap text-center">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${badgeClass}`}
                          >
                            {label}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Top Selling Products */}
        <div className="p-6 rounded-3xl bg-white border border-stone-200 shadow-xs">
          <h3 className="text-base font-bold text-ink mb-4">Sản Phẩm Bán Chạy</h3>
          <div className="space-y-4">
            {topProducts.length === 0 ? (
              <div className="py-8 text-center text-stone-400 text-xs font-light">
                Chưa có dữ liệu sản phẩm
              </div>
            ) : (
              topProducts.map((p) => (
                <div key={p.id} className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={p.image || p.thumbnail || 'assets/images/default.jpg'}
                      alt={p.name}
                      className="w-10 h-12 object-cover rounded-lg border border-stone-200 shrink-0"
                      onError={(e) => {
                        e.currentTarget.src = 'assets/images/default.jpg';
                      }}
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-ink truncate">{p.name}</div>
                      <div className="text-[10px] text-stone font-light">
                        Đã bán:{' '}
                        <span className="font-bold text-ink font-mono">
                          {(p.salesCount || 0).toLocaleString('vi-VN')}
                        </span>
                      </div>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-ink font-mono shrink-0">
                    {formatVND(p.price)}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

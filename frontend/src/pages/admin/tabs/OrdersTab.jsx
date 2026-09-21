import React, { useState, useEffect, useCallback } from 'react';
import { STORAGE_KEYS } from '../../../constants/storageKeys.js';
import { formatVND, formatDate } from '../../../utils/formatters.js';
import { showToast } from '../../../components/Toast.jsx';
import { apiClient } from '../../../services/apiClient.js';
import { inventoryService } from '../../../services/inventoryService.js';
import { getAdminAuthHeaders, handleAdminSessionExpired } from '../../../utils/authHelpers.js';

const ADMIN_ORDER_STATUS_LIST = [
  {
    value: 'PENDING',
    label: 'Chờ Xác Nhận',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  {
    value: 'CONFIRMED',
    label: 'Đã Xác Nhận',
    badgeClass: 'bg-blue-50 text-blue-800 border-blue-200',
  },
  {
    value: 'SHIPPING',
    label: 'Đang Giao Hàng',
    badgeClass: 'bg-sky-50 text-sky-800 border-sky-200',
  },
  {
    value: 'COMPLETED',
    label: 'Hoàn Thành',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
  { value: 'CANCELLED', label: 'Đã Hủy', badgeClass: 'bg-rose-50 text-rose-800 border-rose-200' },
];

const ADMIN_STATUS_MAP = {
  PENDING: { label: 'Chờ Xác Nhận', badgeClass: 'bg-amber-50 text-amber-800 border-amber-200' },
  CONFIRMED: { label: 'Đã Xác Nhận', badgeClass: 'bg-blue-50 text-blue-800 border-blue-200' },
  SHIPPING: { label: 'Đang Giao Hàng', badgeClass: 'bg-sky-50 text-sky-800 border-sky-200' },
  COMPLETED: {
    label: 'Hoàn Thành',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
  CANCELLED: { label: 'Đã Hủy', badgeClass: 'bg-rose-50 text-rose-800 border-rose-200' },
  PROCESSING: { label: 'Đã Xác Nhận', badgeClass: 'bg-blue-50 text-blue-800 border-blue-200' },
  DELIVERED: {
    label: 'Hoàn Thành',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
};

export default function OrdersTab() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentStatus, setCurrentStatus] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const getNormalizedStatus = (s) => {
    let st = (s || 'PENDING').toUpperCase();
    if (st === 'DELIVERED') return 'COMPLETED';
    if (st === 'PROCESSING') return 'CONFIRMED';
    return st;
  };

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      const authHeaders = getAdminAuthHeaders();
      if (!authHeaders) {
        handleAdminSessionExpired();
        return;
      }

      const reqHeaders = {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        Pragma: 'no-cache',
        ...authHeaders,
      };

      const res = await apiClient.get(`/admin/orders?_t=${Date.now()}`, {
        headers: reqHeaders,
        cache: 'no-store',
      });

      const backendOrders = res?.data?.data || res?.data || [];
      if (Array.isArray(backendOrders)) {
        const mapped = backendOrders.map((bo) => {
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
              fullAddress:
                bo.customer?.fullAddress ||
                [
                  bo.customer?.address,
                  bo.customer?.ward,
                  bo.customer?.district,
                  bo.customer?.province,
                ]
                  .filter(Boolean)
                  .join(', '),
            },
          };
        });
        setOrders(mapped);
        try {
          inventoryService.reconcileOrders(mapped);
        } catch (rErr) {
          console.warn('Lỗi đối soát kho đơn hàng:', rErr);
        }
      } else {
        setOrders([]);
      }
    } catch (e) {
      console.warn('Lỗi khi tải đơn hàng từ backend SQLite:', e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();

    const handleOrderUpdate = () => {
      fetchOrders();
    };

    window.addEventListener('h2t:order-updated', handleOrderUpdate);
    window.addEventListener('storage', (e) => {
      if (e.key === 'h2t_order_sync_trigger') {
        fetchOrders();
      }
    });

    return () => {
      window.removeEventListener('h2t:order-updated', handleOrderUpdate);
    };
  }, [fetchOrders]);

  const counts = {
    all: orders.length,
    PENDING: orders.filter((o) => getNormalizedStatus(o.status) === 'PENDING').length,
    CONFIRMED: orders.filter((o) => getNormalizedStatus(o.status) === 'CONFIRMED').length,
    SHIPPING: orders.filter((o) => getNormalizedStatus(o.status) === 'SHIPPING').length,
    COMPLETED: orders.filter((o) => getNormalizedStatus(o.status) === 'COMPLETED').length,
    CANCELLED: orders.filter((o) => getNormalizedStatus(o.status) === 'CANCELLED').length,
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchOrders();
    showToast({
      title: 'Đã cập nhật đơn hàng! 🔄',
      message: 'Dữ liệu đơn hàng đã được đồng bộ chuẩn xác từ SQLite.',
      type: 'success',
    });
  };

  const handleStatusChange = async (orderId, newStatus, oldStatus) => {
    try {
      const authHeaders = getAdminAuthHeaders();
      if (!authHeaders) {
        handleAdminSessionExpired();
        return;
      }

      await apiClient.put(
        `/admin/orders/${encodeURIComponent(orderId)}/status`,
        {
          status: newStatus,
        },
        { headers: authHeaders }
      );

      if (newStatus === 'COMPLETED') {
        const targetOrder = orders.find((o) => o.id === orderId);
        if (targetOrder && targetOrder.items && targetOrder.items.length > 0) {
          try {
            await inventoryService.deductOrderItems(targetOrder.items, orderId);
          } catch (e) {
            console.warn('Lỗi trừ kho khi Admin hoàn thành đơn:', e);
          }
        }
      }

      setOrders((prev) =>
        prev.map((o) => {
          if (o.id === orderId) {
            return {
              ...o,
              status: newStatus,
              updatedAt: new Date().toISOString(),
              completedAt: newStatus === 'COMPLETED' ? new Date().toISOString() : o.completedAt,
            };
          }
          return o;
        })
      );

      showToast({
        title: 'Cập nhật trạng thái thành công! ✅',
        message: `Đơn hàng #${orderId} đã đổi sang "${ADMIN_STATUS_MAP[newStatus]?.label || newStatus}".`,
        type: 'success',
      });
    } catch (err) {
      console.error('Lỗi khi đổi trạng thái đơn hàng:', err);
      showToast({
        title: 'Cập nhật thất bại ❌',
        message:
          err.response?.data?.message ||
          err.message ||
          'Không thể cập nhật trạng thái đơn hàng trên hệ thống.',
        type: 'error',
      });
    }
  };

  const q = searchQuery.toLowerCase().trim();
  const filtered = orders.filter((o) => {
    if (currentStatus !== 'all') {
      if (getNormalizedStatus(o.status) !== currentStatus) return false;
    }
    if (q) {
      const idMatch = String(o.id || '')
        .toLowerCase()
        .includes(q);
      const nameMatch = String(o.customerName || o.customer?.fullName || '')
        .toLowerCase()
        .includes(q);
      const phoneMatch = String(o.phone || o.customer?.phone || '')
        .toLowerCase()
        .includes(q);
      if (!idMatch && !nameMatch && !phoneMatch) return false;
    }
    return true;
  });

  return (
    <div className="space-y-4 w-full max-w-7xl pb-10">
      {/* Action & Filter Bar */}
      <div className="bg-white p-5 rounded-3xl border border-stone-200 shadow-xs space-y-4">
        {/* Hàng 1 */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative w-full sm:w-80 md:w-96">
            <input
              type="text"
              id="admin-order-search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm theo mã đơn (H2T-...), tên khách, SĐT..."
              className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-xs font-medium text-ink placeholder:text-stone-400 focus:outline-none focus:border-ink focus:bg-white focus:ring-1 focus:ring-ink/10 transition"
              style={{ paddingLeft: '38px' }}
            />
            <svg
              className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              id="admin-refresh-orders-btn"
              onClick={handleRefresh}
              disabled={refreshing}
              className="px-4 py-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-semibold flex items-center justify-center gap-2 transition cursor-pointer active:scale-95 whitespace-nowrap shadow-2xs"
              title="Đồng bộ lại danh sách đơn hàng mới nhất từ SQLite"
            >
              {refreshing ? (
                <svg
                  className="animate-spin w-3.5 h-3.5 text-stone-600"
                  fill="none"
                  viewBox="0 0 24 24"
                >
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
              ) : (
                <svg
                  className="w-3.5 h-3.5 text-stone-600"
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
              )}
              <span>{refreshing ? 'Đang tải...' : 'Làm Mới'}</span>
            </button>
          </div>
        </div>

        {/* Hàng 2 */}
        <div className="pt-3.5 border-t border-stone-100 flex flex-wrap items-center justify-between gap-3">
          <div
            className="flex flex-wrap items-center gap-1 p-1 bg-stone-100/70 rounded-2xl border border-stone-200/60"
            id="admin-order-status-filters"
          >
            <button
              type="button"
              onClick={() => setCurrentStatus('all')}
              className={`order-filter-chip px-3.5 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${currentStatus === 'all' ? 'bg-ink text-white shadow-xs' : 'text-stone-600 hover:text-ink hover:bg-white/60'}`}
              data-status="all"
            >
              <span>Tất Cả</span>
              <span
                className={`order-count-badge px-1.5 py-0.2 rounded-md text-[10px] font-mono ${currentStatus === 'all' ? 'bg-white/20 text-white' : 'bg-stone-200/70 text-stone-600'}`}
              >
                {counts.all}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setCurrentStatus('PENDING')}
              className={`order-filter-chip px-3.5 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${currentStatus === 'PENDING' ? 'bg-ink text-white shadow-xs' : 'text-stone-600 hover:text-ink hover:bg-white/60'}`}
              data-status="PENDING"
            >
              <span>Chờ Xác Nhận</span>
              {counts.PENDING > 0 && (
                <span className="order-count-badge px-1.5 py-0.2 rounded-md text-[10px] bg-amber-100 text-amber-700 font-mono font-bold">
                  {counts.PENDING}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setCurrentStatus('CONFIRMED')}
              className={`order-filter-chip px-3.5 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${currentStatus === 'CONFIRMED' ? 'bg-ink text-white shadow-xs' : 'text-stone-600 hover:text-ink hover:bg-white/60'}`}
              data-status="CONFIRMED"
            >
              <span>Đã Xác Nhận</span>
            </button>
            <button
              type="button"
              onClick={() => setCurrentStatus('SHIPPING')}
              className={`order-filter-chip px-3.5 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${currentStatus === 'SHIPPING' ? 'bg-ink text-white shadow-xs' : 'text-stone-600 hover:text-ink hover:bg-white/60'}`}
              data-status="SHIPPING"
            >
              <span>Đang Giao</span>
            </button>
            <button
              type="button"
              onClick={() => setCurrentStatus('COMPLETED')}
              className={`order-filter-chip px-3.5 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${currentStatus === 'COMPLETED' ? 'bg-ink text-white shadow-xs' : 'text-stone-600 hover:text-ink hover:bg-white/60'}`}
              data-status="COMPLETED"
            >
              <span>Hoàn Thành</span>
            </button>
            <button
              type="button"
              onClick={() => setCurrentStatus('CANCELLED')}
              className={`order-filter-chip px-3.5 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${currentStatus === 'CANCELLED' ? 'bg-ink text-white shadow-xs' : 'text-stone-600 hover:text-ink hover:bg-white/60'}`}
              data-status="CANCELLED"
            >
              <span>Đã Hủy</span>
            </button>
          </div>

          <div className="flex items-center gap-2 text-xs text-stone-500 font-medium">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="text-stone-600 font-medium">Hệ thống đơn hàng</span>
            <span className="text-stone-300">•</span>
            <span className="text-stone-400 text-[11px]">Đồng bộ thời gian thực</span>
          </div>
        </div>
      </div>

      {/* Table Container */}
      <div className="bg-white rounded-3xl border border-stone-200 shadow-xs overflow-hidden flex flex-col">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-stone-200 text-stone-500 uppercase tracking-wider text-[10px] font-bold bg-stone-50/80">
                <th className="py-3.5 px-6 whitespace-nowrap text-left">Mã Đơn</th>
                <th className="py-3.5 px-4 whitespace-nowrap text-center">Ngày Đặt</th>
                <th className="py-3.5 px-4 whitespace-nowrap text-left">Khách Hàng</th>
                <th className="py-3.5 px-4 text-left">Sản Phẩm</th>
                <th className="py-3.5 px-4 whitespace-nowrap text-right">Tổng Tiền</th>
                <th className="py-3.5 px-6 whitespace-nowrap text-center">Cập Nhật Trạng Thái</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100" id="admin-orders-tbody">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-14 text-center">
                    <div className="w-12 h-12 rounded-2xl bg-stone-100 text-stone-400 flex items-center justify-center mx-auto mb-3 text-xl">
                      📦
                    </div>
                    <div className="text-sm font-semibold text-stone-700">
                      Không tìm thấy đơn hàng nào phù hợp
                    </div>
                    <p className="text-xs text-stone-400 mt-1">
                      Thử thay đổi từ khóa tìm kiếm hoặc chọn bộ lọc trạng thái khác.
                    </p>
                  </td>
                </tr>
              ) : (
                filtered.map((o) => {
                  let rawStatus = getNormalizedStatus(o.status);
                  const statusInfo = ADMIN_STATUS_MAP[rawStatus] || ADMIN_STATUS_MAP.PENDING;
                  const itemsSummaryText =
                    (o.items || [])
                      .map(
                        (i) =>
                          `${i.name}${i.size ? ` [Size: ${i.size}]` : ''} (x${i.quantity || 1})`
                      )
                      .join(', ') || '1x Trang phục H2T LifeWear';

                  let custName =
                    o.customerName ||
                    o.customer?.fullName ||
                    (o.shippingAddress && o.shippingAddress.name) ||
                    o.customerEmail ||
                    'Khách hàng';
                  const phone =
                    o.phone ||
                    o.customer?.phone ||
                    (o.shippingAddress && o.shippingAddress.phone) ||
                    '';
                  let orderTotal = o.total || o.summary?.total || o.finalTotal || 0;

                  return (
                    <tr key={o.id} className="hover:bg-stone-50/60 transition">
                      <td className="py-3.5 px-6 whitespace-nowrap text-left font-bold font-mono text-ink">
                        {o.id}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap text-center text-stone-500 font-mono text-xs">
                        {formatDate(o.createdAt || o.date || new Date())}
                      </td>
                      <td className="py-3.5 px-4 text-left">
                        <div className="font-semibold text-ink">{custName}</div>
                        <div className="text-[11px] text-stone-400 font-mono">
                          {phone || 'Chưa có SĐT'}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-left max-w-sm">
                        <div className="space-y-1">
                          {(o.items || []).length === 0 ? (
                            <span className="text-stone-400 italic text-xs">
                              1x Trang phục H2T LifeWear
                            </span>
                          ) : (
                            (o.items || []).map((it, idx) => (
                              <div
                                key={idx}
                                className="flex items-center flex-wrap gap-1.5 text-xs"
                              >
                                <span className="font-semibold text-ink leading-tight">
                                  {it.name}
                                </span>
                                {it.size && (
                                  <span className="inline-flex items-center px-1.5 py-0.2 rounded-md bg-stone-100 text-stone-700 text-[10px] font-mono font-bold border border-stone-200/80">
                                    Size {it.size}
                                  </span>
                                )}
                                <span className="font-mono font-bold text-stone-500 text-[11px]">
                                  (x{it.quantity || 1})
                                </span>
                              </div>
                            ))
                          )}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap text-right font-bold text-ink font-mono text-xs">
                        {formatVND(orderTotal)}
                      </td>
                      <td className="py-3.5 px-6 whitespace-nowrap text-center">
                        <div className="inline-flex items-center gap-2">
                          <select
                            className={`admin-change-status-select px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer transition focus:outline-none focus:ring-1 focus:ring-ink ${statusInfo.badgeClass}`}
                            value={rawStatus}
                            onChange={(e) => handleStatusChange(o.id, e.target.value, rawStatus)}
                          >
                            {ADMIN_ORDER_STATUS_LIST.map((st) => (
                              <option key={st.value} value={st.value}>
                                {st.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 bg-stone-50/80 border-t border-stone-200 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-stone-500">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            <span id="admin-orders-count-text">
              Hiển thị {filtered.length} / {orders.length} đơn hàng
            </span>
          </div>
          <span className="text-[11px] text-stone-400 font-mono">
            Tự động cộng điểm & thăng hạng hội viên khi Hoàn Thành
          </span>
        </div>
      </div>
    </div>
  );
}

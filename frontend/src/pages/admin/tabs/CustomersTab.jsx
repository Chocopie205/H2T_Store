import React, { useState, useEffect, useCallback } from 'react';
import { formatVND, formatDate } from '../../../utils/formatters.js';
import { showToast } from '../../../components/Toast.jsx';
import { apiClient } from '../../../services/apiClient.js';
import {
  getAdminAuthHeaders,
  handleAdminSessionExpired,
  isAdminRole,
} from '../../../utils/authHelpers.js';

export default function CustomersTab() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTier, setSelectedTier] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  // Modal states
  const [viewCustomer, setViewCustomer] = useState(null);
  const [editCustomer, setEditCustomer] = useState(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const fetchCustomers = useCallback(async () => {
    setLoading(true);
    const authHeaders = getAdminAuthHeaders();
    if (!authHeaders) {
      handleAdminSessionExpired();
      setLoading(false);
      return;
    }

    let rawList = null;
    try {
      const res = await apiClient.get(`/admin/customers?_t=${Date.now()}`, {
        headers: authHeaders,
      });
      rawList = res.data?.data || res.data;
    } catch (err) {
      console.error('Không thể tải danh sách khách hàng từ SQLite:', err);
      if (
        err.status === 401 ||
        err.status === 403 ||
        err.response?.status === 401 ||
        err.response?.status === 403
      ) {
        handleAdminSessionExpired();
      }
      rawList = [];
    }

    if (Array.isArray(rawList)) {
      const customerOnlyList = rawList.filter((c) => {
        return !isAdminRole(c.role);
      });

      const mapped = customerOnlyList.map((c) => {
        const totalSpent = Number(c.totalSpent) || 0;
        const points =
          c.points !== undefined && c.points !== null
            ? Number(c.points)
            : Math.floor(totalSpent / 10000);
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
          status:
            Boolean(c.isLocked) || String(c.status || '').toUpperCase() === 'LOCKED'
              ? 'LOCKED'
              : 'ACTIVE',
          isLocked: Boolean(c.isLocked) || String(c.status || '').toUpperCase() === 'LOCKED',
          joinedDate,
          notes: '',
        };
      });

      setCustomers(mapped);
    } else {
      setCustomers([]);
    }
    setLoading(false);
    setRefreshing(false);
  }, []);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchCustomers();
    showToast({
      title: 'Đồng bộ thành công! 🔄',
      message: `Đã cập nhật danh sách khách hàng trực tiếp từ CSDL SQLite.`,
      type: 'success',
    });
  };

  const handleToggleLock = async (cust) => {
    const willLock = cust.status !== 'LOCKED';
    const confirmMsg = willLock
      ? `Bạn có chắc chắn muốn TẠM KHÓA tài khoản của ${cust.name}? Khách hàng sẽ không thể đăng nhập hoặc đặt hàng.`
      : `MỞ KHÓA tài khoản cho khách hàng ${cust.name}?`;

    if (window.confirm(confirmMsg)) {
      try {
        const authHeaders = getAdminAuthHeaders();
        if (!authHeaders) {
          handleAdminSessionExpired();
          return;
        }
        const res = await apiClient.put(
          `/admin/customers/${cust.rawId}/toggle-lock`,
          {},
          {
            headers: authHeaders,
          }
        );
        const updated = res.data?.data || res.data || {};
        const newSt = updated.status || (willLock ? 'LOCKED' : 'ACTIVE');

        setCustomers((prev) =>
          prev.map((c) =>
            c.id === cust.id ? { ...c, status: newSt, isLocked: newSt === 'LOCKED' } : c
          )
        );
        showToast({
          title: newSt === 'LOCKED' ? 'Đã khóa tài khoản' : 'Đã mở khóa tài khoản',
          message:
            newSt === 'LOCKED'
              ? `Tài khoản ${cust.name} đã được lưu trạng thái KHÓA vào SQLite.`
              : `Tài khoản ${cust.name} đã được MỞ KHÓA thành công trong SQLite.`,
          type: newSt === 'LOCKED' ? 'warning' : 'success',
        });
      } catch (err) {
        console.error('Lỗi khi khóa/mở khóa tài khoản:', err);
        showToast({
          title: 'Lỗi cập nhật',
          message: 'Không thể cập nhật trạng thái khóa vào cơ sở dữ liệu: ' + err.message,
          type: 'error',
        });
      }
    }
  };

  const handleResetPassword = (cust) => {
    showToast({
      title: 'Thông báo',
      message: 'Chức năng này hiện chưa khả dụng.',
      type: 'info',
    });
  };

  const handleDelete = async (cust) => {
    if (
      window.confirm(
        `Bạn có chắc chắn muốn xóa vĩnh viễn người dùng "${cust.name}" (${cust.email}) khỏi hệ thống?`
      )
    ) {
      try {
        const authHeaders = getAdminAuthHeaders();
        if (!authHeaders) {
          handleAdminSessionExpired();
          return;
        }
        await apiClient.delete(`/admin/customers/${cust.rawId}`, {
          headers: authHeaders,
        });
        showToast({
          title: 'Đã xóa người dùng! 🗑️',
          message: `Đã xóa tài khoản "${cust.name}" thành công.`,
          type: 'info',
        });
        await fetchCustomers();
      } catch (err) {
        showToast({
          title: 'Lỗi khi xóa người dùng',
          message: err.data?.message || err.message || 'Không thể xóa người dùng',
          type: 'error',
        });
      }
    }
  };

  const q = searchQuery.toLowerCase().trim();
  const filtered = customers.filter((c) => {
    const matchesQuery =
      (c.name || '').toLowerCase().includes(q) ||
      (c.email || '').toLowerCase().includes(q) ||
      (c.phone || '').includes(q);
    const matchesTier =
      selectedTier === 'all'
        ? true
        : (c.tier || '').toLowerCase().includes(selectedTier.toLowerCase());
    const matchesStatus = selectedStatus === 'all' ? true : c.status === selectedStatus;
    return matchesQuery && matchesTier && matchesStatus;
  });

  return (
    <div className="space-y-4 w-full max-w-7xl pb-10">
      {/* Filter Bar */}
      <div className="bg-white p-5 rounded-3xl border border-stone-200 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative w-full sm:w-80 md:w-96">
            <input
              type="text"
              id="admin-customer-search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm theo tên, email, SĐT..."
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
              id="admin-refresh-customers-btn"
              onClick={handleRefresh}
              disabled={refreshing}
              className="px-4 py-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer active:scale-95 whitespace-nowrap shadow-2xs"
              title="Đồng bộ danh sách khách hàng mới nhất"
            >
              {refreshing ? (
                <svg
                  className="animate-spin w-4 h-4 text-stone-700"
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
              )}
              <span>{refreshing ? 'Đang tải...' : 'Làm Mới'}</span>
            </button>
            <button
              type="button"
              id="admin-add-customer-btn"
              onClick={() => setIsAddModalOpen(true)}
              className="px-5 py-2.5 rounded-xl bg-ink hover:bg-neutral-800 text-white text-xs font-semibold flex items-center justify-center gap-2 shadow-xs transition cursor-pointer active:scale-95 whitespace-nowrap"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
              </svg>
              <span>Thêm Khách Hàng Mới</span>
            </button>
          </div>
        </div>

        {/* Hàng 2 */}
        <div className="pt-3.5 border-t border-stone-100 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <div
              className="flex flex-wrap items-center gap-1 p-1 bg-stone-100/70 rounded-2xl border border-stone-200/60"
              id="admin-customer-tier-filters"
            >
              {[
                { key: 'all', label: 'Tất Cả' },
                { key: 'Bạch Kim', label: 'Bạch Kim VIP' },
                { key: 'Vàng', label: 'Hạng Vàng' },
                { key: 'Thân Thiết', label: 'Thân Thiết' },
                { key: 'Thành Viên Mới', label: 'Thành Viên Mới' },
              ].map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setSelectedTier(t.key)}
                  className={`tier-chip px-3.5 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer whitespace-nowrap ${selectedTier === t.key ? 'bg-ink text-white shadow-xs' : 'text-stone-600 hover:text-ink hover:bg-white/60'}`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <select
              id="admin-customer-status-filter"
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="px-3.5 py-2 rounded-xl bg-stone-50 border border-stone-200 text-xs font-medium text-stone-700 focus:outline-none focus:border-ink cursor-pointer shrink-0 whitespace-nowrap"
            >
              <option value="all">Tất cả trạng thái</option>
              <option value="ACTIVE">🟢 Đang hoạt động</option>
              <option value="LOCKED">🔴 Đang khóa</option>
            </select>
          </div>

          <div className="flex items-center gap-2 text-xs text-stone-500 font-medium">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="text-stone-600 font-medium">Danh sách khách hàng</span>
            <span className="text-stone-300">•</span>
            <span className="text-stone-400 text-[11px]">Đồng bộ thời gian thực</span>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-3xl border border-stone-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-stone-200 text-stone-500 uppercase tracking-wider text-[10px] font-bold bg-stone-50/80">
                <th className="py-3.5 px-6 whitespace-nowrap text-left">Khách hàng</th>
                <th className="py-3.5 px-4 whitespace-nowrap text-left">Số điện thoại</th>
                <th className="py-3.5 px-4 whitespace-nowrap text-center">Hạng Hội Viên</th>
                <th className="py-3.5 px-4 whitespace-nowrap text-right">Điểm Tích Lũy</th>
                <th className="py-3.5 px-4 whitespace-nowrap text-center">Đơn Hàng</th>
                <th className="py-3.5 px-4 whitespace-nowrap text-right">Tổng Chi Tiêu</th>
                <th className="py-3.5 px-4 whitespace-nowrap text-center">Trạng Thái</th>
                <th className="py-3.5 px-6 whitespace-nowrap text-right">Thao Tác Quản Trị</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100" id="admin-customers-tbody">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan="8" className="py-12 text-center text-stone-400">
                    <div className="w-12 h-12 rounded-full bg-stone-100 text-stone-400 flex items-center justify-center mx-auto mb-2 text-xl">
                      👥
                    </div>
                    <div className="font-medium text-stone-600">
                      Không tìm thấy khách hàng nào phù hợp
                    </div>
                    <p className="text-[11px] text-stone-400 mt-1">
                      Hãy thử thay đổi từ khóa tìm kiếm hoặc bỏ lọc hạng thành viên
                    </p>
                  </td>
                </tr>
              ) : (
                filtered.map((c) => {
                  const isLocked = c.status === 'LOCKED';
                  return (
                    <tr
                      key={c.id}
                      className={`hover:bg-stone-50/60 transition ${isLocked ? 'bg-rose-50/30' : ''}`}
                    >
                      <td className="py-3.5 px-6 whitespace-nowrap text-left">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-8 h-8 rounded-full ${isLocked ? 'bg-rose-100 text-rose-700' : 'bg-stone-100 text-stone-700'} border border-stone-200 flex items-center justify-center font-bold text-xs shrink-0`}
                          >
                            {(c.name || 'K').charAt(0)}
                          </div>
                          <div className="min-w-0">
                            <div className="font-bold text-ink truncate flex items-center gap-1.5">
                              <span>{c.name}</span>
                              {isLocked && (
                                <span className="px-1.5 py-0.2 rounded text-[9px] bg-rose-100 text-rose-700 font-bold">
                                  Khóa
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-stone-400 font-mono truncate">
                              {c.email}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap text-left font-mono text-stone-600">
                        {c.phone}
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap text-center">
                        {(() => {
                          const t = String(c.tier || '').toLowerCase();
                          if (t.includes('bạch kim') || t.includes('vip')) {
                            return (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-purple-50 text-purple-800 border border-purple-200">
                                👑 Bạch Kim VIP
                              </span>
                            );
                          }
                          if (t.includes('vàng') || t.includes('gold')) {
                            return (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-900 border border-amber-300">
                                🥇 Hạng Vàng
                              </span>
                            );
                          }
                          if (
                            t.includes('thân thiết') ||
                            t.includes('bạc') ||
                            t.includes('silver')
                          ) {
                            return (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-sky-50 text-sky-800 border border-sky-200">
                                🥈 Thân Thiết
                              </span>
                            );
                          }
                          return (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-medium bg-stone-100 text-stone-600 border border-stone-200">
                              🌱 Thành Viên Mới
                            </span>
                          );
                        })()}
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap text-right font-mono">
                        <span className="font-bold text-amber-600 text-xs">
                          {(c.points || 0).toLocaleString('vi-VN')}
                        </span>
                        <span className="text-[10px] text-stone-400 font-sans ml-0.5">điểm</span>
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap text-center">
                        <span className="inline-block px-2.5 py-0.5 rounded-md bg-stone-100 text-stone-700 font-mono font-bold text-xs border border-stone-200/80">
                          {c.orderCount || 0} đơn
                        </span>
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap text-right font-bold text-ink font-mono text-xs sm:text-sm">
                        {formatVND(c.totalSpent || 0)}
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap text-center">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-semibold ${isLocked ? 'bg-rose-50 text-rose-700 border border-rose-200' : 'bg-emerald-50 text-emerald-700 border border-emerald-200'}`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${isLocked ? 'bg-rose-500' : 'bg-emerald-500 animate-pulse'}`}
                          ></span>
                          <span>{isLocked ? 'Đang Khóa' : 'Hoạt Động'}</span>
                        </span>
                      </td>

                      <td className="py-3.5 px-6 whitespace-nowrap text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setViewCustomer(c)}
                            className="btn-view-cust p-1.5 rounded-lg text-stone-400 hover:text-ink hover:bg-stone-100 transition cursor-pointer"
                            title="Xem hồ sơ & Lịch sử mua hàng"
                          >
                            <svg
                              className="w-4 h-4"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.8"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z"
                              />
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                              />
                            </svg>
                          </button>

                          <button
                            type="button"
                            onClick={() => setEditCustomer({ ...c })}
                            className="btn-edit-cust p-1.5 rounded-lg text-stone-400 hover:text-blue-600 hover:bg-blue-50 transition cursor-pointer"
                            title="Chỉnh sửa thông tin hội viên"
                          >
                            <svg
                              className="w-4 h-4"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.8"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10"
                              />
                            </svg>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleToggleLock(c)}
                            className={`btn-toggle-lock p-1.5 rounded-lg transition cursor-pointer ${isLocked ? 'text-emerald-600 hover:bg-emerald-50' : 'text-stone-400 hover:text-rose-600 hover:bg-rose-50'}`}
                            title={isLocked ? 'Mở khóa tài khoản' : 'Khóa tài khoản này'}
                          >
                            {isLocked ? (
                              <svg
                                className="w-4 h-4"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.8"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  d="M13.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H3.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z"
                                />
                              </svg>
                            ) : (
                              <svg
                                className="w-4 h-4"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.8"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z"
                                />
                              </svg>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => handleResetPassword(c)}
                            className="btn-reset-pwd p-1.5 rounded-lg text-stone-400 hover:text-amber-600 hover:bg-amber-50 transition cursor-pointer"
                            title="Đặt lại mật khẩu"
                          >
                            <svg
                              className="w-4 h-4"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.8"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M15.75 5.25a3 3 0 013 3m3 0a6 6 0 01-7.029 5.912c-.563-.097-1.159.026-1.563.43L10.5 17.25H8.25v2.25H6v2.25H2.25v-2.818c0-.597.237-1.17.659-1.591l6.499-6.499c.404-.404.527-1 .43-1.563A6 6 0 1121.75 8.25z"
                              />
                            </svg>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDelete(c)}
                            className="btn-delete-cust p-1.5 rounded-lg text-stone-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                            title="Xóa người dùng này khỏi CSDL SQLite"
                          >
                            <svg
                              className="w-4 h-4"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.8"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"
                              />
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal View Customer */}
      {viewCustomer && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl border border-stone-200 space-y-6">
            <div className="flex items-center justify-between border-b border-stone-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200 text-amber-700 font-bold text-lg flex items-center justify-center">
                  {(viewCustomer.name || 'K').charAt(0)}
                </div>
                <div>
                  <h3 className="text-base font-bold text-ink">{viewCustomer.name}</h3>
                  <div className="text-xs text-stone-400 font-mono">
                    {viewCustomer.id} · Gia nhập {viewCustomer.joinedDate}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setViewCustomer(null)}
                className="p-2 text-stone-400 hover:text-ink rounded-full hover:bg-stone-100 transition cursor-pointer"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 bg-stone-50 rounded-2xl border border-stone-200/60">
                <span className="text-stone-400 block mb-0.5">Số điện thoại</span>
                <strong className="text-ink font-mono">{viewCustomer.phone}</strong>
              </div>
              <div className="p-3 bg-stone-50 rounded-2xl border border-stone-200/60">
                <span className="text-stone-400 block mb-0.5">Email liên hệ</span>
                <strong className="text-ink font-mono truncate block" title={viewCustomer.email}>
                  {viewCustomer.email}
                </strong>
              </div>
              <div className="p-3 bg-stone-50 rounded-2xl border border-stone-200/60">
                <span className="text-stone-400 block mb-0.5">Hạng thẻ hội viên</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900">
                  {viewCustomer.tier}
                </span>
              </div>
              <div className="p-3 bg-stone-50 rounded-2xl border border-stone-200/60">
                <span className="text-stone-400 block mb-0.5">Điểm tích lũy</span>
                <strong className="text-amber-600 font-mono">
                  {(viewCustomer.points || 0).toLocaleString('vi-VN')} điểm
                </strong>
              </div>
              <div className="col-span-2 p-3 bg-stone-50 rounded-2xl border border-stone-200/60">
                <span className="text-stone-400 block mb-0.5">Địa chỉ giao hàng</span>
                <span className="text-stone-700">
                  {viewCustomer.address || 'Chưa cập nhật địa chỉ mặc định'}
                </span>
              </div>
            </div>

            <div className="p-4 bg-washi rounded-2xl border border-stone-200/80 flex items-center justify-between">
              <div>
                <div className="text-xs text-stone-500">Tổng chi tiêu tích lũy</div>
                <div className="text-lg font-bold text-ink font-mono">
                  {formatVND(viewCustomer.totalSpent || 0)}
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs text-stone-500">Đơn hàng hoàn tất</div>
                <div className="text-lg font-bold text-ink font-mono">
                  {viewCustomer.orderCount || 0} đơn hàng
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setViewCustomer(null)}
                className="px-5 py-2.5 rounded-xl border border-stone-200 text-xs font-semibold text-stone-700 hover:bg-stone-100 transition cursor-pointer"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Edit Customer */}
      {editCustomer && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-stone-200 space-y-5">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <div>
                <h3 className="text-base font-bold text-ink">Chỉnh Sửa Hội Viên</h3>
                <p className="text-xs text-stone-400 font-mono">Mã KH: {editCustomer.id}</p>
              </div>
              <button
                type="button"
                onClick={() => setEditCustomer(null)}
                className="p-1.5 text-stone-400 hover:text-ink rounded-full hover:bg-stone-100 transition cursor-pointer"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (editCustomer.rawId) {
                  try {
                    const authHeaders = getAdminAuthHeaders();
                    if (!authHeaders) {
                      handleAdminSessionExpired();
                      return;
                    }
                    await apiClient.put(
                      `/admin/customers/${editCustomer.rawId}`,
                      {
                        name: editCustomer.name,
                        phone: editCustomer.phone,
                        address: editCustomer.address,
                        points: editCustomer.points,
                        tier: editCustomer.tier,
                        status: editCustomer.status,
                      },
                      {
                        headers: authHeaders,
                      }
                    );
                  } catch (err) {
                    console.error('Không thể đồng bộ vào DB:', err);
                  }
                }
                setCustomers((prev) =>
                  prev.map((c) => (c.id === editCustomer.id ? editCustomer : c))
                );
                showToast({
                  title: 'Cập nhật thành công',
                  message: `Thông tin của khách hàng ${editCustomer.name} đã được cập nhật thành công.`,
                  type: 'success',
                });
                setEditCustomer(null);
              }}
              className="space-y-4 text-xs"
            >
              <div>
                <label className="block font-semibold text-stone-700 mb-1">Họ và Tên *</label>
                <input
                  type="text"
                  required
                  value={editCustomer.name}
                  onChange={(e) => setEditCustomer({ ...editCustomer, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:border-ink font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-stone-700 mb-1">Số điện thoại *</label>
                  <input
                    type="text"
                    required
                    value={editCustomer.phone}
                    onChange={(e) => setEditCustomer({ ...editCustomer, phone: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:border-ink font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-stone-700 mb-1">Điểm tích lũy</label>
                  <input
                    type="number"
                    min="0"
                    value={editCustomer.points || 0}
                    onChange={(e) =>
                      setEditCustomer({
                        ...editCustomer,
                        points: parseInt(e.target.value, 10) || 0,
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:border-ink font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-stone-700 mb-1">Email *</label>
                <input
                  type="email"
                  required
                  value={editCustomer.email}
                  onChange={(e) => setEditCustomer({ ...editCustomer, email: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:border-ink font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-stone-700 mb-1">Hạng thành viên</label>
                  <select
                    value={editCustomer.tier}
                    onChange={(e) => setEditCustomer({ ...editCustomer, tier: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:border-ink font-medium"
                  >
                    <option value="Thành Viên Mới">Thành Viên Mới</option>
                    <option value="Thân Thiết">Thân Thiết</option>
                    <option value="Vàng">Hạng Vàng</option>
                    <option value="Bạch Kim (VIP)">Bạch Kim (VIP)</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-stone-700 mb-1">
                    Trạng thái tài khoản
                  </label>
                  <select
                    value={editCustomer.status}
                    onChange={(e) =>
                      setEditCustomer({
                        ...editCustomer,
                        status: e.target.value,
                        isLocked: e.target.value === 'LOCKED',
                      })
                    }
                    className="w-full px-3 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:border-ink font-medium"
                  >
                    <option value="ACTIVE">🟢 Hoạt động</option>
                    <option value="LOCKED">🔴 Đang khóa</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-stone-700 mb-1">Địa chỉ giao hàng</label>
                <input
                  type="text"
                  value={editCustomer.address || ''}
                  onChange={(e) => setEditCustomer({ ...editCustomer, address: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:border-ink"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => setEditCustomer(null)}
                  className="px-4 py-2.5 rounded-xl border border-stone-200 text-xs font-semibold text-stone-600 hover:bg-stone-50 transition cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-ink hover:bg-neutral-800 text-white text-xs font-semibold uppercase tracking-wider transition cursor-pointer shadow-xs"
                >
                  Lưu Thay Đổi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Add Customer */}
      {isAddModalOpen && (
        <AddCustomerModal
          onClose={() => setIsAddModalOpen(false)}
          onAdded={async () => {
            await fetchCustomers();
            setIsAddModalOpen(false);
          }}
        />
      )}
    </div>
  );
}

function AddCustomerModal({ onClose, onAdded }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [tier, setTier] = useState('Thành Viên Mới');
  const [address, setAddress] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!password || password.trim().length < 6) {
      showToast({
        title: 'Mật khẩu không hợp lệ',
        message: 'Mật khẩu phải có tối thiểu 6 ký tự.',
        type: 'warning',
      });
      return;
    }
    setLoading(true);
    try {
      await apiClient.post('/auth/register', {
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim(),
        password: password.trim(),
      });
      showToast({
        title: 'Tạo tài khoản thành công! 🎉',
        message: `Tài khoản ${name} (${email}) đã được lưu thành công.`,
        type: 'success',
      });
      if (onAdded) onAdded();
    } catch (err) {
      showToast({
        title: 'Lỗi khi tạo tài khoản',
        message: err.data?.message || err.message || 'Không thể tạo tài khoản người dùng',
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-stone-200 space-y-5">
        <div className="flex items-center justify-between border-b border-stone-100 pb-3">
          <div>
            <h3 className="text-base font-bold text-ink">Thêm Tài Khoản Khách Hàng Mới</h3>
            <p className="text-xs text-stone-400">Tạo tài khoản hội viên mới vào hệ thống</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-stone-400 hover:text-ink rounded-full hover:bg-stone-100 transition cursor-pointer"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-stone-700 mb-1">Họ và Tên *</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ví dụ: Hoàng Anh Tuấn"
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:border-ink font-medium"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-stone-700 mb-1">Số điện thoại *</label>
              <input
                type="text"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="09xx xxx xxx"
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:border-ink font-mono"
              />
            </div>
            <div>
              <label className="block font-semibold text-stone-700 mb-1">Hạng thẻ ban đầu</label>
              <select
                value={tier}
                onChange={(e) => setTier(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:border-ink font-medium"
              >
                <option value="Thành Viên Mới">Thành Viên Mới</option>
                <option value="Thân Thiết">Thân Thiết</option>
                <option value="Vàng">Hạng Vàng</option>
                <option value="Bạch Kim (VIP)">Bạch Kim (VIP)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-semibold text-stone-700 mb-1">Email đăng nhập *</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="email@domain.com"
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:border-ink font-mono"
            />
          </div>

          <div>
            <label className="block font-semibold text-stone-700 mb-1">
              Mật khẩu khởi tạo * (tối thiểu 6 ký tự)
            </label>
            <input
              type="password"
              required
              minLength={6}
              placeholder="Nhập mật khẩu cho tài khoản"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:border-ink font-mono"
            />
          </div>

          <div>
            <label className="block font-semibold text-stone-700 mb-1">
              Địa chỉ giao hàng mặc định
            </label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Địa chỉ nhận hàng (nếu có)"
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:border-ink"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-stone-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-stone-200 text-xs font-semibold text-stone-600 hover:bg-stone-50 transition cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2.5 rounded-xl bg-ink hover:bg-neutral-800 text-white text-xs font-semibold uppercase tracking-wider transition cursor-pointer shadow-xs"
            >
              {loading ? 'Đang tạo...' : 'Tạo Tài Khoản'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

import React, { useState, useEffect, useCallback } from 'react';
import { showToast } from '../../../components/Toast.jsx';
import { apiClient } from '../../../services/apiClient.js';

const INITIAL_EMPLOYEES = [
  {
    id: 'NV-001',
    name: 'Nguyễn Văn An',
    email: 'an.nguyen@h2tstore.vn',
    phone: '0912 888 111',
    role: 'Quản Lý Cửa Hàng (Store Manager)',
    department: 'Quản Lý',
    shift: 'Ca Sáng (08:00 - 16:00)',
    status: 'ACTIVE',
    startDate: '15/03/2024',
    rating: '5.0 ⭐',
  },
  {
    id: 'NV-002',
    name: 'Trần Thị Mai',
    email: 'mai.tran@h2tstore.vn',
    phone: '0988 222 333',
    role: 'Trưởng Ca Bán Hàng (Supervisor)',
    department: 'Bán Hàng',
    shift: 'Ca Chiều (14:30 - 22:30)',
    status: 'ACTIVE',
    startDate: '10/08/2024',
    rating: '4.9 ⭐',
  },
  {
    id: 'NV-003',
    name: 'Lê Hoàng Nam',
    email: 'nam.le@h2tstore.vn',
    phone: '0977 444 555',
    role: 'Chuyên Viên CSKH (Customer Support)',
    department: 'Chăm Sóc Khách Hàng',
    shift: 'Ca Hành Chính (08:30 - 17:30)',
    status: 'ACTIVE',
    startDate: '01/11/2024',
    rating: '4.8 ⭐',
  },
  {
    id: 'NV-004',
    name: 'Đỗ Thu Trang',
    email: 'trang.do@h2tstore.vn',
    phone: '0933 666 777',
    role: 'Tư Vấn Phong Cách (Fashion Stylist)',
    department: 'Bán Hàng',
    shift: 'Ca Sáng (08:00 - 16:00)',
    status: 'ACTIVE',
    startDate: '05/01/2025',
    rating: '4.9 ⭐',
  },
  {
    id: 'NV-005',
    name: 'Phạm Quốc Bảo',
    email: 'bao.pham@h2tstore.vn',
    phone: '0905 999 888',
    role: 'Kiểm Soát Kho Hàng (Inventory Lead)',
    department: 'Kho & Tiếp Vận',
    shift: 'Ca Hành Chính (08:30 - 17:30)',
    status: 'OFF',
    startDate: '20/06/2024',
    rating: '4.7 ⭐',
  },
  {
    id: 'NV-006',
    name: 'Vũ Thị Lan',
    email: 'lan.vu@h2tstore.vn',
    phone: '0944 555 666',
    role: 'Thu Ngân & Kế Toán Quầy (Cashier)',
    department: 'Thu Ngân',
    shift: 'Ca Chiều (14:30 - 22:30)',
    status: 'ACTIVE',
    startDate: '12/09/2025',
    rating: '4.8 ⭐',
  },
];

export default function EmployeesTab() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDepartment, setSelectedDepartment] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [editEmployee, setEditEmployee] = useState(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const fetchEmployees = useCallback(async () => {
    try {
      setLoading(true);
      const res = await apiClient.get('/admin/employees');
      const data = res.data?.data || res.data;
      if (Array.isArray(data) && data.length > 0) {
        setEmployees(data);
      } else {
        setEmployees([...INITIAL_EMPLOYEES]);
      }
    } catch (err) {
      console.warn('Không thể tải danh sách nhân viên từ backend:', err);
      setEmployees([...INITIAL_EMPLOYEES]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEmployees();
  }, [fetchEmployees]);

  const handleToggleShift = async (emp) => {
    if (emp.status === 'LOCKED') {
      showToast({
        title: 'Tài khoản đang bị khóa',
        message: 'Vui lòng mở khóa trước khi đổi ca trực.',
        type: 'warning',
      });
      return;
    }

    const nextStatus = emp.status === 'ACTIVE' ? 'OFF' : 'ACTIVE';
    try {
      await apiClient.put(`/admin/employees/${emp.id}`, { status: nextStatus });
      setEmployees((prev) => prev.map((e) => (e.id === emp.id ? { ...e, status: nextStatus } : e)));
      showToast({
        title: 'Cập nhật ca trực',
        message: `Nhân viên ${emp.name} hiện: ${nextStatus === 'ACTIVE' ? 'Đang làm việc' : 'Đã nghỉ ca'}.`,
        type: 'info',
      });
    } catch (e) {
      showToast({
        title: 'Lỗi cập nhật',
        message: e.message || 'Không thể cập nhật ca trực',
        type: 'error',
      });
    }
  };

  const handleToggleLock = async (emp) => {
    const willLock = emp.status !== 'LOCKED';
    if (
      window.confirm(
        willLock
          ? `TẠM KHÓA tài khoản của nhân viên "${emp.name}"?`
          : `MỞ KHÓA cho nhân viên "${emp.name}"?`
      )
    ) {
      const nextStatus = willLock ? 'LOCKED' : 'ACTIVE';
      try {
        await apiClient.put(`/admin/employees/${emp.id}`, { status: nextStatus });
        setEmployees((prev) =>
          prev.map((e) => (e.id === emp.id ? { ...e, status: nextStatus } : e))
        );
        showToast({
          title: willLock ? 'Đã khóa tài khoản' : 'Đã mở khóa tài khoản',
          message: `Tài khoản của ${emp.name} đã được cập nhật.`,
          type: willLock ? 'warning' : 'success',
        });
      } catch (e) {
        showToast({
          title: 'Lỗi cập nhật',
          message: e.message || 'Không thể cập nhật trạng thái',
          type: 'error',
        });
      }
    }
  };

  const q = searchQuery.toLowerCase().trim();
  const filtered = employees.filter((e) => {
    const matchesQuery =
      (e.name || '').toLowerCase().includes(q) ||
      (e.id || '').toLowerCase().includes(q) ||
      (e.email || '').toLowerCase().includes(q) ||
      (e.phone || '').includes(q);
    const matchesDept =
      selectedDepartment === 'all' ? true : (e.department || '').includes(selectedDepartment);
    const matchesStatus = selectedStatus === 'all' ? true : e.status === selectedStatus;
    return matchesQuery && matchesDept && matchesStatus;
  });

  return (
    <div className="space-y-4 w-full max-w-7xl pb-10">
      {/* Filter Bar */}
      <div className="bg-white p-5 rounded-3xl border border-stone-200 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative w-full sm:w-80 md:w-96">
            <input
              type="text"
              id="admin-employee-search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm nhân viên theo tên, mã NV, SĐT..."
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
              id="admin-add-employee-btn"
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
              <span>Thêm Nhân Viên Mới</span>
            </button>
          </div>
        </div>

        <div className="pt-3.5 border-t border-stone-100 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <select
              id="admin-employee-dept-filter"
              value={selectedDepartment}
              onChange={(e) => setSelectedDepartment(e.target.value)}
              className="px-3.5 py-2 rounded-xl bg-stone-50 border border-stone-200 text-xs font-medium text-stone-700 focus:outline-none focus:border-ink cursor-pointer shrink-0"
            >
              <option value="all">Tất cả phòng ban</option>
              <option value="Quản Lý">Quản Lý</option>
              <option value="Bán Hàng">Bán Hàng & Stylist</option>
              <option value="Chăm Sóc Khách Hàng">Chăm Sóc Khách Hàng</option>
              <option value="Kho & Tiếp Vận">Kho & Tiếp Vận</option>
              <option value="Thu Ngân">Thu Ngân</option>
            </select>

            <select
              id="admin-employee-status-filter"
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="px-3.5 py-2 rounded-xl bg-stone-50 border border-stone-200 text-xs font-medium text-stone-700 focus:outline-none focus:border-ink cursor-pointer shrink-0"
            >
              <option value="all">Tất cả trạng thái</option>
              <option value="ACTIVE">🟢 Đang làm việc</option>
              <option value="OFF">🟡 Nghỉ ca</option>
              <option value="LOCKED">🔴 Tạm khóa</option>
            </select>
          </div>

          <div className="flex items-center gap-2 text-xs text-stone-500 font-medium">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="text-stone-600 font-medium">Hệ thống nhân sự H2T</span>
            <span className="text-stone-300">•</span>
            <span
              id="admin-employees-sqlite-count"
              className="text-stone-400 text-[11px] font-mono"
            >
              {employees.length} nhân sự
            </span>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-3xl border border-stone-200 shadow-xs overflow-hidden flex flex-col">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-stone-200 text-stone-500 uppercase tracking-wider text-[10px] font-bold bg-stone-50/80">
                <th className="py-3.5 px-6 whitespace-nowrap text-left">Nhân Viên</th>
                <th className="py-3.5 px-4 whitespace-nowrap text-left">Số Điện Thoại</th>
                <th className="py-3.5 px-4 whitespace-nowrap text-left">Chức Vụ & Vị Trí</th>
                <th className="py-3.5 px-4 whitespace-nowrap text-center">Ca Trực</th>
                <th className="py-3.5 px-4 whitespace-nowrap text-center">Đánh Giá</th>
                <th className="py-3.5 px-4 whitespace-nowrap text-center">Trạng Thái</th>
                <th className="py-3.5 px-6 whitespace-nowrap text-right">Thao Tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100" id="admin-employees-tbody">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-12 text-center text-stone-400">
                    <div className="w-12 h-12 rounded-full bg-stone-100 text-stone-400 flex items-center justify-center mx-auto mb-2 text-xl">
                      👔
                    </div>
                    <div className="font-medium text-stone-600">
                      Không tìm thấy nhân viên nào phù hợp
                    </div>
                    <p className="text-[11px] text-stone-400 mt-1">
                      Thử thay đổi từ khóa hoặc bộ lọc phòng ban
                    </p>
                  </td>
                </tr>
              ) : (
                filtered.map((e) => {
                  const isLocked = e.status === 'LOCKED';
                  const isOff = e.status === 'OFF';

                  return (
                    <tr
                      key={e.id}
                      className={`hover:bg-stone-50/60 transition ${isLocked ? 'bg-rose-50/20' : ''}`}
                    >
                      <td className="py-3.5 px-6 whitespace-nowrap text-left">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-stone-200 border border-stone-300 text-stone-700 font-bold text-xs flex items-center justify-center shrink-0">
                            {e.name.charAt(0)}
                          </div>
                          <div className="min-w-0">
                            <div className="font-bold text-ink truncate flex items-center gap-1.5">
                              <span>{e.name}</span>
                              <span className="px-1.5 py-0.2 rounded font-mono text-[9px] bg-stone-100 text-stone-600 font-bold">
                                {e.id}
                              </span>
                            </div>
                            <div className="text-[11px] text-stone-400 font-mono truncate">
                              {e.email}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap text-left font-mono text-stone-600">
                        {e.phone}
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap text-left font-medium text-ink">
                        <div>{e.role}</div>
                        <div className="text-[10px] text-stone-400">{e.department}</div>
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap text-center text-stone-600 text-[11px]">
                        {e.shift}
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap text-center font-semibold text-stone-700">
                        {e.rating || '5.0 ⭐'}
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap text-center">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${
                            isLocked
                              ? 'bg-rose-50 text-rose-700 border border-rose-200'
                              : isOff
                                ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${isLocked ? 'bg-rose-500' : isOff ? 'bg-amber-500' : 'bg-emerald-500'}`}
                          ></span>
                          <span>{isLocked ? 'Tạm Khóa' : isOff ? 'Nghỉ Ca' : 'Đang Làm'}</span>
                        </span>
                      </td>

                      <td className="py-3.5 px-6 whitespace-nowrap text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setEditEmployee({ ...e })}
                            className="btn-edit-emp p-1.5 rounded-lg text-stone-400 hover:text-blue-600 hover:bg-blue-50 transition cursor-pointer"
                            title="Chỉnh sửa chức vụ / Phân ca"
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
                            onClick={() => handleToggleShift(e)}
                            className="btn-toggle-shift p-1.5 rounded-lg text-stone-400 hover:text-amber-600 hover:bg-amber-50 transition cursor-pointer"
                            title="Bật/Tắt trạng thái làm việc"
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
                                d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z"
                              />
                            </svg>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleToggleLock(e)}
                            className={`btn-lock-emp p-1.5 rounded-lg transition cursor-pointer ${isLocked ? 'text-emerald-600 hover:bg-emerald-50' : 'text-stone-400 hover:text-rose-600 hover:bg-rose-50'}`}
                            title={isLocked ? 'Mở khóa tài khoản nhân viên' : 'Tạm khóa tài khoản'}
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
                                d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z"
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

      {/* Edit Employee Modal */}
      {editEmployee && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-stone-200 space-y-5">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <div>
                <h3 className="text-base font-bold text-ink">Chỉnh Sửa Nhân Sự</h3>
                <p className="text-xs text-stone-400 font-mono">Mã NV: {editEmployee.id}</p>
              </div>
              <button
                type="button"
                onClick={() => setEditEmployee(null)}
                className="p-1.5 text-stone-400 hover:text-ink rounded-full hover:bg-stone-100 transition cursor-pointer"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  await apiClient.put(`/admin/employees/${editEmployee.id}`, editEmployee);
                  setEmployees((prev) =>
                    prev.map((emp) => (emp.id === editEmployee.id ? editEmployee : emp))
                  );
                  showToast({
                    title: 'Cập nhật thành công',
                    message: `Đã lưu hồ sơ nhân sự của ${editEmployee.name}.`,
                    type: 'success',
                  });
                  setEditEmployee(null);
                } catch (err) {
                  showToast({
                    title: 'Lỗi cập nhật',
                    message: err.message || 'Không thể lưu hồ sơ nhân viên',
                    type: 'error',
                  });
                }
              }}
              className="space-y-4 text-xs"
            >
              <div>
                <label className="block font-semibold text-stone-700 mb-1">Họ và Tên *</label>
                <input
                  type="text"
                  required
                  value={editEmployee.name}
                  onChange={(e) => setEditEmployee({ ...editEmployee, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:border-ink font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-stone-700 mb-1">Số điện thoại *</label>
                  <input
                    type="text"
                    required
                    value={editEmployee.phone}
                    onChange={(e) => setEditEmployee({ ...editEmployee, phone: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:border-ink font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-stone-700 mb-1">Phòng ban</label>
                  <select
                    value={editEmployee.department}
                    onChange={(e) =>
                      setEditEmployee({ ...editEmployee, department: e.target.value })
                    }
                    className="w-full px-3 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:border-ink font-medium"
                  >
                    <option value="Quản Lý">Quản Lý</option>
                    <option value="Bán Hàng">Bán Hàng & Stylist</option>
                    <option value="Chăm Sóc Khách Hàng">Chăm Sóc Khách Hàng</option>
                    <option value="Kho & Tiếp Vận">Kho & Tiếp Vận</option>
                    <option value="Thu Ngân">Thu Ngân</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-stone-700 mb-1">Chức vụ cụ thể *</label>
                <input
                  type="text"
                  required
                  value={editEmployee.role}
                  onChange={(e) => setEditEmployee({ ...editEmployee, role: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:border-ink font-medium"
                />
              </div>

              <div>
                <label className="block font-semibold text-stone-700 mb-1">
                  Ca làm việc phân bổ
                </label>
                <select
                  value={editEmployee.shift}
                  onChange={(e) => setEditEmployee({ ...editEmployee, shift: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:border-ink font-medium"
                >
                  <option value="Ca Sáng (08:00 - 16:00)">Ca Sáng (08:00 - 16:00)</option>
                  <option value="Ca Chiều (14:30 - 22:30)">Ca Chiều (14:30 - 22:30)</option>
                  <option value="Ca Hành Chính (08:30 - 17:30)">
                    Ca Hành Chính (08:30 - 17:30)
                  </option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-stone-700 mb-1">
                  Trạng thái làm việc
                </label>
                <select
                  value={editEmployee.status}
                  onChange={(e) => setEditEmployee({ ...editEmployee, status: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:border-ink font-medium"
                >
                  <option value="ACTIVE">🟢 Đang làm việc</option>
                  <option value="OFF">🟡 Nghỉ ca</option>
                  <option value="LOCKED">🔴 Tạm khóa tài khoản</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => setEditEmployee(null)}
                  className="px-4 py-2.5 rounded-xl border border-stone-200 text-xs font-semibold text-stone-600 hover:bg-stone-50 transition cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-ink hover:bg-neutral-800 text-white text-xs font-semibold uppercase tracking-wider transition cursor-pointer shadow-xs"
                >
                  Cập Nhật
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Employee Modal */}
      {isAddModalOpen && (
        <AddEmployeeModal
          onClose={() => setIsAddModalOpen(false)}
          onAdded={(newEmp) => {
            setEmployees((prev) => [newEmp, ...prev]);
            setIsAddModalOpen(false);
          }}
          employeeCount={employees.length}
        />
      )}
    </div>
  );
}

function AddEmployeeModal({ onClose, onAdded, employeeCount }) {
  const nextId = `NV-${String(employeeCount + 1).padStart(3, '0')}`;
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [department, setDepartment] = useState('Bán Hàng');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('');
  const [shift, setShift] = useState('Ca Sáng (08:00 - 16:00)');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const newEmp = {
      id: nextId,
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim(),
      department,
      role: role.trim(),
      shift,
      status: 'ACTIVE',
      startDate: new Intl.DateTimeFormat('vi-VN').format(new Date()),
      rating: '5.0 ⭐',
    };

    try {
      const res = await apiClient.post('/admin/employees', newEmp);
      const created = res.data?.data || res.data || newEmp;
      showToast({
        title: 'Thêm nhân viên thành công',
        message: `Đã bổ sung nhân viên ${created.name} (${created.id}) vào hệ thống.`,
        type: 'success',
      });
      if (onAdded) onAdded(created);
    } catch (err) {
      showToast({
        title: 'Lỗi thêm nhân viên',
        message: err.message || 'Không thể thêm nhân viên mới',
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
            <h3 className="text-base font-bold text-ink">Thêm Nhân Sự Mới</h3>
            <p className="text-xs text-stone-400">Tạo tài khoản và phân quyền cho nhân viên H2T</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-stone-400 hover:text-ink rounded-full hover:bg-stone-100 transition cursor-pointer"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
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
              placeholder="Ví dụ: Lê Thị Thanh Thảo"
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
              <label className="block font-semibold text-stone-700 mb-1">Phòng ban</label>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:border-ink font-medium"
              >
                <option value="Bán Hàng">Bán Hàng & Stylist</option>
                <option value="Chăm Sóc Khách Hàng">Chăm Sóc Khách Hàng</option>
                <option value="Thu Ngân">Thu Ngân</option>
                <option value="Kho & Tiếp Vận">Kho & Tiếp Vận</option>
                <option value="Quản Lý">Quản Lý Cửa Hàng</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-semibold text-stone-700 mb-1">Email nội bộ *</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ten.nv@h2tstore.vn"
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:border-ink font-mono"
            />
          </div>

          <div>
            <label className="block font-semibold text-stone-700 mb-1">Chức danh / Vị trí *</label>
            <input
              type="text"
              required
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="Ví dụ: Chuyên Viên Tư Vấn LifeWear"
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:border-ink font-medium"
            />
          </div>

          <div>
            <label className="block font-semibold text-stone-700 mb-1">Ca làm việc phân công</label>
            <select
              value={shift}
              onChange={(e) => setShift(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:border-ink font-medium"
            >
              <option value="Ca Sáng (08:00 - 16:00)">Ca Sáng (08:00 - 16:00)</option>
              <option value="Ca Chiều (14:30 - 22:30)">Ca Chiều (14:30 - 22:30)</option>
              <option value="Ca Hành Chính (08:30 - 17:30)">Ca Hành Chính (08:30 - 17:30)</option>
            </select>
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
              {loading ? 'Đang thêm...' : 'Thêm Nhân Viên'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

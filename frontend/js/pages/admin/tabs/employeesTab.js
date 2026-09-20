/**
 * H2T LifeWear - Admin Staff & Employee Management Tab
 * Quản lý danh sách nhân viên, phân quyền chức vụ, ca trực và trạng thái làm việc
 */

import { showToast } from "../../../components/toastNotification.js";

const STORAGE_KEY_EMPLOYEES = "h2t_admin_employees_list";

const INITIAL_EMPLOYEES = [
  {
    id: "NV-001",
    name: "Nguyễn Văn An",
    email: "an.nguyen@h2tstore.vn",
    phone: "0912 888 111",
    role: "Quản Lý Cửa Hàng (Store Manager)",
    department: "Quản Lý",
    shift: "Ca Sáng (08:00 - 16:00)",
    status: "ACTIVE", // 'ACTIVE' (Đang làm việc) | 'OFF' (Nghỉ ca) | 'LOCKED' (Tạm khóa)
    startDate: "15/03/2024",
    rating: "5.0 ⭐",
  },
  {
    id: "NV-002",
    name: "Trần Thị Mai",
    email: "mai.tran@h2tstore.vn",
    phone: "0988 222 333",
    role: "Trưởng Ca Bán Hàng (Supervisor)",
    department: "Bán Hàng",
    shift: "Ca Chiều (14:30 - 22:30)",
    status: "ACTIVE",
    startDate: "10/08/2024",
    rating: "4.9 ⭐",
  },
  {
    id: "NV-003",
    name: "Lê Hoàng Nam",
    email: "nam.le@h2tstore.vn",
    phone: "0977 444 555",
    role: "Chuyên Viên CSKH (Customer Support)",
    department: "Chăm Sóc Khách Hàng",
    shift: "Ca Hành Chính (08:30 - 17:30)",
    status: "ACTIVE",
    startDate: "01/11/2024",
    rating: "4.8 ⭐",
  },
  {
    id: "NV-004",
    name: "Đỗ Thu Trang",
    email: "trang.do@h2tstore.vn",
    phone: "0933 666 777",
    role: "Tư Vấn Phong Cách (Fashion Stylist)",
    department: "Bán Hàng",
    shift: "Ca Sáng (08:00 - 16:00)",
    status: "ACTIVE",
    startDate: "05/01/2025",
    rating: "4.9 ⭐",
  },
  {
    id: "NV-005",
    name: "Phạm Quốc Bảo",
    email: "bao.pham@h2tstore.vn",
    phone: "0905 999 888",
    role: "Kiểm Soát Kho Hàng (Inventory Lead)",
    department: "Kho & Tiếp Vận",
    shift: "Ca Hành Chính (08:30 - 17:30)",
    status: "OFF",
    startDate: "20/06/2024",
    rating: "4.7 ⭐",
  },
  {
    id: "NV-006",
    name: "Vũ Thị Lan",
    email: "lan.vu@h2tstore.vn",
    phone: "0944 555 666",
    role: "Thu Ngân & Kế Toán Quầy (Cashier)",
    department: "Thu Ngân",
    shift: "Ca Chiều (14:30 - 22:30)",
    status: "ACTIVE",
    startDate: "12/09/2025",
    rating: "4.8 ⭐",
  },
];

function getStoredEmployees() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_EMPLOYEES);
    if (!raw) {
      localStorage.setItem(
        STORAGE_KEY_EMPLOYEES,
        JSON.stringify(INITIAL_EMPLOYEES),
      );
      return [...INITIAL_EMPLOYEES];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0
      ? parsed
      : [...INITIAL_EMPLOYEES];
  } catch (err) {
    return [...INITIAL_EMPLOYEES];
  }
}

function saveEmployees(list) {
  try {
    localStorage.setItem(STORAGE_KEY_EMPLOYEES, JSON.stringify(list));
  } catch (err) {
    console.error("Lỗi khi lưu danh sách nhân viên:", err);
  }
}

export const employeesTab = {
  render(container) {
    if (!container) return;

    let employees = getStoredEmployees();
    let selectedDepartment = "all";
    let selectedStatus = "all";
    let searchQuery = "";

    function recalculateStats() {
      const countText = container.querySelector("#admin-employees-count-text");
      if (countText) countText.textContent = `Hiển thị danh sách nhân sự (${employees.length} thành viên)`;
    }

    container.innerHTML = `
      <div class="space-y-4 w-full max-w-7xl pb-10">
        
        <!-- Action & Filter Bar: Bố cục 2 hàng cân đối chuẩn UI/UX Pro Max -->
        <div class="bg-white p-5 rounded-3xl border border-stone-200 shadow-xs space-y-4">
          
          <!-- Hàng 1: Tìm kiếm nhân viên (trái) & Nút Thêm mới (phải) -->
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <!-- Search input -->
            <div class="relative w-full sm:w-80 md:w-96">
              <input 
                type="text" 
                id="admin-employee-search" 
                placeholder="Tìm nhân viên theo tên, mã NV, SĐT..." 
                class="w-full pl-9 pr-4 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-xs font-medium text-ink placeholder:text-stone-400 focus:outline-none focus:border-ink focus:bg-white focus:ring-1 focus:ring-ink/10 transition" 
                style="padding-left: 38px !important;"
              />
              <svg class="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
              </svg>
            </div>

            <!-- Nút hành động: Thêm Nhân Viên Mới -->
            <div class="flex items-center gap-2.5 shrink-0">
              <button 
                type="button" 
                id="admin-add-employee-btn"
                class="px-5 py-2.5 rounded-xl bg-ink hover:bg-neutral-800 text-white text-xs font-semibold flex items-center justify-center gap-2 shadow-xs transition cursor-pointer active:scale-95 whitespace-nowrap"
              >
                <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15"/></svg>
                <span>Thêm Nhân Viên Mới</span>
              </button>
            </div>
          </div>

          <!-- Hàng 2: Bộ lọc phòng ban & trạng thái (trái) & Trạng thái SQLite (phải) -->
          <div class="pt-3.5 border-t border-stone-100 flex flex-wrap items-center justify-between gap-3">
            <div class="flex flex-wrap items-center gap-2.5">
              <!-- Department Filter -->
              <select id="admin-employee-dept-filter" class="px-3.5 py-2 rounded-xl bg-stone-50 border border-stone-200 text-xs font-medium text-stone-700 focus:outline-none focus:border-ink cursor-pointer shrink-0">
                <option value="all">Tất cả phòng ban</option>
                <option value="Quản Lý">Quản Lý</option>
                <option value="Bán Hàng">Bán Hàng & Stylist</option>
                <option value="Chăm Sóc Khách Hàng">Chăm Sóc Khách Hàng</option>
                <option value="Kho & Tiếp Vận">Kho & Tiếp Vận</option>
                <option value="Thu Ngân">Thu Ngân</option>
              </select>

              <!-- Status Filter -->
              <select id="admin-employee-status-filter" class="px-3.5 py-2 rounded-xl bg-stone-50 border border-stone-200 text-xs font-medium text-stone-700 focus:outline-none focus:border-ink cursor-pointer shrink-0">
                <option value="all">Tất cả trạng thái</option>
                <option value="ACTIVE">🟢 Đang làm việc</option>
                <option value="OFF">🟡 Nghỉ ca</option>
                <option value="LOCKED">🔴 Tạm khóa</option>
              </select>
            </div>

            <!-- Live SQLite Status with Pulsing Dot -->
            <div class="flex items-center gap-2 text-xs text-stone-500 font-medium">
              <span class="relative flex h-2 w-2">
                <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span class="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span class="text-stone-600 font-medium">Hệ thống nhân sự H2T</span>
              <span class="text-stone-300">•</span>
              <span class="text-stone-400 text-[11px] font-mono">${employees.length} nhân sự</span>
            </div>
          </div>

        </div>

        <!-- Employees Table -->
        <div class="bg-white rounded-3xl border border-stone-200 shadow-xs overflow-hidden flex flex-col">
          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs border-collapse">
              <thead>
                <tr class="border-b border-stone-200 text-stone-500 uppercase tracking-wider text-[10px] font-bold bg-stone-50/80">
                  <th class="py-3.5 px-6 whitespace-nowrap text-left">Nhân Viên</th>
                  <th class="py-3.5 px-4 whitespace-nowrap text-left">Số Điện Thoại</th>
                  <th class="py-3.5 px-4 whitespace-nowrap text-left">Chức Vụ & Vị Trí</th>
                  <th class="py-3.5 px-4 whitespace-nowrap text-center">Ca Trực</th>
                  <th class="py-3.5 px-4 whitespace-nowrap text-center">Đánh Giá</th>
                  <th class="py-3.5 px-4 whitespace-nowrap text-center">Trạng Thái</th>
                  <th class="py-3.5 px-6 whitespace-nowrap text-right">Thao Tác</th>
                </tr>
              <tbody class="divide-y divide-stone-100" id="admin-employees-tbody">
                <!-- Rendered dynamically -->
              </tbody>
            </table>
          </div>
        </div>

        <!-- Modal Container -->
        <div id="employee-modal-container"></div>

      </div>
    `;

    const tbody = container.querySelector("#admin-employees-tbody");
    const modalContainer = container.querySelector("#employee-modal-container");

    function renderRows() {
      if (!tbody) return;

      const q = searchQuery.toLowerCase();
      const filtered = employees.filter((e) => {
        const matchesQuery =
          (e.name || "").toLowerCase().includes(q) ||
          (e.id || "").toLowerCase().includes(q) ||
          (e.email || "").toLowerCase().includes(q) ||
          (e.phone || "").includes(q);
        const matchesDept =
          selectedDepartment === "all"
            ? true
            : (e.department || "").includes(selectedDepartment);
        const matchesStatus =
          selectedStatus === "all" ? true : e.status === selectedStatus;
        return matchesQuery && matchesDept && matchesStatus;
      });

      if (filtered.length === 0) {
        tbody.innerHTML = `
          <tr>
            <td colspan="7" class="py-12 text-center text-stone-400">
              <div class="w-12 h-12 rounded-full bg-stone-100 text-stone-400 flex items-center justify-center mx-auto mb-2 text-xl">👔</div>
              <div class="font-medium text-stone-600">Không tìm thấy nhân viên nào phù hợp</div>
              <p class="text-[11px] text-stone-400 mt-1">Thử thay đổi từ khóa hoặc bộ lọc phòng ban</p>
            </td>
          </tr>
        `;
        return;
      }

      tbody.innerHTML = filtered
        .map((e) => {
          const isLocked = e.status === "LOCKED";
          const isOff = e.status === "OFF";

          return `
          <tr class="hover:bg-stone-50/60 transition ${isLocked ? "bg-rose-50/20" : ""}">
            <!-- 1. Tên & Avatar -->
            <td class="py-3.5 px-6 whitespace-nowrap text-left">
              <div class="flex items-center gap-3">
                <div class="w-8 h-8 rounded-full bg-stone-200 border border-stone-300 text-stone-700 font-bold text-xs flex items-center justify-center shrink-0">
                  ${e.name.charAt(0)}
                </div>
                <div class="min-w-0">
                  <div class="font-bold text-ink truncate flex items-center gap-1.5">
                    <span>${e.name}</span>
                    <span class="px-1.5 py-0.2 rounded font-mono text-[9px] bg-stone-100 text-stone-600 font-bold">${e.id}</span>
                  </div>
                  <div class="text-[11px] text-stone-400 font-mono truncate">${e.email}</div>
                </div>
              </div>
            </td>

            <!-- 2. SĐT -->
            <td class="py-3.5 px-4 whitespace-nowrap text-left font-mono text-stone-600">${e.phone}</td>

            <!-- 3. Chức vụ -->
            <td class="py-3.5 px-4 whitespace-nowrap text-left font-medium text-ink">
              <div>${e.role}</div>
              <div class="text-[10px] text-stone-400">${e.department}</div>
            </td>

            <!-- 4. Ca trực -->
            <td class="py-3.5 px-4 whitespace-nowrap text-center text-stone-600 text-[11px]">
              ${e.shift}
            </td>

            <!-- 5. Đánh giá -->
            <td class="py-3.5 px-4 whitespace-nowrap text-center font-semibold text-stone-700">
              ${e.rating || "5.0 ⭐"}
            </td>

            <!-- 6. Trạng thái -->
            <td class="py-3.5 px-4 whitespace-nowrap text-center">
              <span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${
                isLocked
                  ? "bg-rose-50 text-rose-700 border border-rose-200"
                  : isOff
                    ? "bg-amber-50 text-amber-700 border border-amber-200"
                    : "bg-emerald-50 text-emerald-700 border border-emerald-200"
              }">
                <span class="w-1.5 h-1.5 rounded-full ${isLocked ? "bg-rose-500" : isOff ? "bg-amber-500" : "bg-emerald-500"}"></span>
                <span>${isLocked ? "Tạm Khóa" : isOff ? "Nghỉ Ca" : "Đang Làm"}</span>
              </span>
            </td>

            <!-- 7. Thao tác -->
            <td class="py-3.5 px-6 whitespace-nowrap text-right">
              <div class="inline-flex items-center gap-1.5">
                <!-- Sửa -->
                <button 
                  type="button" 
                  class="btn-edit-emp p-1.5 rounded-lg text-stone-400 hover:text-blue-600 hover:bg-blue-50 transition cursor-pointer" 
                  data-emp-id="${e.id}" 
                  title="Chỉnh sửa chức vụ / Phân ca"
                >
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10"/></svg>
                </button>

                <!-- Đổi trạng thái trực -->
                <button 
                  type="button" 
                  class="btn-toggle-shift p-1.5 rounded-lg text-stone-400 hover:text-amber-600 hover:bg-amber-50 transition cursor-pointer" 
                  data-emp-id="${e.id}" 
                  title="Bật/Tắt trạng thái làm việc"
                >
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                </button>

                <!-- Khóa / Mở khóa -->
                <button 
                  type="button" 
                  class="btn-lock-emp p-1.5 rounded-lg ${isLocked ? "text-emerald-600 hover:bg-emerald-50" : "text-stone-400 hover:text-rose-600 hover:bg-rose-50"} transition cursor-pointer" 
                  data-emp-id="${e.id}" 
                  title="${isLocked ? "Mở khóa tài khoản nhân viên" : "Tạm khóa tài khoản"}"
                >
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z"/></svg>
                </button>
              </div>
            </td>
          </tr>
        `;
        })
        .join("");

      attachRowActions();
    }

    function attachRowActions() {
      // 1. Chỉnh sửa nhân viên
      tbody.querySelectorAll(".btn-edit-emp").forEach((btn) => {
        btn.onclick = () => {
          const id = btn.getAttribute("data-emp-id");
          const emp = employees.find((e) => e.id === id);
          if (emp) openEditEmployeeModal(emp);
        };
      });

      // 2. Chuyển trạng thái ca trực (Đang làm <-> Nghỉ ca)
      tbody.querySelectorAll(".btn-toggle-shift").forEach((btn) => {
        btn.onclick = () => {
          const id = btn.getAttribute("data-emp-id");
          const emp = employees.find((e) => e.id === id);
          if (!emp) return;

          if (emp.status === "LOCKED") {
            showToast({
              title: "Tài khoản đang bị khóa",
              message: "Vui lòng mở khóa trước khi đổi ca trực.",
              type: "warning",
            });
            return;
          }

          emp.status = emp.status === "ACTIVE" ? "OFF" : "ACTIVE";
          saveEmployees(employees);
          recalculateStats();
          renderRows();

          showToast({
            title: "Cập nhật ca trực",
            message: `Nhân viên ${emp.name} hiện: ${emp.status === "ACTIVE" ? "Đang làm việc" : "Đã nghỉ ca"}.`,
            type: "info",
          });
        };
      });

      // 3. Khóa / Mở khóa tài khoản nhân viên
      tbody.querySelectorAll(".btn-lock-emp").forEach((btn) => {
        btn.onclick = () => {
          const id = btn.getAttribute("data-emp-id");
          const emp = employees.find((e) => e.id === id);
          if (!emp) return;

          const willLock = emp.status !== "LOCKED";
          if (
            confirm(
              willLock
                ? `TẠM KHÓA tài khoản của nhân viên "${emp.name}"?`
                : `MỞ KHÓA cho nhân viên "${emp.name}"?`,
            )
          ) {
            emp.status = willLock ? "LOCKED" : "ACTIVE";
            saveEmployees(employees);
            recalculateStats();
            renderRows();

            showToast({
              title: willLock ? "Đã khóa tài khoản" : "Đã mở khóa tài khoản",
              message: `Tài khoản của ${emp.name} đã được cập nhật.`,
              type: willLock ? "warning" : "success",
            });
          }
        };
      });
    }

    // Modal: Chỉnh sửa nhân viên
    function openEditEmployeeModal(emp) {
      if (!modalContainer) return;

      modalContainer.innerHTML = `
        <div class="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in">
          <div class="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-stone-200 space-y-5">
            <div class="flex items-center justify-between border-b border-stone-100 pb-3">
              <div>
                <h3 class="text-base font-bold text-ink">Chỉnh Sửa Nhân Sự</h3>
                <p class="text-xs text-stone-400 font-mono">Mã NV: ${emp.id}</p>
              </div>
              <button type="button" id="close-emp-modal" class="p-1.5 text-stone-400 hover:text-ink rounded-full hover:bg-stone-100 transition cursor-pointer">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>
              </button>
            </div>

            <form id="form-edit-emp" class="space-y-4 text-xs">
              <div>
                <label class="block font-semibold text-stone-700 mb-1">Họ và Tên *</label>
                <input type="text" id="edit-emp-name" required value="${emp.name}" class="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:border-ink font-medium" />
              </div>

              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="block font-semibold text-stone-700 mb-1">Số điện thoại *</label>
                  <input type="text" id="edit-emp-phone" required value="${emp.phone}" class="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:border-ink font-mono" />
                </div>
                <div>
                  <label class="block font-semibold text-stone-700 mb-1">Phòng ban</label>
                  <select id="edit-emp-dept" class="w-full px-3 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:border-ink font-medium">
                    <option value="Quản Lý" ${emp.department === "Quản Lý" ? "selected" : ""}>Quản Lý</option>
                    <option value="Bán Hàng" ${emp.department === "Bán Hàng" ? "selected" : ""}>Bán Hàng & Stylist</option>
                    <option value="Chăm Sóc Khách Hàng" ${emp.department.includes("Chăm Sóc") ? "selected" : ""}>Chăm Sóc Khách Hàng</option>
                    <option value="Kho & Tiếp Vận" ${emp.department.includes("Kho") ? "selected" : ""}>Kho & Tiếp Vận</option>
                    <option value="Thu Ngân" ${emp.department === "Thu Ngân" ? "selected" : ""}>Thu Ngân</option>
                  </select>
                </div>
              </div>

              <div>
                <label class="block font-semibold text-stone-700 mb-1">Chức vụ cụ thể *</label>
                <input type="text" id="edit-emp-role" required value="${emp.role}" class="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:border-ink font-medium" />
              </div>

              <div>
                <label class="block font-semibold text-stone-700 mb-1">Ca làm việc phân bổ</label>
                <select id="edit-emp-shift" class="w-full px-3 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:border-ink font-medium">
                  <option value="Ca Sáng (08:00 - 16:00)" ${emp.shift.includes("Ca Sáng") ? "selected" : ""}>Ca Sáng (08:00 - 16:00)</option>
                  <option value="Ca Chiều (14:30 - 22:30)" ${emp.shift.includes("Ca Chiều") ? "selected" : ""}>Ca Chiều (14:30 - 22:30)</option>
                  <option value="Ca Hành Chính (08:30 - 17:30)" ${emp.shift.includes("Hành Chính") ? "selected" : ""}>Ca Hành Chính (08:30 - 17:30)</option>
                </select>
              </div>

              <div>
                <label class="block font-semibold text-stone-700 mb-1">Trạng thái làm việc</label>
                <select id="edit-emp-status" class="w-full px-3 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:border-ink font-medium">
                  <option value="ACTIVE" ${emp.status === "ACTIVE" ? "selected" : ""}>🟢 Đang làm việc</option>
                  <option value="OFF" ${emp.status === "OFF" ? "selected" : ""}>🟡 Nghỉ ca</option>
                  <option value="LOCKED" ${emp.status === "LOCKED" ? "selected" : ""}>🔴 Tạm khóa tài khoản</option>
                </select>
              </div>

              <div class="flex justify-end gap-2 pt-2 border-t border-stone-100">
                <button type="button" id="btn-cancel-edit-emp" class="px-4 py-2.5 rounded-xl border border-stone-200 text-xs font-semibold text-stone-600 hover:bg-stone-50 transition cursor-pointer">
                  Hủy
                </button>
                <button type="submit" class="px-5 py-2.5 rounded-xl bg-ink hover:bg-neutral-800 text-white text-xs font-semibold uppercase tracking-wider transition cursor-pointer shadow-xs">
                  Cập Nhật
                </button>
              </div>
            </form>
          </div>
        </div>
      `;

      modalContainer.querySelector("#close-emp-modal").onclick = () =>
        (modalContainer.innerHTML = "");
      modalContainer.querySelector("#btn-cancel-edit-emp").onclick = () =>
        (modalContainer.innerHTML = "");

      const form = modalContainer.querySelector("#form-edit-emp");
      form.onsubmit = (e) => {
        e.preventDefault();
        emp.name = modalContainer.querySelector("#edit-emp-name").value.trim();
        emp.phone = modalContainer
          .querySelector("#edit-emp-phone")
          .value.trim();
        emp.department = modalContainer.querySelector("#edit-emp-dept").value;
        emp.role = modalContainer.querySelector("#edit-emp-role").value.trim();
        emp.shift = modalContainer.querySelector("#edit-emp-shift").value;
        emp.status = modalContainer.querySelector("#edit-emp-status").value;

        saveEmployees(employees);
        recalculateStats();
        renderRows();
        modalContainer.innerHTML = "";

        showToast({
          title: "Cập nhật thành công",
          message: `Đã lưu hồ sơ nhân sự của ${emp.name}.`,
          type: "success",
        });
      };
    }

    // Modal: Thêm nhân viên mới
    function openAddEmployeeModal() {
      if (!modalContainer) return;

      const nextId = `NV-${String(employees.length + 1).padStart(3, "0")}`;

      modalContainer.innerHTML = `
        <div class="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in">
          <div class="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-stone-200 space-y-5">
            <div class="flex items-center justify-between border-b border-stone-100 pb-3">
              <div>
                <h3 class="text-base font-bold text-ink">Thêm Nhân Sự Mới</h3>
                <p class="text-xs text-stone-400">Tạo tài khoản và phân quyền cho nhân viên H2T</p>
              </div>
              <button type="button" id="close-add-emp-modal" class="p-1.5 text-stone-400 hover:text-ink rounded-full hover:bg-stone-100 transition cursor-pointer">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>
              </button>
            </div>

            <form id="form-add-emp" class="space-y-4 text-xs">
              <div>
                <label class="block font-semibold text-stone-700 mb-1">Họ và Tên *</label>
                <input type="text" id="add-emp-name" required placeholder="Ví dụ: Lê Thị Thanh Thảo" class="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:border-ink font-medium" />
              </div>

              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="block font-semibold text-stone-700 mb-1">Số điện thoại *</label>
                  <input type="text" id="add-emp-phone" required placeholder="09xx xxx xxx" class="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:border-ink font-mono" />
                </div>
                <div>
                  <label class="block font-semibold text-stone-700 mb-1">Phòng ban</label>
                  <select id="add-emp-dept" class="w-full px-3 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:border-ink font-medium">
                    <option value="Bán Hàng">Bán Hàng & Stylist</option>
                    <option value="Chăm Sóc Khách Hàng">Chăm Sóc Khách Hàng</option>
                    <option value="Thu Ngân">Thu Ngân</option>
                    <option value="Kho & Tiếp Vận">Kho & Tiếp Vận</option>
                    <option value="Quản Lý">Quản Lý Cửa Hàng</option>
                  </select>
                </div>
              </div>

              <div>
                <label class="block font-semibold text-stone-700 mb-1">Email nội bộ *</label>
                <input type="email" id="add-emp-email" required placeholder="ten.nv@h2tstore.vn" class="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:border-ink font-mono" />
              </div>

              <div>
                <label class="block font-semibold text-stone-700 mb-1">Chức danh / Vị trí *</label>
                <input type="text" id="add-emp-role" required placeholder="Ví dụ: Chuyên Viên Tư Vấn LifeWear" class="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:border-ink font-medium" />
              </div>

              <div>
                <label class="block font-semibold text-stone-700 mb-1">Ca làm việc phân công</label>
                <select id="add-emp-shift" class="w-full px-3 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:border-ink font-medium">
                  <option value="Ca Sáng (08:00 - 16:00)">Ca Sáng (08:00 - 16:00)</option>
                  <option value="Ca Chiều (14:30 - 22:30)">Ca Chiều (14:30 - 22:30)</option>
                  <option value="Ca Hành Chính (08:30 - 17:30)">Ca Hành Chính (08:30 - 17:30)</option>
                </select>
              </div>

              <div class="flex justify-end gap-2 pt-2 border-t border-stone-100">
                <button type="button" id="btn-cancel-add-emp" class="px-4 py-2.5 rounded-xl border border-stone-200 text-xs font-semibold text-stone-600 hover:bg-stone-50 transition cursor-pointer">
                  Hủy
                </button>
                <button type="submit" class="px-5 py-2.5 rounded-xl bg-ink hover:bg-neutral-800 text-white text-xs font-semibold uppercase tracking-wider transition cursor-pointer shadow-xs">
                  Thêm Nhân Viên
                </button>
              </div>
            </form>
          </div>
        </div>
      `;

      modalContainer.querySelector("#close-add-emp-modal").onclick = () =>
        (modalContainer.innerHTML = "");
      modalContainer.querySelector("#btn-cancel-add-emp").onclick = () =>
        (modalContainer.innerHTML = "");

      const form = modalContainer.querySelector("#form-add-emp");
      form.onsubmit = (e) => {
        e.preventDefault();
        const newEmp = {
          id: nextId,
          name: modalContainer.querySelector("#add-emp-name").value.trim(),
          phone: modalContainer.querySelector("#add-emp-phone").value.trim(),
          email: modalContainer.querySelector("#add-emp-email").value.trim(),
          department: modalContainer.querySelector("#add-emp-dept").value,
          role: modalContainer.querySelector("#add-emp-role").value.trim(),
          shift: modalContainer.querySelector("#add-emp-shift").value,
          status: "ACTIVE",
          startDate: new Intl.DateTimeFormat("vi-VN").format(new Date()),
          rating: "5.0 ⭐",
        };

        employees.unshift(newEmp);
        saveEmployees(employees);
        recalculateStats();
        renderRows();
        modalContainer.innerHTML = "";

        showToast({
          title: "Thêm nhân viên thành công",
          message: `Đã bổ sung nhân viên ${newEmp.name} (${newEmp.id}) vào hệ thống.`,
          type: "success",
        });
      };
    }

    renderRows();

    // Event: Nút thêm mới
    const addBtn = container.querySelector("#admin-add-employee-btn");
    if (addBtn) addBtn.onclick = openAddEmployeeModal;

    // Event: Tìm kiếm
    const searchInput = container.querySelector("#admin-employee-search");
    searchInput?.addEventListener("input", (e) => {
      searchQuery = e.target.value;
      renderRows();
    });

    // Event: Lọc phòng ban
    const deptFilter = container.querySelector("#admin-employee-dept-filter");
    deptFilter?.addEventListener("change", (e) => {
      selectedDepartment = e.target.value;
      renderRows();
    });

    // Event: Lọc trạng thái
    const statusFilter = container.querySelector(
      "#admin-employee-status-filter",
    );
    statusFilter?.addEventListener("change", (e) => {
      selectedStatus = e.target.value;
      renderRows();
    });
  },
};

export default employeesTab;

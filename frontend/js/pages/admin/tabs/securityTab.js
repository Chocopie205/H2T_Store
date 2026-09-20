/**
 * H2T LifeWear - Admin Security & Password Management Tab
 * Quản lý tài khoản riêng của Quản trị viên, đổi mật khẩu và xem nhật ký bảo mật
 */

import { adminAuthService } from '../../../services/adminAuthService.js';
import { showToast } from '../../../components/toastNotification.js';
import { formatDate } from '../../../utils/formatters.js';

export const securityTab = {
  render(container) {
    if (!container) return;

    const config = adminAuthService.getConfig();
    const currentAdmin = adminAuthService.getCurrentAdmin() || {
      name: config.name,
      email: config.email,
      role: 'ADMIN'
    };
    const auditLogs = adminAuthService.getAuditLogs();

    container.innerHTML = `
      <div class="space-y-8 w-full">
        
        <!-- Account Overview & Security Badges -->
        <div class="p-6 sm:p-8 rounded-3xl bg-white border border-stone-200 shadow-xs">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-6 border-b border-stone-200">
            <div class="flex items-center gap-4">
              <div class="w-16 h-16 rounded-2xl bg-stone-900 text-white flex items-center justify-center font-bold text-xl shadow-md shrink-0">
                ⚡
              </div>
              <div>
                <div class="flex items-center gap-2 mb-1">
                  <h3 class="text-lg font-bold text-ink">${currentAdmin.name}</h3>
                  <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                    Active Admin
                  </span>
                </div>
                <div class="text-xs text-stone-500 font-mono">${currentAdmin.email}</div>
              </div>
            </div>

            <button 
              type="button" 
              id="btn-admin-logout-trigger" 
              class="px-4 py-2.5 rounded-xl border border-rose-200 hover:bg-rose-50 text-rose-600 font-semibold text-xs transition flex items-center gap-2 self-start sm:self-auto cursor-pointer"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/></svg>
              <span>Đăng Xuất Phiên Làm Việc</span>
            </button>
          </div>

          <!-- Security Attributes Grid -->
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 text-xs">
            <div class="p-4 rounded-2xl bg-stone-50 border border-stone-200/70">
              <span class="text-stone-400 font-medium block mb-1">Cơ Chế Mã Hóa:</span>
              <span class="font-bold text-ink font-mono text-xs">SHA-256 (Salted Digest)</span>
            </div>
            <div class="p-4 rounded-2xl bg-stone-50 border border-stone-200/70">
              <span class="text-stone-400 font-medium block mb-1">Chống Dò Mật Khẩu:</span>
              <span class="font-bold text-emerald-700 text-xs">Bật (Khóa sau 5 lần sai)</span>
            </div>
            <div class="p-4 rounded-2xl bg-stone-50 border border-stone-200/70">
              <span class="text-stone-400 font-medium block mb-1">Hết Hạn Không Hoạt Động:</span>
              <span class="font-bold text-ink text-xs">30 Phút Inactivity Timeout</span>
            </div>
          </div>
        </div>

        <!-- 2. Personal Profile Card (Hồ Sơ Cá Nhân) -->
        <div class="p-6 sm:p-8 rounded-3xl bg-white border border-stone-200 shadow-xs">
          <div class="max-w-xl">
            <div class="mb-6">
              <span class="text-xs uppercase font-semibold text-stone-400 tracking-wider block mb-1">Thông Tin Định Danh</span>
              <h3 class="text-lg font-bold text-ink">Hồ Sơ Cá Nhân Quản Trị Viên</h3>
              <p class="text-xs text-stone-500 mt-1">
                Cập nhật thông tin hiển thị trên hệ thống và liên lạc nội bộ của H2T Store.
              </p>
            </div>

            <form id="admin-update-profile-form" class="space-y-4">
              <div>
                <label for="admin-profile-name" class="block text-xs font-semibold text-ink uppercase tracking-wider mb-1.5">
                  Họ và tên hiển thị *
                </label>
                <input 
                  type="text" 
                  id="admin-profile-name" 
                  required
                  value="${currentAdmin.name || 'Quản Trị Viên Trưởng H2T'}"
                  class="w-full px-4 py-2.5 rounded-xl border border-stone-200 bg-stone-50 text-xs text-ink focus:outline-none focus:border-ink font-sans font-medium"
                />
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label for="admin-profile-email" class="block text-xs font-semibold text-ink uppercase tracking-wider mb-1.5">
                    Email quản trị *
                  </label>
                  <input 
                    type="email" 
                    id="admin-profile-email" 
                    required
                    value="${currentAdmin.email || 'admin@h2tstore.vn'}"
                    class="w-full px-4 py-2.5 rounded-xl border border-stone-200 bg-stone-50 text-xs text-ink focus:outline-none focus:border-ink font-mono"
                  />
                </div>
                <div>
                  <label for="admin-profile-phone" class="block text-xs font-semibold text-ink uppercase tracking-wider mb-1.5">
                    Số điện thoại
                  </label>
                  <input 
                    type="tel" 
                    id="admin-profile-phone" 
                    value="${currentAdmin.phone || '0901 234 567'}"
                    class="w-full px-4 py-2.5 rounded-xl border border-stone-200 bg-stone-50 text-xs text-ink focus:outline-none focus:border-ink font-mono"
                  />
                </div>
              </div>

              <div class="pt-2 flex items-center gap-3">
                <button 
                  type="submit" 
                  class="px-6 py-2.5 rounded-xl bg-ink hover:bg-neutral-800 text-white font-semibold text-xs transition cursor-pointer shadow-xs"
                >
                  Lưu Thông Tin Hồ Sơ
                </button>
                <a 
                  href="../pages/profile.html" 
                  class="px-4 py-2.5 rounded-xl border border-stone-200 hover:bg-stone-50 text-stone-600 font-semibold text-xs transition"
                >
                  Xem Hồ Sơ Khách Hàng &rarr;
                </a>
              </div>
            </form>
          </div>
        </div>

        <!-- 3. Change Password Card -->
        <div class="p-6 sm:p-8 rounded-3xl bg-white border border-stone-200 shadow-xs">
          <div class="max-w-xl">
            <div class="mb-6">
              <span class="text-xs uppercase font-semibold text-stone-400 tracking-wider block mb-1">Bảo Mật Tài Khoản</span>
              <h3 class="text-lg font-bold text-ink">Đổi Mật Khẩu Quản Trị Viên</h3>
              <p class="text-xs text-stone-500 mt-1">
                Để bảo vệ an toàn cho hệ thống, hãy sử dụng mật khẩu mạnh kết hợp chữ hoa, thường, chữ số và ký tự đặc biệt.
              </p>
            </div>

            <form id="admin-change-password-form" class="space-y-4">
              
              <div>
                <label for="admin-curr-pwd" class="block text-xs font-semibold text-ink uppercase tracking-wider mb-1.5">
                  Mật khẩu hiện tại
                </label>
                <input 
                  type="password" 
                  id="admin-curr-pwd" 
                  required
                  placeholder="Nhập mật khẩu đang sử dụng" 
                  class="w-full px-4 py-2.5 rounded-xl border border-stone-200 bg-stone-50 text-xs text-ink focus:outline-none focus:border-ink font-mono"
                />
              </div>

              <div>
                <label for="admin-new-pwd" class="block text-xs font-semibold text-ink uppercase tracking-wider mb-1.5">
                  Mật khẩu mới
                </label>
                <input 
                  type="password" 
                  id="admin-new-pwd" 
                  required
                  placeholder="Tối thiểu 8 ký tự (hoa, thường, số, ký tự đặc biệt)" 
                  class="w-full px-4 py-2.5 rounded-xl border border-stone-200 bg-stone-50 text-xs text-ink focus:outline-none focus:border-ink font-mono"
                />
                <div class="mt-1.5 flex items-center gap-1 text-[11px] text-stone-400">
                  <span>💡 Ví dụ: <code class="font-mono text-ink bg-stone-100 px-1 py-0.5 rounded">H2T@Admin2026!</code></span>
                </div>
              </div>

              <div>
                <label for="admin-confirm-pwd" class="block text-xs font-semibold text-ink uppercase tracking-wider mb-1.5">
                  Xác nhận mật khẩu mới
                </label>
                <input 
                  type="password" 
                  id="admin-confirm-pwd" 
                  required
                  placeholder="Nhập lại mật khẩu mới chính xác" 
                  class="w-full px-4 py-2.5 rounded-xl border border-stone-200 bg-stone-50 text-xs text-ink focus:outline-none focus:border-ink font-mono"
                />
              </div>

              <div class="pt-2">
                <button 
                  type="submit" 
                  id="btn-submit-change-pwd" 
                  class="px-6 py-3 rounded-xl bg-ink hover:bg-neutral-800 text-white font-semibold text-xs transition cursor-pointer shadow-sm"
                >
                  Cập Nhật Mật Khẩu
                </button>
              </div>

            </form>
          </div>
        </div>

        <!-- 4. Security Audit Logs Table -->
        <div class="bg-white rounded-3xl border border-stone-200 shadow-xs overflow-hidden">
          <div class="p-6 border-b border-stone-200 flex items-center justify-between">
            <div>
              <h3 class="text-base font-bold text-ink">Nhật Ký Hoạt Động Bảo Mật (Audit Logs)</h3>
              <p class="text-xs text-stone-400 mt-0.5">Theo dõi lịch sử đăng nhập và các thay đổi bảo mật của hệ thống.</p>
            </div>
            <span class="text-xs font-mono text-stone-400">${auditLogs.length} sự kiện</span>
          </div>

          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
              <thead>
                <tr class="border-b border-stone-200 text-stone-400 uppercase tracking-wider text-[10px] bg-stone-50/70">
                  <th class="py-3.5 px-6">Thời gian</th>
                  <th class="py-3.5 px-4">Hành động</th>
                  <th class="py-3.5 px-6">Chi tiết sự kiện</th>
                  <th class="py-3.5 px-4 text-right">Trạng thái</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-stone-100">
                ${auditLogs.length === 0 ? `
                  <tr><td colspan="4" class="py-8 text-center text-stone-400">Chưa có nhật ký bảo mật nào được ghi nhận.</td></tr>
                ` : auditLogs.slice(0, 10).map(log => `
                  <tr class="hover:bg-stone-50/60 transition">
                    <td class="py-3.5 px-6 font-mono text-stone-500 whitespace-nowrap">
                      ${new Date(log.timestamp).toLocaleString('vi-VN')}
                    </td>
                    <td class="py-3.5 px-4 font-mono font-bold text-ink">
                      ${log.action}
                    </td>
                    <td class="py-3.5 px-6 text-stone-700">
                      ${log.details}
                    </td>
                    <td class="py-3.5 px-4 text-right">
                      <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        log.action.includes('SUCCESS') || log.action === 'INITIALIZE' 
                          ? 'bg-emerald-50 text-emerald-800' 
                          : log.action.includes('FAIL') || log.action.includes('BLOCKED')
                          ? 'bg-rose-50 text-rose-800'
                          : 'bg-stone-100 text-stone-700'
                      }">
                        ${log.action.includes('SUCCESS') ? 'Thành công' : log.action.includes('FAIL') ? 'Thất bại' : 'Đã ghi nhận'}
                      </span>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    `;

    // Logout button handler
    container.querySelector('#btn-admin-logout-trigger')?.addEventListener('click', () => {
      if (confirm('Bạn có chắc chắn muốn đăng xuất khỏi phiên làm việc quản trị?')) {
        adminAuthService.logout();
      }
    });

    // Update profile form handler
    const profileForm = container.querySelector('#admin-update-profile-form');
    profileForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = container.querySelector('#admin-profile-name')?.value.trim();
      const email = container.querySelector('#admin-profile-email')?.value.trim();
      const phone = container.querySelector('#admin-profile-phone')?.value.trim();

      if (!name || !email) {
        showToast('Vui lòng không để trống họ tên và email.', 'error');
        return;
      }

      adminAuthService.updateProfile({ name, email, phone });
      showToast('Đã cập nhật hồ sơ cá nhân quản trị viên thành công!', 'success');
      setTimeout(() => securityTab.render(container), 600);
    });

    // Change password form handler
    const form = container.querySelector('#admin-change-password-form');
    form?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const currPwd = container.querySelector('#admin-curr-pwd').value;
      const newPwd = container.querySelector('#admin-new-pwd').value;
      const confirmPwd = container.querySelector('#admin-confirm-pwd').value;

      if (newPwd !== confirmPwd) {
        showToast('Mật khẩu xác nhận không trùng khớp!', 'error');
        return;
      }

      const res = await adminAuthService.changePassword(currPwd, newPwd);
      if (res.success) {
        showToast(res.message, 'success');
        form.reset();
        // Re-render tab to update audit logs
        setTimeout(() => securityTab.render(container), 800);
      } else {
        showToast(res.message, 'error');
      }
    });
  }
};

export default securityTab;

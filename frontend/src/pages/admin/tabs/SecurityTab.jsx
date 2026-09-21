import React, { useState } from 'react';
import { adminAuthService } from '../../../services/adminAuthService.js';
import { authService } from '../../../services/authService.js';
import { showToast } from '../../../components/Toast.jsx';

export default function SecurityTab({ onLogout }) {
  const config = adminAuthService.getConfig();
  const currentAdmin = adminAuthService.getCurrentAdmin() || {
    name: config.name,
    email: config.email,
    role: 'ADMIN',
  };

  const [profileName, setProfileName] = useState(currentAdmin.name || 'Quản Trị Viên Trưởng H2T');
  const [profileEmail, setProfileEmail] = useState(currentAdmin.email || '');
  const [profilePhone, setProfilePhone] = useState(currentAdmin.phone || '0901 234 567');

  const [currPwd, setCurrPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [auditLogs, setAuditLogs] = useState(adminAuthService.getAuditLogs() || []);

  const handleUpdateProfile = (e) => {
    e.preventDefault();
    try {
      adminAuthService.updateProfile({
        name: profileName.trim(),
        email: profileEmail.trim(),
        phone: profilePhone.trim(),
      });
      showToast('Đã lưu thông tin hồ sơ quản trị viên thành công!', 'success');
    } catch (err) {
      showToast(err.message || 'Lỗi cập nhật hồ sơ', 'error');
    }
  };

  const handleChangePassword = (e) => {
    e.preventDefault();
    if (newPwd !== confirmPwd) {
      showToast('Mật khẩu xác nhận không khớp!', 'warning');
      return;
    }
    if (newPwd.length < 6) {
      showToast('Mật khẩu mới phải có tối thiểu 6 ký tự!', 'warning');
      return;
    }

    try {
      const res = adminAuthService.changePassword(currPwd, newPwd);
      if (res && res.success) {
        showToast('Đổi mật khẩu quản trị viên thành công!', 'success');
        setCurrPwd('');
        setNewPwd('');
        setConfirmPwd('');
        setAuditLogs(adminAuthService.getAuditLogs() || []);
      } else {
        showToast(res?.message || 'Mật khẩu hiện tại không đúng!', 'error');
      }
    } catch (err) {
      showToast(err.message || 'Lỗi đổi mật khẩu', 'error');
    }
  };

  const handleLogout = () => {
    authService.logout(false);
    adminAuthService.logout();
    if (onLogout) onLogout();
    else window.location.href = '/login?redirect=admin.html';
  };

  return (
    <div className="space-y-8 w-full pb-10">
      {/* Account Overview */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white border border-stone-200 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-6 border-b border-stone-200">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-stone-900 text-white flex items-center justify-center font-bold text-xl shadow-md shrink-0">
              ⚡
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h3 className="text-lg font-bold text-ink">{profileName}</h3>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                  Active Admin
                </span>
              </div>
              <div className="text-xs text-stone-500 font-mono">{profileEmail}</div>
            </div>
          </div>

          <button
            type="button"
            id="btn-admin-logout-trigger"
            onClick={handleLogout}
            className="px-4 py-2.5 rounded-xl border border-rose-200 hover:bg-rose-50 text-rose-600 font-semibold text-xs transition flex items-center gap-2 self-start sm:self-auto cursor-pointer"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
              />
            </svg>
            <span>Đăng Xuất Phiên Làm Việc</span>
          </button>
        </div>

        {/* Security Attributes Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 text-xs">
          <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200/70">
            <span className="text-stone-400 font-medium block mb-1">Cơ Chế Mã Hóa:</span>
            <span className="font-bold text-ink font-mono text-xs">SHA-256 (Salted Digest)</span>
          </div>
          <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200/70">
            <span className="text-stone-400 font-medium block mb-1">Chống Dò Mật Khẩu:</span>
            <span className="font-bold text-emerald-700 text-xs">Bật (Khóa sau 5 lần sai)</span>
          </div>
          <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200/70">
            <span className="text-stone-400 font-medium block mb-1">Hết Hạn Không Hoạt Động:</span>
            <span className="font-bold text-ink text-xs">30 Phút Inactivity Timeout</span>
          </div>
        </div>
      </div>

      {/* Profile Form */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white border border-stone-200 shadow-xs">
        <div className="max-w-xl">
          <div className="mb-6">
            <span className="text-xs uppercase font-semibold text-stone-400 tracking-wider block mb-1">
              Thông Tin Định Danh
            </span>
            <h3 className="text-lg font-bold text-ink">Hồ Sơ Cá Nhân Quản Trị Viên</h3>
            <p className="text-xs text-stone-500 mt-1">
              Cập nhật thông tin hiển thị trên hệ thống và liên lạc nội bộ của H2T Store.
            </p>
          </div>

          <form onSubmit={handleUpdateProfile} id="admin-update-profile-form" className="space-y-4">
            <div>
              <label
                htmlFor="admin-profile-name"
                className="block text-xs font-semibold text-ink uppercase tracking-wider mb-1.5"
              >
                Họ và tên hiển thị *
              </label>
              <input
                type="text"
                id="admin-profile-name"
                required
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-stone-200 bg-stone-50 text-xs text-ink focus:outline-none focus:border-ink font-sans font-medium"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="admin-profile-email"
                  className="block text-xs font-semibold text-ink uppercase tracking-wider mb-1.5"
                >
                  Email quản trị *
                </label>
                <input
                  type="email"
                  id="admin-profile-email"
                  required
                  value={profileEmail}
                  onChange={(e) => setProfileEmail(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-200 bg-stone-50 text-xs text-ink focus:outline-none focus:border-ink font-mono"
                />
              </div>
              <div>
                <label
                  htmlFor="admin-profile-phone"
                  className="block text-xs font-semibold text-ink uppercase tracking-wider mb-1.5"
                >
                  Số điện thoại
                </label>
                <input
                  type="tel"
                  id="admin-profile-phone"
                  value={profilePhone}
                  onChange={(e) => setProfilePhone(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-200 bg-stone-50 text-xs text-ink focus:outline-none focus:border-ink font-mono"
                />
              </div>
            </div>

            <div className="pt-2 flex items-center gap-3">
              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-ink hover:bg-neutral-800 text-white font-semibold text-xs transition cursor-pointer shadow-xs"
              >
                Lưu Thông Tin Hồ Sơ
              </button>
              <a
                href="/profile"
                className="px-4 py-2.5 rounded-xl border border-stone-200 hover:bg-stone-50 text-stone-600 font-semibold text-xs transition"
              >
                Xem Hồ Sơ Khách Hàng &rarr;
              </a>
            </div>
          </form>
        </div>
      </div>

      {/* Change Password */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white border border-stone-200 shadow-xs">
        <div className="max-w-xl">
          <div className="mb-6">
            <span className="text-xs uppercase font-semibold text-stone-400 tracking-wider block mb-1">
              Bảo Mật Tài Khoản
            </span>
            <h3 className="text-lg font-bold text-ink">Đổi Mật Khẩu Quản Trị Viên</h3>
            <p className="text-xs text-stone-500 mt-1">
              Để bảo vệ an toàn cho hệ thống, hãy sử dụng mật khẩu mạnh kết hợp chữ hoa, thường, chữ
              số và ký tự đặc biệt.
            </p>
          </div>

          <form
            onSubmit={handleChangePassword}
            id="admin-change-password-form"
            className="space-y-4"
          >
            <div>
              <label
                htmlFor="admin-curr-pwd"
                className="block text-xs font-semibold text-ink uppercase tracking-wider mb-1.5"
              >
                Mật khẩu hiện tại
              </label>
              <input
                type="password"
                id="admin-curr-pwd"
                required
                value={currPwd}
                onChange={(e) => setCurrPwd(e.target.value)}
                placeholder="Nhập mật khẩu đang sử dụng"
                className="w-full px-4 py-2.5 rounded-xl border border-stone-200 bg-stone-50 text-xs text-ink focus:outline-none focus:border-ink font-mono"
              />
            </div>

            <div>
              <label
                htmlFor="admin-new-pwd"
                className="block text-xs font-semibold text-ink uppercase tracking-wider mb-1.5"
              >
                Mật khẩu mới
              </label>
              <input
                type="password"
                id="admin-new-pwd"
                required
                value={newPwd}
                onChange={(e) => setNewPwd(e.target.value)}
                placeholder="Tối thiểu 8 ký tự (hoa, thường, số, ký tự đặc biệt)"
                className="w-full px-4 py-2.5 rounded-xl border border-stone-200 bg-stone-50 text-xs text-ink focus:outline-none focus:border-ink font-mono"
              />
              <div className="mt-1.5 flex items-center gap-1 text-[11px] text-stone-400">
                <span>
                  💡 Ví dụ:{' '}
                  <code className="font-mono text-ink bg-stone-100 px-1 py-0.5 rounded">
                    H2T@Admin2026!
                  </code>
                </span>
              </div>
            </div>

            <div>
              <label
                htmlFor="admin-confirm-pwd"
                className="block text-xs font-semibold text-ink uppercase tracking-wider mb-1.5"
              >
                Xác nhận mật khẩu mới
              </label>
              <input
                type="password"
                id="admin-confirm-pwd"
                required
                value={confirmPwd}
                onChange={(e) => setConfirmPwd(e.target.value)}
                placeholder="Nhập lại mật khẩu mới chính xác"
                className="w-full px-4 py-2.5 rounded-xl border border-stone-200 bg-stone-50 text-xs text-ink focus:outline-none focus:border-ink font-mono"
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                id="btn-submit-change-pwd"
                className="px-6 py-3 rounded-xl bg-ink hover:bg-neutral-800 text-white font-semibold text-xs transition cursor-pointer shadow-sm"
              >
                Cập Nhật Mật Khẩu
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Security Audit Logs */}
      <div className="bg-white rounded-3xl border border-stone-200 shadow-xs overflow-hidden">
        <div className="p-6 border-b border-stone-200 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-ink">Nhật Ký Hoạt Động Bảo Mật (Audit Logs)</h3>
            <p className="text-xs text-stone-400 mt-0.5">
              Theo dõi lịch sử đăng nhập và các thay đổi bảo mật của hệ thống.
            </p>
          </div>
          <span className="text-xs font-mono text-stone-400">{auditLogs.length} sự kiện</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-stone-200 text-stone-400 uppercase tracking-wider text-[10px] bg-stone-50/70">
                <th className="py-3.5 px-6">Thời gian</th>
                <th className="py-3.5 px-4">Hành động</th>
                <th className="py-3.5 px-6">Chi tiết sự kiện</th>
                <th className="py-3.5 px-4 text-right">Trạng thái</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {auditLogs.length === 0 ? (
                <tr>
                  <td colSpan="4" className="py-8 text-center text-stone-400">
                    Chưa có nhật ký bảo mật nào được ghi nhận.
                  </td>
                </tr>
              ) : (
                auditLogs.slice(0, 10).map((log, idx) => (
                  <tr key={idx} className="hover:bg-stone-50/60 transition">
                    <td className="py-3.5 px-6 font-mono text-stone-500 whitespace-nowrap">
                      {new Date(log.timestamp).toLocaleString('vi-VN')}
                    </td>
                    <td className="py-3.5 px-4 font-mono font-bold text-ink">{log.action}</td>
                    <td className="py-3.5 px-6 text-stone-700">{log.details}</td>
                    <td className="py-3.5 px-4 text-right">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          (log.action || '').includes('SUCCESS') || log.action === 'INITIALIZE'
                            ? 'bg-emerald-50 text-emerald-800'
                            : (log.action || '').includes('FAIL') ||
                                (log.action || '').includes('BLOCKED')
                              ? 'bg-rose-50 text-rose-800'
                              : 'bg-stone-100 text-stone-700'
                        }`}
                      >
                        {(log.action || '').includes('SUCCESS')
                          ? 'Thành công'
                          : (log.action || '').includes('FAIL')
                            ? 'Thất bại'
                            : 'Đã ghi nhận'}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

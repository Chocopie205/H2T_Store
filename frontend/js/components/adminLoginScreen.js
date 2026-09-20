/**
 * H2T LifeWear - Admin Portal Secure Login Gate Screen
 * Giao diện đăng nhập bảo mật dành riêng cho Quản trị viên
 */

import { adminAuthService } from '../services/adminAuthService.js';
import { showToast } from './toastNotification.js';

export const adminLoginScreen = {
  /**
   * Render màn hình đăng nhập bảo mật vào container
   * @param {string} containerId - ID của phần tử chứa
   * @param {Function} onLoginSuccess - Callback khi đăng nhập thành công
   */
  render(containerId = 'admin-layout-root', onLoginSuccess) {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = `
      <div class="min-h-screen bg-stone-950 text-stone-100 flex flex-col justify-between relative selection:bg-crimson selection:text-white font-sans overflow-hidden">
        
        <!-- Subtle Japanese Geometric Grid Background -->
        <div class="absolute inset-0 bg-[radial-gradient(#27272a_1px,transparent_1px)] [background-size:24px_24px] opacity-30 pointer-events-none"></div>

        <!-- Top Navigation -->
        <header class="h-20 px-6 sm:px-12 flex items-center justify-between relative z-10 border-b border-stone-800/80 bg-stone-950/70 backdrop-blur-md">
          <div class="flex items-center gap-3">
            <div class="w-8 h-8 rounded-lg bg-crimson text-white font-bold flex items-center justify-center text-xs shadow-md">
              H2T
            </div>
            <div>
              <span class="font-sans font-bold text-sm tracking-widest uppercase block text-white">H2T LifeWear</span>
              <span class="text-[10px] text-stone-400 uppercase tracking-widest font-mono">Secure Admin Gateway</span>
            </div>
          </div>

          <a href="../index.html" class="flex items-center gap-2 text-xs text-stone-400 hover:text-white transition py-2 px-3.5 rounded-full border border-stone-800 hover:border-stone-700 bg-stone-900/60">
            <span>&larr; Về Trang Cửa Hàng</span>
          </a>
        </header>

        <!-- Main Authentication Form Card -->
        <main class="flex-1 flex items-center justify-center px-4 py-12 relative z-10">
          <div class="w-full max-w-md bg-stone-900/90 border border-stone-800 rounded-3xl p-8 sm:p-10 shadow-2xl backdrop-blur-xl relative">
            
            <!-- Security Shield Icon -->
            <div class="flex items-center justify-center mb-6">
              <div class="w-14 h-14 rounded-2xl bg-stone-800 border border-stone-700/80 flex items-center justify-center text-stone-200 shadow-inner">
                <svg class="w-7 h-7 text-amber-500" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z"/>
                </svg>
              </div>
            </div>

            <!-- Header Titles -->
            <div class="text-center mb-8">
              <h1 class="text-xl sm:text-2xl font-bold text-white tracking-tight mb-2">
                Xác Thực Quản Trị Viên
              </h1>
              <p class="text-xs text-stone-400 leading-relaxed">
                Vui lòng nhập định danh và mật khẩu an toàn của ban quản trị để truy cập cổng điều hành.
              </p>
            </div>

            <!-- Error Notification Alert Box -->
            <div id="admin-login-error-alert" class="hidden mb-6 p-4 rounded-2xl bg-rose-950/60 border border-rose-800/80 text-rose-200 text-xs flex items-start gap-3">
              <svg class="w-4 h-4 text-rose-400 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>
              <div id="admin-login-error-text" class="leading-relaxed"></div>
            </div>

            <!-- Login Form -->
            <form id="admin-secure-login-form" class="space-y-5">
              
              <!-- Identifier Field (Email / Username) -->
              <div>
                <label for="admin-login-email" class="block text-xs font-semibold text-stone-300 uppercase tracking-wider mb-2">
                  Tài khoản / Email quản trị
                </label>
                <div class="relative">
                  <input 
                    type="text" 
                    id="admin-login-email" 
                    required
                    autocomplete="username"
                    placeholder="admin hoặc admin@h2tstore.vn" 
                    class="w-full bg-stone-950/80 border border-stone-800 rounded-2xl px-4 py-3.5 pl-11 text-xs text-white placeholder-stone-600 focus:outline-none focus:border-stone-500 transition shadow-inner font-mono"
                  />
                  <svg class="w-4 h-4 text-stone-500 absolute left-4 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z"/>
                  </svg>
                </div>
              </div>

              <!-- Password Field with Show/Hide Eye Toggle -->
              <div>
                <div class="flex items-center justify-between mb-2">
                  <label for="admin-login-password" class="block text-xs font-semibold text-stone-300 uppercase tracking-wider">
                    Mật khẩu an toàn
                  </label>
                  <span class="text-[10px] text-stone-500 font-mono">SHA-256 Protected</span>
                </div>
                <div class="relative">
                  <input 
                    type="password" 
                    id="admin-login-password" 
                    required
                    autocomplete="current-password"
                    placeholder="••••••••" 
                    class="w-full bg-stone-950/80 border border-stone-800 rounded-2xl px-4 py-3.5 pl-11 pr-11 text-xs text-white placeholder-stone-600 focus:outline-none focus:border-stone-500 transition shadow-inner font-mono"
                  />
                  <svg class="w-4 h-4 text-stone-500 absolute left-4 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z"/>
                  </svg>
                  
                  <button 
                    type="button" 
                    id="admin-toggle-pwd-btn" 
                    class="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 text-stone-500 hover:text-stone-300 transition cursor-pointer"
                    title="Hiện/Ẩn mật khẩu"
                  >
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z"/><path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
                  </button>
                </div>
              </div>

              <!-- Remember Me & Security Notice -->
              <div class="flex items-center justify-between text-xs pt-1">
                <label class="flex items-center gap-2 cursor-pointer select-none text-stone-400 hover:text-stone-300">
                  <input type="checkbox" id="admin-remember-me" class="w-3.5 h-3.5 rounded bg-stone-950 border-stone-700 text-ink focus:ring-0" />
                  <span>Duy trì phiên làm việc</span>
                </label>
                <span class="text-[11px] text-amber-500/90 font-medium">Khóa sau 5 lần sai</span>
              </div>

              <!-- Submit Button -->
              <button 
                type="submit" 
                id="admin-login-submit-btn" 
                class="w-full py-3.5 rounded-2xl bg-white hover:bg-stone-200 text-stone-950 font-bold text-xs uppercase tracking-wider transition duration-200 flex items-center justify-center gap-2 cursor-pointer shadow-lg mt-2"
              >
                <span>Xác Thực & Đăng Nhập</span>
                <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"/></svg>
              </button>

            </form>

          </div>
        </main>

        <!-- Footer Notice -->
        <footer class="h-16 px-6 flex items-center justify-center text-[11px] text-stone-500 border-t border-stone-900 bg-stone-950/80">
          <span>H2T LifeWear 2026 &bull; Hệ thống bảo mật độc quyền nội bộ &bull; Mọi lượt truy cập đều được ghi lại trong Audit Log.</span>
        </footer>

      </div>
    `;

    // 1. Xử lý Show/Hide password
    const pwdInput = container.querySelector('#admin-login-password');
    const toggleBtn = container.querySelector('#admin-toggle-pwd-btn');
    if (pwdInput && toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        const isPassword = pwdInput.type === 'password';
        pwdInput.type = isPassword ? 'text' : 'password';
      });
    }

    // 3. Xử lý submit form
    const form = container.querySelector('#admin-secure-login-form');
    const submitBtn = container.querySelector('#admin-login-submit-btn');
    const errorAlert = container.querySelector('#admin-login-error-alert');
    const errorText = container.querySelector('#admin-login-error-text');
    const rememberMeCheck = container.querySelector('#admin-remember-me');

    form?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const identifier = emailInput.value.trim();
      const password = pwdInput.value;
      const rememberMe = rememberMeCheck?.checked || false;

      // Loading state
      submitBtn.disabled = true;
      submitBtn.innerHTML = `
        <svg class="animate-spin -ml-1 mr-2 h-4 w-4 text-stone-950" fill="none" viewBox="0 0 24 24">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        <span>Đang Xác Thực...</span>
      `;

      try {
        const res = await adminAuthService.login(identifier, password, rememberMe);

        if (res.success) {
          errorAlert.classList.add('hidden');
          showToast('Đăng nhập Quản trị viên thành công!', 'success');
          if (typeof onLoginSuccess === 'function') {
            onLoginSuccess(res.user);
          }
        } else {
          errorAlert.classList.remove('hidden');
          errorText.textContent = res.message;
          submitBtn.disabled = false;
          submitBtn.innerHTML = `
            <span>Xác Thực & Đăng Nhập</span>
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"/></svg>
          `;
          showToast(res.message, 'error');
        }
      } catch (err) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = `<span>Xác Thực & Đăng Nhập</span>`;
        errorAlert.classList.remove('hidden');
        errorText.textContent = 'Đã có lỗi xảy ra trong quá trình xác thực. Vui lòng thử lại.';
      }
    });
  }
};

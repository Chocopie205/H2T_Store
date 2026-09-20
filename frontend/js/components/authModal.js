/**
 * Component AuthModal (Modal Popup Đăng nhập / Đăng ký / Quên mật khẩu)
 * Phong cách Minimalist Japanese LifeWear (Uniqlo / COS / Apple style)
 */

import { authService } from '../services/authService.js?v=3.0';
import { showToast } from './toastNotification.js';

let modalRootElement = null;
let currentMode = 'login'; // 'login' | 'register' | 'forgot'
let isPasswordVisible = false;

const EYE_OPEN_ICON = `
  <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
    <path stroke-linecap="round" stroke-linejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z"/>
    <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
  </svg>
`;

const EYE_SLASH_ICON = `
  <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
    <path stroke-linecap="round" stroke-linejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88"/>
  </svg>
`;

export function openAuthModal({ mode = 'login' } = {}) {
  currentMode = mode;
  isPasswordVisible = false;

  let container = document.getElementById('auth-modal-root');
  if (!container) {
    container = document.createElement('div');
    container.id = 'auth-modal-root';
    document.body.appendChild(container);
  }
  modalRootElement = container;

  renderModal();
  document.body.classList.add('overflow-hidden');
}

export function closeAuthModal() {
  if (!modalRootElement) return;
  const modalBox = modalRootElement.querySelector('.auth-modal-card');
  const backdrop = modalRootElement.querySelector('.auth-modal-backdrop');

  if (modalBox && backdrop) {
    modalBox.classList.remove('scale-100', 'opacity-100');
    modalBox.classList.add('scale-95', 'opacity-0');
    backdrop.classList.remove('opacity-100');
    backdrop.classList.add('opacity-0');

    setTimeout(() => {
      modalRootElement.innerHTML = '';
      document.body.classList.remove('overflow-hidden');
    }, 200);
  } else {
    modalRootElement.innerHTML = '';
    document.body.classList.remove('overflow-hidden');
  }
}

function renderModal() {
  if (!modalRootElement) return;

  modalRootElement.innerHTML = `
    <style>
      /* Triệt tiêu triệt để màu xanh nhạt mặc định khó chịu của Chrome / Edge Autofill */
      #auth-modal-root input:-webkit-autofill,
      #auth-modal-root input:-webkit-autofill:hover,
      #auth-modal-root input:-webkit-autofill:focus,
      #auth-modal-root input:-webkit-autofill:active {
        -webkit-box-shadow: 0 0 0 1000px #F7F7F5 inset !important;
        box-shadow: 0 0 0 1000px #F7F7F5 inset !important;
        -webkit-text-fill-color: #1A1A1A !important;
        caret-color: #1A1A1A !important;
        font-size: 12px !important;
        transition: background-color 5000s ease-in-out 0s !important;
      }
      #auth-modal-root .focus-within\\:bg-white:focus-within input:-webkit-autofill {
        -webkit-box-shadow: 0 0 0 1000px #FFFFFF inset !important;
        box-shadow: 0 0 0 1000px #FFFFFF inset !important;
      }
    </style>

    <div class="auth-modal-backdrop fixed inset-0 z-[9999] bg-ink/65 backdrop-blur-sm flex items-center justify-center p-4 transition-opacity duration-300 opacity-0">
      
      <!-- Click Outside Area -->
      <div class="fixed inset-0" id="auth-modal-overlay"></div>

      <!-- Main Modal Card -->
      <div class="auth-modal-card relative z-10 w-full max-w-md bg-white rounded-3xl shadow-2xl border border-stone-200/80 p-6 sm:p-8 overflow-hidden transform scale-95 opacity-0 transition-all duration-300 ease-out select-none">
        
        <!-- Top Close Button -->
        <button 
          type="button" 
          id="auth-close-btn"
          class="absolute top-5 right-5 w-8 h-8 rounded-full bg-neutral-100 hover:bg-neutral-200 text-stone hover:text-ink flex items-center justify-center transition cursor-pointer"
          aria-label="Đóng cửa sổ"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/>
          </svg>
        </button>

        <!-- Brand Accent Header -->
        <div class="text-center mb-6">
          <div class="inline-flex items-center gap-2.5 mb-2.5">
            <div class="brand-badge !w-8 !h-8 !text-xs !rounded-lg">
              <span>H2T</span>
            </div>
            <span class="font-sans font-bold text-sm tracking-[0.25em] uppercase text-ink">
              LifeWear
            </span>
          </div>
          <h2 class="text-xl sm:text-2xl font-bold text-ink tracking-tight" id="auth-modal-title">
            ${currentMode === 'login' ? 'Đăng Nhập Tài Khoản' : (currentMode === 'register' ? 'Tạo Tài Khoản Mới' : 'Khôi Phục Mật Khẩu')}
          </h2>
          <p class="text-xs text-stone mt-1">
            ${currentMode === 'login' ? 'Truy cập để quản lý đơn hàng & nhận ưu đãi thành viên' : (currentMode === 'register' ? 'Trải nghiệm phong cách sống tối giản cùng H2T Store' : 'Nhập email để nhận mã liên kết đặt lại mật khẩu')}
          </p>
        </div>

        <!-- Mode Segmented Switcher (Shown only for login & register) -->
        ${currentMode !== 'forgot' ? `
          <div class="grid grid-cols-2 p-1 bg-washi rounded-xl border border-subtle mb-6 text-xs font-semibold">
            <button 
              type="button" 
              id="tab-btn-login"
              class="py-2.5 rounded-lg transition-all cursor-pointer ${
                currentMode === 'login' 
                  ? 'bg-white text-ink shadow-xs font-bold' 
                  : 'text-stone hover:text-ink'
              }"
            >
              Đăng Nhập
            </button>
            <button 
              type="button" 
              id="tab-btn-register"
              class="py-2.5 rounded-lg transition-all cursor-pointer ${
                currentMode === 'register' 
                  ? 'bg-white text-ink shadow-xs font-bold' 
                  : 'text-stone hover:text-ink'
              }"
            >
              Tạo Tài Khoản
            </button>
          </div>
        ` : ''}

        <!-- Dynamic Form Container -->
        <div id="auth-form-container">
          ${renderCurrentForm()}
        </div>

      </div>
    </div>
  `;

  // Trigger enter transition
  requestAnimationFrame(() => {
    const backdrop = modalRootElement.querySelector('.auth-modal-backdrop');
    const modalBox = modalRootElement.querySelector('.auth-modal-card');
    if (backdrop) backdrop.classList.remove('opacity-0');
    if (modalBox) {
      modalBox.classList.remove('scale-95', 'opacity-0');
      modalBox.classList.add('scale-100', 'opacity-100');
    }
  });

  attachModalEvents();
}

function renderCurrentForm() {
  if (currentMode === 'login') {
    return `
      <form id="login-form" autocomplete="off" class="space-y-4 text-xs">
        
        <!-- Email / Username Field -->
        <div>
          <label class="block font-medium text-ink mb-1.5" for="login-email">Email hoặc Tên đăng nhập</label>
          <div class="flex items-center w-full h-11 px-3.5 bg-washi rounded-xl border border-subtle focus-within:bg-white focus-within:border-ink focus-within:ring-1 focus-within:ring-ink transition gap-2.5">
            <svg class="w-4 h-4 text-stone shrink-0 pointer-events-none" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z"/>
            </svg>
            <input 
              id="login-email"
              type="text" 
              name="email"
              autocomplete="off"
              required
              placeholder="Nhập email hoặc tên đăng nhập của bạn"
              class="w-full h-full bg-transparent border-none outline-none text-xs text-ink placeholder-stone-400 p-0 focus:outline-none focus:ring-0"
              style="outline: none !important; border: none !important; box-shadow: none !important; padding: 0 !important;"
            />
          </div>
        </div>

        <!-- Password Field -->
        <div>
          <div class="flex items-center justify-between mb-1.5">
            <label class="block font-medium text-ink" for="login-password">Mật khẩu</label>
            <button 
              type="button" 
              id="btn-forgot-password-link" 
              class="text-[11px] text-stone hover:text-ink transition cursor-pointer"
            >
              Quên mật khẩu?
            </button>
          </div>
          <div class="flex items-center w-full h-11 px-3.5 bg-washi rounded-xl border border-subtle focus-within:bg-white focus-within:border-ink focus-within:ring-1 focus-within:ring-ink transition gap-2.5">
            <svg class="w-4 h-4 text-stone shrink-0 pointer-events-none" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z"/>
            </svg>
            <input 
              id="login-password"
              type="${isPasswordVisible ? 'text' : 'password'}" 
              name="password"
              autocomplete="new-password"
              required
              placeholder="Nhập mật khẩu"
              class="w-full h-full bg-transparent border-none outline-none text-xs text-ink placeholder-stone-400 p-0 focus:outline-none focus:ring-0"
              style="outline: none !important; border: none !important; box-shadow: none !important; padding: 0 !important;"
            />
            <button 
              type="button" 
              id="toggle-login-pwd" 
              class="text-stone hover:text-ink transition p-1 cursor-pointer shrink-0"
              title="${isPasswordVisible ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}"
            >
              ${isPasswordVisible ? EYE_SLASH_ICON : EYE_OPEN_ICON}
            </button>
          </div>
        </div>

        <!-- Remember Me Checkbox -->
        <div class="flex items-center gap-2">
          <input 
            type="checkbox" 
            id="login-remember" 
            checked
            class="w-3.5 h-3.5 rounded border-stone-300 text-ink focus:ring-0 cursor-pointer"
          />
          <label for="login-remember" class="text-stone select-none cursor-pointer">
            Ghi nhớ đăng nhập trên thiết bị này
          </label>
        </div>

        <!-- Submit Button -->
        <button 
          type="submit" 
          id="login-submit-btn"
          class="w-full h-11 bg-ink hover:bg-neutral-800 text-white font-semibold rounded-xl uppercase tracking-wider shadow-sm hover:shadow transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer mt-2"
        >
          <span>Đăng Nhập Ngay</span>
        </button>

        <!-- Social Separator -->
        <div class="relative flex items-center justify-center py-2">
          <div class="w-full border-t border-subtle"></div>
          <span class="absolute bg-white px-3 text-[10px] text-stone uppercase tracking-wider">
            Hoặc tiếp tục với
          </span>
        </div>

        <!-- Social Buttons -->
        <div class="grid grid-cols-2 gap-3">
          <button 
            type="button" 
            onclick="window.socialLogin('Google')"
            class="h-10 px-3 bg-white hover:bg-neutral-50 border border-stone-200 rounded-xl font-medium text-ink flex items-center justify-center gap-2 transition cursor-pointer"
          >
            <svg class="w-4 h-4" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
            </svg>
            <span>Google</span>
          </button>

          <button 
            type="button" 
            onclick="window.socialLogin('Apple')"
            class="h-10 px-3 bg-white hover:bg-neutral-50 border border-stone-200 rounded-xl font-medium text-ink flex items-center justify-center gap-2 transition cursor-pointer"
          >
            <svg class="w-4 h-4 fill-current text-ink" viewBox="0 0 24 24">
              <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.87c.66-.82 1.11-1.96.99-3.1-.96.04-2.17.65-2.85 1.45-.59.68-1.12 1.84-.98 2.95 1.08.08 2.18-.58 2.84-1.3"/>
            </svg>
            <span>Apple</span>
          </button>
        </div>

      </form>
    `;
  }

  if (currentMode === 'register') {
    return `
      <form id="register-form" autocomplete="off" class="space-y-3.5 text-xs">
        
        <!-- Full Name -->
        <div>
          <label class="block font-medium text-ink mb-1" for="reg-name">Họ và Tên</label>
          <div class="flex items-center w-full h-11 px-3.5 bg-washi rounded-xl border border-subtle focus-within:bg-white focus-within:border-ink focus-within:ring-1 focus-within:ring-ink transition gap-2.5">
            <svg class="w-4 h-4 text-stone shrink-0 pointer-events-none" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z"/>
            </svg>
            <input 
              id="reg-name"
              type="text" 
              name="fullName"
              autocomplete="off"
              required
              placeholder="Nguyễn Văn A"
              class="w-full h-full bg-transparent border-none outline-none text-xs text-ink placeholder-stone-400 p-0 focus:outline-none focus:ring-0"
              style="outline: none !important; border: none !important; box-shadow: none !important; padding: 0 !important;"
            />
          </div>
        </div>

        <!-- Email -->
        <div>
          <label class="block font-medium text-ink mb-1" for="reg-email">Địa chỉ Email</label>
          <div class="flex items-center w-full h-11 px-3.5 bg-washi rounded-xl border border-subtle focus-within:bg-white focus-within:border-ink focus-within:ring-1 focus-within:ring-ink transition gap-2.5">
            <svg class="w-4 h-4 text-stone shrink-0 pointer-events-none" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75"/>
            </svg>
            <input 
              id="reg-email"
              type="email" 
              name="email"
              autocomplete="off"
              required
              placeholder="tenban@example.com"
              class="w-full h-full bg-transparent border-none outline-none text-xs text-ink placeholder-stone-400 p-0 focus:outline-none focus:ring-0"
              style="outline: none !important; border: none !important; box-shadow: none !important; padding: 0 !important;"
            />
          </div>
        </div>

        <!-- Phone -->
        <div>
          <label class="block font-medium text-ink mb-1" for="reg-phone">Số điện thoại (tùy chọn)</label>
          <div class="flex items-center w-full h-11 px-3.5 bg-washi rounded-xl border border-subtle focus-within:bg-white focus-within:border-ink focus-within:ring-1 focus-within:ring-ink transition gap-2.5">
            <svg class="w-4 h-4 text-stone shrink-0 pointer-events-none" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M10.5 1.5H8.25A2.25 2.25 0 006 3.75v16.5a2.25 2.25 0 002.25 2.25h7.5A2.25 2.25 0 0018 20.25V3.75a2.25 2.25 0 00-2.25-2.25H13.5m-3 0V3h3V1.5m-3 0h3m-3 18.75h3"/>
            </svg>
            <input 
              id="reg-phone"
              type="tel" 
              name="phone"
              autocomplete="off"
              placeholder="09xx xxx xxx"
              class="w-full h-full bg-transparent border-none outline-none text-xs text-ink placeholder-stone-400 p-0 focus:outline-none focus:ring-0"
              style="outline: none !important; border: none !important; box-shadow: none !important; padding: 0 !important;"
            />
          </div>
        </div>

        <!-- Password -->
        <div>
          <label class="block font-medium text-ink mb-1" for="reg-password">Tạo Mật khẩu</label>
          <div class="flex items-center w-full h-11 px-3.5 bg-washi rounded-xl border border-subtle focus-within:bg-white focus-within:border-ink focus-within:ring-1 focus-within:ring-ink transition gap-2.5">
            <svg class="w-4 h-4 text-stone shrink-0 pointer-events-none" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z"/>
            </svg>
            <input 
              id="reg-password"
              type="${isPasswordVisible ? 'text' : 'password'}" 
              name="password"
              autocomplete="new-password"
              required
              minlength="6"
              placeholder="Tối thiểu 6 ký tự"
              class="w-full h-full bg-transparent border-none outline-none text-xs text-ink placeholder-stone-400 p-0 focus:outline-none focus:ring-0"
              style="outline: none !important; border: none !important; box-shadow: none !important; padding: 0 !important;"
            />
            <button 
              type="button" 
              id="toggle-password-visibility"
              class="text-stone hover:text-ink shrink-0 p-1 cursor-pointer transition"
              title="${isPasswordVisible ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}"
            >
              ${isPasswordVisible ? EYE_SLASH_ICON : EYE_OPEN_ICON}
            </button>
          </div>

          <!-- Password Strength Indicator -->
          <div class="mt-2 space-y-1">
            <div class="flex gap-1 h-1">
              <div id="strength-bar-1" class="flex-grow bg-neutral-200 rounded-full transition-all duration-300"></div>
              <div id="strength-bar-2" class="flex-grow bg-neutral-200 rounded-full transition-all duration-300"></div>
              <div id="strength-bar-3" class="flex-grow bg-neutral-200 rounded-full transition-all duration-300"></div>
            </div>
            <div class="flex justify-between text-[10px] text-stone">
              <span>Độ an toàn mật khẩu</span>
              <span id="strength-text" class="font-medium text-stone-500">Chưa nhập</span>
            </div>
          </div>
        </div>

        <!-- Terms Agreement -->
        <div class="flex items-start gap-2 pt-1">
          <input 
            type="checkbox" 
            id="reg-terms" 
            required
            checked
            class="w-3.5 h-3.5 mt-0.5 rounded border-stone-300 text-ink focus:ring-0 cursor-pointer"
          />
          <label for="reg-terms" class="text-[11px] text-stone leading-relaxed cursor-pointer select-none">
            Tôi đồng ý với <button type="button" onclick="event.preventDefault(); window.openPolicyModal ? window.openPolicyModal('terms') : window.open('./faq.html');" class="text-ink underline hover:text-crimson cursor-pointer font-medium">Điều khoản dịch vụ</button> và <button type="button" onclick="event.preventDefault(); window.openPolicyModal ? window.openPolicyModal('privacy') : window.open('./faq.html');" class="text-ink underline hover:text-crimson cursor-pointer font-medium">Chính sách bảo mật</button> của H2T LifeWear.
          </label>
        </div>

        <!-- Submit Button -->
        <button 
          type="submit" 
          id="register-submit-btn"
          class="w-full h-11 bg-ink hover:bg-neutral-800 text-white font-semibold rounded-xl uppercase tracking-wider shadow-sm hover:shadow transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer mt-3"
        >
          <span>Tạo Tài Khoản H2T</span>
        </button>

      </form>
    `;
  }

  // Forgot Password View
  return `
    <form id="forgot-form" class="space-y-4 text-xs">
      <div>
        <label class="block font-medium text-ink mb-1.5" for="forgot-email">Email đăng ký tài khoản</label>
        <div class="flex items-center w-full h-11 px-3.5 bg-washi rounded-xl border border-subtle focus-within:bg-white focus-within:border-ink focus-within:ring-1 focus-within:ring-ink transition gap-2.5">
          <svg class="w-4 h-4 text-stone shrink-0 pointer-events-none" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75"/>
          </svg>
          <input 
            id="forgot-email"
            type="email" 
            name="email"
            required
            placeholder="tenban@example.com"
            class="w-full h-full bg-transparent border-none outline-none text-xs text-ink placeholder-stone-400 p-0 focus:outline-none focus:ring-0"
            style="outline: none !important; border: none !important; box-shadow: none !important; padding: 0 !important;"
          />
        </div>
      </div>

      <button 
        type="submit" 
        id="forgot-submit-btn"
        class="w-full h-11 bg-ink hover:bg-neutral-800 text-white font-semibold rounded-xl uppercase tracking-wider shadow-sm transition flex items-center justify-center gap-2 cursor-pointer"
      >
        <span>Gửi Hướng Dẫn Đặt Lại</span>
      </button>

      <div class="text-center pt-2">
        <button 
          type="button" 
          id="back-to-login"
          class="text-xs font-semibold text-stone hover:text-ink transition inline-flex items-center gap-1 cursor-pointer"
        >
          <span>&larr; Quay lại Đăng nhập</span>
        </button>
      </div>
    </form>
  `;
}

function attachModalEvents() {
  if (!modalRootElement) return;

  // 1. Close buttons
  const closeBtn = modalRootElement.querySelector('#auth-close-btn');
  const overlay = modalRootElement.querySelector('#auth-modal-overlay');
  if (closeBtn) closeBtn.onclick = closeAuthModal;
  if (overlay) overlay.onclick = closeAuthModal;

  // 2. Tab switching
  const tabLogin = modalRootElement.querySelector('#tab-btn-login');
  const tabRegister = modalRootElement.querySelector('#tab-btn-register');
  if (tabLogin) {
    tabLogin.onclick = () => {
      currentMode = 'login';
      isPasswordVisible = false;
      renderModal();
    };
  }
  if (tabRegister) {
    tabRegister.onclick = () => {
      currentMode = 'register';
      isPasswordVisible = false;
      renderModal();
    };
  }

  // 3. Switch to Forgot Password
  const switchToForgot = modalRootElement.querySelector('#switch-to-forgot');
  if (switchToForgot) {
    switchToForgot.onclick = () => {
      currentMode = 'forgot';
      isPasswordVisible = false;
      renderModal();
    };
  }

  // 4. Back to Login from Forgot
  const backToLogin = modalRootElement.querySelector('#back-to-login');
  if (backToLogin) {
    backToLogin.onclick = () => {
      currentMode = 'login';
      isPasswordVisible = false;
      renderModal();
    };
  }

  // 5. Toggle Password Visibility (Hoạt động cho cả Đăng Nhập và Đăng Ký)
  const togglePassBtns = modalRootElement.querySelectorAll('#toggle-login-pwd, #toggle-password-visibility');
  togglePassBtns.forEach(btn => {
    btn.onclick = (e) => {
      e.preventDefault();
      e.stopPropagation();
      isPasswordVisible = !isPasswordVisible;
      
      const pwdInputs = modalRootElement.querySelectorAll('#login-password, #reg-password');
      pwdInputs.forEach(inp => {
        inp.type = isPasswordVisible ? 'text' : 'password';
      });

      togglePassBtns.forEach(b => {
        b.innerHTML = isPasswordVisible ? EYE_SLASH_ICON : EYE_OPEN_ICON;
        b.setAttribute('title', isPasswordVisible ? 'Ẩn mật khẩu' : 'Hiện mật khẩu');
      });
    };
  });

  // 6. Realtime Password Strength Meter for Register
  const regPassInput = modalRootElement.querySelector('#reg-password');
  if (regPassInput) {
    regPassInput.oninput = () => {
      const val = regPassInput.value;
      const bar1 = modalRootElement.querySelector('#strength-bar-1');
      const bar2 = modalRootElement.querySelector('#strength-bar-2');
      const bar3 = modalRootElement.querySelector('#strength-bar-3');
      const text = modalRootElement.querySelector('#strength-text');

      if (!val) {
        if (bar1) bar1.className = 'flex-grow bg-neutral-200 rounded-full transition-all duration-300';
        if (bar2) bar2.className = 'flex-grow bg-neutral-200 rounded-full transition-all duration-300';
        if (bar3) bar3.className = 'flex-grow bg-neutral-200 rounded-full transition-all duration-300';
        if (text) {
          text.textContent = 'Chưa nhập';
          text.className = 'font-medium text-stone-500';
        }
        return;
      }

      if (val.length < 6) {
        if (bar1) bar1.className = 'flex-grow bg-rose-500 rounded-full transition-all duration-300';
        if (bar2) bar2.className = 'flex-grow bg-neutral-200 rounded-full transition-all duration-300';
        if (bar3) bar3.className = 'flex-grow bg-neutral-200 rounded-full transition-all duration-300';
        if (text) {
          text.textContent = 'Yếu (Tối thiểu 6 ký tự)';
          text.className = 'font-medium text-rose-600';
        }
      } else if (val.length < 10) {
        if (bar1) bar1.className = 'flex-grow bg-amber-500 rounded-full transition-all duration-300';
        if (bar2) bar2.className = 'flex-grow bg-amber-500 rounded-full transition-all duration-300';
        if (bar3) bar3.className = 'flex-grow bg-neutral-200 rounded-full transition-all duration-300';
        if (text) {
          text.textContent = 'Khá an toàn';
          text.className = 'font-medium text-amber-600';
        }
      } else {
        if (bar1) bar1.className = 'flex-grow bg-emerald-500 rounded-full transition-all duration-300';
        if (bar2) bar2.className = 'flex-grow bg-emerald-500 rounded-full transition-all duration-300';
        if (bar3) bar3.className = 'flex-grow bg-emerald-500 rounded-full transition-all duration-300';
        if (text) {
          text.textContent = 'Mật khẩu mạnh';
          text.className = 'font-medium text-emerald-600';
        }
      }
    };
  }

  // 8. Submit Login Form
  const loginForm = modalRootElement.querySelector('#login-form');
  if (loginForm) {
    loginForm.onsubmit = async (e) => {
      e.preventDefault();
      const email = (loginForm.querySelector('#login-email')?.value || loginForm.email?.value || '').trim();
      const password = loginForm.querySelector('#login-password')?.value || loginForm.password?.value || '';
      const submitBtn = loginForm.querySelector('#login-submit-btn');

      try {
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.innerHTML = `
            <svg class="animate-spin w-4 h-4 text-white" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <span>Đang xác thực...</span>
          `;
        }

        const user = await authService.login({ email, password });
        closeAuthModal();

        if (user.role === 'admin') {
          showToast({
            title: 'Đăng nhập Quản Trị Viên thành công! 🛡️',
            message: `Xin chào Quản Trị Viên! Đang mở Cổng Quản Trị Hệ Thống...`,
            type: 'success'
          });
          setTimeout(() => {
            const isInsidePages = typeof window !== 'undefined' && window.location.pathname.includes('/pages/');
            window.location.href = isInsidePages ? './admin.html' : './pages/admin.html';
          }, 800);
        } else {
          showToast({
            title: 'Đăng nhập thành công',
            message: `Xin chào ${user.name}, chúc bạn có trải nghiệm mua sắm tuyệt vời!`,
            type: 'success'
          });
        }
      } catch (err) {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = `<span>Đăng Nhập Ngay</span>`;
        }
        showToast({
          title: 'Đăng nhập thất bại',
          message: err.message,
          type: 'error'
        });
      }
    };
  }

  // 9. Submit Register Form
  const registerForm = modalRootElement.querySelector('#register-form');
  if (registerForm) {
    registerForm.onsubmit = async (e) => {
      e.preventDefault();
      const fullName = (registerForm.querySelector('#reg-name')?.value || registerForm.fullName?.value || '').trim();
      const email = (registerForm.querySelector('#reg-email')?.value || registerForm.email?.value || '').trim();
      const phone = (registerForm.querySelector('#reg-phone')?.value || registerForm.phone?.value || '').trim();
      const password = registerForm.querySelector('#reg-password')?.value || registerForm.password?.value || '';
      const submitBtn = registerForm.querySelector('#register-submit-btn');

      try {
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.innerHTML = `
            <svg class="animate-spin w-4 h-4 text-white" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <span>Đang tạo tài khoản...</span>
          `;
        }

        const user = await authService.register({ fullName, email, phone, password });
        closeAuthModal();
        showToast({
          title: 'Đăng ký thành công! 🎁',
          message: `Chào mừng ${user.name}! Bạn nhận được 1 Voucher THANHVIENMOI giảm 20% cho đơn đầu tiên.`,
          type: 'success'
        });
      } catch (err) {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = `<span>Tạo Tài Khoản H2T</span>`;
        }
        showToast({
          title: 'Đăng ký không thành công',
          message: err.message,
          type: 'error'
        });
      }
    };
  }

  // 10. Submit Forgot Password Form
  const forgotForm = modalRootElement.querySelector('#forgot-form');
  if (forgotForm) {
    forgotForm.onsubmit = async (e) => {
      e.preventDefault();
      const email = forgotForm.email.value;
      const submitBtn = forgotForm.querySelector('#forgot-submit-btn');

      try {
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.innerHTML = `<span>Đang gửi mã...</span>`;
        }

        await authService.forgotPassword(email);
        currentMode = 'login';
        renderModal();
        showToast({
          title: 'Đã gửi mã khôi phục',
          message: `Liên kết đặt lại mật khẩu đã được gửi tới ${email}. Vui lòng kiểm tra hộp thư!`,
          type: 'info'
        });
      } catch (err) {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = `<span>Gửi Hướng Dẫn Đặt Lại</span>`;
        }
        showToast({
          title: 'Yêu cầu thất bại',
          message: err.message,
          type: 'error'
        });
      }
    };
  }
}

// Global helper for social logins (simulation)
window.socialLogin = function(provider) {
  showToast({
    title: `Kết nối ${provider}`,
    message: `Đang chuyển hướng tới cổng đăng nhập an toàn của ${provider}...`,
    type: 'info'
  });
};

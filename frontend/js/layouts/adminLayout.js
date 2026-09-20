/**
 * H2T LifeWear - Admin Layout Component
 * Cung cấp Sidebar quản trị viên, Header Topbar và chuyển tab mượt mà
 */

import { authService, resolveAvatarUrl } from '../services/authService.js';
import { adminAuthService } from '../services/adminAuthService.js';
import { isUserAdmin } from '../utils/authHelpers.js';

export function renderAdminLayout(containerId = 'admin-layout-root', activeTab = 'dashboard') {
  const container = document.getElementById(containerId);
  if (!container) return;

  const storeUser = authService.getCurrentUser();
  const currentAdmin = storeUser || adminAuthService.getCurrentAdmin() || adminAuthService.getConfig();
  const currentUser = {
    name: currentAdmin.name || 'Quản Trị Viên Trưởng H2T',
    email: currentAdmin.email || 'admin@h2tstore.vn',
    role: 'ADMIN',
    avatar: currentAdmin.avatar || 'assets/images/avatar/6405136f06a444f888f6e0ca258fbceb.jpg'
  };

  const navItems = [
    {
      id: 'dashboard',
      label: 'Tổng Quan',
      icon: `<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z"/></svg>`
    },
    {
      id: 'products',
      label: 'Kho Sản Phẩm',
      icon: `<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z"/></svg>`
    },
    {
      id: 'orders',
      label: 'Quản Lý Đơn Hàng',
      icon: `<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25zM6.75 12h.008v.008H6.75V12zm0 3h.008v.008H6.75V15zm0 3h.008v.008H6.75V18z"/></svg>`
    },
    {
      id: 'customers',
      label: 'Khách Hàng & VIP',
      icon: `<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z"/></svg>`
    },
    {
      id: 'employees',
      label: 'Quản Lý Nhân Viên',
      icon: `<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M15 9h3.75M15 12h3.75M15 15h3.75M4.5 19.5h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5zm6-10.125a1.875 1.875 0 11-3.75 0 1.875 1.875 0 013.75 0zm1.294 6.364a4.125 4.125 0 00-6.338 0 .375.375 0 00.282.636h5.774a.375.375 0 00.282-.636z"/></svg>`
    },
    {
      id: 'support',
      label: 'CSKH & Tin Nhắn',
      icon: `<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a.75.75 0 01-.874-.954c.26-.814.494-1.683.494-2.516A8.196 8.196 0 013 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z"/></svg>`
    },
    {
      id: 'reviews',
      label: 'Duyệt Đánh Giá',
      icon: `<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z"/></svg>`
    },
    {
      id: 'analytics',
      label: 'Báo Cáo Doanh Thu',
      icon: `<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z"/></svg>`
    },
    {
      id: 'security',
      label: 'Hồ Sơ & Bảo Mật',
      icon: `<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z"/></svg>`
    }
  ];

  container.innerHTML = `
    <div class="min-h-screen flex bg-stone-100/70 text-ink relative">
      
      <!-- Mobile Backdrop Overlay -->
      <div id="admin-sidebar-backdrop" class="fixed inset-0 bg-black/50 backdrop-blur-xs z-40 lg:hidden hidden opacity-0 transition-opacity duration-300"></div>

      <!-- Sidebar Navigation (Desktop Fixed / Mobile Off-canvas Drawer) -->
      <aside id="admin-sidebar" class="fixed lg:static inset-y-0 left-0 z-50 w-64 bg-white border-r border-stone-200 flex flex-col justify-between shrink-0 shadow-xl lg:shadow-xs -translate-x-full lg:translate-x-0 transition-transform duration-300 ease-in-out">
        <div>
          <!-- Brand Logo Header -->
          <div class="h-16 sm:h-20 px-6 border-b border-stone-200 flex items-center justify-between">
            <div class="flex items-center gap-2.5">
              <div class="w-7 h-7 rounded-lg bg-crimson text-white font-bold flex items-center justify-center text-xs shadow-xs">
                H2T
              </div>
              <span class="font-sans font-bold text-sm tracking-wider uppercase">Portal Admin</span>
            </div>
            
            <!-- Mobile Close Button (✕) -->
            <button type="button" id="admin-sidebar-close-btn" class="lg:hidden p-1.5 rounded-lg text-stone-400 hover:text-ink hover:bg-stone-100 transition cursor-pointer" aria-label="Đóng menu">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>
            </button>
          </div>

          <!-- Navigation Links -->
          <nav class="p-4 space-y-1.5" id="admin-nav-tabs">
            ${navItems.map(item => `
              <button 
                type="button" 
                class="admin-nav-item w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition cursor-pointer ${item.id === activeTab ? 'bg-ink text-white shadow-xs' : 'text-stone-600 hover:bg-stone-50 hover:text-ink'}"
                data-tab="${item.id}"
              >
                ${item.icon}
                <span>${item.label}</span>
              </button>
            `).join('')}
          </nav>
        </div>

        <!-- Sidebar Bottom Footer -->
        <div class="p-4 border-t border-stone-200 space-y-2.5">
          <div class="grid grid-cols-2 gap-2">
            <a href="../index.html" class="flex items-center justify-center gap-1 py-2 rounded-xl border border-stone-200 hover:bg-stone-50 text-[11px] font-semibold text-ink transition" title="Xem giao diện khách hàng">
              &larr; Cửa Hàng
            </a>
            <button type="button" id="admin-sidebar-logout-btn" class="flex items-center justify-center gap-1 py-2 rounded-xl border border-rose-200 bg-rose-50/60 hover:bg-rose-100/80 text-[11px] font-semibold text-rose-700 transition cursor-pointer" title="Đăng xuất phiên làm việc an toàn">
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/></svg>
              <span>Đăng Xuất</span>
            </button>
          </div>
          
          <a href="../pages/profile.html" class="flex items-center gap-3 p-2 bg-stone-50 hover:bg-stone-100 rounded-2xl border border-stone-200/60 transition group cursor-pointer block" title="Xem hồ sơ cá nhân quản trị viên">
            <img src="${resolveAvatarUrl(currentUser.avatar || 'assets/images/avatar/6405136f06a444f888f6e0ca258fbceb.jpg')}" alt="Admin" class="w-8 h-8 rounded-full object-cover border border-stone-200 shrink-0" onerror="this.src='https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=120'" />
            <div class="min-w-0 flex-1">
              <div class="text-xs font-bold truncate group-hover:text-crimson transition">${currentUser.name}</div>
              <div class="text-[10px] text-emerald-700 font-semibold flex items-center gap-1">
                <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block animate-pulse"></span>
                <span>Hồ sơ cá nhân &rarr;</span>
              </div>
            </div>
          </a>
        </div>
      </aside>

      <!-- Main Stage Container -->
      <div class="flex-1 flex flex-col min-w-0 overflow-hidden">
        
        <!-- Topbar -->
        <header class="h-16 sm:h-20 bg-white border-b border-stone-200 px-4 sm:px-8 flex items-center justify-between shrink-0 sticky top-0 z-30">
          <div class="flex items-center gap-3">
            <!-- Mobile Hamburger Button -->
            <button type="button" id="admin-sidebar-toggle-btn" class="lg:hidden p-2 rounded-xl text-stone-600 hover:bg-stone-100 hover:text-ink transition cursor-pointer" aria-label="Mở menu quản trị">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"/></svg>
            </button>

            <!-- Brand on Mobile -->
            <div class="w-6 h-6 rounded-md bg-crimson text-white font-bold flex items-center justify-center text-[10px] lg:hidden">
              H2T
            </div>

            <div>
              <h2 id="admin-current-tab-title" class="text-sm sm:text-lg font-bold text-ink leading-tight">Bảng Điều Khiển Tổng Quan</h2>
              <span class="text-[11px] text-stone-400 font-mono hidden sm:inline">Hệ Thống Bán Lẻ LifeWear 2026</span>
            </div>
          </div>

          <div class="flex items-center gap-3 sm:gap-4">
            <!-- Live Search Bar -->
            <div class="relative hidden md:block w-48 lg:w-64">
              <input type="text" id="admin-global-search-input" placeholder="Tìm kiếm nhanh..." class="w-full pl-8 pr-3 py-1.5 rounded-full bg-stone-50 border border-stone-200 text-xs focus:outline-none focus:border-ink transition" />
              <svg class="w-3.5 h-3.5 text-stone-400 absolute left-2.5 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
            </div>

            <!-- Portal Status Badge -->
            <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200/80 text-[11px] font-semibold text-emerald-800">
              <span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              <span class="hidden sm:inline">Hệ Thống</span> Online
            </span>

            <!-- Store Quick Jump Link -->
            <a href="../index.html" class="p-2 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-700 hover:text-ink transition text-xs flex items-center justify-center" title="Xem cửa hàng">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25"/></svg>
            </a>

            <!-- Quick Refresh & Purge Cache Button -->
            <button type="button" id="admin-btn-clear-cache" onclick="window.clearH2TCache && window.clearH2TCache()" class="px-2.5 py-1.5 rounded-full bg-stone-100 hover:bg-rose-50 hover:text-rose-700 text-stone-600 transition text-[11px] font-semibold flex items-center gap-1 cursor-pointer border border-stone-200 shadow-2xs" title="Xóa toàn bộ bộ nhớ đệm và tải lại dữ liệu mới nhất từ CSDL">
              <span>🔄</span>
              <span class="hidden md:inline">Làm Mới CSDL</span>
            </button>
          </div>
        </header>

        <!-- Dynamic Content Body -->
        <main id="admin-tab-content-root" class="flex-1 p-4 sm:p-6 overflow-y-auto"></main>

      </div>

    </div>
  `;

  // Wire mobile sidebar open / close events
  const sidebar = container.querySelector('#admin-sidebar');
  const backdrop = container.querySelector('#admin-sidebar-backdrop');
  const toggleBtn = container.querySelector('#admin-sidebar-toggle-btn');
  const closeBtn = container.querySelector('#admin-sidebar-close-btn');

  function openSidebar() {
    if (!sidebar || !backdrop) return;
    sidebar.classList.remove('-translate-x-full');
    backdrop.classList.remove('hidden');
    requestAnimationFrame(() => backdrop.classList.remove('opacity-0'));
    document.body.style.overflow = 'hidden';
  }

  function closeSidebar() {
    if (!sidebar || !backdrop) return;
    sidebar.classList.add('-translate-x-full');
    backdrop.classList.add('opacity-0');
    setTimeout(() => backdrop.classList.add('hidden'), 300);
    document.body.style.overflow = '';
  }

  toggleBtn?.addEventListener('click', openSidebar);
  closeBtn?.addEventListener('click', closeSidebar);
  backdrop?.addEventListener('click', closeSidebar);

  const logoutBtn = container.querySelector('#admin-sidebar-logout-btn');
  logoutBtn?.addEventListener('click', () => {
    authService.logout();
    adminAuthService.logout('./login.html?redirect=admin.html');
  });
}

export default renderAdminLayout;

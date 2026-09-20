/**
 * Component thông báo Toast (Minimalist LifeWear Style)
 * Hiển thị thông báo nhỏ gọn góc dưới bên phải hoặc trên cùng
 */

export function showToast(arg = {}, legacyType = 'success') {
  let title = '';
  let message = '';
  let type = 'success';
  let duration = 3000;

  if (typeof arg === 'string') {
    message = arg;
    type = legacyType;
  } else if (arg && typeof arg === 'object') {
    title = arg.title || '';
    message = arg.message || '';
    type = arg.type || 'success';
    duration = arg.duration || 3000;
  }

  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    document.body.appendChild(container);
  } else if (container.parentElement !== document.body) {
    document.body.appendChild(container);
  }

  // Luôn đảm bảo toast container có z-index cao nhất toàn bộ hệ thống (trên cả mọi modal/backdrop)
  container.className = 'fixed bottom-5 right-5 flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2.5rem)] pointer-events-none';
  container.style.position = 'fixed';
  container.style.bottom = '20px';
  container.style.right = '20px';
  container.style.zIndex = '2147483647';
  container.style.display = 'flex';
  container.style.flexDirection = 'column';
  container.style.gap = '10px';
  container.style.maxWidth = '380px';
  container.style.width = 'calc(100vw - 2.5rem)';
  container.style.pointerEvents = 'none';

  const toastId = 'toast-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4);
  const toast = document.createElement('div');
  toast.id = toastId;
  toast.className = 'pointer-events-auto flex items-start gap-3 p-3.5 bg-neutral-900/95 backdrop-blur-md text-white rounded-2xl shadow-2xl border border-white/15 translate-y-4 opacity-0 transition-all duration-300 ease-out';
  toast.style.pointerEvents = 'auto';
  toast.style.zIndex = '2147483647';

  let iconSvg = '';
  if (type === 'success') {
    iconSvg = `<svg class="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>`;
  } else if (type === 'error' || type === 'danger') {
    iconSvg = `<svg class="w-5 h-5 text-rose-400 shrink-0 mt-0.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z"/></svg>`;
  } else if (type === 'warning') {
    iconSvg = `<svg class="w-5 h-5 text-amber-400 shrink-0 mt-0.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>`;
  } else {
    iconSvg = `<svg class="w-5 h-5 text-sky-400 shrink-0 mt-0.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z"/></svg>`;
  }

  toast.innerHTML = `
    ${iconSvg}
    <div class="flex-grow text-xs leading-relaxed">
      ${title ? `<div class="font-semibold text-white mb-0.5 text-sm">${title}</div>` : ''}
      <div class="text-neutral-300">${message}</div>
    </div>
    <button type="button" class="text-neutral-400 hover:text-white p-0.5 transition shrink-0 cursor-pointer" aria-label="Đóng">
      <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>
    </button>
  `;

  container.appendChild(toast);

  // Trigger enter animation
  requestAnimationFrame(() => {
    toast.classList.remove('translate-y-4', 'opacity-0');
    toast.classList.add('translate-y-0', 'opacity-100');
  });

  const closeToast = () => {
    toast.classList.remove('translate-y-0', 'opacity-100');
    toast.classList.add('translate-y-4', 'opacity-0');
    setTimeout(() => {
      if (toast.parentNode) toast.parentNode.removeChild(toast);
    }, 300);
  };

  const closeBtn = toast.querySelector('button');
  if (closeBtn) closeBtn.onclick = closeToast;

  if (duration > 0) {
    setTimeout(closeToast, duration);
  }
}


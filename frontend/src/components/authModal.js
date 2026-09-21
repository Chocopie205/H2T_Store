export function openAuthModal(options) {
  if (typeof window !== 'undefined' && typeof window.openAuthModal === 'function') {
    window.openAuthModal(options);
  }
}

export function closeAuthModal() {
  if (typeof window !== 'undefined' && typeof window.closeAuthModal === 'function') {
    window.closeAuthModal();
  }
}

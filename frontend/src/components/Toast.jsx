import React from 'react';

/**
 * Toast Component
 * Ensures the #toast-container exists in DOM with proper fixed styles and highest z-index.
 */
export { showToast } from '../utils/toast.js';

export default function Toast() {
  return (
    <div
      id="toast-container"
      className="fixed bottom-5 right-5 flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2.5rem)] pointer-events-none"
      style={{
        position: 'fixed',
        bottom: '20px',
        right: '20px',
        zIndex: 2147483647,
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
        maxWidth: '380px',
        width: 'calc(100vw - 2.5rem)',
        pointerEvents: 'none',
      }}
    />
  );
}

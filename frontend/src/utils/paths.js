/**
 * URL and Path Helper for H2T Store
 * Handles dynamic relative paths whether the current document is at root (index.html) or in /pages/
 */

export function isPagesDir() {
  return typeof window !== 'undefined' && window.location.pathname.includes('/pages/');
}

export function getAssetPath(assetPath) {
  if (!assetPath) return '';
  if (
    assetPath.startsWith('data:') ||
    assetPath.startsWith('http://') ||
    assetPath.startsWith('https://')
  ) {
    return assetPath;
  }
  const cleanPath = assetPath.replace(/^(\.\/|\/)/, '');
  return `/${cleanPath}`;
}

export function getHomePath() {
  return '/';
}

export function getPagePath(pageName) {
  if (!pageName) return '/';
  if (pageName === 'index.html' || pageName === '/') return '/';
  const cleanName = pageName.replace(/^(\.\/|\/)/, '').replace(/\.html$/, '');
  return `/${cleanName}`;
}

export { resolveAvatarUrl } from '../services/authService.js';

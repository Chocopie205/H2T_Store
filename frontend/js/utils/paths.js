/**
 * URL and Path Helper for H2T Store
 * Handles dynamic relative paths whether the current document is at root (index.html) or in /pages/
 */

export function isPagesDir() {
  return typeof window !== 'undefined' && window.location.pathname.includes('/pages/');
}

export function getHomePath() {
  return isPagesDir() ? '../index.html' : './index.html';
}

export function getPagePath(pageName) {
  if (!pageName) return getHomePath();
  if (pageName === 'index.html' || pageName === '/') return getHomePath();
  
  // Strip leading slash or dot slash
  const cleanName = pageName.replace(/^(\.\/|\/)/, '');
  return isPagesDir() ? `./${cleanName}` : `./pages/${cleanName}`;
}

export function getAssetPath(assetPath) {
  if (!assetPath) return '';
  const cleanPath = assetPath.replace(/^(\.\/|\/)/, '');
  return isPagesDir() ? `../${cleanPath}` : `./${cleanPath}`;
}

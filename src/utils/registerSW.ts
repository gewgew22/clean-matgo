/**
 * PWA 오프라인 캐싱을 위한 Service Worker 등록 유틸리티
 */
export function registerServiceWorker(): void {
  if (typeof window === 'undefined') return;
  if (!('serviceWorker' in navigator)) return;
  if (!import.meta.env.PROD) return;

  const base = import.meta.env.BASE_URL || '/';
  const swUrl = `${base.endsWith('/') ? base : `${base}/`}sw.js`;

  window.addEventListener('load', () => {
    navigator.serviceWorker.register(swUrl).catch(() => {
      // ignore registration errors on unsupported environments
    });
  });
}

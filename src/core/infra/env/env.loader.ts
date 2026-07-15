/**
 * Carrega /api/config e injeta no window.__VMIX_CONFIG__.
 * Execute no layout/root client-side antes do app inicializar.
 */
export async function loadConfig() {
  if (typeof window === 'undefined') return;
  try {
    const res = await fetch('/api/config', { cache: 'no-store' });
    const { data } = await res.json();
    (window as any).__VMIX_CONFIG__ = data || {};
  } catch {
    (window as any).__VMIX_CONFIG__ = {};
  }
}

import { SLUG } from '@/core/infra/config/app.config';
import { LogEntry } from './logger';

export const postLogToApi = (entry: LogEntry) => {
  try {
    const body = JSON.stringify({
      ...entry,
      ts: new Date().toISOString(),
      ua: typeof navigator !== 'undefined' ? navigator.userAgent : undefined,
    });

    // tenta usar sendBeacon (não bloqueia navegação)
    if (typeof navigator !== 'undefined' && 'sendBeacon' in navigator) {
      const blob = new Blob([body], { type: 'application/json' });
      // ignore resultado — fire-and-forget
      (navigator as any).sendBeacon(`/${SLUG}/api/logs`, blob);
      return;
    }

    fetch(`/${SLUG}/api/logs`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body,
      keepalive: true,
      cache: 'no-store',
    }).catch(() => {});
  } catch {}
};

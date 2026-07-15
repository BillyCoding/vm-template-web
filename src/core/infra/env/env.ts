function readFromWindow(key: string): string | undefined {
  if (typeof window === 'undefined') return undefined;
  const cfg = (window as any).__VMIX_CONFIG__ as Record<string, unknown> | undefined;
  if (cfg && cfg[key] != null) return String(cfg[key]);
  if ((window as any)[key] != null) return String((window as any)[key]);
  return undefined;
}

function getEnvVar(key: string, fallback?: string): string {
  const v = readFromWindow(key) ?? (process.env[key] as string | undefined);
  return v ?? fallback ?? '';
}

// getters para ler SEM capturar antes do loader
export const ENV = {
  get VM_AUTH_URL() {
    return getEnvVar('NEXT_PUBLIC_VM_AUTH_URL', 'http://localhost:5037');
  },
  get API_BASE_URL() {
    return getEnvVar('NEXT_PUBLIC_API_BASE_URL', 'http://localhost:3000');
  },
  get DEMO_MODE() {
    return getEnvVar('NEXT_PUBLIC_DEMO_MODE', 'false') === 'true';
  },
  get HIDE_LOGGERS() {
    return getEnvVar('NEXT_PUBLIC_HIDE_LOGGERS', 'false') === 'true';
  },
} as const;

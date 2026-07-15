'use client';

import { useSessionStore } from '@/modules/auth/presentation/stores/useSessionStore';
import { useSettingsStore } from '@/presentation/stores/useSettingsStore';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

type Props = { children: React.ReactNode; redirectTo?: string };

export default function PageGuard({ children }: Props) {
  const pathname = usePathname();
  const router = useRouter();
  const isAuthenticated = useSessionStore((s) => s.isAuthenticated());
  const settings = useSettingsStore((s) => s.settings);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;

    if (!isAuthenticated) {
      if (settings?.isZone) {
        window.location.href = `/login`;
      } else {
        router.replace(`/login`);
      }
    }
  }, [isAuthenticated, pathname, ready]);

  if (!ready) return null;
  if (!isAuthenticated) return null;

  return <>{children}</>;
}

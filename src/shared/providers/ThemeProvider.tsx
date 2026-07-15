'use client';

import { useSettingsStore } from '@/presentation/stores/useSettingsStore';
import { useEffect, useState } from 'react';

type Props = { children: React.ReactNode; redirectTo?: string };

export default function ThemeProvider({ children }: Props) {
  const { theme } = useSettingsStore((s) => s.settings);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    // Altera o tema da aplicação
    if (theme) document.documentElement.className = theme;
  }, [theme, ready]);

  return <>{children}</>;
}

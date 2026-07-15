'use client';

import i18n from '@/presentation/i18n/settings';
import { useSettingsStore } from '@/presentation/stores/useSettingsStore';
import { useEffect, useState } from 'react';

type Props = { children: React.ReactNode; redirectTo?: string };

export default function LanguageProvider({ children }: Props) {
  const { lang } = useSettingsStore((s) => s.settings);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    // Altera o idioma da aplicação
    if (lang) i18n.changeLanguage(lang);
  }, [lang, ready]);

  return <>{children}</>;
}

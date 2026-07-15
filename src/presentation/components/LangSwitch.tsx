'use client';

import { LanguageOptions } from '@/presentation/i18n/settings';
import { Select, SelectContent, SelectItem } from '@/shared/components/ui/select';
import { useSettingsStore } from '@/presentation/stores/useSettingsStore';
import { useTranslation } from 'react-i18next';
import { Trigger, SelectValue } from '@radix-ui/react-select';
import { ChevronDown } from 'lucide-react';

export default function LangSwitch() {
  const { t } = useTranslation();
  const {
    settings: { lang },
    setSettings,
  } = useSettingsStore();

  return (
    <Select
      value={lang}
      onValueChange={(v) => setSettings({ lang: v as LanguageOptions })}
      defaultValue="pt"
    >
      <Trigger
        className="bg-transparent border-none shadow-none outline-none p-0 m-0 cursor-pointer focus:ring-0 focus:outline-none"
        asChild
      >
        <span className="text-sm font-medium text-primary flex items-center gap-1">
          <SelectValue placeholder={t('Select a language')} />
          <ChevronDown size={14} className="mt-1" />
        </span>
      </Trigger>

      <SelectContent>
        <SelectItem value="pt">{t('Português')}</SelectItem>
        <SelectItem value="es">{t('Español')}</SelectItem>
        <SelectItem value="en">{t('English')}</SelectItem>
      </SelectContent>
    </Select>
  );
}

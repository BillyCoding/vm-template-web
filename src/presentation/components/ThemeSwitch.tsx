'use client';

import { useSettingsStore } from '@/presentation/stores/useSettingsStore';
import { Switch } from '@/shared/components/ui/switch';
import { useId } from 'react';

export default function ThemeSwitch() {
  const id = useId();

  const {
    settings: { theme },
    setSettings,
  } = useSettingsStore();

  return (
    <Switch
      id={id}
      checked={theme === 'dark'}
      onClick={(c) => console.log(c)}
      onCheckedChange={(checked) => setSettings({ theme: checked ? 'dark' : 'light' })}
    />
  );
}

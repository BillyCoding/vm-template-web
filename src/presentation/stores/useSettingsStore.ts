import { LanguageOptions } from '@/presentation/i18n/settings';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type SettingsOptions = {
  theme: 'light' | 'dark';
  lang: LanguageOptions;
  companyId: string | undefined;
  storeId: string | undefined;
  isZone: boolean;
};

interface SettingsState {
  settings: SettingsOptions;
  setSettings: (options: Partial<SettingsOptions>) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set, get) => ({
      settings: {
        theme: 'light',
        lang: 'pt',
        companyId: '1',
        storeId: undefined,
        isZone: false,
      },
      setSettings: (options) => {
        const { settings } = get();
        set({ settings: { ...settings, ...options } });
      },
    }),
    {
      name: 'settings-storage',
    }
  )
);

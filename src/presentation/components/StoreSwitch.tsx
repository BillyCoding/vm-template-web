'use client';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/components/ui/select';
import { useEffect, useMemo } from 'react';
import { useSettingsStore } from '../stores/useSettingsStore';
import { useUserStore } from '@/modules/auth/presentation/stores/useUserStore';
import { useTranslation } from 'react-i18next';

export default function StoreSwitch() {
  const { t } = useTranslation();
  const { settings, setSettings } = useSettingsStore();
  const { user } = useUserStore();

  const stores = useMemo(() => {
    return (
      user?.stores
        .sort((a, b) => a.storeId - b.storeId)
        ?.map((s) => String(s.storeId)) || []
    );
  }, [user]);

  const storeId = settings.storeId;

  useEffect(() => {
    if (!storeId || !stores.includes(storeId)) {
      setSettings({ storeId: stores[0] || undefined });
    }
  }, [stores, storeId, setSettings]);

  return (
    <Select
      defaultValue={stores[0]}
      value={storeId}
      onValueChange={(v) => setSettings({ storeId: v })}
    >
      <SelectTrigger className="w-28">
        <SelectValue placeholder={t('common.stores')} />
      </SelectTrigger>
      <SelectContent className="[&_*[role=option]]:ps-2 [&_*[role=option]]:pe-8 [&_*[role=option]>span]:start-auto [&_*[role=option]>span]:end-2">
        {stores?.map((storeId, index) => (
          <SelectItem value={storeId} key={index}>
            {t('common.store')} {storeId}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

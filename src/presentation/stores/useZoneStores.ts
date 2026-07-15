import { Zone } from '@/core/types/zones';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type ZoneStore = {
  zones: Zone[];
  setZones: (zones: Zone[]) => void;
};

export const useZoneStore = create<ZoneStore>()(
  persist(
    (set) => ({
      zones: [],
      setZones: (zones) => set({ zones }),
    }),
    { name: 'zones-storage' },
  ),
);

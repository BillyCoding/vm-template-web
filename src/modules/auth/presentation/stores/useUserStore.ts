import { create } from 'zustand';
import type { AuthDetailProps } from '@/modules/auth/domain/entities/AuthDetail';
import { persist } from 'zustand/middleware';

type UserStore = {
  user: AuthDetailProps['userInfo'] | null;
  setUser: (user: AuthDetailProps['userInfo'] | null) => void;
  clearUser: () => void;
};

export const useUserStore = create<UserStore>()(
  persist(
    (set) => ({
      user: null,
      setUser: (user) => set({ user }),
      clearUser: () => set({ user: null }),
    }),
    { name: 'user-storage' }
  )
);

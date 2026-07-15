import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface SidebarState {
  hovered: boolean;
  setHovered: (hovered: boolean) => void;
}

export const useSidebarStore = create<SidebarState>()(
  persist(
    (set) => ({
      hovered: false,
      setHovered: (hovered) => set({ hovered }),
    }),
    {
      name: 'sidebar-storage',
    }
  )
);

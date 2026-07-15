import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { ListUserPermissionsDTO } from '@/modules/auth/domain/entities/Permission';

type PermissionStore = {
  permissions: ListUserPermissionsDTO;
  setPermissions: (permissions: ListUserPermissionsDTO) => void;
  clearPermissions: () => void;
};

export const usePermissionStore = create<PermissionStore>()(
  persist(
    (set) => ({
      permissions: [],
      setPermissions: (permissions) => set({ permissions }),
      clearPermissions: () => set({ permissions: [] }),
    }),
    { name: 'permissions-storage' }
  )
);

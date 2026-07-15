import { Permission } from '@/modules/auth/domain/entities/Permission';
import { usePermissionStore } from '@/modules/auth/presentation/stores/usePermissionStore';

export const findPermission = (id: Permission['id']) =>
  !!usePermissionStore.getState().permissions.find((p) => p.id === id);

export enum PERMISSIONS {
  DELETE_PERMANENT = 44020,
}

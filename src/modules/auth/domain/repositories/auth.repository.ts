import {
  AuthDTOProps,
  LoginParams,
  RefreshTokenParams,
} from '@/modules/auth/domain/entities/Auth';
import { AuthDetailProps } from '@/modules/auth/domain/entities/AuthDetail';
import {
  GetPermissionUsersParams,
  ListUserPermissionsDTO,
  PermissionUser,
} from '@/modules/auth/domain/entities/Permission';

export interface IAuthRepository {
  login(params: LoginParams): Promise<AuthDTOProps>;
  logout(): Promise<void>;
  detail(): Promise<AuthDetailProps>;
  permission(): Promise<ListUserPermissionsDTO>;
  refreshToken(params: RefreshTokenParams): Promise<AuthDTOProps>;
  listPermissionUsers(
    params: GetPermissionUsersParams
  ): Promise<PermissionUser[]>;
}

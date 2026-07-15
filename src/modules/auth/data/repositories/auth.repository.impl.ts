import { authClient } from '@/core/infra/http';
import { safeRequest } from '@/core/utils/safeRequest';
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
import { IAuthRepository } from '@/modules/auth/domain/repositories/auth.repository';

export class AuthRepositoryImpl implements IAuthRepository {
  async login(params: LoginParams): Promise<AuthDTOProps> {
    return safeRequest<AuthDTOProps>({
      fn: async () => {
        const { data } = await authClient.post<AuthDTOProps>('/token', {
          login: params.username,
          password: params.password,
          app: 'VISUALSTORE',
          companyId: 1,
          type: 'USERNAME',
          userType: 'VISUALSTORE_OPERATOR',
        });
        return data;
      },
      context: 'AuthRepositoryImpl',
      method: 'login',
      params: { ...params, password: '****' },
    });
  }

  async logout(): Promise<void> {
    return safeRequest({
      // fn: () => authClient.post('/logout'),
      fn: async () => {
        return;
      },
      context: 'AuthRepositoryImpl',
      method: 'logout',
    });
  }

  async refreshToken(params: RefreshTokenParams): Promise<AuthDTOProps> {
    return safeRequest<AuthDTOProps>({
      fn: async () => {
        const { data } = await authClient.post<AuthDTOProps>(
          '/token/refresh',
          null,
          {
            headers: { Authorization: `Bearer ${params.refreshToken}` },
          }
        );
        return data;
      },
      context: 'AuthRepositoryImpl',
      method: 'refreshToken',
      params: { refreshToken: '***' },
    });
  }

  async detail(): Promise<AuthDetailProps> {
    return safeRequest<AuthDetailProps>({
      fn: async () => {
        const { data } = await authClient.get<AuthDetailProps>('/token/detail');
        return data;
      },
      context: 'AuthRepositoryImpl',
      method: 'detail',
    });
  }

  permission(): Promise<ListUserPermissionsDTO> {
    return safeRequest<ListUserPermissionsDTO>({
      fn: async () => {
        const { data } = await authClient.get<ListUserPermissionsDTO>(
          '/token/profile/permission'
        );
        return data;
      },
      context: 'AuthRepositoryImpl',
      method: 'permission',
    });
  }

  async listPermissionUsers(
    params: GetPermissionUsersParams
  ): Promise<PermissionUser[]> {
    return safeRequest<PermissionUser[]>({
      fn: async () => {
        const { data } = await authClient.post<PermissionUser[]>(
          '/token/permissions',
          params
        );
        return data;
      },
      context: 'AuthRepositoryImpl',
      method: 'listPermissionUsers',
      params: params,
    });
  }
}

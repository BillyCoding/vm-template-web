import { IAuthRepository } from '@/modules/auth/domain/repositories/auth.repository';
import {
  GetPermissionUsersParams,
  PermissionUser,
} from '@/modules/auth/domain/entities/Permission';

export class ListPermissionUsersUseCase {
  constructor(private readonly repo: IAuthRepository) {}
  async execute(params: GetPermissionUsersParams): Promise<PermissionUser[]> {
    return this.repo.listPermissionUsers(params);
  }
}

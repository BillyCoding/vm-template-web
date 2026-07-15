import { IAuthRepository } from '@/modules/auth/domain/repositories/auth.repository';
import { ListUserPermissionsDTO } from '@/modules/auth/domain/entities/Permission';

export class PermissionUseCase {
  constructor(private readonly repo: IAuthRepository) {}
  async execute(): Promise<ListUserPermissionsDTO> {
    return this.repo.permission();
  }
}

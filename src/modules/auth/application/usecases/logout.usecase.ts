// src/modules/auth/application/usecases/logout.usecase.ts
import { IAuthRepository } from '@/modules/auth/domain/repositories/auth.repository';

export class LogoutUseCase {
  constructor(private readonly repo: IAuthRepository) {}
  async execute(): Promise<void> {
    await this.repo.logout();
  }
}

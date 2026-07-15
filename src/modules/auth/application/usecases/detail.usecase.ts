import { IAuthRepository } from '@/modules/auth/domain/repositories/auth.repository';
import { AuthDetailProps } from '@/modules/auth/domain/entities/AuthDetail';

export class DetailUseCase {
  constructor(private readonly repo: IAuthRepository) {}
  async execute(): Promise<AuthDetailProps> {
    return this.repo.detail();
  }
}

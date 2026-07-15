import { IAuthRepository } from '@/modules/auth/domain/repositories/auth.repository';
import { AuthDTOProps, LoginParams } from '@/modules/auth/domain/entities/Auth';

export class LoginUseCase {
  constructor(private readonly repo: IAuthRepository) {}
  async execute(params: LoginParams): Promise<AuthDTOProps> {
    return this.repo.login(params);
  }
}

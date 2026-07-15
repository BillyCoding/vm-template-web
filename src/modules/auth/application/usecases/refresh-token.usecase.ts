import { IAuthRepository } from '@/modules/auth/domain/repositories/auth.repository';
import { AuthDTOProps } from '@/modules/auth/domain/entities/Auth';

/**
 * Caso de uso responsável por renovar o accessToken usando o refreshToken atual.
 * Pode ser chamado manualmente ou automaticamente pelos interceptors.
 */
export class RefreshTokenUseCase {
  constructor(private readonly repo: IAuthRepository) {}

  async execute(params: { refreshToken: string }): Promise<{
    accessToken: string;
    refreshToken?: string;
  }> {
    const result = await this.repo.refreshToken(params);

    const { accessToken, refreshToken } = result as AuthDTOProps;

    return {
      accessToken,
      refreshToken: refreshToken ?? params.refreshToken,
    };
  }
}

import { ENV } from '@/core/infra/env/env';
import { IAuthRepository } from '@/modules/auth/domain/repositories/auth.repository';
import { AuthRepositoryImpl } from '@/modules/auth/data/repositories/auth.repository.impl';
import { AuthRepositoryMock } from '@/modules/auth/data/repositories/auth.repository.mock';

/**
 * Factory para fornecer a implementação de repositório de Auth
 * com base na flag ENV.DEMO_MODE.
 */
let _cachedRepo: IAuthRepository | null = null;

export function makeAuthRepository(): IAuthRepository {
  if (_cachedRepo) return _cachedRepo;
  _cachedRepo = ENV.DEMO_MODE
    ? new AuthRepositoryMock()
    : new AuthRepositoryImpl();
  return _cachedRepo;
}

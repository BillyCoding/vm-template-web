import { useSessionStore } from '@/modules/auth/presentation/stores/useSessionStore';
import { useUserStore } from '@/modules/auth/presentation/stores/useUserStore';

import { DetailUseCase } from '@/modules/auth/application/usecases/detail.usecase';
import { LoginUseCase } from '@/modules/auth/application/usecases/login.usecase';
import { LogoutUseCase } from '@/modules/auth/application/usecases/logout.usecase';
import { RefreshTokenUseCase } from '@/modules/auth/application/usecases/refresh-token.usecase';

import { logger } from '@/core/infra/log/logger';
import { makeAuthRepository } from '@/modules/auth/data/factory';
import { LoginParams } from '@/modules/auth/domain/entities/Auth';
import { PermissionUseCase } from '@/modules/auth/application/usecases/permission.usecase';
import { usePermissionStore } from '@/modules/auth/presentation/stores/usePermissionStore';

const repo = makeAuthRepository();
const loginUseCase = new LoginUseCase(repo);
const logoutUseCase = new LogoutUseCase(repo);
const refreshTokenUseCase = new RefreshTokenUseCase(repo);
const detailUseCase = new DetailUseCase(repo);
const permissionUseCase = new PermissionUseCase(repo);

/**
 * Saga responsável por orquestrar as ações de sessão:
 * login, logout e refresh do token.
 */
export const sessionSaga = {
  /**
   * Realiza login na API e carrega detalhes do usuário.
   */
  login: async (params: LoginParams) => {
    const { setSession } = useSessionStore.getState();
    const { setUser } = useUserStore.getState();
    const { setPermissions } = usePermissionStore.getState();

    const result = await loginUseCase.execute(params);
    setSession({
      accessToken: result.accessToken,
      refreshToken: result.refreshToken ?? null,
    });

    const detail = await detailUseCase.execute();
    setUser(detail.userInfo);

    const permissions = await permissionUseCase.execute();
    setPermissions(permissions);

    logger({
      level: 'success',
      context: 'sessionSaga',
      message: 'Login completo (sessão, detalhes e permissões carregadas)',
    });
  },

  /**
   * Encerra a sessão atual.
   */
  logout: async () => {
    const { setSession } = useSessionStore.getState();
    const { clearUser } = useUserStore.getState();

    try {
      await logoutUseCase.execute();
    } catch (err) {
      logger({
        level: 'warn',
        context: 'sessionSaga',
        message: 'Erro ao tentar logout (ignorando)',
        data: err,
      });
    } finally {
      setSession(null);
      clearUser();
    }

    logger({
      level: 'info',
      context: 'sessionSaga',
      message: 'Sessão encerrada',
    });
  },

  /**
   * Atualiza o accessToken usando o refreshToken salvo na sessão.
   * Usado automaticamente pelos interceptors em caso de 401.
   */
  refresh: async () => {
    const { session, setSession } = useSessionStore.getState();

    if (!session?.refreshToken) {
      logger({
        level: 'warn',
        context: 'sessionSaga.refresh',
        message: 'Tentativa de refresh sem refreshToken válido',
      });
      return null;
    }

    try {
      logger({
        level: 'info',
        context: 'sessionSaga.refresh',
        message: 'Solicitando novo token via refresh...',
      });

      const refreshed = await refreshTokenUseCase.execute({
        refreshToken: session.refreshToken,
      });

      const newSession = {
        accessToken: refreshed.accessToken,
        refreshToken: refreshed.refreshToken ?? session.refreshToken,
      };

      setSession(newSession);

      logger({
        level: 'success',
        context: 'sessionSaga.refresh',
        message: 'Token atualizado com sucesso',
        data: {
          oldToken: session.accessToken.slice(0, 10) + '...',
          newToken: newSession.accessToken.slice(0, 10) + '...',
        },
      });

      return newSession;
    } catch (err) {
      logger({
        level: 'error',
        context: 'sessionSaga.refresh',
        message: 'Falha ao atualizar token. Limpando sessão.',
        data: err,
      });

      setSession(null);
      useUserStore.getState().clearUser();
      throw err;
    }
  },
};

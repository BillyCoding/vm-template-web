import type {
  AxiosError,
  AxiosInstance,
  InternalAxiosRequestConfig,
} from 'axios';
import { useSessionStore } from '@/modules/auth/presentation/stores/useSessionStore';
import { sessionSaga } from '@/modules/auth/presentation/sagas/session.saga';
import { logger } from '@/core/infra/log/logger';

type RetriableConfig = InternalAxiosRequestConfig & { _retry?: boolean };

/**
 * Interceptor de resposta responsável por:
 * - Detectar 401 (token expirado)
 * - Renovar o token via saga
 * - Reexecutar a requisição original com novo token
 */
export const buildRefreshResponseInterceptor = (api: AxiosInstance) => {
  let isRefreshing = false;
  let queue: Array<{ resolve: () => void; reject: (reason?: any) => void }> =
    [];

  const processQueue = (error: any = null) => {
    queue.forEach(({ resolve, reject }) => (error ? reject(error) : resolve()));
    queue = [];
  };

  return async (error: AxiosError & { config: RetriableConfig }) => {
    const originalRequest = error.config;
    const status = error.response?.status;

    if (status !== 401 || originalRequest._retry) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      if (isRefreshing) {
        // Aguarda refresh em andamento
        await new Promise<void>((resolve, reject) =>
          queue.push({ resolve, reject })
        );
        return api(originalRequest);
      }

      isRefreshing = true;

      const { session } = useSessionStore.getState();

      if (!session?.refreshToken) {
        logger({
          level: 'warn',
          context: 'refreshResponseInterceptor',
          message: '401 sem refreshToken disponível — limpando sessão.',
        });
        useSessionStore.getState().setSession(null);
        return Promise.reject(error);
      }

      logger({
        level: 'info',
        context: 'refreshResponseInterceptor',
        message: 'Token expirado. Solicitando refresh...',
      });

      // Usa o saga de sessão para renovar o token
      await sessionSaga.refresh();

      processQueue();
      return api(originalRequest);
    } catch (refreshErr) {
      processQueue(refreshErr);

      logger({
        level: 'error',
        context: 'refreshResponseInterceptor',
        message: 'Falha ao atualizar o token, limpando sessão.',
        data: refreshErr,
      });

      useSessionStore.getState().setSession(null);
      return Promise.reject(refreshErr);
    } finally {
      isRefreshing = false;
    }
  };
};

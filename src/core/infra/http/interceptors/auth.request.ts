import { InternalAxiosRequestConfig } from 'axios';
import { useSessionStore } from '@/modules/auth/presentation/stores/useSessionStore';
import { logger } from '@/core/infra/log/logger';

/**
 * Interceptor de request que insere o accessToken nas requisições da API.
 */
export const authRequestInterceptor = async (
  config: InternalAxiosRequestConfig
): Promise<InternalAxiosRequestConfig> => {
  try {
    const { session } = useSessionStore.getState();

    if (session?.accessToken && !config.url?.includes('/token/refresh')) {
      config.headers = {
        ...(config.headers || {}),
        Authorization: `Bearer ${session.accessToken}`,
      } as any;
    }
  } catch (err) {
    logger({
      level: 'warn',
      context: 'authRequestInterceptor',
      message: 'Falha ao aplicar o header Authorization',
      data: err,
    });
  }

  return config;
};

import { logger } from '@/core/infra/log/logger';

interface SafeRequestOptions<T> {
  /** Função assíncrona que será executada */
  fn: () => Promise<T>;
  /** Nome do contexto (ex: "AuthRepositoryImpl") */
  context: string;
  /** Nome do método (ex: "login") */
  method: string;
  /** Dados para logar (oculte dados sensíveis) */
  params?: Record<string, any>;
  /** Se true, não loga sucesso (útil em loops intensivos) */
  silent?: boolean;
}

/**
 * Wrapper genérico para chamadas assíncronas com logging e tratamento de erro padronizado.
 */
export async function safeRequest<T>({
  fn,
  context,
  method,
  params,
  silent,
}: SafeRequestOptions<T>): Promise<T> {
  const id = Math.random().toString(36).substring(2, 8);
  const start = performance.now();

  logger({
    level: 'info',
    context,
    message: `Iniciando ${method}()`,
    requestId: id,
    data: params,
  });

  try {
    const result = await fn();

    const duration = Math.round(performance.now() - start);

    if (!silent) {
      logger({
        level: 'success',
        context,
        message: `${method}() concluído com sucesso (${duration}ms)`,
        requestId: id,
        data: {
          ...result,
          accessToken: (result as any).accessToken
            ? `${(result as any).accessToken.substring(0, 5)}*****`
            : undefined,
          refreshToken: (result as any).refreshToken
            ? `${(result as any).refreshToken.substring(0, 5)}*****`
            : undefined,
        },
      });
    }

    return result;
  } catch (err: any) {
    const duration = Math.round(performance.now() - start);

    logger({
      level: 'error',
      context,
      message: `${method}() falhou (${duration}ms)`,
      requestId: id,
      data: err?.response?.data,
    });

    throw err;
  }
}

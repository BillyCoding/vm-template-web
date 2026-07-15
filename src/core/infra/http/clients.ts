import axios from 'axios';
import { ENV } from '@/core/infra/env/env';
import { logger } from '@/core/infra/log/logger';
import { authRequestInterceptor } from './interceptors/auth.request';
import { buildRefreshResponseInterceptor } from './interceptors/refresh.response';
import { buildErrorResponseInterceptor } from './interceptors/response.error';

export const authClient = axios.create({
  baseURL: ENV.VM_AUTH_URL,
  headers: { 'Content-Type': 'application/json' },
});

export const apiClient = axios.create({
  baseURL: ENV.API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Intercepta requisições (insere token)
authClient.interceptors.request.use(authRequestInterceptor, (error) => {
  logger({
    level: 'error',
    context: 'authClient.request',
    message: 'Erro no request interceptor',
    data: error,
  });
  return Promise.reject(error);
});

apiClient.interceptors.request.use(authRequestInterceptor, (error) => {
  logger({
    level: 'error',
    context: 'apiClient.request',
    message: 'Erro no request interceptor',
    data: error,
  });
  return Promise.reject(error);
});

// Intercepta respostas (faz refresh automático)
authClient.interceptors.response.use(
  (response) => response,
  buildRefreshResponseInterceptor(authClient)
);

apiClient.interceptors.response.use(
  (response) => response,
  buildRefreshResponseInterceptor(apiClient)
);

// Intercepta respostas de erro
authClient.interceptors.response.use(
  (response) => response,
  buildErrorResponseInterceptor()
);

apiClient.interceptors.response.use(
  (response) => response,
  buildErrorResponseInterceptor()
);

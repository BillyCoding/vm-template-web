import i18n from '@/presentation/i18n/settings';
import { isAxiosError } from 'axios';
import { WifiOff } from 'lucide-react';
import { toast } from 'sonner';

export function buildErrorResponseInterceptor() {
  return (error: unknown) => {
    if (isAxiosError(error)) {
      const url = error.config?.url ?? '';

      // Ignora completamente chamadas de health-check
      if (url.includes('/actuator/info')) {
        return Promise.reject(error);
      }

      // Caso 1: erro de conexão (sem resposta do servidor)
      if (
        !error.response ||
        error.message === 'Network Error' ||
        error.code === 'ECONNABORTED'
      ) {
        const msg = i18n.t('errors.connection_failed');
        toast.error(msg, {
          style: {
            backgroundColor: '#fee2e2',
            color: '#dc2626',
            borderColor: '#fca5a5',
          },
          icon: <WifiOff size={18} />,
        });
      }

      // Caso 2: backend retornou um objeto com `message`
      else if (error.response?.data?.message) {
        const msg = i18n.t(error.response.data.message ?? 'errors.unexpected');
        toast.error(msg, {
          style: {
            backgroundColor: '#fee2e2',
            color: '#dc2626',
            borderColor: '#fca5a5',
          },
        });
      }

      // Caso 3: backend retornou um array (ex: lista de erros de validação)
      else if (Array.isArray(error.response?.data)) {
        error.response.data.forEach((item: any) => {
          const msg = i18n.t(
            item.field ? `${item.field}_${item.message}` : 'errors.unexpected'
          );
          toast.error(msg, {
            style: {
              backgroundColor: '#fee2e2',
              color: '#dc2626',
              borderColor: '#fca5a5',
            },
          });
        });
      }
    }

    return Promise.reject(error);
  };
}

import type { AxiosInstance } from 'axios';
import { httpClients } from './index';

export type HttpService = {
  name: string;
  client: AxiosInstance;
};

function getServiceNameFromBaseURL(baseURL?: string): string | null {
  if (!baseURL) return null;

  try {
    // Garante URL válida
    const normalized =
      baseURL.startsWith('http://') || baseURL.startsWith('https://')
        ? baseURL
        : `http://${baseURL}`;

    const url = new URL(normalized);

    // Remove barras finais e pega o último segmento
    const segments = url.pathname.split('/').filter(Boolean);

    return segments.length > 0 ? segments[segments.length - 1] : null;
  } catch {
    // Fallback manual sem retornar serviço inválido
    const path = baseURL.split('?')[0];
    const segments = path.split('/').filter(Boolean);
    return segments.length > 0 ? segments[segments.length - 1] : null;
  }
}

export const httpServices = Object.values(httpClients)
  .map((client) => {
    const name = getServiceNameFromBaseURL(client.defaults.baseURL);
    if (!name) return null;

    return {
      name,
      client,
    };
  })
  .filter(Boolean) as HttpService[];

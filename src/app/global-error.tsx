/* eslint-disable i18next/no-literal-string */
'use client';

import { logger } from '@/core/infra/log/logger';
import { useEffect } from 'react';

interface GlobalErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function GlobalError({ error, reset }: GlobalErrorProps) {
  useEffect(() => {
    logger({
      level: 'error',
      message: error.message,
      context: 'GlobalError',
      data: error,
    });
  }, [error]);

  return (
    <html lang="pt-br">
      <body className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-8 text-center">
          <div className="mb-6 flex justify-center">
            <div className="bg-red-100 p-3 rounded-full">
              <svg
                className="w-8 h-8 text-red-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
            </div>
          </div>

          <h1 className="text-2xl font-bold text-slate-900 mb-2">Algo deu muito errado</h1>
          <p className="text-slate-600 mb-8">
            Ocorreu um erro crítico no sistema. Nossa equipe técnica já foi notificada
            automaticamente.
          </p>

          <div className="space-y-3">
            <button
              onClick={() => reset()}
              className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg transition-colors"
            >
              Tentar novamente
            </button>

            {error.digest && (
              <p className="text-xs text-slate-400">
                ID do Erro: <code className="bg-slate-100 px-1">{error.digest}</code>
              </p>
            )}
          </div>
        </div>
      </body>
    </html>
  );
}

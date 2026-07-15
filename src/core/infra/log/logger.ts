import { ENV } from '@/core/infra/env/env';
import { postLogToApi } from './post-log';

type LogLevel = 'info' | 'warn' | 'error' | 'success' | 'debug';

export interface LogEntry {
  level: LogLevel;
  message: string;
  context?: string;
  requestId?: string;
  data?: unknown;
}

const hideLoggers = () => ENV.HIDE_LOGGERS;

export const logger = ({ level, message, context, requestId, data }: LogEntry) => {
  const timestamp = new Date().toISOString();
  const prefix = context ? `[${context}]` : '';

  if (typeof window === 'undefined' || hideLoggers()) return;

  const styleMap: Record<LogEntry['level'], string> = {
    info: 'color: #1E90FF;',
    warn: 'color: #DAA520;',
    error: 'color: #ef4444;',
    success: 'color: #84cc16;',
    debug: 'color: #9333ea;',
  };

  const style = styleMap[level] || '';
  const reqId = requestId ? `[${requestId}] ` : '';

  if (data !== undefined) {
    console.groupCollapsed(
      `%c${reqId}[${level.toUpperCase()}] ${timestamp} ${prefix} ${message}`,
      style
    );
    const formattedData =
      typeof data === 'object' && data !== null
        ? JSON.stringify(data, null, 2)
        : String(data ?? '');
    console.dir(formattedData, { depth: null });
    console.groupEnd();
  } else {
    console.log(`%c${reqId}[${level.toUpperCase()}] ${timestamp} ${prefix} ${message}`, style);
  }

  postLogToApi({ level, message, context, requestId, data });
};

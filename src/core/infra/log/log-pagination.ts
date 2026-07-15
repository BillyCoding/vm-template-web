import path from 'node:path';
import fse from 'fs-extra';
import { format } from 'date-fns';

import {
  getApplicationLogsDir,
  type PersistedLogEntry,
  type LogLevel,
} from './file-log';

export type LogCursor = {
  file: string;
  line: number;
  serverTs: string;
};

export type LogsPage = {
  data: PersistedLogEntry[];
  nextCursor: string | null;
  hasMore: boolean;
};

export interface LogPageQueryOptions {
  limit?: number;
  cursor?: string;
  levels?: LogLevel[];
  startDate?: Date | undefined;
  endDate?: Date | undefined;
  app: string;
}

function encodeCursor(c: LogCursor) {
  return Buffer.from(JSON.stringify(c), 'utf8').toString('base64url');
}

function decodeCursor(raw?: string | null): LogCursor | null {
  if (!raw) return null;
  try {
    const json = Buffer.from(raw, 'base64url').toString('utf8');
    const obj = JSON.parse(json) as LogCursor;
    if (!obj?.file || typeof obj.line !== 'number') return null;
    return obj;
  } catch {
    return null;
  }
}

function parseValidDate(d?: Date) {
  if (!d) return null;
  const dt = new Date(d as any);
  return Number.isNaN(dt.getTime()) ? null : dt;
}

async function getCandidateDailyFiles(
  start: Date | null,
  end: Date | null,
  app: string
) {
  const appLogsDir = getApplicationLogsDir(app);

  const allDailyFiles = (await fse.readdir(appLogsDir))
    .filter((f) => /^\d{4}-\d{2}-\d{2}\.log$/.test(f))
    .sort(); // crescente

  if (allDailyFiles.length === 0) return [];

  const startDay = start ? format(start, 'yyyy-MM-dd') : null;
  const endDay = end ? format(end, 'yyyy-MM-dd') : null;

  return allDailyFiles.filter((f) => {
    const day = f.slice(0, 10);
    if (startDay && day < startDay) return false;
    if (endDay && day > endDay) return false;
    return true;
  });
}

/**
 * Cursor pagination lendo logs do mais recente -> mais antigo.
 * Âncora estável: (file, line).
 */
export async function queryLogsPage({
  limit = 200,
  cursor,
  levels,
  startDate,
  endDate,
  app,
}: LogPageQueryOptions): Promise<LogsPage> {
  const appLogsDir = getApplicationLogsDir(app);

  // Se o diretório não existir, apenas retorne vazio (sem criar)
  if (!(await fse.pathExists(appLogsDir))) {
    return { data: [], nextCursor: null, hasMore: false };
  }

  const start = parseValidDate(startDate) ?? null;
  const end = parseValidDate(endDate) ?? null;

  const candidateFiles = await getCandidateDailyFiles(start, end, app);
  if (candidateFiles.length === 0) {
    return { data: [], nextCursor: null, hasMore: false };
  }

  const levelSet = levels && levels.length ? new Set<LogLevel>(levels) : null;
  const decoded = decodeCursor(cursor);

  // Itera do último arquivo (mais novo) para o primeiro (mais antigo)
  let startFileIndex = candidateFiles.length - 1;
  let startLineOverride: number | null = null;

  if (decoded) {
    const exactIdx = candidateFiles.findIndex((f) => f === decoded.file);
    if (exactIdx >= 0) {
      startFileIndex = exactIdx;
      startLineOverride = decoded.line - 1; // começa ANTES do cursor
    } else {
      for (let i = candidateFiles.length - 1; i >= 0; i--) {
        if (candidateFiles[i] <= decoded.file) {
          startFileIndex = i;
          startLineOverride = null;
          break;
        }
      }
    }
  }

  const result: PersistedLogEntry[] = [];
  let next: LogCursor | null = null;

  for (let i = startFileIndex; i >= 0; i--) {
    const file = candidateFiles[i];
    const filePath = path.join(appLogsDir, file);
    if (!(await fse.pathExists(filePath))) continue;

    const content = await fse.readFile(filePath, 'utf8');
    const lines = content.split('\n').filter(Boolean);

    let j =
      startLineOverride !== null && decoded && file === decoded.file
        ? Math.min(startLineOverride, lines.length - 1)
        : lines.length - 1;

    for (; j >= 0; j--) {
      let parsed: PersistedLogEntry;

      try {
        parsed = JSON.parse(lines[j]);
      } catch {
        continue;
      }

      const tsRaw = parsed.serverTs ?? parsed.ts;
      if (!tsRaw) continue;

      const tsDate = new Date(tsRaw);
      if (Number.isNaN(tsDate.getTime())) continue;

      if (start && tsDate < start) continue;
      if (end && tsDate > end) continue;

      if (levelSet && !levelSet.has(parsed.level)) continue;

      result.push(parsed);
      next = { file, line: j, serverTs: parsed.serverTs ?? tsRaw };

      if (result.length >= limit) {
        const hasMore = j > 0 || i > 0;
        return {
          data: result,
          nextCursor: next ? encodeCursor(next) : null,
          hasMore,
        };
      }
    }

    startLineOverride = null;
  }

  return {
    data: result,
    nextCursor: next ? encodeCursor(next) : null,
    hasMore: false,
  };
}

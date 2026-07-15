import path from 'node:path';
import fse from 'fs-extra';
import { format } from 'date-fns';
import { SLUG } from '@/core/infra/config/app.config';

const VMIX_HOME =
  process.env.VMIX_HOME && process.env.VMIX_HOME.trim().length > 0
    ? path.resolve(process.env.VMIX_HOME)
    : process.cwd();

const LOGS_DIR = path.resolve(VMIX_HOME, `apps/${SLUG}/logs/data`);

export type IncomingLog = {
  level: 'info' | 'warn' | 'error' | 'success' | 'debug';
  context: string;
  message: string;
  requestId?: string;
  data?: any;
  ts?: string;
  ua?: string;
  remoteAddr?: string;
};

export type PersistedLogEntry = IncomingLog & {
  serverTs: string;
};

export type LogLevel = IncomingLog['level'];

export interface LogQueryOptions {
  sinceMinutes?: number;
  levels?: LogLevel[];
  maxEntries?: number;
  startDate?: Date | undefined;
  endDate?: Date | undefined;
  app: string;
}

export async function writeDailyLog(entry: IncomingLog) {
  const now = new Date();
  const day = format(now, 'yyyy-MM-dd');
  const filePath = path.join(LOGS_DIR, `${day}.log`);

  await fse.ensureDir(LOGS_DIR);

  const line =
    JSON.stringify({
      ...entry,
      serverTs: now.toISOString(),
    }) + '\n';

  await fse.appendFile(filePath, line, { encoding: 'utf8' });
}

export function getApplicationLogsDir(app: string) {
  const baseDir =
    process.env.VMIX_HOME && process.env.VMIX_HOME.trim().length > 0
      ? path.resolve(process.env.VMIX_HOME)
      : process.cwd();

  return path.resolve(baseDir, 'apps', app, 'logs', 'data');
}

export type LogSummary = {
  total: number;
  byLevel: Record<LogLevel, number>;
};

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

export async function summarizeLogs({
  startDate,
  endDate,
  levels,
  app = SLUG,
}: Pick<
  LogQueryOptions,
  'startDate' | 'endDate' | 'levels' | 'app'
>): Promise<LogSummary> {
  const appLogsDir = getApplicationLogsDir(app);
  const start = parseValidDate(startDate);
  const end = parseValidDate(endDate);

  const candidateFiles = await getCandidateDailyFiles(start, end, app);
  if (candidateFiles.length === 0) {
    return {
      total: 0,
      byLevel: { info: 0, warn: 0, error: 0, success: 0, debug: 0 },
    };
  }

  const levelSet = levels && levels.length ? new Set<LogLevel>(levels) : null;

  const summary: LogSummary = {
    total: 0,
    byLevel: { info: 0, warn: 0, error: 0, success: 0, debug: 0 },
  };

  for (let i = 0; i < candidateFiles.length; i++) {
    const filePath = path.join(appLogsDir, candidateFiles[i]);
    if (!(await fse.pathExists(filePath))) continue;

    const content = await fse.readFile(filePath, 'utf8');
    const lines = content.split('\n').filter(Boolean);

    for (const line of lines) {
      let parsed: PersistedLogEntry;

      try {
        parsed = JSON.parse(line);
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

      summary.total += 1;
      summary.byLevel[parsed.level] = (summary.byLevel[parsed.level] ?? 0) + 1;
    }
  }

  return summary;
}

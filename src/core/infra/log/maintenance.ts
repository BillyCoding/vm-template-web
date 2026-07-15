// lib/logging/maintenance.ts
import path from 'node:path';
import fs from 'node:fs';
import fse from 'fs-extra';
import archiver from 'archiver';
import { endOfMonth, subDays, isBefore, parseISO, format } from 'date-fns';
import { SLUG } from '@/core/infra/config/app.config';

const VMIX_HOME =
  process.env.VMIX_HOME && process.env.VMIX_HOME.trim().length > 0
    ? path.resolve(process.env.VMIX_HOME)
    : process.cwd();

const LOGS_DIR = path.resolve(VMIX_HOME, `apps/${SLUG}/logs/data`);

const MAINT_MARK = '.maintenance.json';
const MAINT_INTERVAL_MIN = 60; // throttle para não rodar toda hora

function readLastMaintenance(): number | null {
  try {
    const file = path.join(LOGS_DIR, MAINT_MARK);
    const data = JSON.parse(fs.readFileSync(file, 'utf8'));
    return typeof data?.lastRun === 'number' ? data.lastRun : null;
  } catch {
    return null;
  }
}
function writeLastMaintenance() {
  const file = path.join(LOGS_DIR, MAINT_MARK);
  fse.ensureFileSync(file);
  fs.writeFileSync(file, JSON.stringify({ lastRun: Date.now() }), 'utf8');
}

function shouldArchiveMonth(ym: string) {
  const monthEnd = endOfMonth(parseISO(`${ym}-01`));
  const cutoff = subDays(new Date(), 30);
  // não arquiva o mês atual e exige 30d após o fim do mês
  return isBefore(monthEnd, cutoff) && ym !== format(new Date(), 'yyyy-MM');
}

async function archiveMonth(baseDir: string, ym: string) {
  const dailyFiles = (await fse.readdir(baseDir)).filter(
    (f) => /^\d{4}-\d{2}-\d{2}\.log$/.test(f) && f.startsWith(`${ym}-`)
  );

  if (dailyFiles.length === 0) return;

  const archiveDir = path.join(baseDir, 'archive');
  await fse.ensureDir(archiveDir);

  const zipPath = path.join(archiveDir, `${ym}.zip`);
  if (fs.existsSync(zipPath)) return; // já arquivado

  await new Promise<void>((resolve, reject) => {
    const output = fs.createWriteStream(zipPath);
    const zip = archiver('zip', { zlib: { level: 9 } });

    output.on('close', resolve);
    zip.on('error', reject);

    zip.pipe(output);
    for (const f of dailyFiles) {
      zip.file(path.join(baseDir, f), { name: f });
    }
    zip.finalize();
  });

  await Promise.all(dailyFiles.map((f) => fse.remove(path.join(baseDir, f))));
}

export async function runLogsMaintenance() {
  const last = readLastMaintenance();
  if (last && Date.now() - last < MAINT_INTERVAL_MIN * 60_000) return;

  await fse.ensureDir(LOGS_DIR);

  const files = await fse.readdir(LOGS_DIR);
  const daily = files.filter((f) => /^\d{4}-\d{2}-\d{2}\.log$/.test(f));

  // Conjunto de meses presentes (YYYY-MM)
  const months = Array.from(new Set(daily.map((f) => f.slice(0, 7)))).sort();

  for (const ym of months) {
    if (!shouldArchiveMonth(ym)) continue;
    try {
      await archiveMonth(LOGS_DIR, ym);
    } catch (e) {
      // Não derruba a request por falha na manutenção
      console.error('[logs-maintenance]', ym, e);
    }
  }

  writeLastMaintenance();
}

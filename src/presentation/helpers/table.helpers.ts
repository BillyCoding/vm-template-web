import { TableColumn } from '@/core/types/table';

export function resolveCellValue<T extends Record<string, unknown>>(
  col: TableColumn<T>,
  row: T,
  rowIndex: number
) {
  if (typeof col.accessor === 'function') return col.accessor(row, rowIndex);
  if (col.key != null) return (row as any)[col.key as any];
  return undefined;
}

export function getPaginationRange(
  current: number,
  total: number
): (number | 'ellipsis')[] {
  if (total <= 0) return [0];

  // Garante que current esteja entre 1 e total
  const currentPage = Math.min(Math.max(current + 1, 1), total);
  const range = new Set<number>();

  range.add(1);
  range.add(total);

  for (let p = currentPage - 1; p <= currentPage + 1; p++) {
    if (p >= 1 && p <= total) range.add(p);
  }

  const sorted = Array.from(range).sort((a, b) => a - b);
  const result: (number | 'ellipsis')[] = [];

  for (let i = 0; i < sorted.length; i++) {
    const p = sorted[i];
    if (i > 0 && p - sorted[i - 1] > 1) result.push('ellipsis');
    result.push(p);
  }

  // Retorna páginas zero-based, mas sem negativos
  return result.map((x) => (x === 'ellipsis' ? x : Math.max(0, x - 1)));
}

export function computeTableMinWidth<T extends Record<string, unknown>>(
  columns: ReadonlyArray<TableColumn<T>>
) {
  let total = 0;
  const FALLBACK = 160;
  for (const col of columns) {
    const w = col.width?.trim() ?? '';
    if (w.endsWith('px')) {
      const n = parseFloat(w);
      total += Number.isNaN(n) ? FALLBACK : n;
    } else if (
      w.endsWith('%') ||
      w.endsWith('rem') ||
      w.endsWith('em') ||
      w.endsWith('vw')
    ) {
      total += FALLBACK;
    } else {
      total += FALLBACK;
    }
  }
  const min = Math.max(total, columns.length * FALLBACK);
  return `${min}px`;
}

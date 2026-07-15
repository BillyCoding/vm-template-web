import type { CheckedState } from '@radix-ui/react-checkbox';
import * as React from 'react';
import { Activity } from 'react';
import { useTranslation } from 'react-i18next';

import { DataTableProps, IdType, TableColumn } from '@/core/types/table';
import {
  computeTableMinWidth,
  getPaginationRange,
  resolveCellValue,
} from '@/presentation/helpers/table.helpers';
import { Checkbox } from '@/shared/components/ui/checkbox';
import {
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
  Pagination as UiPagination,
} from '@/shared/components/ui/pagination';
import { ScrollArea, ScrollBar } from '@/shared/components/ui/scroll-area';
import { Skeleton } from '@/shared/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/shared/components/ui/table';
import { cn } from '@/shared/utils';
import { AlertTriangle, CircleAlert, Inbox } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/shared/components/ui/empty';

const alignClass: Record<NonNullable<TableColumn<any>['align']>, string> = {
  left: 'text-left justify-start',
  center: 'text-center justify-center',
  right: 'text-right justify-end',
};

function renderSkeletonRows(
  columns: ReadonlyArray<TableColumn<any>>,
  opts?: { selectable?: boolean; rows?: number },
) {
  const rows = Math.max(1, opts?.rows ?? 8);
  return Array.from({ length: rows }).map((_, r) => (
    <TableRow key={`sk-${r}`} className="border-b border-zinc-200 dark:border-zinc-900">
      {opts?.selectable && (
        <TableCell className="align-middle text-center">
          <Skeleton className="h-6 w-4 rounded mx-auto" />
        </TableCell>
      )}
      {columns.map((col, ci) => (
        <TableCell
          key={`sk-${r}-${ci}`}
          className={cn(col.className)}
          style={col.width ? { width: col.width } : undefined}
        >
          <div className={cn(alignClass[col.align ?? 'left'], 'flex w-full items-center')}>
            <Skeleton className={cn('h-5 w-[75%] rounded', col.skeletonClassname)} />
          </div>
        </TableCell>
      ))}
    </TableRow>
  ));
}

export function DataTable<T extends Record<string, any>>({
  columns,
  data,
  selectable,
  selectedIds,
  onSelectedIdsChange,
  rowIdKey = 'id' as keyof T,
  onRowClick,
  isLoading,
  error,
  onReload,
  emptyState,
  className,
  pagination,
}: DataTableProps<T>) {
  const { t } = useTranslation();

  const status: 'loading' | 'error' | 'empty' | 'data' = isLoading
    ? 'loading'
    : error
      ? 'error'
      : data.length === 0
        ? 'empty'
        : 'data';

  const header = (
    <TableHeader className="sticky top-0 z-10 bg-zinc-100 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-900 border-y">
      <TableRow className="border-none">
        {selectable && (
          <SelectAllHead
            data={data}
            rowIdKey={rowIdKey}
            selectedIds={selectedIds ?? []}
            onSelectedIdsChange={onSelectedIdsChange}
          />
        )}
        {columns.map((col, i) => (
          <TableHead
            key={`h-${i}-${String(col.key ?? col.title)}`}
            className={cn(
              'whitespace-nowrap text-xs text-foreground/70 h-fit font-medium py-2',
              alignClass[col.align ?? 'left'],
              col.headerClassName,
            )}
            style={col.width ? { width: col.width } : undefined}
            title={typeof col.title === 'string' ? t(String(col.title)) : undefined}
          >
            {typeof col.title === 'string' ? t(String(col.title)) : col.title}
          </TableHead>
        ))}
      </TableRow>
    </TableHeader>
  );

  const emptyUI = (
    <Empty className="h-11/12">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Inbox />
        </EmptyMedia>
        <EmptyTitle>{t('table.empty.title')}</EmptyTitle>
        <EmptyDescription>{t('table.empty.description')}</EmptyDescription>
      </EmptyHeader>
    </Empty>
  );

  const errorUI = (
    <Empty className="h-11/12">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <AlertTriangle />
        </EmptyMedia>
        <EmptyTitle>{t('table.error.title')}</EmptyTitle>
        <EmptyDescription>{t('table.error.description')}</EmptyDescription>
        {onReload && (
          <div className="mt-3">
            <Button className="" variant="secondary" onClick={onReload} size={'sm'}>
              {t('common.try-again')}
            </Button>
          </div>
        )}
      </EmptyHeader>
    </Empty>
  );

  const loadingUI = renderSkeletonRows(columns, {
    selectable,
    rows: pagination?.size || 8,
  });

  const dataRows = data.map((row, rowIndex) => {
    const raw = row[rowIdKey];
    const rowId: IdType = typeof raw === 'string' || typeof raw === 'number' ? raw : String(raw);
    const isSelected = (selectedIds ?? []).includes(rowId);

    return (
      <TableRow
        key={String(rowId)}
        className={cn(
          'border-b border-zinc-200 dark:border-zinc-900',
          isSelected ? 'bg-accent' : '',
          onRowClick && 'cursor-pointer',
        )}
        onClick={onRowClick ? () => onRowClick(row) : undefined}
        onKeyDown={(e) => {
          if (!onRowClick) return;
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onRowClick(row);
          }
        }}
        tabIndex={onRowClick ? 0 : -1}
        aria-selected={isSelected || undefined}
      >
        {selectable && (
          <TableCell className="align-middle text-center" onClick={(e) => e.stopPropagation()}>
            {onSelectedIdsChange ? (
              <Checkbox
                checked={isSelected}
                onCheckedChange={(v: CheckedState) => {
                  if (v === 'indeterminate') return;
                  const set = new Set(selectedIds ?? []);
                  if (set.has(rowId)) set.delete(rowId);
                  else set.add(rowId);
                  onSelectedIdsChange(Array.from(set));
                }}
                aria-label={`${t('table.select-row')} ${String(rowId)}`}
              />
            ) : null}
          </TableCell>
        )}

        {columns.map((col, ci) => {
          const value = resolveCellValue(col, row, rowIndex);
          const content = col.render
            ? col.render(value, row, rowIndex)
            : (value as React.ReactNode);
          return (
            <TableCell
              key={`c-${String(rowId)}-${ci}`}
              className={cn('truncate', alignClass[col.align ?? 'left'], col.className)}
              style={col.width ? { width: col.width } : undefined}
              title={typeof content === 'string' ? content : undefined}
            >
              {content}
            </TableCell>
          );
        })}
      </TableRow>
    );
  });

  return (
    <div className={cn('flex min-h-0 w-full flex-col', className)} aria-busy={status === 'loading'}>
      <div className="min-h-0 flex-1">
        <ScrollArea className={cn(['error', 'empty'].includes(status) ? 'h-fit' : 'h-full w-full')}>
          <div className="w-full overflow-x-auto">
            <Table
              className="w-full xl:min-w-0!"
              style={{ width: '100%', minWidth: computeTableMinWidth(columns) }}
            >
              {header}
              <TableBody className="bg-background">
                <Activity mode={status === 'loading' ? 'visible' : 'hidden'}>{loadingUI}</Activity>
                <Activity mode={status === 'data' ? 'visible' : 'hidden'}>{dataRows}</Activity>
              </TableBody>
            </Table>
          </div>
          <ScrollBar orientation="horizontal" />
        </ScrollArea>
        {status === 'error' && errorUI}
        {status === 'empty' && emptyUI}
      </div>

      {pagination && (
        <div className="p-2">
          <UiPagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  aria-label={t('pagination.previous')}
                  className="cursor-default"
                  onClick={
                    pagination.currentPage > 0
                      ? () => pagination.onChange(Math.max(0, pagination.currentPage - 1))
                      : undefined
                  }
                />
              </PaginationItem>

              {getPaginationRange(pagination.currentPage, pagination.totalPages).map((item, idx) =>
                item === 'ellipsis' ? (
                  <PaginationItem key={`el-${idx}`} className="cursor-default">
                    <PaginationEllipsis />
                  </PaginationItem>
                ) : (
                  <PaginationItem key={`pg-${item}`}>
                    <PaginationLink
                      isActive={item === pagination.currentPage}
                      aria-label={`${t('pagination.page')} ${item}`}
                      className="cursor-default"
                      onClick={(e) => {
                        e.preventDefault();
                        if (item !== pagination.currentPage) pagination.onChange(item);
                      }}
                    >
                      {item + 1}
                    </PaginationLink>
                  </PaginationItem>
                ),
              )}

              <PaginationItem>
                <PaginationNext
                  aria-label={t('pagination.next')}
                  className="cursor-default"
                  onClick={
                    pagination.currentPage < pagination.totalPages - 1
                      ? () =>
                          pagination.onChange(
                            Math.min(pagination.totalPages - 1, pagination.currentPage + 1),
                          )
                      : undefined
                  }
                />
              </PaginationItem>
            </PaginationContent>
          </UiPagination>
        </div>
      )}
    </div>
  );
}

function SelectAllHead<T extends Record<string, unknown>>(props: {
  data: ReadonlyArray<T>;
  rowIdKey: keyof T;
  selectedIds: ReadonlyArray<IdType>;
  onSelectedIdsChange?: (ids: IdType[]) => void;
}) {
  const { t } = useTranslation();
  const { data, rowIdKey, selectedIds, onSelectedIdsChange } = props;

  const pageIds = React.useMemo<IdType[]>(() => {
    const out: IdType[] = [];
    for (let i = 0; i < data.length; i++) {
      const row = data[i];
      const raw = row[rowIdKey];
      if (raw == null) continue;
      out.push(typeof raw === 'string' || typeof raw === 'number' ? raw : String(raw));
    }
    return out;
  }, [data, rowIdKey]);

  const allChecked = pageIds.length > 0 && pageIds.every((id) => selectedIds.includes(id));
  const noneChecked = pageIds.every((id) => !selectedIds.includes(id));
  const headerChecked: CheckedState = allChecked ? true : noneChecked ? false : 'indeterminate';

  const onToggleAll = React.useCallback(
    (state: CheckedState) => {
      if (!onSelectedIdsChange || pageIds.length === 0) return;
      const set = new Set(selectedIds);
      const shouldSelect = state === true || state === 'indeterminate';
      if (shouldSelect) {
        for (const id of pageIds) set.add(id);
      } else {
        for (const id of pageIds) set.delete(id);
      }
      onSelectedIdsChange(Array.from(set));
    },
    [onSelectedIdsChange, pageIds, selectedIds],
  );

  return (
    <TableHead className="w-12 align-middle text-center">
      {onSelectedIdsChange ? (
        <Checkbox
          checked={headerChecked}
          onCheckedChange={onToggleAll}
          aria-label={t('table.select-all')}
        />
      ) : null}
    </TableHead>
  );
}

export default DataTable;

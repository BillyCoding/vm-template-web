export type TableModalTypes = 'AUDIT' | 'EDIT' | 'DELETE' | 'REACTIVATE' | 'INACTIVE';

export type IdType = string | number;

export interface TableColumn<T extends Record<string, any>> {
  key?: keyof T | string;
  title: React.ReactNode;
  width?: string;
  accessor?: (row: T, rowIndex: number) => any;
  render?: (value: any, row: T, rowIndex: number) => React.ReactNode;
  align?: 'left' | 'center' | 'right';
  className?: string;
  headerClassName?: string;
  skeletonClassname?: string;
}

export interface PaginationProps {
  size?: number;
  currentPage: number;
  totalPages: number;
  onChange: (nextPage: number) => void;
}

export interface DataTableProps<T extends Record<string, any>> {
  columns: ReadonlyArray<TableColumn<T>>;
  data: ReadonlyArray<T>;
  selectable?: boolean;
  selectedIds?: ReadonlyArray<IdType>;
  onSelectedIdsChange?: (ids: IdType[]) => void;
  rowIdKey?: keyof T;
  onRowClick?: (row: T) => void;
  isLoading?: boolean;
  error?: string;
  onReload?: () => void;
  emptyState?: React.ReactNode;
  className?: string;
  pagination?: PaginationProps;
}

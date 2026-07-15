export type SortDirection = 'ASC' | 'DESC';

export type PaginationParams = {
  page?: number;
  size?: number;
  sort?: { by: string; direction?: SortDirection } | null;
};

export type Paginated<T> = {
  content: T[];
  pageNumber: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  sortType: { by: string; direction?: SortDirection } | null;
  last: boolean;
};

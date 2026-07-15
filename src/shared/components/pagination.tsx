import {
  Pagination as PagitationProvider,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/shared/components/ui/pagination';

type Props = {
  totalPages: number;
  currentPage: number;
  onChangePage: (page: number) => void;
};

export function Pagination({
  currentPage = 1,
  totalPages = 1,
  onChangePage,
}: Props) {
  return (
    <PagitationProvider>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious
            onClick={() => currentPage > 1 && onChangePage(currentPage - 1)}
          />
        </PaginationItem>
        {currentPage > 1 && (
          <PaginationItem>
            <PaginationLink onClick={() => onChangePage(currentPage - 1)}>
              {currentPage - 1}
            </PaginationLink>
          </PaginationItem>
        )}
        <PaginationItem>
          <PaginationLink isActive>{currentPage}</PaginationLink>
        </PaginationItem>
        {currentPage < totalPages && (
          <PaginationItem>
            <PaginationLink onClick={() => onChangePage(currentPage + 1)}>
              {currentPage + 1}
            </PaginationLink>
          </PaginationItem>
        )}
        <PaginationItem>
          <PaginationEllipsis />
        </PaginationItem>
        <PaginationItem>
          <PaginationLink onClick={() => onChangePage(totalPages)}>
            {totalPages}
          </PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationNext
            onClick={() =>
              currentPage < totalPages && onChangePage(currentPage + 1)
            }
          />
        </PaginationItem>
      </PaginationContent>
    </PagitationProvider>
  );
}

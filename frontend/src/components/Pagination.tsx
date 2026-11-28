import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from './ui.tsx';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  disabled?: boolean;
}

export function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  disabled = false,
}: PaginationProps) {
  if (totalPages <= 1) return null;

  return (
    <div className="mt-4 flex items-center justify-between gap-2 text-sm">
      <span className="text-text-muted">
        Halaman <strong className="text-text">{currentPage}</strong> dari{' '}
        <strong className="text-text">{totalPages}</strong>
      </span>

      <div className="flex items-center gap-2">
        <Button
          variant="secondary"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={disabled || currentPage <= 1}
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
          <span className="sr-only sm:not-sr-only">Sebelumnya</span>
        </Button>

        <Button
          variant="secondary"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={disabled || currentPage >= totalPages}
        >
          <span className="sr-only sm:not-sr-only">Selanjutnya</span>
          <ChevronRight className="size-4" aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}
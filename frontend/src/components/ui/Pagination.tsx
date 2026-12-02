import Link from 'next/link';
import { ChevronLeftIcon, ChevronRightIcon } from './Icons';

export interface PaginationProps {
  page: number;
  hasNext?: boolean;
  totalPages?: number;
  buildHref?: (targetPage: number) => string;
  onPageChange?: (targetPage: number) => void;
  className?: string;
}

export default function Pagination({
  page,
  hasNext,
  totalPages,
  buildHref,
  onPageChange,
  className = '',
}: PaginationProps) {
  const canGoPrev = page > 1;
  const canGoNext =
    typeof totalPages === 'number' ? page < totalPages : Boolean(hasNext);

  if (!canGoPrev && !canGoNext) return null;

  const prevPage = page - 1;
  const nextPage = page + 1;

  const baseButton =
    'inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-line bg-surface px-4 py-2 text-sm font-medium text-ink transition-colors hover:border-brand-border hover:bg-brand-subtle';
  const disabledButton =
    'inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-line bg-canvas px-4 py-2 text-sm font-medium text-ink-muted opacity-60 cursor-not-allowed';

  return (
    <nav
      aria-label="Pagination"
      className={`flex flex-wrap items-center justify-center gap-3 ${className}`}
    >
      {canGoPrev ? (
        buildHref ? (
          <Link href={buildHref(prevPage)} className={baseButton}>
            <ChevronLeftIcon size={16} />
            <span>Previous</span>
          </Link>
        ) : (
          <button
            type="button"
            onClick={() => onPageChange?.(prevPage)}
            className={baseButton}
          >
            <ChevronLeftIcon size={16} />
            <span>Previous</span>
          </button>
        )
      ) : (
        <span className={disabledButton} aria-disabled="true">
          <ChevronLeftIcon size={16} />
          <span>Previous</span>
        </span>
      )}

      <span className="px-2 text-sm font-medium text-ink-secondary" aria-current="page">
        Page {page}
        {typeof totalPages === 'number' ? ` of ${totalPages}` : ''}
      </span>

      {canGoNext ? (
        buildHref ? (
          <Link href={buildHref(nextPage)} className={baseButton}>
            <span>Next</span>
            <ChevronRightIcon size={16} />
          </Link>
        ) : (
          <button
            type="button"
            onClick={() => onPageChange?.(nextPage)}
            className={baseButton}
          >
            <span>Next</span>
            <ChevronRightIcon size={16} />
          </button>
        )
      ) : (
        <span className={disabledButton} aria-disabled="true">
          <span>Next</span>
          <ChevronRightIcon size={16} />
        </span>
      )}
    </nav>
  );
}

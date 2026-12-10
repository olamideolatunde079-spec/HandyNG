'use client';

import { ReactNode } from 'react';
import { Skeleton } from './LoadingState';
import EmptyState from './EmptyState';

export interface DataTableColumn<T> {
  key: string;
  header: string;
  align?: 'left' | 'right' | 'center';
  className?: string;
  render?: (row: T) => ReactNode;
  cell?: (row: T) => ReactNode;
}

export type TableColumn<T> = DataTableColumn<T>;

export interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  data: T[];
  rowKey?: (row: T) => string;
  keyExtractor?: (row: T) => string;
  loading?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyIcon?: ReactNode;
  emptyActionLabel?: string;
  onEmptyAction?: () => void;
  onRowClick?: (row: T) => void;
  mobileRender?: (row: T) => ReactNode;
  caption?: string;
}

export default function DataTable<T>({
  columns,
  data,
  rowKey,
  keyExtractor,
  loading = false,
  emptyTitle = 'No records found',
  emptyDescription = 'Try adjusting your search or filter settings.',
  emptyIcon,
  emptyActionLabel,
  onEmptyAction,
  onRowClick,
  mobileRender,
  caption,
}: DataTableProps<T>) {
  const resolveKey = rowKey ?? keyExtractor ?? ((_row: T, idx?: number) => String(idx ?? 0));

  if (loading) {
    return (
      <div className="overflow-hidden rounded-2xl border border-line bg-surface shadow-card">
        <div className="divide-y divide-line p-4 space-y-3">
          {Array.from({ length: 5 }).map((_, idx) => (
            <div key={idx} className="flex items-center gap-4 pt-3 first:pt-0">
              <Skeleton className="h-4 w-1/4" />
              <Skeleton className="h-4 w-1/3" />
              <Skeleton className="h-4 w-1/6" />
              <Skeleton className="h-4 w-1/6 ml-auto" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <EmptyState
        icon={emptyIcon}
        title={emptyTitle}
        description={emptyDescription}
        actionLabel={emptyActionLabel}
        onAction={onEmptyAction}
      />
    );
  }

  return (
    <div className="space-y-3">
      {/* Mobile card list (360px - sm) */}
      <div className="space-y-3 md:hidden">
        {data.map((row, index) => {
          const key = (rowKey ?? keyExtractor) ? resolveKey(row) : String(index);
          if (mobileRender) {
            return (
              <div
                key={key}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={`rounded-2xl border border-line bg-surface p-4 shadow-card ${
                  onRowClick ? 'cursor-pointer hover:border-brand-border' : ''
                }`}
              >
                {mobileRender(row)}
              </div>
            );
          }

          return (
            <div
              key={key}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              className={`rounded-2xl border border-line bg-surface p-4 shadow-card space-y-2.5 ${
                onRowClick ? 'cursor-pointer hover:border-brand-border' : ''
              }`}
            >
              {columns.map((col) => (
                <div
                  key={col.key}
                  className="flex items-start justify-between gap-3 border-b border-line/60 pb-2 last:border-b-0 last:pb-0"
                >
                  <span className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted shrink-0 pt-0.5">
                    {col.header}
                  </span>
                  <div className="text-right text-sm text-ink min-w-0">
                    {(col.render ?? col.cell)?.(row)}
                  </div>
                </div>
              ))}
            </div>
          );
        })}
      </div>

      {/* Desktop table */}
      <div className="hidden md:block overflow-hidden rounded-2xl border border-line bg-surface shadow-card">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-line text-left text-sm">
            {caption && <caption className="sr-only">{caption}</caption>}
            <thead className="bg-canvas/80">
              <tr>
                {columns.map((col) => (
                  <th
                    key={col.key}
                    scope="col"
                    className={`px-4 py-3 text-xs font-semibold uppercase tracking-wide text-ink-muted whitespace-nowrap ${
                      col.align === 'right'
                        ? 'text-right'
                        : col.align === 'center'
                          ? 'text-center'
                          : 'text-left'
                    } ${col.className ?? ''}`}
                  >
                    {col.header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line bg-surface">
              {data.map((row, index) => (
                <tr
                  key={(rowKey ?? keyExtractor) ? resolveKey(row) : String(index)}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  className={`transition-colors ${
                    onRowClick ? 'cursor-pointer hover:bg-brand-subtle/40' : 'hover:bg-canvas/50'
                  }`}
                >
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={`px-4 py-3.5 align-middle text-sm text-ink ${
                        col.align === 'right'
                          ? 'text-right tabular-nums'
                          : col.align === 'center'
                            ? 'text-center'
                            : 'text-left'
                      } ${col.className ?? ''}`}
                    >
                      {(col.render ?? col.cell)?.(row)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

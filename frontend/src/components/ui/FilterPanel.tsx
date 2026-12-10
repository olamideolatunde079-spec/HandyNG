'use client';

import { ReactNode } from 'react';
import Button from './Button';
import { SlidersIcon } from './Icons';

export interface FilterPanelProps {
  title?: string;
  activeCount?: number;
  onReset?: () => void;
  children: ReactNode;
  className?: string;
}

export default function FilterPanel({
  title = 'Filter Results',
  activeCount = 0,
  onReset,
  children,
  className = '',
}: FilterPanelProps) {
  return (
    <section
      aria-label={title}
      className={`rounded-2xl border border-line bg-surface p-4 sm:p-5 shadow-card ${className}`}
    >
      <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <SlidersIcon size={16} className="text-brand" />
          <h2 className="text-sm font-semibold text-ink">{title}</h2>
          {activeCount > 0 && (
            <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-brand-light px-1.5 text-[11px] font-semibold text-brand border border-brand-border tabular-nums">
              {activeCount}
            </span>
          )}
        </div>
        {onReset && activeCount > 0 && (
          <Button type="button" variant="ghost" size="sm" onClick={onReset}>
            Clear Filters
          </Button>
        )}
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">{children}</div>
    </section>
  );
}

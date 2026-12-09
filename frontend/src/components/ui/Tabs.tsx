'use client';

import { ReactNode } from 'react';

export interface TabItem<T extends string = string> {
  value: T;
  label: string;
  count?: number;
}

export interface TabsProps<T extends string = string> {
  items: TabItem<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel?: string;
  variant?: 'underline' | 'segmented';
  rightSlot?: ReactNode;
  className?: string;
}

export default function Tabs<T extends string = string>({
  items,
  value,
  onChange,
  ariaLabel = 'Section tabs',
  variant = 'underline',
  rightSlot,
  className = '',
}: TabsProps<T>) {
  if (variant === 'segmented') {
    return (
      <div className={`flex flex-wrap items-center justify-between gap-3 ${className}`}>
        <div
          role="tablist"
          aria-label={ariaLabel}
          className="inline-flex max-w-full overflow-x-auto items-center gap-1 rounded-xl border border-line bg-canvas p-1"
        >
          {items.map((item) => {
            const active = item.value === value;
            return (
              <button
                key={item.value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onChange(item.value)}
                className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg px-3.5 py-2 text-xs sm:text-sm font-medium transition-colors ${
                  active
                    ? 'bg-surface text-ink font-semibold shadow-card'
                    : 'text-ink-secondary hover:text-ink'
                }`}
              >
                <span>{item.label}</span>
                {typeof item.count === 'number' && (
                  <span
                    className={`tabular-nums text-[11px] ${
                      active ? 'text-brand font-semibold' : 'text-ink-muted'
                    }`}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
        {rightSlot}
      </div>
    );
  }

  return (
    <div
      className={`flex items-center justify-between gap-3 border-b border-line ${className}`}
    >
      <div
        role="tablist"
        aria-label={ariaLabel}
        className="flex overflow-x-auto gap-1 -mb-px"
      >
        {items.map((item) => {
          const active = item.value === value;
          return (
            <button
              key={item.value}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onChange(item.value)}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 border-b-2 px-4 py-2.5 text-sm transition-colors ${
                active
                  ? 'border-brand font-semibold text-brand'
                  : 'border-transparent font-medium text-ink-muted hover:border-line-strong hover:text-ink'
              }`}
            >
              <span>{item.label}</span>
              {typeof item.count === 'number' && (
                <span
                  className={`tabular-nums text-xs ${
                    active ? 'text-brand' : 'text-ink-muted'
                  }`}
                >
                  ({item.count})
                </span>
              )}
            </button>
          );
        })}
      </div>
      {rightSlot && <div className="shrink-0 pb-2">{rightSlot}</div>}
    </div>
  );
}

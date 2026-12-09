'use client';

import { FormEvent, ReactNode } from 'react';
import { CloseIcon, SearchIcon } from './Icons';

export interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit?: () => void;
  placeholder?: string;
  label?: string;
  rightSlot?: ReactNode;
  className?: string;
}

export default function SearchBar({
  value,
  onChange,
  onSubmit,
  placeholder = 'Search…',
  label,
  rightSlot,
  className = '',
}: SearchBarProps) {
  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    onSubmit?.();
  }

  return (
    <form onSubmit={handleSubmit} className={`flex flex-wrap items-center gap-2.5 ${className}`}>
      <div className="relative flex-1 min-w-[200px]">
        {label && <span className="sr-only">{label}</span>}
        <SearchIcon
          size={16}
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted"
        />
        <input
          type="search"
          aria-label={label ?? placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full min-h-[44px] rounded-xl border border-line bg-surface pl-10 pr-10 py-2.5 text-sm text-ink placeholder:text-ink-muted hover:border-line-strong focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15 transition-colors"
        />
        {value && (
          <button
            type="button"
            onClick={() => onChange('')}
            aria-label="Clear search"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-ink-muted hover:bg-canvas hover:text-ink transition-colors"
          >
            <CloseIcon size={14} />
          </button>
        )}
      </div>
      {rightSlot}
    </form>
  );
}

import Link from 'next/link';
import { ChevronRightIcon } from './Icons';

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  className?: string;
}

export default function Breadcrumbs({ items, className = '' }: BreadcrumbsProps) {
  if (items.length === 0) return null;

  return (
    <nav aria-label="Breadcrumb" className={`flex flex-wrap items-center gap-1.5 text-xs sm:text-sm ${className}`}>
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <span key={`${item.label}-${idx}`} className="inline-flex items-center gap-1.5 min-w-0">
            {idx > 0 && <ChevronRightIcon size={14} className="text-ink-muted shrink-0" />}
            {item.href && !isLast ? (
              <Link
                href={item.href}
                className="font-medium text-ink-secondary hover:text-brand transition-colors truncate"
              >
                {item.label}
              </Link>
            ) : (
              <span className={`truncate ${isLast ? 'font-semibold text-ink' : 'text-ink-muted'}`}>
                {item.label}
              </span>
            )}
          </span>
        );
      })}
    </nav>
  );
}

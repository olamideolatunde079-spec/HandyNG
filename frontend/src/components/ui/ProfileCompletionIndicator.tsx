import Link from 'next/link';
import { CheckCircleIcon } from './Icons';

export interface ProfileCompletionField {
  label: string;
  completed: boolean;
}

export interface ProfileCompletionIndicatorProps {
  fields: ProfileCompletionField[];
  ctaHref?: string;
  ctaLabel?: string;
  title?: string;
  className?: string;
}

export default function ProfileCompletionIndicator({
  fields,
  ctaHref,
  ctaLabel = 'Complete Profile',
  title = 'Profile Completion',
  className = '',
}: ProfileCompletionIndicatorProps) {
  const total = Math.max(fields.length, 1);
  const completedCount = fields.filter((f) => f.completed).length;
  const percent = Math.round((completedCount / total) * 100);
  const missing = fields.filter((f) => !f.completed);

  return (
    <div className={`rounded-2xl border border-line bg-surface p-5 shadow-card ${className}`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-ink">{title}</p>
          <p className="text-xs text-ink-secondary">
            {completedCount} of {total} key profile details completed
          </p>
        </div>
        <span className="inline-flex items-center rounded-full border border-brand-border bg-brand-light px-3 py-1 text-xs font-semibold text-brand tabular-nums">
          {percent}%
        </span>
      </div>

      <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-canvas">
        <div
          className="h-full rounded-full bg-brand transition-all duration-300"
          style={{ width: `${percent}%` }}
        />
      </div>

      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3">
        {missing.length === 0 ? (
          <p className="inline-flex items-center gap-1.5 text-xs font-medium text-brand">
            <CheckCircleIcon size={14} />
            Your profile is complete and ready for customers and providers.
          </p>
        ) : (
          <p className="text-xs text-ink-muted">
            Still missing:{' '}
            <span className="font-medium text-ink-secondary">
              {missing.map((m) => m.label).join(', ')}
            </span>
          </p>
        )}
        {ctaHref && missing.length > 0 && (
          <Link
            href={ctaHref}
            className="text-xs font-semibold text-brand hover:text-brand-hover whitespace-nowrap"
          >
            {ctaLabel} &rarr;
          </Link>
        )}
      </div>
    </div>
  );
}

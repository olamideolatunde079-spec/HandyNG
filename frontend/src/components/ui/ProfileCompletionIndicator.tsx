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
    <div className={`rounded-2xl border border-line bg-surface p-4 shadow-card ${className}`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <p className="text-sm font-semibold text-ink">{title}</p>
          <span className="text-xs text-ink-muted tabular-nums">
            {completedCount}/{total}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold text-brand tabular-nums">{percent}%</span>
          {ctaHref && missing.length > 0 && (
            <Link
              href={ctaHref}
              className="text-xs font-semibold text-brand hover:underline whitespace-nowrap"
            >
              {ctaLabel} &rarr;
            </Link>
          )}
        </div>
      </div>

      <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-canvas">
        <div
          className="h-full rounded-full bg-brand transition-all duration-300"
          style={{ width: `${percent}%` }}
        />
      </div>

      {missing.length === 0 ? (
        <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-brand">
          <CheckCircleIcon size={13} />
          Profile complete
        </p>
      ) : (
        <p className="mt-2 text-xs text-ink-muted truncate">
          Missing: <span className="text-ink-secondary">{missing.map((m) => m.label).join(', ')}</span>
        </p>
      )}
    </div>
  );
}

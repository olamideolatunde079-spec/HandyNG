import { CheckIcon, ClockIcon, AlertTriangleIcon } from './Icons';

export interface TimelineStep {
  id: string;
  label: string;
  description?: string;
  timestamp?: string;
  state: 'completed' | 'current' | 'upcoming' | 'issue';
}

export interface TimelineProps {
  steps: TimelineStep[];
  className?: string;
}

export default function Timeline({ steps, className = '' }: TimelineProps) {
  return (
    <ol className={`space-y-4 ${className}`}>
      {steps.map((step, index) => {
        const isLast = index === steps.length - 1;
        const iconStyle =
          step.state === 'completed'
            ? 'border-brand bg-brand text-white'
            : step.state === 'current'
              ? 'border-brand bg-brand-light text-brand ring-4 ring-brand-subtle'
              : step.state === 'issue'
                ? 'border-status-error bg-status-error-bg text-status-error'
                : 'border-line-strong bg-surface text-ink-muted';

        return (
          <li key={step.id} className="relative flex gap-3.5">
            {!isLast && (
              <span
                aria-hidden="true"
                className={`absolute left-[13px] top-7 bottom-[-16px] w-0.5 ${
                  step.state === 'completed' ? 'bg-brand/40' : 'bg-line'
                }`}
              />
            )}
            <span
              className={`relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border ${iconStyle}`}
            >
              {step.state === 'completed' ? (
                <CheckIcon size={13} />
              ) : step.state === 'issue' ? (
                <AlertTriangleIcon size={13} />
              ) : step.state === 'current' ? (
                <ClockIcon size={13} />
              ) : (
                <span className="h-1.5 w-1.5 rounded-full bg-current" />
              )}
            </span>
            <div className="min-w-0 flex-1 pb-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p
                  className={`text-sm font-semibold ${
                    step.state === 'upcoming' ? 'text-ink-muted' : 'text-ink'
                  }`}
                >
                  {step.label}
                </p>
                {step.timestamp && (
                  <span className="text-[11px] text-ink-muted tabular-nums">{step.timestamp}</span>
                )}
              </div>
              {step.description && (
                <p className="mt-0.5 text-xs text-ink-secondary leading-relaxed">
                  {step.description}
                </p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

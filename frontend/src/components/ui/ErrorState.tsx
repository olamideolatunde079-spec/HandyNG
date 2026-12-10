import { ReactNode } from 'react';
import Button from './Button';
import { AlertCircleIcon, RefreshCwIcon } from './Icons';

export interface ErrorStateProps {
  title?: string;
  description?: string;
  retryLabel?: string;
  onRetry?: () => void;
  action?: ReactNode;
  className?: string;
}

export default function ErrorState({
  title = 'Unable to load this information',
  description = 'Something interrupted the connection. Check your network and try again.',
  retryLabel = 'Try Again',
  onRetry,
  action,
  className = '',
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={`rounded-2xl border border-status-error-border bg-surface p-8 text-center shadow-card ${className}`}
    >
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-status-error-bg text-status-error">
        <AlertCircleIcon size={22} />
      </div>
      <h3 className="mt-4 text-base font-semibold text-ink">{title}</h3>
      <p className="mx-auto mt-1.5 max-w-md text-sm text-ink-secondary leading-relaxed">
        {description}
      </p>
      {(onRetry || action) && (
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          {onRetry && (
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<RefreshCwIcon size={14} />}
              onClick={onRetry}
            >
              {retryLabel}
            </Button>
          )}
          {action}
        </div>
      )}
    </div>
  );
}

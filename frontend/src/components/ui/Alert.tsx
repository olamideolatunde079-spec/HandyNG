import { ReactNode } from 'react';
import {
  AlertCircleIcon,
  AlertTriangleIcon,
  CheckCircleIcon,
  CloseIcon,
  InfoIcon,
} from './Icons';

type AlertVariant = 'error' | 'success' | 'info' | 'warning';

// Support both 'variant' (preferred) and 'type' (legacy alias) patterns
interface AlertProps {
  /** Preferred prop — use 'variant' */
  variant?: AlertVariant;
  /** Legacy alias for 'variant' — accepted for backward compat */
  type?: AlertVariant;
  /** Preferred prop — pass children directly */
  children?: ReactNode;
  /** Legacy alias — renders as children if children not provided */
  message?: string;
  /** Optional close handler — renders a close button */
  onClose?: () => void;
  className?: string;
}

const styles: Record<AlertVariant, string> = {
  error: 'bg-status-error-bg border-status-error-border text-status-error',
  success: 'bg-status-success-bg border-status-success-border text-status-success',
  info: 'bg-status-info-bg border-status-info-border text-status-info',
  warning: 'bg-status-warning-bg border-status-warning-border text-amber-800',
};

function AlertIcon({ variant }: { variant: AlertVariant }) {
  if (variant === 'error') return <AlertCircleIcon size={18} className="mt-0.5 text-status-error" />;
  if (variant === 'success') return <CheckCircleIcon size={18} className="mt-0.5 text-status-success" />;
  if (variant === 'warning') return <AlertTriangleIcon size={18} className="mt-0.5 text-status-warning" />;
  return <InfoIcon size={18} className="mt-0.5 text-status-info" />;
}

export default function Alert({
  variant,
  type,
  children,
  message,
  onClose,
  className = '',
}: AlertProps) {
  const resolvedVariant: AlertVariant = variant ?? type ?? 'info';
  const content = children ?? message;

  return (
    <div
      role="alert"
      className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-sm ${styles[resolvedVariant]} ${className}`}
    >
      <AlertIcon variant={resolvedVariant} />
      <span className="flex-1 leading-relaxed text-ink">{content}</span>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Dismiss alert"
          className="ml-auto shrink-0 rounded-md p-1 text-ink-muted hover:text-ink transition-colors"
        >
          <CloseIcon size={15} />
        </button>
      )}
    </div>
  );
}

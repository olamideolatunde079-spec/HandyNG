import { ReactNode } from 'react';

export type BadgeVariant =
  | 'default'
  | 'primary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'neutral';

export type BadgeSize = 'sm' | 'md';

export interface BadgeProps {
  variant?: BadgeVariant;
  size?: BadgeSize;
  dot?: boolean;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
}

const variantStyles: Record<BadgeVariant, string> = {
  default: 'bg-canvas text-ink-secondary border-line',
  neutral: 'bg-canvas text-ink-secondary border-line',
  primary: 'bg-brand-light text-brand border-brand-border',
  success: 'bg-status-success-bg text-status-success border-status-success-border',
  warning: 'bg-status-warning-bg text-amber-800 border-status-warning-border',
  error: 'bg-status-error-bg text-status-error border-status-error-border',
  info: 'bg-status-info-bg text-status-info border-status-info-border',
};

const dotColors: Record<BadgeVariant, string> = {
  default: 'bg-ink-muted',
  neutral: 'bg-ink-muted',
  primary: 'bg-brand',
  success: 'bg-status-success',
  warning: 'bg-status-warning',
  error: 'bg-status-error',
  info: 'bg-status-info',
};

const sizeStyles: Record<BadgeSize, string> = {
  sm: 'px-2 py-0.5 text-[11px]',
  md: 'px-2.5 py-1 text-xs',
};

export default function Badge({
  variant = 'default',
  size = 'md',
  dot = false,
  icon,
  children,
  className = '',
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-semibold leading-none whitespace-nowrap
        ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
    >
      {dot && (
        <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${dotColors[variant]}`} aria-hidden="true" />
      )}
      {icon && <span className="shrink-0 flex items-center">{icon}</span>}
      <span>{children}</span>
    </span>
  );
}

export type MarketplaceStatus =
  | 'pending'
  | 'pending_review'
  | 'approved'
  | 'verified'
  | 'rejected'
  | 'active'
  | 'inactive'
  | 'suspended'
  | 'accepted'
  | 'in_progress'
  | 'completed'
  | 'cancelled'
  | 'failed'
  | 'disputed'
  | 'awaiting_payment'
  | 'sponsored'
  | 'published'
  | 'paused'
  | 'closed'
  | 'open'
  | 'investigating'
  | 'resolved'
  | 'dismissed'
  | 'flagged'
  | 'hidden';

const STATUS_MAP: Record<MarketplaceStatus, { label: string; variant: BadgeVariant }> = {
  pending: { label: 'Pending', variant: 'warning' },
  pending_review: { label: 'Pending Review', variant: 'warning' },
  approved: { label: 'Approved', variant: 'success' },
  verified: { label: 'Verified', variant: 'primary' },
  rejected: { label: 'Rejected', variant: 'error' },
  active: { label: 'Active', variant: 'success' },
  inactive: { label: 'Inactive', variant: 'neutral' },
  suspended: { label: 'Suspended', variant: 'error' },
  accepted: { label: 'Accepted', variant: 'info' },
  in_progress: { label: 'In Progress', variant: 'info' },
  completed: { label: 'Completed', variant: 'success' },
  cancelled: { label: 'Cancelled', variant: 'neutral' },
  failed: { label: 'Failed', variant: 'error' },
  disputed: { label: 'Disputed', variant: 'error' },
  awaiting_payment: { label: 'Awaiting Payment', variant: 'warning' },
  sponsored: { label: 'Sponsored', variant: 'info' },
  published: { label: 'Published', variant: 'success' },
  paused: { label: 'Paused', variant: 'neutral' },
  closed: { label: 'Closed', variant: 'neutral' },
  open: { label: 'Open', variant: 'warning' },
  investigating: { label: 'Investigating', variant: 'info' },
  resolved: { label: 'Resolved', variant: 'success' },
  dismissed: { label: 'Dismissed', variant: 'neutral' },
  flagged: { label: 'Flagged', variant: 'warning' },
  hidden: { label: 'Hidden', variant: 'error' },
};

export function StatusBadge({
  status,
  label,
  size = 'md',
  className = '',
}: {
  status: MarketplaceStatus;
  label?: string;
  size?: BadgeSize;
  className?: string;
}) {
  const config = STATUS_MAP[status] ?? { label: status, variant: 'default' as BadgeVariant };
  return (
    <Badge variant={config.variant} size={size} dot className={className}>
      {label ?? config.label}
    </Badge>
  );
}

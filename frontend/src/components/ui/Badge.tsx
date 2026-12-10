import { ReactNode } from 'react';

export type BadgeVariant =
  | 'default'
  | 'primary'
  | 'featured'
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
  featured: 'bg-brand text-white border-brand',
  success: 'bg-status-success-bg text-status-success border-status-success-border',
  warning: 'bg-status-warning-bg text-amber-800 border-status-warning-border',
  error: 'bg-status-error-bg text-status-error border-status-error-border',
  info: 'bg-status-info-bg text-status-info border-status-info-border',
};

const dotColors: Record<BadgeVariant, string> = {
  default: 'bg-ink-muted',
  neutral: 'bg-ink-muted',
  primary: 'bg-brand',
  featured: 'bg-white',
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
  | 'paid_pending_review'
  | 'pending_setup'
  | 'not_enabled'
  | 'approved'
  | 'verified'
  | 'rejected'
  | 'active'
  | 'trial_active'
  | 'expiring_soon'
  | 'not_subscribed'
  | 'hidden_expired'
  | 'standard'
  | 'featured'
  | 'inactive'
  | 'suspended'
  | 'quotes_received'
  | 'quote_accepted'
  | 'accepted'
  | 'agreed'
  | 'direct_settlement'
  | 'in_progress'
  | 'completed'
  | 'cancelled'
  | 'failed'
  | 'disputed'
  | 'unpaid'
  | 'awaiting_payment'
  | 'payment_verification_pending'
  | 'processing'
  | 'paid'
  | 'confirmed'
  | 'waived'
  | 'refunded'
  | 'partially_refunded'
  | 'sponsored'
  | 'draft'
  | 'submitted'
  | 'under_review'
  | 'scheduled'
  | 'published'
  | 'expired'
  | 'paused'
  | 'closed'
  | 'open'
  | 'investigating'
  | 'resolved'
  | 'dismissed'
  | 'flagged'
  | 'hidden'
  | 'available'
  | 'busy'
  | 'unavailable'
  | 'declined'
  | 'revised'
  | 'superseded'
  | 'awaiting_artisan_response'
  | 'quotation_received'
  | 'counteroffer_sent'
  | 'counteroffer_received'
  | 'awaiting_customer_response'
  | 'not_set';

const STATUS_MAP: Record<MarketplaceStatus, { label: string; variant: BadgeVariant }> = {
  pending: { label: 'Pending', variant: 'warning' },
  pending_review: { label: 'Pending Review', variant: 'warning' },
  paid_pending_review: { label: 'Paid · Pending Review', variant: 'info' },
  pending_setup: { label: 'Setup Pending', variant: 'warning' },
  not_enabled: { label: 'Not Enabled', variant: 'neutral' },
  approved: { label: 'Approved', variant: 'success' },
  verified: { label: 'Verified', variant: 'primary' },
  rejected: { label: 'Rejected', variant: 'error' },
  active: { label: 'Active', variant: 'success' },
  trial_active: { label: 'Trial Active', variant: 'info' },
  expiring_soon: { label: 'Expiring Soon', variant: 'warning' },
  not_subscribed: { label: 'Not Subscribed', variant: 'neutral' },
  hidden_expired: { label: 'Hidden (Expired)', variant: 'error' },
  standard: { label: 'Standard Visibility', variant: 'primary' },
  featured: { label: 'Featured Visibility', variant: 'success' },
  inactive: { label: 'Inactive', variant: 'neutral' },
  suspended: { label: 'Suspended', variant: 'error' },
  quotes_received: { label: 'Quotes Received', variant: 'info' },
  quote_accepted: { label: 'Quote Accepted', variant: 'info' },
  accepted: { label: 'Accepted', variant: 'success' },
  agreed: { label: 'Agreed', variant: 'success' },
  direct_settlement: { label: 'Direct Settlement', variant: 'success' },
  in_progress: { label: 'In Progress', variant: 'info' },
  completed: { label: 'Completed', variant: 'success' },
  cancelled: { label: 'Cancelled', variant: 'neutral' },
  failed: { label: 'Failed', variant: 'error' },
  disputed: { label: 'Disputed', variant: 'error' },
  unpaid: { label: 'Unpaid', variant: 'neutral' },
  awaiting_payment: { label: 'Awaiting Payment', variant: 'warning' },
  payment_verification_pending: { label: 'Awaiting Verification', variant: 'warning' },
  processing: { label: 'Processing', variant: 'info' },
  paid: { label: 'Paid', variant: 'success' },
  confirmed: { label: 'Confirmed', variant: 'success' },
  waived: { label: 'Waived', variant: 'neutral' },
  refunded: { label: 'Refunded', variant: 'info' },
  partially_refunded: { label: 'Partially Refunded', variant: 'info' },
  sponsored: { label: 'Sponsored', variant: 'info' },
  draft: { label: 'Draft', variant: 'neutral' },
  submitted: { label: 'Submitted', variant: 'info' },
  under_review: { label: 'Under Review', variant: 'warning' },
  scheduled: { label: 'Scheduled', variant: 'info' },
  published: { label: 'Published', variant: 'success' },
  expired: { label: 'Expired', variant: 'error' },
  paused: { label: 'Paused', variant: 'neutral' },
  closed: { label: 'Closed', variant: 'neutral' },
  open: { label: 'Open', variant: 'warning' },
  investigating: { label: 'Investigating', variant: 'info' },
  resolved: { label: 'Resolved', variant: 'success' },
  dismissed: { label: 'Dismissed', variant: 'neutral' },
  flagged: { label: 'Flagged', variant: 'warning' },
  hidden: { label: 'Hidden', variant: 'error' },
  available: { label: 'Available', variant: 'success' },
  busy: { label: 'Busy', variant: 'warning' },
  unavailable: { label: 'Unavailable', variant: 'neutral' },
  declined: { label: 'Declined', variant: 'error' },
  revised: { label: 'Revised', variant: 'info' },
  superseded: { label: 'Superseded', variant: 'neutral' },
  awaiting_artisan_response: { label: 'Awaiting Artisan Response', variant: 'warning' },
  quotation_received: { label: 'Quotation Received', variant: 'info' },
  counteroffer_sent: { label: 'Counteroffer Sent', variant: 'info' },
  counteroffer_received: { label: 'Counteroffer Received', variant: 'warning' },
  awaiting_customer_response: { label: 'Awaiting Customer Response', variant: 'warning' },
  not_set: { label: 'Not Set', variant: 'neutral' },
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

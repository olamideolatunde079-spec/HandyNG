'use client';

import Link from 'next/link';
import { ReactNode } from 'react';
import { StatusBadge } from './Badge';
import Button from './Button';
import { ArrowRightIcon, CheckCircleIcon } from './Icons';
import type { CapabilityDefinition, CapabilityStatus } from '@/types/capabilities';

export interface CapabilityCardProps {
  capability: CapabilityDefinition;
  status: CapabilityStatus;
  icon?: ReactNode;
  busy?: boolean;
  onActivate?: () => void;
  onDeactivate?: () => void;
  setupHref?: string;
  setupLabel?: string;
}

export default function CapabilityCard({
  capability,
  status,
  icon,
  busy = false,
  onActivate,
  onDeactivate,
  setupHref,
  setupLabel,
}: CapabilityCardProps) {
  const isActive = status === 'active';
  const isPendingSetup = status === 'pending_setup';
  const isSuspended = status === 'suspended';

  return (
    <div
      className={`flex flex-col justify-between rounded-2xl border bg-surface p-5 shadow-card transition-colors ${
        isActive || isPendingSetup ? 'border-brand-border' : 'border-line'
      }`}
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            {icon && (
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
                  isActive
                    ? 'border-brand-border bg-brand-light text-brand'
                    : 'border-line bg-canvas text-ink-secondary'
                }`}
              >
                {icon}
              </div>
            )}
            <div>
              <h3 className="text-base font-semibold text-ink">{capability.title}</h3>
              {capability.isDefault && (
                <p className="text-[11px] font-medium text-brand">Core account capability</p>
              )}
            </div>
          </div>
          <StatusBadge status={status} size="sm" />
        </div>

        <p className="mt-3 text-sm text-ink-secondary leading-relaxed">
          {capability.description}
        </p>

        <ul className="mt-3 space-y-1.5">
          {capability.highlights.map((item) => (
            <li key={item} className="flex items-start gap-2 text-xs text-ink-secondary">
              <CheckCircleIcon size={14} className="mt-0.5 shrink-0 text-brand" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4">
        {isSuspended ? (
          <p className="text-xs font-medium text-status-error">
            Capability suspended — contact support for review.
          </p>
        ) : isActive || isPendingSetup ? (
          <>
            {isPendingSetup && setupHref ? (
              <Link
                href={setupHref}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-brand px-3.5 py-2 text-xs font-semibold text-white hover:bg-brand-hover transition-colors"
              >
                {setupLabel ?? 'Complete Setup'}
                <ArrowRightIcon size={13} />
              </Link>
            ) : capability.workspaceHref ? (
              <Link
                href={capability.workspaceHref}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-brand-light px-3.5 py-2 text-xs font-semibold text-brand hover:bg-brand-subtle border border-brand-border transition-colors"
              >
                {capability.workspaceLabel ?? 'Open Workspace'}
                <ArrowRightIcon size={13} />
              </Link>
            ) : (
              <span className="text-xs font-medium text-ink-muted">Enabled</span>
            )}

            {!capability.isDefault && onDeactivate && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                loading={busy}
                onClick={onDeactivate}
              >
                Deactivate
              </Button>
            )}
          </>
        ) : (
          <Button
            type="button"
            variant="primary"
            size="sm"
            loading={busy}
            onClick={onActivate}
          >
            Enable {capability.shortTitle}
          </Button>
        )}
      </div>
    </div>
  );
}
